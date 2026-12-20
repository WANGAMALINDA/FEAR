import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { getSupabaseClient, supabase } from "../lib/supabase";

/* eslint-disable react-refresh/only-export-components */

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string | null;
}

interface AuthContextValue {
  session: Session | null;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  authError: string;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (
    fullName: string,
    phone: string,
    email: string,
    password: string,
  ) => Promise<{ error: string | null; needsEmailConfirmation: boolean }>;
  signOut: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const MISSING_SUPABASE_MESSAGE =
  "Supabase is not configured. Set its URL and publishable key in .env.local.";

function metadataString(user: User, key: string) {
  const value = user.user_metadata[key];
  return typeof value === "string" ? value : "";
}

function hasControlCharacters(value: string) {
  for (const character of value) {
    const code = character.charCodeAt(0);
    if (code <= 31 || code === 127) return true;
  }
  return false;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [authError, setAuthError] = useState(
    supabase ? "" : MISSING_SUPABASE_MESSAGE,
  );

  useEffect(() => {
    if (!supabase) return;

    let active = true;
    const client = supabase;

    const loadProfile = async (user: User | null) => {
      if (!user) {
        if (active) {
          setProfile(null);
          setLoading(false);
        }
        return;
      }

      try {
        const { data: existingProfile, error } = await client
          .from("profiles")
          .select("id, email, full_name, phone")
          .eq("id", user.id)
          .maybeSingle();
        if (error) throw error;

        if (existingProfile) {
          if (active) setProfile(existingProfile);
          return;
        }

        const { data: newProfile, error: createError } = await client
          .from("profiles")
          .upsert(
            {
              id: user.id,
              email: user.email ?? "",
              full_name: metadataString(user, "full_name"),
              phone: metadataString(user, "phone") || null,
            },
            { onConflict: "id" },
          )
          .select("id, email, full_name, phone")
          .single();
        if (createError) throw createError;
        if (active) setProfile(newProfile);
      } catch (error) {
        if (active) {
          setAuthError(
            error instanceof Error
              ? error.message
              : "Could not load your profile.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setProfile(null);
      setAuthError("");
      setLoading(Boolean(nextSession));
      window.setTimeout(() => {
        if (active) void loadProfile(nextSession?.user ?? null);
      }, 0);
    });

    void client.auth
      .getSession()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) throw error;
        setSession(data.session);
        void loadProfile(data.session?.user ?? null);
      })
      .catch((error: unknown) => {
        if (active) {
          setAuthError(
            error instanceof Error ? error.message : "Could not load your session.",
          );
          setLoading(false);
        }
      });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn: AuthContextValue["signIn"] = async (email, password) => {
    try {
      const { error } = await getSupabaseClient().auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      return error?.message ?? null;
    } catch (error) {
      return error instanceof Error ? error.message : "Could not sign in.";
    }
  };

  const signUp: AuthContextValue["signUp"] = async (
    fullName,
    phone,
    email,
    password,
  ) => {
    const normalizedName = fullName.normalize("NFC").trim();
    const normalizedPhone = phone.normalize("NFC").trim();
    const normalizedEmail = email.trim();

    if (
      !normalizedName ||
      normalizedName.length > 120 ||
      hasControlCharacters(normalizedName)
    ) {
      return { error: "Enter a valid name (up to 120 characters).", needsEmailConfirmation: false };
    }
    if (
      normalizedPhone.length > 40 ||
      (normalizedPhone &&
        (!/^[+0-9().\s-]+$/.test(normalizedPhone) ||
          normalizedPhone.replace(/\D/g, "").length < 6))
    ) {
      return { error: "Enter a valid phone number.", needsEmailConfirmation: false };
    }
    if (!normalizedEmail || normalizedEmail.length > 254) {
      return { error: "Enter a valid email address.", needsEmailConfirmation: false };
    }
    if (password.length < 8) {
      return { error: "Password must be at least 8 characters.", needsEmailConfirmation: false };
    }

    try {
      const { data, error } = await getSupabaseClient().auth.signUp({
        email: normalizedEmail,
        password,
        options: {
          emailRedirectTo: new URL(
            import.meta.env.BASE_URL,
            window.location.origin,
          ).toString(),
          data: { full_name: normalizedName, phone: normalizedPhone },
        },
      });
      return {
        error: error?.message ?? null,
        needsEmailConfirmation: Boolean(data.user && !data.session),
      };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : "Could not create your account.",
        needsEmailConfirmation: false,
      };
    }
  };

  const signOut: AuthContextValue["signOut"] = async () => {
    try {
      const { error } = await getSupabaseClient().auth.signOut();
      return error?.message ?? null;
    } catch (error) {
      return error instanceof Error ? error.message : "Could not sign out.";
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user: session?.user ?? null,
        profile,
        loading,
        authError,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
}
