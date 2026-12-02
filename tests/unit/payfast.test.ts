import { describe, expect, it } from 'vitest';
import {
  generatePayFastSignature,
  verifyPayFastSignature,
} from '../../server/services/payfast';

describe('PayFast Signature & Verification', () => {
  it('generates and verifies a valid PayFast MD5 signature with passphrase', () => {
    const payload = {
      m_payment_id: 'RM-12345678-abcd',
      pf_payment_id: '1089250',
      payment_status: 'COMPLETE',
      item_name: 'TripWise Flight JFK to CDG',
      amount_gross: '1250.00',
      amount_fee: '-28.75',
      amount_net: '1221.25',
    };

    const passphrase = 'roamora_test_passphrase';
    const sig = generatePayFastSignature(payload, passphrase);

    expect(sig).toHaveLength(32);
    expect(verifyPayFastSignature({ ...payload, signature: sig }, passphrase)).toBe(true);
  });

  it('rejects tampered payloads or invalid signatures', () => {
    const payload = {
      m_payment_id: 'RM-12345678-abcd',
      payment_status: 'COMPLETE',
      amount_gross: '1250.00',
    };
    const passphrase = 'roamora_test_passphrase';
    const sig = generatePayFastSignature(payload, passphrase);

    // Tamper amount
    expect(
      verifyPayFastSignature(
        { ...payload, amount_gross: '1.00', signature: sig },
        passphrase,
      ),
    ).toBe(false);

    // Invalid signature format
    expect(verifyPayFastSignature({ ...payload, signature: 'invalid' }, passphrase)).toBe(false);
  });
});
