import { createContext, useCallback, useEffect, useState } from "react";

import { supabase } from "../lib/supabase";

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);

  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);

  const [authError, setAuthError] = useState(null);

  // 1. Initialize authentication and listen for session changes.
  useEffect(() => {
    let isMounted = true;

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!isMounted) return;

      setProfileLoading(Boolean(newSession));
      setSession(newSession);
      setAuthError(null);
    });

    async function initializeAuth() {
      try {
        const { data, error } = await supabase.auth.getSession();

        if (!isMounted) return;

        if (error) {
          setAuthError(error.message);
        }

        setProfileLoading(Boolean(data?.session));
        setSession(data?.session ?? null);
      } catch {
        if (isMounted) {
          setAuthError("Unable to initialize authentication.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    initializeAuth();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // 2. Load and validate the authenticated Administrator profile.
  useEffect(() => {
    let isMounted = true;

    async function loadProfile() {
      if (!session) {
        setProfile(null);
        setProfileLoading(false);
        return;
      }

      setProfile(null);
      setProfileLoading(true);
      setAuthError(null);

      try {
        const { data, error } = await supabase
          .from("profiles")
          .select("id, full_name, role, is_active")
          .eq("id", session.user.id)
          .single();

        if (!isMounted) return;

        if (error || !data) {
          setAuthError(
            "Unable to verify your administrator profile. Please sign in again.",
          );

          await supabase.auth.signOut();
          return;
        }

        if (data.role !== "Administrator" || !data.is_active) {
          setAuthError(
            "Your account is not authorized to access PADADA-PEIMS.",
          );

          await supabase.auth.signOut();
          return;
        }

        setProfile(data);
      } catch {
        if (isMounted) {
          setAuthError("An error occurred while verifying your account.");
          await supabase.auth.signOut();
        }
      } finally {
        if (isMounted) {
          setProfileLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [session]);

  // 3. Sign in an Administrator.
  const signIn = useCallback(async (email, password) => {
    setAuthError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return { error: error.message };
    }

    return { error: null };
  }, []);

  // 4. Sign out the current Administrator.
  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { error: error.message };
    }

    setProfile(null);
    setAuthError(null);

    return { error: null };
  }, []);

  // 5. Provide authentication data and functions to the application.
  const value = {
    user: session?.user ?? null,
    session,
    profile,
    loading,
    profileLoading,
    authError,
    signIn,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
