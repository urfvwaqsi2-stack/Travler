import crypto from 'crypto';
import { Router } from 'express';
import {
  loginSchema,
  registerSchema,
  resendOtpSchema,
  verifyOtpSchema,
} from '../../shared/schemas.js';
import { env } from '../config/env.js';
import {
  createOtpChallenge,
  dispatchOtpEmail,
  extractSessionTokenFromCookies,
  findLocalUserByEmail,
  getResendCooldownRemainingSeconds,
  hashOwnerPassword,
  isLocalAuthConfigured,
  signSessionToken,
  upsertLocalUser,
  verifyChallengeToken,
  verifyOtpCode,
  verifyOwnerSessionToken,
  verifyUserCredentials,
} from '../lib/ownerAuth.js';
import { authRateLimiter } from '../middleware/rateLimit.js';

export const authRouter = Router();

function isEmailAllowedByPolicy(email: string): boolean {
  if (env.allowedLoginEmails.length === 0) return true;
  return env.allowedLoginEmails.includes(email.trim().toLowerCase());
}

authRouter.get('/session', (req, res) => {
  const localEnabled = isLocalAuthConfigured();
  const authHeader = req.headers.authorization;
  const bearer = authHeader?.startsWith('Bearer ') ? authHeader.slice('Bearer '.length).trim() : '';
  const cookieToken = extractSessionTokenFromCookies(req.headers.cookie);
  const token = bearer || cookieToken || '';

  if (localEnabled && token) {
    const sessionUser = verifyOwnerSessionToken(token);
    if (sessionUser) {
      res.json({
        ownerAuthEnabled: true,
        localAuthEnabled: true,
        authenticated: true,
        user: {
          id: sessionUser.id,
          email: sessionUser.email,
          role: sessionUser.role,
          full_name: sessionUser.fullName,
        },
      });
      return;
    }
  }

  res.json({
    ownerAuthEnabled: localEnabled,
    localAuthEnabled: localEnabled,
    authenticated: false,
    user: null,
  });
});

authRouter.post('/register', authRateLimiter, async (req, res, next) => {
  try {
    if (!isLocalAuthConfigured()) {
      res.status(503).json({
        error: 'Server authentication is not configured.',
        configured: false,
      });
      return;
    }

    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Valid name, email, and password are required.',
      });
      return;
    }

    const email = parsed.data.email.trim().toLowerCase();
    if (!isEmailAllowedByPolicy(email)) {
      res.status(403).json({ error: 'Registration is restricted for this email address.' });
      return;
    }

    const existing = findLocalUserByEmail(email);
    if (existing && existing.verified) {
      res.status(409).json({
        error: 'An account with this email already exists. Please sign in.',
      });
      return;
    }

    upsertLocalUser({
      id: existing?.id || `user-${crypto.randomUUID()}`,
      email,
      fullName: parsed.data.fullName,
      passwordHash: hashOwnerPassword(parsed.data.password),
      role: existing?.role || 'user',
      verified: false,
      createdAt: existing?.createdAt || new Date().toISOString(),
    });

    const challenge = createOtpChallenge(email, 'register');
    const delivery = await dispatchOtpEmail({
      email,
      otp: challenge.otp,
      purpose: 'register',
    });

    const isProd = env.nodeEnv === 'production';
    res.status(201).json({
      otpRequired: true,
      purpose: 'register',
      email,
      challengeToken: challenge.challengeToken,
      expiresInSeconds: challenge.expiresInSeconds,
      resendCooldownSeconds: challenge.resendCooldownSeconds,
      deliveryMode: delivery.deliveryMode,
      devOtpPreview: isProd ? undefined : delivery.devOtpPreview,
      deliveryWarning: isProd ? undefined : delivery.deliveryWarning,
      message:
        delivery.deliveryMode === 'smtp' || delivery.deliveryMode === 'resend'
          ? `We sent a 6-digit verification OTP to ${email}'s email inbox (expires in 5 minutes).`
          : `Development mode: 6-digit OTP issued for ${email} (expires in 5 minutes).`,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', authRateLimiter, async (req, res, next) => {
  try {
    if (!isLocalAuthConfigured()) {
      res.status(503).json({
        error: 'Server authentication is not configured.',
        configured: false,
      });
      return;
    }

    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: parsed.error.issues[0]?.message || 'Valid email and password are required.',
      });
      return;
    }

    const email = parsed.data.email.trim().toLowerCase();
    if (!isEmailAllowedByPolicy(email)) {
      res.status(403).json({ error: 'Access is restricted for this email address.' });
      return;
    }

    const user = verifyUserCredentials(email, parsed.data.password);
    if (!user) {
      res.status(401).json({
        error: 'Invalid email or password. Access denied.',
      });
      return;
    }

    const purpose: 'register' | 'login' = user.verified ? 'login' : 'register';
    const challenge = createOtpChallenge(email, purpose);
    const delivery = await dispatchOtpEmail({
      email,
      otp: challenge.otp,
      purpose,
    });

    const isProd = env.nodeEnv === 'production';
    res.json({
      otpRequired: true,
      purpose,
      email,
      challengeToken: challenge.challengeToken,
      expiresInSeconds: challenge.expiresInSeconds,
      resendCooldownSeconds: challenge.resendCooldownSeconds,
      deliveryMode: delivery.deliveryMode,
      devOtpPreview: isProd ? undefined : delivery.devOtpPreview,
      deliveryWarning: isProd ? undefined : delivery.deliveryWarning,
      message:
        delivery.deliveryMode === 'smtp' || delivery.deliveryMode === 'resend'
          ? `Password verified. Enter the 6-digit OTP sent to ${email}'s email inbox (expires in 5 minutes).`
          : `Development mode: Password verified. Enter the 6-digit OTP below (expires in 5 minutes).`,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/verify-otp', authRateLimiter, (req, res) => {
  if (!isLocalAuthConfigured()) {
    res.status(503).json({ error: 'Server authentication is not configured.' });
    return;
  }

  const parsed = verifyOtpSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Valid email and 6-digit OTP are required.',
    });
    return;
  }

  const email = parsed.data.email.trim().toLowerCase();
  if (!isEmailAllowedByPolicy(email)) {
    res.status(403).json({ error: 'Access is restricted for this email address.' });
    return;
  }

  // Require signed challenge token so OTP cannot bypass password verification
  if (!verifyChallengeToken(parsed.data.challengeToken, email, parsed.data.purpose)) {
    res.status(401).json({
      error: 'Invalid or expired verification challenge. Please enter your email and password again.',
    });
    return;
  }

  const user = findLocalUserByEmail(email);
  if (!user) {
    res.status(404).json({ error: 'Account not found. Please register first.' });
    return;
  }

  const check = verifyOtpCode(email, parsed.data.purpose, parsed.data.otp);
  if (!check.ok) {
    res.status(401).json({ error: check.error });
    return;
  }

  const verifiedUser =
    user.verified || user.id === 'owner-admin'
      ? user
      : upsertLocalUser({ ...user, verified: true });

  const token = signSessionToken({
    id: verifiedUser.id,
    email: verifiedUser.email,
    role: verifiedUser.role,
    fullName: verifiedUser.fullName,
  });

  res.cookie('roamora_session', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.nodeEnv === 'production',
    maxAge: 24 * 60 * 60 * 1000,
    path: '/',
  });

  res.json({
    authenticated: true,
    token,
    user: {
      id: verifiedUser.id,
      email: verifiedUser.email,
      role: verifiedUser.role,
      full_name: verifiedUser.fullName,
    },
  });
});

