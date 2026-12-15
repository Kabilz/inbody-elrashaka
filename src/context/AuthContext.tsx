'use client';

import React, { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';
import { User, Session, AuthError } from '@supabase/supabase-js';
import { createClient } from '@/utils/supabase/client';
import { cleanPhone } from '@/lib/phone';

export interface UserProfile {
  firstName: string;
  lastName: string;
  fullName: string;
  phone: string;
  address: string;
  email: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: AuthError | null; data: { user: User | null; session: Session | null } | null }>;
  signUp: (email: string, password: string, metadata: { firstName: string; lastName: string; phone?: string; address?: string }) => Promise<{ error: AuthError | null; data: { user: User | null; session: Session | null } | null }>;
  signOut: () => Promise<{ error: AuthError | null }>;
  resetPassword: (email: string) => Promise<{ error: AuthError | null }>;
  updatePassword: (password: string) => Promise<{ error: AuthError | null }>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const extractProfile = useCallback((u: User | null): UserProfile | null => {
    if (!u) return null;
    const meta = u.user_metadata || {};
    const firstName = meta.first_name || meta.firstName || '';
    const lastName = meta.last_name || meta.lastName || '';
    const fullName = meta.full_name || (firstName && lastName ? `${firstName} ${lastName}` : firstName || u.email?.split('@')[0] || 'المستخدم');
    const phone = cleanPhone(meta.phone || u.phone || '');
    const address = meta.address || '';
    const email = u.email || '';

    return {
      firstName,
      lastName,
      fullName,
      phone,
      address,
      email,
    };
  }, []);

  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let isMounted = true;

    const initializeAuth = async () => {
      try {
        const { data: { session: initialSession } } = await supabase.auth.getSession();
        if (isMounted) {
          setSession(initialSession);
          setUser(initialSession?.user ?? null);
          setProfile(extractProfile(initialSession?.user ?? null));
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching initial auth session:', err);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    initializeAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        if (isMounted) {
          setSession(currentSession);
          setUser(currentSession?.user ?? null);
          setProfile(extractProfile(currentSession?.user ?? null));
          setLoading(false);
        }
      }
    );

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, extractProfile]);

  const signIn = async (email: string, password: string) => {
    try {
      const result = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      return { error: result.error, data: result.data };
    } catch (err: any) {
      return { error: err as AuthError, data: null };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    metadata: { firstName: string; lastName: string; phone?: string; address?: string }
  ) => {
    try {
      const result = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            first_name: metadata.firstName.trim(),
            last_name: metadata.lastName.trim(),
            full_name: `${metadata.firstName.trim()} ${metadata.lastName.trim()}`.trim(),
            phone: metadata.phone?.trim() || '',
            address: metadata.address?.trim() || '',
          },
          emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
        },
      });
      return { error: result.error, data: result.data };
    } catch (err: any) {
      return { error: err as AuthError, data: null };
    }
  };

  const signOut = async () => {
    try {
      const result = await supabase.auth.signOut();
      setUser(null);
      setSession(null);
      setProfile(null);
      return { error: result.error };
    } catch (err: any) {
      return { error: err as AuthError };
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const result = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/reset-password` : undefined,
      });
      return { error: result.error };
    } catch (err: any) {
      return { error: err as AuthError };
    }
  };

  const updatePassword = async (password: string) => {
    try {
      const result = await supabase.auth.updateUser({ password });
      return { error: result.error };
    } catch (err: any) {
      return { error: err as AuthError };
    }
  };

  const refreshSession = async () => {
    try {
      const { data: { session: refreshedSession } } = await supabase.auth.getSession();
      setSession(refreshedSession);
      setUser(refreshedSession?.user ?? null);
      setProfile(extractProfile(refreshedSession?.user ?? null));
    } catch (err) {
      console.error('Error refreshing session:', err);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        signIn,
        signUp,
        signOut,
        resetPassword,
        updatePassword,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
