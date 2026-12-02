import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

export interface LocalAuthUserRecord {
  id: string;
  email: string;
  fullName: string;
  passwordHash: string;
  role: 'user' | 'admin';
  verified: boolean;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  email: string;
  role: 'user' | 'admin';
  fullName: string;
}

interface PendingOtpChallenge {
  email: string;
  purpose: 'register' | 'login';
  otpHash: string;
  expiresAt: number;
  attemptsLeft: number;
  lastSentAt: number;
}

export const OTP_EXPIRY_SECONDS = 5 * 60; // 5 minutes
export const OTP_RESEND_COOLDOWN_SECONDS = 60; // 60 seconds

const DATA_DIR = path.resolve(process.cwd(), '.data');
const USERS_FILE = path.join(DATA_DIR, 'auth-users.json');
const OTP_FILE = path.join(DATA_DIR, 'otp-challenges.json');

const memoryUsers = new Map<string, LocalAuthUserRecord>();
const otpStore = new Map<string, PendingOtpChallenge>();

function isTestEnv(): boolean {
  return Boolean(process.env.VITEST);
}

function isProductionEnv(): boolean {
  return env.nodeEnv === 'production';
}

function readDiskOtps(): Map<string, PendingOtpChallenge> {
  if (isTestEnv()) {
    return otpStore;
  }
  try {
    if (!fs.existsSync(OTP_FILE)) return new Map<string, PendingOtpChallenge>();
    const raw = fs.readFileSync(OTP_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Record<string, PendingOtpChallenge>;
    const map = new Map<string, PendingOtpChallenge>();
    const now = Date.now();
    for (const [k, v] of Object.entries(parsed || {})) {
      if (v && typeof v.expiresAt === 'number' && v.expiresAt > now) {
        map.set(k, v);
      }
    }
    return map;
  } catch {
    return new Map<string, PendingOtpChallenge>();
  }
}

function writeDiskOtps(map: Map<string, PendingOtpChallenge>): void {
  if (isTestEnv()) {
    return;
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const obj: Record<string, PendingOtpChallenge> = {};
  const now = Date.now();
  for (const [k, v] of map.entries()) {
    if (v.expiresAt > now) {
      obj[k] = v;
    }
  }
  fs.writeFileSync(OTP_FILE, JSON.stringify(obj, null, 2), 'utf8');
}

function readDiskUsers(): LocalAuthUserRecord[] {
  if (isTestEnv()) {
    return Array.from(memoryUsers.values());
  }
  try {
    if (!fs.existsSync(USERS_FILE)) return [];
    const raw = fs.readFileSync(USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalAuthUserRecord[]) : [];
  } catch {
    return [];
  }
}

function writeDiskUsers(users: LocalAuthUserRecord[]): void {
  if (isTestEnv()) {
    memoryUsers.clear();
    for (const u of users) memoryUsers.set(u.email.toLowerCase(), u);
    return;
  }
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

export function clearTestAuthStore(): void {
  if (isTestEnv()) {
    memoryUsers.clear();
    otpStore.clear();
  }
}

export function isLocalAuthConfigured(): boolean {
  return Boolean(env.authSessionSecret);
}

export function isOwnerAuthConfigured(): boolean {
  return Boolean(env.authSessionSecret);
}

export function hashOwnerPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') {
    return false;
  }
  const [, salt, storedHex] = parts;
  if (!salt || !storedHex) return false;

  const expectedBuf = Buffer.from(storedHex, 'hex');
  const actualBuf = crypto.scryptSync(password, salt, expectedBuf.length);
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

export function findLocalUserByEmail(email: string): LocalAuthUserRecord | null {
  const normalized = email.trim().toLowerCase();
  const users = readDiskUsers();
  const existing = users.find((u) => u.email.toLowerCase() === normalized);
  if (existing) return existing;

  if (env.ownerEmail && env.ownerPasswordHash && normalized === env.ownerEmail.toLowerCase()) {
    return {
      id: 'owner-admin',
      email: env.ownerEmail.toLowerCase(),
      fullName: 'TripWise Owner',
      passwordHash: env.ownerPasswordHash,
      role: 'admin',
      verified: true,
      createdAt: new Date(0).toISOString(),
    };
  }
  return null;
}

export function upsertLocalUser(user: LocalAuthUserRecord): LocalAuthUserRecord {
  const users = readDiskUsers();
  const normalized = user.email.trim().toLowerCase();
  const idx = users.findIndex((u) => u.email.toLowerCase() === normalized);
  const record = { ...user, email: normalized };
  if (idx >= 0) {
    users[idx] = record;
  } else {
    users.push(record);
  }
  writeDiskUsers(users);
  return record;
}

export function verifyUserCredentials(email: string, password: string): LocalAuthUserRecord | null {
  const user = findLocalUserByEmail(email);
  if (!user) return null;
  if (!verifyPasswordHash(password, user.passwordHash)) return null;
  return user;
}

export function verifyOwnerCredentials(email: string, password: string): boolean {
  const user = verifyUserCredentials(email, password);
  return Boolean(user && user.role === 'admin');
}

function hashOtp(email: string, purpose: 'register' | 'login', otp: string): string {
  if (isProductionEnv() && !env.authSessionSecret) {
    throw new Error('AUTH_SESSION_SECRET must be set in production.');
  }
  return crypto
    .createHmac('sha256', env.authSessionSecret || 'tripwise-dev-otp-secret')
    .update(`${email.trim().toLowerCase()}:${purpose}:${otp}`)
    .digest('hex');
}

export function getResendCooldownRemainingSeconds(
  email: string,
  purpose: 'register' | 'login',
  nowMs: number = Date.now(),
): number {
  const store = readDiskOtps();
  const key = `${email.trim().toLowerCase()}:${purpose}`;
  const existing = store.get(key);
  if (!existing || !existing.lastSentAt) return 0;
  const elapsedSec = (nowMs - existing.lastSentAt) / 1000;
  if (elapsedSec >= OTP_RESEND_COOLDOWN_SECONDS) return 0;
  return Math.ceil(OTP_RESEND_COOLDOWN_SECONDS - elapsedSec);
}

export function createOtpChallenge(email: string, purpose: 'register' | 'login'): {
  otp: string;
  challengeToken: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
} {
  const normalized = email.trim().toLowerCase();
  const otp = String(crypto.randomInt(100000, 1000000));
  const nowMs = Date.now();
  const expiresAt = nowMs + OTP_EXPIRY_SECONDS * 1000;

  const store = readDiskOtps();
  store.set(`${normalized}:${purpose}`, {
    email: normalized,
    purpose,
    otpHash: hashOtp(normalized, purpose, otp),
    expiresAt,
    attemptsLeft: 5,
    lastSentAt: nowMs,
  });
  writeDiskOtps(store);

  const payload = Buffer.from(
    JSON.stringify({ email: normalized, purpose, exp: Math.floor(expiresAt / 1000) }),
    'utf8',
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.authSessionSecret)
    .update(`challenge:${payload}`)
    .digest('base64url');

  return {
    otp,
    challengeToken: `${payload}.${sig}`,
    expiresInSeconds: OTP_EXPIRY_SECONDS,
    resendCooldownSeconds: OTP_RESEND_COOLDOWN_SECONDS,
  };
}

export function verifyChallengeToken(
  challengeToken: string | undefined,
  email: string,
  purpose: 'register' | 'login',
): boolean {
  if (!challengeToken || !env.authSessionSecret) return false;
  const parts = challengeToken.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sig] = parts;
  if (!payloadB64 || !sig) return false;

  const expectedSig = crypto
    .createHmac('sha256', env.authSessionSecret)
    .update(`challenge:${payloadB64}`)
    .digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      email: string;
      purpose: string;
      exp: number;
    };
    const nowSec = Math.floor(Date.now() / 1000);
    return (
      parsed.email === email.trim().toLowerCase() &&
      parsed.purpose === purpose &&
      parsed.exp > nowSec
    );
  } catch {
    return false;
  }
}

