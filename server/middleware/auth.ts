import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import {
  extractSessionTokenFromCookies,
  isOwnerAuthConfigured,
  verifyOwnerSessionToken,
} from '../lib/ownerAuth.js';
import { getSupabaseAdmin, getSupabaseAuthVerifier } from '../lib/supabaseAdmin.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  role: 'user' | 'admin';
  fullName?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ')
    ? authHeader.slice('Bearer '.length).trim()
    : '';
  const cookieToken = extractSessionTokenFromCookies(req.headers.cookie);
  const token = bearerToken || cookieToken;

  if (!token) {
    res.status(401).json({ error: 'Authentication required. Please log in with your email and password.' });
    return;
  }

  if (isOwnerAuthConfigured()) {
    const ownerUser = verifyOwnerSessionToken(token);
    if (ownerUser) {
      req.user = {
        id: ownerUser.id,
        email: ownerUser.email,
        role: ownerUser.role,
        fullName: ownerUser.fullName,
      };
      next();
      return;
    }
  }

  const verifier = getSupabaseAuthVerifier();
  const admin = getSupabaseAdmin();
  if (!verifier || !admin) {
    if (isOwnerAuthConfigured()) {
      res.status(401).json({
        error: 'Invalid or expired authentication session. Please log in again.',
      });
      return;
    }
    res.status(503).json({
      error: 'Supabase authentication is not configured on the server.',
      configured: false,
      requiredEnv: ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'],
    });
    return;
  }

  try {
    const { data, error } = await verifier.auth.getUser(token);
    if (error || !data?.user || !data.user.email || data.user.is_anonymous) {
      res.status(401).json({
        error: 'Valid email and password authentication is required to access TripWise.',
      });
      return;
    }

    if (
      env.allowedLoginEmails.length > 0 &&
      !env.allowedLoginEmails.includes(data.user.email.toLowerCase())
    ) {
      res.status(403).json({
        error: 'Access is restricted to authorized account email addresses.',
      });
      return;
    }

    const { data: profile } = await admin
      .from('profiles')
      .select('role, full_name, is_active')
      .eq('id', data.user.id)
      .maybeSingle();

    if (profile && profile.is_active === false) {
      res.status(403).json({ error: 'Your account has been deactivated. Contact support.' });
      return;
    }

    req.user = {
      id: data.user.id,
      email: data.user.email || '',
      role: profile?.role === 'admin' ? 'admin' : 'user',
      fullName: profile?.full_name || undefined,
    };
    next();
  } catch (err) {
    console.error('[AuthMiddleware] Failed to verify token:', err);
    res.status(500).json({ error: 'Failed to verify authentication session.' });
  }
}

export async function optionalAuth(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  const verifier = getSupabaseAuthVerifier();
  const admin = getSupabaseAdmin();
  if (!token || !verifier || !admin) {
    next();
    return;
  }

  try {
    const { data } = await verifier.auth.getUser(token);
    if (data?.user) {
      const { data: profile } = await admin
        .from('profiles')
        .select('role, full_name, is_active')
        .eq('id', data.user.id)
        .maybeSingle();

      if (!profile || profile.is_active !== false) {
        req.user = {
          id: data.user.id,
          email: data.user.email || '',
          role: profile?.role === 'admin' ? 'admin' : 'user',
          fullName: profile?.full_name || undefined,
        };
      }
    }
  } catch {
    // Ignore optional auth failures
  }
  next();
}

export function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): void {
  if (!req.user) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  if (req.user.role !== 'admin') {
    res.status(403).json({ error: 'Administrator privileges required.' });
    return;
  }
  next();
}
