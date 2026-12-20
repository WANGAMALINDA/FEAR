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
  sessionExpired: boolean;
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (
    fullName: string,
    phone: string,
    email: string,
    password: string,
  ) => Promise<{ error: string | null; needsEmailConfirmation: boolean }>;
  signOut: () => Promise<string | null>;
  dismissSessionExpired: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);
const MISSING_SUPABASE_MESSAGE =
  "Supabase is not configured. Set its URL and publishable key in .env.local.";
const AUTH_IDLE_TIMEOUT_MS = 5 * 60 * 1000;
const ACTIVITY_WRITE_INTERVAL_MS = 5000;
const LAST_ACTIVITY_STORAGE_KEY = "fear-auth-last-activity-v1";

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
  const [sessionExpired, setSessionExpired] = useState(false);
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
    } = client.auth.onAuthStateChange((event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setProfile(null);
      setAuthError("");
      if (event === "SIGNED_IN") {
        setSessionExpired(false);
        try {
          window.localStorage.setItem(
            LAST_ACTIVITY_STORAGE_KEY,
            String(Date.now()),
          );
        } catch {
          setAuthError(
            "Your browser could not save session activity. The inactivity timeout may not persist after a reload.",
          );
        }
      } else if (event === "SIGNED_OUT") {
        try {
          window.localStorage.removeItem(LAST_ACTIVITY_STORAGE_KEY);
        } catch {
          setAuthError("Your browser could not clear saved session activity.");
        }
      }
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

  useEffect(() => {
    const userId = session?.user.id;
    if (!userId || !supabase) return;

    const client = supabase;
    let active = true;
    let expired = false;
    let storageWarningShown = false;
    let lastActivityAt = Date.now();
    let lastPersistedAt = 0;
    let lastPointerMoveAt = 0;
    let timeoutId = 0;

    const warnStorageUnavailable = () => {
      if (storageWarningShown) return;
      storageWarningShown = true;
      setAuthError(
        "Your browser could not save session activity. The inactivity timeout may not persist after a reload.",
      );
    };

    const persistActivity = (timestamp: number) => {
      try {
        window.localStorage.setItem(
          LAST_ACTIVITY_STORAGE_KEY,
          String(timestamp),
        );
        lastPersistedAt = timestamp;
      } catch {
        warnStorageUnavailable();
      }
    };

    const readActivity = () => {
      try {
        const stored = window.localStorage.getItem(LAST_ACTIVITY_STORAGE_KEY);
        if (!stored) return null;
        const timestamp = Number(stored);
        return Number.isFinite(timestamp) && timestamp > 0
          ? timestamp
          : null;
      } catch {
        warnStorageUnavailable();
        return null;
      }
    };

    const storedActivity = readActivity();
    if (storedActivity && storedActivity <= Date.now()) {
      lastActivityAt = storedActivity;
      lastPersistedAt = storedActivity;
    } else {
      lastActivityAt = Date.now();
      persistActivity(lastActivityAt);
    }

    const expireSession = async () => {
      if (!active || expired) return;
      expired = true;
      setSessionExpired(true);

      try {
        const { error } = await client.auth.signOut({ scope: "local" });
        if (error) {
          setAuthError(
            `Your session expired, but could not be cleared: ${error.message}`,
          );
        }
      } catch (error) {
        setAuthError(
          error instanceof Error
            ? `Your session expired, but could not be cleared: ${error.message}`
            : "Your session expired, but could not be cleared. Please sign out manually.",
        );
      }
    };

    const scheduleTimeout = () => {
      window.clearTimeout(timeoutId);
      const remaining =
        AUTH_IDLE_TIMEOUT_MS - (Date.now() - lastActivityAt);
      if (remaining <= 0) {
        void expireSession();
        return;
      }
      timeoutId = window.setTimeout(() => {
        void expireSession();
      }, remaining);
    };

    const recordActivity = () => {
      if (document.visibilityState === "hidden") return;
      const now = Date.now();
      lastActivityAt = now;
      if (now - lastPersistedAt >= ACTIVITY_WRITE_INTERVAL_MS) {
        persistActivity(now);
      }
      scheduleTimeout();
    };

    const recordPointerMove = () => {
      const now = Date.now();
      if (now - lastPointerMoveAt < 1000) return;
      lastPointerMoveAt = now;
      recordActivity();
    };

    const syncActivity = () => {
      const storedActivity = readActivity();
      if (storedActivity && storedActivity > lastActivityAt) {
        lastActivityAt = storedActivity;
      }
      scheduleTimeout();
    };

    const handleStorage = (event: StorageEvent) => {
      if (event.key === LAST_ACTIVITY_STORAGE_KEY) syncActivity();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "visible") syncActivity();
    };

    window.addEventListener("pointerdown", recordActivity);
    window.addEventListener("pointermove", recordPointerMove);
    window.addEventListener("keydown", recordActivity);
    window.addEventListener("touchstart", recordActivity, { passive: true });
    window.addEventListener("scroll", recordActivity, { passive: true });
    window.addEventListener("storage", handleStorage);
    document.addEventListener("visibilitychange", handleVisibility);
    scheduleTimeout();

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      window.removeEventListener("pointerdown", recordActivity);
      window.removeEventListener("pointermove", recordPointerMove);
      window.removeEventListener("keydown", recordActivity);
      window.removeEventListener("touchstart", recordActivity);
      window.removeEventListener("scroll", recordActivity);
      window.removeEventListener("storage", handleStorage);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [session?.user.id]);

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
        sessionExpired,
        signIn,
        signUp,
        signOut,
        dismissSessionExpired: () => setSessionExpired(false),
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