export function verifyOtpCode(
  email: string,
  purpose: 'register' | 'login',
  otp: string,
): { ok: true } | { ok: false; error: string } {
  const normalized = email.trim().toLowerCase();
  const key = `${normalized}:${purpose}`;
  const store = readDiskOtps();
  const challenge = store.get(key);

  if (!challenge) {
    return { ok: false, error: 'No active OTP challenge found. Request a new OTP code.' };
  }
  if (Date.now() > challenge.expiresAt) {
    store.delete(key);
    writeDiskOtps(store);
    return { ok: false, error: 'This OTP code has expired (5-minute limit). Please request a new code.' };
  }
  if (challenge.attemptsLeft <= 0) {
    store.delete(key);
    writeDiskOtps(store);
    return { ok: false, error: 'Too many invalid OTP attempts. Please sign in again.' };
  }

  const candidateHash = hashOtp(normalized, purpose, otp.trim());
  const a = Buffer.from(candidateHash, 'hex');
  const b = Buffer.from(challenge.otpHash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    challenge.attemptsLeft -= 1;
    if (challenge.attemptsLeft <= 0) {
      store.delete(key);
      writeDiskOtps(store);
      return { ok: false, error: 'Invalid OTP code. Maximum attempts reached; request a new OTP.' };
    }
    store.set(key, challenge);
    writeDiskOtps(store);
    return {
      ok: false,
      error: `Invalid OTP code. ${challenge.attemptsLeft} attempt(s) remaining.`,
    };
  }

  store.delete(key);
  writeDiskOtps(store);
  return { ok: true };
}

