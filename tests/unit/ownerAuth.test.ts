import nodemailer from 'nodemailer';
import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createApp } from '../../server/app';
import { env } from '../../server/config/env';
import { clearTestAuthStore, hashOwnerPassword } from '../../server/lib/ownerAuth';

describe('Multi-User Email + Password + OTP Authentication', () => {
  const original = {
    nodeEnv: env.nodeEnv,
    ownerEmail: env.ownerEmail,
    ownerPasswordHash: env.ownerPasswordHash,
    authSessionSecret: env.authSessionSecret,
    allowedLoginEmails: env.allowedLoginEmails,
    smtpHost: env.smtpHost,
    smtpPort: env.smtpPort,
    smtpUser: env.smtpUser,
    smtpPass: env.smtpPass,
    smtpFrom: env.smtpFrom,
  };

  afterEach(() => {
    vi.useRealTimers();
    clearTestAuthStore();
    vi.restoreAllMocks();
    env.nodeEnv = original.nodeEnv;
    env.ownerEmail = original.ownerEmail;
    env.ownerPasswordHash = original.ownerPasswordHash;
    env.authSessionSecret = original.authSessionSecret;
    env.allowedLoginEmails = original.allowedLoginEmails;
    env.smtpHost = original.smtpHost;
    env.smtpPort = original.smtpPort;
    env.smtpUser = original.smtpUser;
    env.smtpPass = original.smtpPass;
    env.smtpFrom = original.smtpFrom;
  });

  it('allows any traveler to register with own email+password, verify via OTP, and log in via password+OTP', async () => {
    env.ownerEmail = 'travlerpk8@gmail.com';
    env.ownerPasswordHash = hashOwnerPassword('pak246istan');
    env.authSessionSecret = 'test-session-secret-0123456789abcdef';
    env.allowedLoginEmails = [];

    const app = createApp();

    // Public browsing open, but ticket booking & bookings require login
    const publicDest = await request(app).get('/api/destinations');
    expect(publicDest.status).toBe(200);

    const unauthBook = await request(app).post('/api/flights/book').send({});
    expect(unauthBook.status).toBe(401);

    const unauthBookings = await request(app).get('/api/bookings');
    expect(unauthBookings.status).toBe(401);

    // 1. Register a new user with their own email + password
    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Sara Khan',
      email: 'sara@example.com',
      password: 'SaraPassword123',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.otpRequired).toBe(true);
    expect(regRes.body.devOtpPreview).toMatch(/^\d{6}$/);

    // Wrong OTP rejected
    const badOtp = await request(app).post('/api/auth/verify-otp').send({
      email: 'sara@example.com',
      otp: '000000',
      purpose: 'register',
      challengeToken: regRes.body.challengeToken,
    });
    expect(badOtp.status).toBe(401);

    // Correct OTP activates account & issues session
    const verifyReg = await request(app).post('/api/auth/verify-otp').send({
      email: 'sara@example.com',
      otp: regRes.body.devOtpPreview,
      purpose: 'register',
      challengeToken: regRes.body.challengeToken,
    });
    expect(verifyReg.status).toBe(200);
    expect(verifyReg.body.authenticated).toBe(true);
    expect(verifyReg.body.user.email).toBe('sara@example.com');
    expect(verifyReg.body.user.role).toBe('user');

    // 2. Subsequent login requires BOTH password AND OTP
    const badPassLogin = await request(app).post('/api/auth/login').send({
      email: 'sara@example.com',
      password: 'wrong-password',
    });
    expect(badPassLogin.status).toBe(401);

    const okPassLogin = await request(app).post('/api/auth/login').send({
      email: 'sara@example.com',
      password: 'SaraPassword123',
    });
    expect(okPassLogin.status).toBe(200);
    expect(okPassLogin.body.otpRequired).toBe(true);
    expect(okPassLogin.body.devOtpPreview).toMatch(/^\d{6}$/);

    // Attempting OTP verification without valid password challenge fails
    const bypassAttempt = await request(app).post('/api/auth/verify-otp').send({
      email: 'sara@example.com',
      otp: okPassLogin.body.devOtpPreview,
      purpose: 'login',
      challengeToken: 'forged.token',
    });
    expect(bypassAttempt.status).toBe(401);

    // Valid OTP completes login and passes requireAuth on protected booking endpoints
    const okOtpLogin = await request(app).post('/api/auth/verify-otp').send({
      email: 'sara@example.com',
      otp: okPassLogin.body.devOtpPreview,
      purpose: 'login',
      challengeToken: okPassLogin.body.challengeToken,
    });
    expect(okOtpLogin.status).toBe(200);
    expect(okOtpLogin.body.authenticated).toBe(true);

    const authedBookings = await request(app)
      .get('/api/bookings')
      .set('Authorization', `Bearer ${okOtpLogin.body.token}`);
    expect(authedBookings.status).not.toBe(401);

    const authedBook = await request(app)
      .post('/api/flights/book')
      .set('Authorization', `Bearer ${okOtpLogin.body.token}`)
      .send({});
    expect(authedBook.status).not.toBe(401);
  });

  it('still supports owner password + OTP login', async () => {
    env.ownerEmail = 'travlerpk8@gmail.com';
    env.ownerPasswordHash = hashOwnerPassword('pak246istan');
    env.authSessionSecret = 'test-session-secret-0123456789abcdef';
    env.allowedLoginEmails = [];

    const app = createApp();
    const loginRes = await request(app).post('/api/auth/login').send({
      email: 'travlerpk8@gmail.com',
      password: 'pak246istan',
    });
    expect(loginRes.status).toBe(200);
    expect(loginRes.body.otpRequired).toBe(true);

    const verifyRes = await request(app).post('/api/auth/verify-otp').send({
      email: 'travlerpk8@gmail.com',
      otp: loginRes.body.devOtpPreview,
      purpose: 'login',
      challengeToken: loginRes.body.challengeToken,
    });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.user.role).toBe('admin');
  });

  it('dispatches registration OTP directly via SMTP to any desired external email when SMTP credentials are set', async () => {
    env.authSessionSecret = 'test-session-secret-0123456789abcdef';
    env.allowedLoginEmails = [];
    env.smtpHost = 'smtp.gmail.com';
    env.smtpPort = 587;
    env.smtpUser = 'travlerpk8@gmail.com';
    env.smtpPass = 'mock-gmail-app-password';

    const sendMailSpy = vi.fn(async () => ({ messageId: 'msg-123' }));
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail: sendMailSpy,
    } as never);

    const app = createApp();
    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Usman Tariq',
      email: 'urfvwaqsi2@gmail.com',
      password: 'StrongPassword123',
    });

    expect(regRes.status).toBe(201);
    expect(regRes.body.deliveryMode).toBe('smtp');
    expect(regRes.body.expiresInSeconds).toBe(300);
    expect(regRes.body.resendCooldownSeconds).toBe(60);
    expect(regRes.body.devOtpPreview).toBeUndefined();
    expect(sendMailSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'urfvwaqsi2@gmail.com',
        subject: 'TripWise Email Verification OTP',
      }),
    );
  });

  it('expires OTP after 5 minutes, enforces 60s resend cooldown, and hides OTP preview in production', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-02T10:00:00Z'));

    env.authSessionSecret = 'test-session-secret-0123456789abcdef';
    env.allowedLoginEmails = [];
    env.smtpUser = '';
    env.smtpPass = '';

    const app = createApp();
    const regRes = await request(app).post('/api/auth/register').send({
      fullName: 'Bilal Khan',
      email: 'bilal@example.com',
      password: 'StrongPassword123',
    });
    expect(regRes.status).toBe(201);
    expect(regRes.body.expiresInSeconds).toBe(300);
    const otp = regRes.body.devOtpPreview;

    // Immediate resend blocked by 60-second cooldown
    const earlyResend = await request(app).post('/api/auth/resend-otp').send({
      email: 'bilal@example.com',
      purpose: 'register',
      challengeToken: regRes.body.challengeToken,
    });
    expect(earlyResend.status).toBe(429);
    expect(earlyResend.body.retryAfterSeconds).toBeGreaterThan(0);

    // Advance 61 seconds -> resend allowed
    vi.advanceTimersByTime(61000);
    const okResend = await request(app).post('/api/auth/resend-otp').send({
      email: 'bilal@example.com',
      purpose: 'register',
      challengeToken: regRes.body.challengeToken,
    });
    expect(okResend.status).toBe(200);
    const freshOtp = okResend.body.devOtpPreview;
    expect(freshOtp).toMatch(/^\d{6}$/);

    // Advance 5 minutes + 1 second -> OTP expired
    vi.advanceTimersByTime(5 * 60 * 1000 + 1000);
    const expiredRes = await request(app).post('/api/auth/verify-otp').send({
      email: 'bilal@example.com',
      otp: freshOtp || otp,
      purpose: 'register',
      challengeToken: okResend.body.challengeToken,
    });
    expect(expiredRes.status).toBe(401);
    expect(expiredRes.body.error).toMatch(/expired/i);

    // Production mode never reveals devOtpPreview and enforces SMTP/Resend
    env.nodeEnv = 'production';
    env.smtpUser = 'travlerpk8@gmail.com';
    env.smtpPass = 'mock-app-pass';
    vi.spyOn(nodemailer, 'createTransport').mockReturnValue({
      sendMail: vi.fn(async () => ({ messageId: 'prod-1' })),
    } as never);

    const prodReg = await request(app).post('/api/auth/register').send({
      fullName: 'Prod User',
      email: 'prod@example.com',
      password: 'StrongPassword123',
    });
    expect(prodReg.status).toBe(201);
    expect(prodReg.body.devOtpPreview).toBeUndefined();
    expect(prodReg.body.deliveryWarning).toBeUndefined();
  });
});
