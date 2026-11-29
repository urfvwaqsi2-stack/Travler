import dotenv from 'dotenv';

dotenv.config();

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
