import crypto from 'crypto';
import { env } from '../config/env.js';
import { ProviderNotConfiguredError } from '../middleware/errorHandler.js';

export function isPayFastConfigured(): boolean {
  return Boolean(env.payfastMerchantId && env.payfastMerchantKey);
}

export function assertPayFastConfigured(): void {
  if (!isPayFastConfigured()) {
    throw new ProviderNotConfiguredError(
      'payfast',
      ['PAYFAST_MERCHANT_ID', 'PAYFAST_MERCHANT_KEY'],
      'Real payment processing requires PayFast merchant credentials (PAYFAST_MERCHANT_ID and PAYFAST_MERCHANT_KEY). Configure them in .env to initiate checkout.',
    );
  }
}

export function getPayFastProcessUrl(): string {
  return env.payfastSandbox
    ? 'https://sandbox.payfast.co.za/eng/process'
    : 'https://www.payfast.co.za/eng/process';
}

export function getPayFastValidateUrl(): string {
  return env.payfastSandbox
    ? 'https://sandbox.payfast.co.za/eng/query/validate'
    : 'https://www.payfast.co.za/eng/query/validate';
}

function encodePayFastValue(value: string): string {
  return encodeURIComponent(value.trim()).replace(/%20/g, '+');
}

/**
 * Generates an MD5 signature per PayFast Custom Integration specification.
 */
export function generatePayFastSignature(
  data: Record<string, string | number | undefined | null>,
  passphrase = env.payfastPassphrase,
  orderedKeys?: string[],
): string {
  const keys = orderedKeys ?? Object.keys(data);
  const pairs: string[] = [];

  for (const key of keys) {
    if (key === 'signature') continue;
    const raw = data[key];
    if (raw === undefined || raw === null) continue;
    const str = String(raw).trim();
    if (str === '') continue;
    pairs.push(`${key}=${encodePayFastValue(str)}`);
  }

  let paramString = pairs.join('&');
  if (passphrase && passphrase.trim() !== '') {
    paramString += `&passphrase=${encodePayFastValue(passphrase)}`;
  }

  return crypto.createHash('md5').update(paramString).digest('hex');
}

export function verifyPayFastSignature(
  payload: Record<string, string | undefined>,
  passphrase = env.payfastPassphrase,
): boolean {
  const incomingSignature = (payload.signature || '').trim().toLowerCase();
  if (!incomingSignature || incomingSignature.length !== 32) {
    return false;
  }

  // PayFast ITN signs parameters in the exact order received, excluding signature
  const expected = generatePayFastSignature(payload, passphrase, Object.keys(payload)).toLowerCase();
  const a = Buffer.from(incomingSignature, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function buildPayFastCheckoutForm(params: {
  merchantPaymentId: string;
  amount: number;
  itemName: string;
  itemDescription?: string;
  customerEmail: string;
  customerFirstName?: string;
  paymentRecordId: string;
}): {
  actionUrl: string;
  fields: Record<string, string>;
} {
  assertPayFastConfigured();

  // Official PayFast field ordering
  const fields: Record<string, string> = {
    merchant_id: env.payfastMerchantId,
    merchant_key: env.payfastMerchantKey,
    return_url: `${env.appUrl}/payment/success?paymentId=${encodeURIComponent(params.paymentRecordId)}`,
    cancel_url: `${env.appUrl}/payment/cancel?paymentId=${encodeURIComponent(params.paymentRecordId)}`,
    notify_url: `${env.apiPublicUrl}/api/payments/payfast/notify`,
    name_first: (params.customerFirstName || 'Traveler').slice(0, 100),
    email_address: params.customerEmail.slice(0, 100),
    m_payment_id: params.merchantPaymentId,
    amount: params.amount.toFixed(2),
    item_name: params.itemName.slice(0, 100),
  };

  if (params.itemDescription) {
    fields.item_description = params.itemDescription.slice(0, 255);
  }

  const signature = generatePayFastSignature(fields, env.payfastPassphrase);

  return {
    actionUrl: getPayFastProcessUrl(),
    fields: {
      ...fields,
      signature,
    },
  };
}

export async function confirmPayFastItnWithGateway(
  payload: Record<string, string>,
): Promise<boolean> {
  const body = new URLSearchParams(
    Object.entries(payload).filter(([k]) => k !== 'signature'),
  ).toString();

  const resp = await fetch(getPayFastValidateUrl(), {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  if (!resp.ok) return false;
  const text = (await resp.text()).trim().toUpperCase();
  return text === 'VALID';
}