function buildOtpEmailHtml(otp: string, purpose: 'register' | 'login'): string {
  const actionLabel = purpose === 'register' ? 'account registration' : 'sign-in';
  return `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;border:1px solid #D6E2F5;border-radius:12px;overflow:hidden">
    <div style="background:#003580;color:#ffffff;padding:20px 24px">
      <h2 style="margin:0;font-size:20px;letter-spacing:0.5px">TripWise Pakistan — Email OTP</h2>
      <p style="margin:4px 0 0;font-size:12px;color:#FEBB02">Verified National Travel Portal</p>
    </div>
    <div style="padding:24px;background:#ffffff;color:#1A1A1A">
      <p style="margin-top:0;font-size:14px">Use the 6-digit OTP code below to verify your ${actionLabel}:</p>
      <div style="margin:18px 0;padding:14px;background:#EBF3FF;border:1px solid #8DBCF5;border-radius:10px;text-align:center;font-size:30px;font-weight:bold;letter-spacing:8px;color:#003580">
        ${otp}
      </div>
      <p style="margin-bottom:0;color:#475569;font-size:12px">This OTP expires in 5 minutes. Never share this code with anyone.</p>
    </div>
  </div>`;
}

export async function dispatchOtpEmail(params: {
  email: string;
  otp: string;
  purpose: 'register' | 'login';
}): Promise<{
  delivered: boolean;
  deliveryMode: 'smtp' | 'resend' | 'development_preview';
  devOtpPreview?: string;
  deliveryWarning?: string;
}> {
  const subject =
    params.purpose === 'register'
      ? 'TripWise Email Verification OTP'
      : 'TripWise Login Verification OTP';
  const html = buildOtpEmailHtml(params.otp, params.purpose);
  const text = `Your TripWise 6-digit OTP code is: ${params.otp} (expires in 5 minutes).`;

  // Priority 1: Gmail / SMTP via SMTP_USER & SMTP_PASS (sends directly to user's email)
  if (env.smtpUser && env.smtpPass) {
    const smtpHost = env.smtpHost || 'smtp.gmail.com';
    try {
      const transporter = nodemailer.createTransport({
        ...(smtpHost === 'smtp.gmail.com' ? { service: 'gmail' } : {}),
        host: smtpHost,
        port: env.smtpPort,
        secure: env.smtpSecure,
        auth: {
          user: env.smtpUser,
          pass: env.smtpPass,
        },
      });
      await transporter.sendMail({
        from: env.smtpFrom || `TripWise Pakistan <${env.smtpUser}>`,
        to: params.email,
        subject,
        text,
        html,
      });
      return { delivered: true, deliveryMode: 'smtp' };
    } catch (err) {
      if (isProductionEnv()) {
        throw new Error('Failed to send OTP email via Gmail SMTP. Check server SMTP configuration.');
      }
      const detail = err instanceof Error ? err.message : 'SMTP delivery error';
      console.warn(`[TripWise SMTP Warning] ${detail}`);
      console.info(
        `[TripWise OTP Preview] ${params.purpose.toUpperCase()} code for ${params.email}: ${params.otp}`,
      );
      return {
        delivered: false,
        deliveryMode: 'development_preview',
        devOtpPreview: params.otp,
        deliveryWarning:
          'Development testing mode: Gmail SMTP rejected delivery. Ensure SMTP_USER and a valid 16-character Gmail App Password in SMTP_PASS are set in .env.',
      };
    }
  }

  // Priority 2: Resend API (requires verified domain to send to external recipient emails)
  if (env.resendApiKey) {
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.authFromEmail,
        to: [params.email],
        subject,
        html,
      }),
    });

    if (resp.ok) {
      return { delivered: true, deliveryMode: 'resend' };
    }

    if (isProductionEnv()) {
      throw new Error(`Failed to send OTP email (${resp.status}).`);
    }
    const errBody = await resp.text().catch(() => '');
    console.warn(`[TripWise Resend Warning] (${resp.status}): ${errBody}`);
    return {
      delivered: false,
      deliveryMode: 'development_preview',
      devOtpPreview: params.otp,
      deliveryWarning:
        'Development testing mode: Resend sandbox cannot email external addresses without a verified domain. Set SMTP_USER and SMTP_PASS (Gmail App Password) in .env.',
    };
  }

  // Production NEVER exposes OTP or allows missing email transport
  if (isProductionEnv()) {
    throw new Error('OTP email delivery requires SMTP_USER and SMTP_PASS in production.');
  }

  // Development testing mode only: separate from production and never runs in NODE_ENV=production
  console.info(
    `[TripWise OTP Preview] ${params.purpose.toUpperCase()} code for ${params.email}: ${params.otp}`,
  );
  return {
    delivered: false,
    deliveryMode: 'development_preview',
    devOtpPreview: params.otp,
    deliveryWarning:
      'Development testing mode: SMTP_PASS is empty in .env. Add your Gmail App Password to send real OTP emails to user inboxes.',
  };
}

