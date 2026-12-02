import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { loginSchema, registerSchema } from '../../shared/schemas';
import { OWNER_TOKEN_STORAGE_KEY } from '../lib/api';
import { isSupabaseFrontendConfigured, supabase } from '../lib/supabase';

const ALLOWED_LOGIN_EMAILS = (import.meta.env.VITE_ALLOWED_LOGIN_EMAIL || '')
  .split(',')
  .map((e: string) => e.trim().toLowerCase())
  .filter(Boolean);

export function isAllowedLoginEmail(email?: string | null): boolean {
  if (!email) return false;
  if (ALLOWED_LOGIN_EMAILS.length === 0) return true;
  return ALLOWED_LOGIN_EMAILS.includes(email.trim().toLowerCase());
}

export interface OtpChallengeState {
  email: string;
  purpose: 'register' | 'login';
  challengeToken?: string;
  deliveryMode?: 'smtp' | 'resend' | 'development_preview' | 'supabase';
  devOtpPreview?: string;
  deliveryWarning?: string;
  expiresInSeconds?: number;
  resendCooldownSeconds?: number;
  message?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  avatar_url: string;
  role: 'user' | 'admin';
  preferred_currency: 'USD' | 'EUR' | 'GBP' | 'ZAR';
  is_active: boolean;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  loading: boolean;
  isConfigured: boolean;
  signIn: (
    email: string,
    password: string,
  ) => Promise<{ error: string | null; otpChallenge?: OtpChallengeState }>;
  signUp: (
    email: string,
    password: string,
    fullName: string,
  ) => Promise<{
    error: string | null;
    needsVerification: boolean;
    otpChallenge?: OtpChallengeState;
  }>;
  verifyOtp: (params: {
    email: string;
    otp: string;
    purpose: 'register' | 'login';
    challengeToken?: string;
  }) => Promise<{ error: string | null }>;
  resendOtp: (params: {
    email: string;
    purpose: 'register' | 'login';
    challengeToken?: string;
  }) => Promise<{
    error: string | null;
    retryAfterSeconds?: number;
    otpChallenge?: OtpChallengeState;
  }>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function buildLocalAuthState(
  localUser: { id: string; email: string; role: 'user' | 'admin'; full_name?: string },
  token?: string,
) {
  const userObj = {
    id: localUser.id,
    email: localUser.email,
    is_anonymous: false,
  } as unknown as User;

  const sessionObj = {
    access_token: token || 'cookie-session',
    user: userObj,
  } as unknown as Session;

  const profileObj: UserProfile = {
    id: localUser.id,
    email: localUser.email,
    full_name: localUser.full_name || localUser.email,
    phone: '',
    avatar_url: '',
    role: localUser.role === 'admin' ? 'admin' : 'user',
    preferred_currency: 'USD',
    is_active: true,
  };

  return { userObj, sessionObj, profileObj };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [localAuthEnabled, setLocalAuthEnabled] = useState(false);

  const loadProfile = useCallback(async (userId: string) => {
    if (!supabase) return;
    const { data } = await supabase
      .from('profiles')
      .select('id, email, full_name, phone, avatar_url, role, preferred_currency, is_active')
      .eq('id', userId)
      .maybeSingle();
    if (data) {
      setProfile(data as UserProfile);
    } else {
      setProfile(null);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const init = async () => {
      try {
        const token = sessionStorage.getItem(OWNER_TOKEN_STORAGE_KEY);
        const resp = await fetch('/api/auth/session', {
          credentials: 'include',
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });
        if (resp.ok) {
          const data = (await resp.json()) as {
            ownerAuthEnabled?: boolean;
            localAuthEnabled?: boolean;
            authenticated?: boolean;
            user?: { id: string; email: string; role: 'user' | 'admin'; full_name?: string } | null;
          };
          if (!mounted) return;
          if (data.localAuthEnabled || data.ownerAuthEnabled) {
            setLocalAuthEnabled(true);
          }
          if (data.authenticated && data.user) {
            const state = buildLocalAuthState(data.user, token || undefined);
            setUser(state.userObj);
            setSession(state.sessionObj);
            setProfile(state.profileObj);
            setLoading(false);
            return;
          }
        }
      } catch {
        // Fallback to Supabase check
      }

      if (!supabase) {
        if (mounted) setLoading(false);
        return;
      }

      const applySession = async (nextSession: Session | null) => {
        const nextUser = nextSession?.user ?? null;
        const validEmailUser =
          Boolean(nextSession && nextUser && nextUser.email && !nextUser.is_anonymous) &&
          isAllowedLoginEmail(nextUser?.email);

        if (nextSession && !validEmailUser && supabase) {
          await supabase.auth.signOut();
          if (!mounted) return;
          setSession(null);
          setUser(null);
          setProfile(null);
          setLoading(false);
          return;
        }

        if (!mounted) return;
        setSession(nextSession);
        setUser(nextUser);
        if (nextUser) {
          await loadProfile(nextUser.id);
        } else {
          setProfile(null);
        }
        if (mounted) setLoading(false);
      };

      const { data } = await supabase.auth.getSession();
      await applySession(data.session);
    };

    init();

    if (!supabase) {
      return () => {
        mounted = false;
      };
    }

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      const nextUser = newSession?.user ?? null;
      const validEmailUser =
        Boolean(newSession && nextUser && nextUser.email && !nextUser.is_anonymous) &&
        isAllowedLoginEmail(nextUser?.email);
      if (newSession && !validEmailUser && supabase) {
        await supabase.auth.signOut();
        setSession(null);
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }
      setSession(newSession);
      setUser(nextUser);
      if (nextUser) {
        await loadProfile(nextUser.id);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signIn: AuthContextValue['signIn'] = async (email, password) => {
    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      return {
        error: parsed.error.issues[0]?.message || 'Valid email and password are required.',
      };
    }

    if (!isAllowedLoginEmail(parsed.data.email)) {
      return {
        error: 'Access is restricted for this email address.',
      };
    }

    if (localAuthEnabled || !supabase) {
      try {
        const resp = await fetch('/api/auth/login', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: parsed.data.email,
            password: parsed.data.password,
          }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          error?: string;
          otpRequired?: boolean;
          purpose?: 'register' | 'login';
          email?: string;
          challengeToken?: string;
          deliveryMode?: 'smtp' | 'resend' | 'development_preview';
          devOtpPreview?: string;
          deliveryWarning?: string;
          expiresInSeconds?: number;
          resendCooldownSeconds?: number;
          message?: string;
        };

        if (resp.ok && data.otpRequired && data.email && data.challengeToken) {
          setLocalAuthEnabled(true);
          return {
            error: null,
            otpChallenge: {
              email: data.email,
              purpose: data.purpose || 'login',
              challengeToken: data.challengeToken,
              deliveryMode: data.deliveryMode,
              devOtpPreview: import.meta.env.PROD ? undefined : data.devOtpPreview,
              deliveryWarning: import.meta.env.PROD ? undefined : data.deliveryWarning,
              expiresInSeconds: data.expiresInSeconds,
              resendCooldownSeconds: data.resendCooldownSeconds ?? 60,
              message: data.message,
            },
          };
        }

        if (resp.status !== 503 || !supabase) {
          return {
            error: data.error || 'Invalid email or password.',
          };
        }
      } catch {
        if (!supabase) {
          return { error: 'Unable to reach authentication server. Please try again.' };
        }
      }
    }

    if (!supabase) {
      return {
        error: 'Authentication is not configured. Configure .env to enable sign-in.',
      };
    }

    // Verify password first, then trigger email OTP confirmation before unlocking session
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error) {
      return { error: error.message };
    }
    if (!data.session || !data.user || !data.user.email || data.user.is_anonymous) {
      return { error: 'Valid email and password authentication is required to enter.' };
    }

    await supabase.auth.signOut();
    const { error: otpErr } = await supabase.auth.signInWithOtp({
      email: parsed.data.email,
      options: { shouldCreateUser: false },
    });
    if (otpErr) {
      return { error: otpErr.message };
    }

    return {
      error: null,
      otpChallenge: {
        email: parsed.data.email,
        purpose: 'login',
        deliveryMode: 'supabase',
        message: `Password verified. Enter the 6-digit OTP sent to ${parsed.data.email}.`,
      },
    };
  };

  const signUp: AuthContextValue['signUp'] = async (email, password, fullName) => {
    const parsed = registerSchema.safeParse({ fullName, email, password });
    if (!parsed.success) {
      return {
        error: parsed.error.issues[0]?.message || 'Please review your registration details.',
        needsVerification: false,
      };
    }

    if (!isAllowedLoginEmail(parsed.data.email)) {
      return {
        error: 'Registration is restricted for this email address.',
        needsVerification: false,
      };
    }

    if (localAuthEnabled || !supabase) {
      try {
        const resp = await fetch('/api/auth/register', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(parsed.data),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          error?: string;
          otpRequired?: boolean;
          email?: string;
          challengeToken?: string;
          deliveryMode?: 'smtp' | 'resend' | 'development_preview';
          devOtpPreview?: string;
          deliveryWarning?: string;
          expiresInSeconds?: number;
          resendCooldownSeconds?: number;
          message?: string;
        };

        if (resp.ok && data.otpRequired && data.email && data.challengeToken) {
          setLocalAuthEnabled(true);
          return {
            error: null,
            needsVerification: true,
            otpChallenge: {
              email: data.email,
              purpose: 'register',
              challengeToken: data.challengeToken,
              deliveryMode: data.deliveryMode,
              devOtpPreview: import.meta.env.PROD ? undefined : data.devOtpPreview,
              deliveryWarning: import.meta.env.PROD ? undefined : data.deliveryWarning,
              expiresInSeconds: data.expiresInSeconds,
              resendCooldownSeconds: data.resendCooldownSeconds ?? 60,
              message: data.message,
            },
          };
        }

        if (resp.status !== 503 || !supabase) {
          return {
            error: data.error || 'Unable to register account.',
            needsVerification: false,
          };
        }
      } catch {
        if (!supabase) {
          return {
            error: 'Unable to reach registration server. Please try again.',
            needsVerification: false,
          };
        }
      }
    }

    if (!supabase) {
      return {
        error: 'Authentication is not configured. Configure .env to enable registration.',
        needsVerification: false,
      };
    }

    const { error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { full_name: parsed.data.fullName },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) {
      return { error: error.message, needsVerification: false };
    }

    return {
      error: null,
      needsVerification: true,
      otpChallenge: {
        email: parsed.data.email,
        purpose: 'register',
        deliveryMode: 'supabase',
        message: `Enter the 6-digit verification OTP sent to ${parsed.data.email}.`,
      },
    };
  };

  const verifyOtp: AuthContextValue['verifyOtp'] = async ({
    email,
    otp,
    purpose,
    challengeToken,
  }) => {
    if (challengeToken || localAuthEnabled || !supabase) {
      try {
        const resp = await fetch('/api/auth/verify-otp', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, otp, purpose, challengeToken }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          error?: string;
          authenticated?: boolean;
          token?: string;
          user?: { id: string; email: string; role: 'user' | 'admin'; full_name?: string };
        };

        if (!resp.ok || !data.authenticated || !data.user || !data.token) {
          return { error: data.error || 'Invalid or expired OTP code.' };
        }

        try {
          sessionStorage.setItem(OWNER_TOKEN_STORAGE_KEY, data.token);
        } catch {
          // Cookie remains active
        }
        const state = buildLocalAuthState(data.user, data.token);
        setUser(state.userObj);
        setSession(state.sessionObj);
        setProfile(state.profileObj);
        return { error: null };
      } catch {
        return { error: 'Unable to verify OTP with server.' };
      }
    }

    if (!supabase) {
      return { error: 'Authentication service unavailable.' };
    }
    const { data, error } = await supabase.auth.verifyOtp({
      email,
      token: otp.trim(),
      type: purpose === 'register' ? 'signup' : 'email',
    });
    if (error) {
      return { error: error.message };
    }
    if (!data.session || !data.user) {
      return { error: 'OTP verification did not establish a valid session.' };
    }
    return { error: null };
  };

  const resendOtp: AuthContextValue['resendOtp'] = async ({
    email,
    purpose,
    challengeToken,
  }) => {
    if (challengeToken || localAuthEnabled || !supabase) {
      try {
        const resp = await fetch('/api/auth/resend-otp', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, purpose, challengeToken }),
        });
        const data = (await resp.json().catch(() => ({}))) as {
          error?: string;
          retryAfterSeconds?: number;
          challengeToken?: string;
          deliveryMode?: 'smtp' | 'resend' | 'development_preview';
          devOtpPreview?: string;
          deliveryWarning?: string;
          expiresInSeconds?: number;
          resendCooldownSeconds?: number;
          message?: string;
        };

        if (!resp.ok || !data.challengeToken) {
          return {
            error: data.error || 'Unable to resend OTP.',
            retryAfterSeconds: data.retryAfterSeconds,
          };
        }

        return {
          error: null,
          otpChallenge: {
            email,
            purpose,
            challengeToken: data.challengeToken,
            deliveryMode: data.deliveryMode,
            devOtpPreview: import.meta.env.PROD ? undefined : data.devOtpPreview,
            deliveryWarning: import.meta.env.PROD ? undefined : data.deliveryWarning,
            expiresInSeconds: data.expiresInSeconds,
            resendCooldownSeconds: data.resendCooldownSeconds ?? 60,
            message: data.message,
          },
        };
      } catch {
        return { error: 'Unable to resend OTP.' };
      }
    }

    if (!supabase) {
      return { error: 'Authentication service unavailable.' };
    }
    if (purpose === 'register') {
      const { error } = await supabase.auth.resend({ type: 'signup', email });
      return { error: error?.message ?? null };
    }
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { shouldCreateUser: false },
    });
    return { error: error?.message ?? null };
  };

  const signOut = async () => {
    try {
      sessionStorage.removeItem(OWNER_TOKEN_STORAGE_KEY);
    } catch {
      // Ignore
    }
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {
      // Ignore
    }
    if (supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user && supabase) {
      await loadProfile(user.id);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        profile,
        loading,
        isConfigured: isSupabaseFrontendConfigured || localAuthEnabled,
        signIn,
        signUp,
        verifyOtp,
        resendOtp,
        signOut,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
