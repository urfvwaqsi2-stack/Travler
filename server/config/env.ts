import dotenv from 'dotenv';

if (!process.env.VITEST) {
  dotenv.config();
}

export const env = {
  port: Number(process.env.PORT || 4000),
  nodeEnv: process.env.NODE_ENV || 'development',
  appUrl: (process.env.APP_URL || 'http://localhost:5173').replace(/\/$/, ''),
  apiPublicUrl: (process.env.API_PUBLIC_URL || 'http://localhost:4000').replace(/\/$/, ''),

  supabaseUrl: process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '',
  supabaseServiceRoleKey: process.env.SUPABASE_SERVICE_ROLE_KEY || '',

  duffelApiToken: process.env.DUFFEL_API_TOKEN || '',
  duffelBaseUrl: (process.env.DUFFEL_API_BASE_URL || 'https://api.duffel.com').replace(/\/$/, ''),

  amadeusClientId: process.env.AMADEUS_CLIENT_ID || '',
  amadeusClientSecret: process.env.AMADEUS_CLIENT_SECRET || '',
  amadeusBaseUrl: (process.env.AMADEUS_BASE_URL || 'https://test.api.amadeus.com').replace(/\/$/, ''),

  payfastMerchantId: process.env.PAYFAST_MERCHANT_ID || '',
  payfastMerchantKey: process.env.PAYFAST_MERCHANT_KEY || '',
  payfastPassphrase: process.env.PAYFAST_PASSPHRASE || '',
  payfastSandbox: (process.env.PAYFAST_SANDBOX || 'true').toLowerCase() !== 'false',

  openRouteServiceApiKey: process.env.OPENROUTESERVICE_API_KEY || '',

  allowedLoginEmails: (process.env.ALLOWED_LOGIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean),

  ownerEmail: (process.env.OWNER_EMAIL || '').trim().toLowerCase(),
  ownerPasswordHash: process.env.OWNER_PASSWORD_HASH || '',
  authSessionSecret: process.env.AUTH_SESSION_SECRET || '',
  resendApiKey: process.env.RESEND_API_KEY || '',
  authFromEmail: process.env.AUTH_FROM_EMAIL || 'TripWise Auth <onboarding@resend.dev>',
  smtpUser: (process.env.SMTP_USER || '').trim(),
  smtpPass: process.env.SMTP_PASS || '',
  smtpHost: process.env.SMTP_HOST || ((process.env.SMTP_USER || '').trim() ? 'smtp.gmail.com' : ''),
  smtpPort: Number(process.env.SMTP_PORT || 587),
  smtpSecure:
    (process.env.SMTP_SECURE || '').toLowerCase() === 'true' ||
    Number(process.env.SMTP_PORT || 587) === 465,
  smtpFrom: process.env.SMTP_FROM || process.env.AUTH_FROM_EMAIL || '',
};

export function getProviderStatus() {
  return {
    supabaseConfigured: Boolean(env.supabaseUrl && env.supabaseAnonKey && env.supabaseServiceRoleKey),
    duffelConfigured: Boolean(env.duffelApiToken),
    amadeusConfigured: Boolean(env.amadeusClientId && env.amadeusClientSecret),
    payfastConfigured: Boolean(env.payfastMerchantId && env.payfastMerchantKey),
    routingConfigured: Boolean(env.openRouteServiceApiKey),
  };
}