interface TokenPayload {
  sub: string;
  email: string;
  role: 'user' | 'admin';
  fullName: string;
  iat: number;
  exp: number;
}

export function signSessionToken(user: SessionUser, ttlSeconds = 60 * 60 * 24): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const payload: TokenPayload = {
    sub: user.id,
    email: user.email.trim().toLowerCase(),
    role: user.role,
    fullName: user.fullName,
    iat: nowSec,
    exp: nowSec + ttlSeconds,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', env.authSessionSecret)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function signOwnerSessionToken(email: string, ttlSeconds = 60 * 60 * 24): string {
  return signSessionToken({
    id: 'owner-admin',
    email,
    role: 'admin',
    fullName: 'TripWise Owner',
  }, ttlSeconds);
}

export function verifyOwnerSessionToken(token: string): SessionUser | null {
  if (!isLocalAuthConfigured() || !token) return null;

  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, sig] = parts;
  if (!encodedPayload || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', env.authSessionSecret)
    .update(encodedPayload)
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8'),
    ) as TokenPayload;
    const nowSec = Math.floor(Date.now() / 1000);
    if (!payload.email || payload.exp <= nowSec) return null;

    return {
      id: payload.sub || 'local-user',
      email: payload.email,
      role: payload.role === 'admin' ? 'admin' : 'user',
      fullName: payload.fullName || payload.email,
    };
  } catch {
    return null;
  }
}

export function extractSessionTokenFromCookies(cookieHeader?: string): string | null {
  if (!cookieHeader) return null;
  const pairs = cookieHeader.split(';');
  for (const part of pairs) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === 'roamora_session') {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return null;
}