authRouter.post('/resend-otp', authRateLimiter, async (req, res, next) => {
  try {
    if (!isLocalAuthConfigured()) {
      res.status(503).json({ error: 'Server authentication is not configured.' });
      return;
    }

    const parsed = resendOtpSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Valid email and OTP purpose are required.' });
      return;
    }

    const email = parsed.data.email.trim().toLowerCase();
    if (!verifyChallengeToken(parsed.data.challengeToken, email, parsed.data.purpose)) {
      res.status(401).json({
        error: 'Session challenge expired. Please submit your email and password again.',
      });
      return;
    }

    const cooldownRemaining = getResendCooldownRemainingSeconds(email, parsed.data.purpose);
    if (cooldownRemaining > 0) {
      res.status(429).json({
        error: `Please wait ${cooldownRemaining}s before requesting another OTP code.`,
        retryAfterSeconds: cooldownRemaining,
      });
      return;
    }

    const challenge = createOtpChallenge(email, parsed.data.purpose);
    const delivery = await dispatchOtpEmail({
      email,
      otp: challenge.otp,
      purpose: parsed.data.purpose,
    });

    const isProd = env.nodeEnv === 'production';
    res.json({
      otpRequired: true,
      purpose: parsed.data.purpose,
      email,
      challengeToken: challenge.challengeToken,
      expiresInSeconds: challenge.expiresInSeconds,
      resendCooldownSeconds: challenge.resendCooldownSeconds,
      deliveryMode: delivery.deliveryMode,
      devOtpPreview: isProd ? undefined : delivery.devOtpPreview,
      deliveryWarning: isProd ? undefined : delivery.deliveryWarning,
      message:
        delivery.deliveryMode === 'smtp' || delivery.deliveryMode === 'resend'
          ? `A fresh 6-digit OTP was sent to ${email}'s email inbox (expires in 5 minutes).`
          : `Development mode: A fresh 6-digit OTP was issued for ${email} (expires in 5 minutes).`,
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', (_req, res) => {
  res.clearCookie('roamora_session', { path: '/' });
  res.json({ ok: true });
});
