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
    try {
      const { data, error } = await getSupabaseClient().auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim(), phone: phone.trim() },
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
