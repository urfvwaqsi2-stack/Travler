export type BankTransferChannel =
  | 'Raast Instant Transfer'
  | 'Online Banking / IBFT'
  | 'Mobile Wallet App'
  | 'Branch / ATM Deposit';

export interface PakistanBankOption {
  code: string;
  name: string;
  shortName: string;
  category: 'Commercial Bank' | 'Islamic Bank' | 'Digital Online Bank';
  channels: BankTransferChannel[];
  sampleMerchantAccountTitle: string;
  sampleRaastOrIban: string;
  processingNote: string;
  isSample: true;
}

export const PAKISTAN_PAYMENT_BANKS: PakistanBankOption[] = [
  {
    code: 'HBL',
    name: 'Habib Bank Limited (HBL)',
    shortName: 'HBL Konnect / Mobile',
    category: 'Commercial Bank',
    channels: ['Online Banking / IBFT', 'Raast Instant Transfer', 'Branch / ATM Deposit'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS (PVT) LTD',
    sampleRaastOrIban: 'PK36 HABB 0004 2979 0014 8203',
    processingNote: 'Instant Raast or HBL Mobile IBFT settlement across Pakistan.',
    isSample: true,
  },
  {
    code: 'MEEZAN',
    name: 'Meezan Bank Limited',
    shortName: 'Meezan Islamic Online',
    category: 'Islamic Bank',
    channels: ['Online Banking / IBFT', 'Raast Instant Transfer', 'Branch / ATM Deposit'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS (PVT) LTD',
    sampleRaastOrIban: 'PK82 MEZN 0002 1801 0492 7711',
    processingNote: 'Shariah-compliant online IBFT and Raast ID transfer.',
    isSample: true,
  },
  {
    code: 'UBL',
    name: 'United Bank Limited (UBL)',
    shortName: 'UBL Digital / Omni',
    category: 'Commercial Bank',
    channels: ['Online Banking / IBFT', 'Raast Instant Transfer', 'Branch / ATM Deposit'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS (PVT) LTD',
    sampleRaastOrIban: 'PK44 UNIL 0109 0002 5810 3304',
    processingNote: 'Transfer via UBL Digital app, Omni, or Raast IBAN.',
    isSample: true,
  },
  {
    code: 'MCB',
    name: 'MCB Bank Limited',
    shortName: 'MCB Live',
    category: 'Commercial Bank',
    channels: ['Online Banking / IBFT', 'Raast Instant Transfer', 'Branch / ATM Deposit'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS (PVT) LTD',
    sampleRaastOrIban: 'PK19 MUCB 0008 4210 1984 5502',
    processingNote: 'Instant settlement via MCB Live online banking.',
    isSample: true,
  },
  {
    code: 'ABL',
    name: 'Allied Bank Limited (ABL)',
    shortName: 'myABL Digital',
    category: 'Commercial Bank',
    channels: ['Online Banking / IBFT', 'Raast Instant Transfer', 'Branch / ATM Deposit'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS (PVT) LTD',
    sampleRaastOrIban: 'PK71 ABPA 0010 0482 1190 0018',
    processingNote: 'Direct settlement via myABL digital banking or Raast.',
    isSample: true,
  },
  {
    code: 'BAFL',
    name: 'Bank Alfalah Limited',
    shortName: 'Alfa App / IBFT',
    category: 'Commercial Bank',
    channels: ['Online Banking / IBFT', 'Raast Instant Transfer', 'Branch / ATM Deposit'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS (PVT) LTD',
    sampleRaastOrIban: 'PK60 ALFH 0041 0010 0724 8901',
    processingNote: 'Pay instantly through Alfa digital banking or branch deposit.',
    isSample: true,
  },
  {
    code: 'JAZZCASH',
    name: 'JazzCash Mobile Banking',
    shortName: 'JazzCash Raast / App',
    category: 'Digital Online Bank',
    channels: ['Mobile Wallet App', 'Raast Instant Transfer'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS',
    sampleRaastOrIban: 'Raast ID: 0300-8520194 (JazzCash IBFT)',
    processingNote: 'Pay immediately from JazzCash app using Raast or Till transfer.',
    isSample: true,
  },
  {
    code: 'EASYPAISA',
    name: 'Easypaisa Digital Bank',
    shortName: 'Easypaisa Wallet / Raast',
    category: 'Digital Online Bank',
    channels: ['Mobile Wallet App', 'Raast Instant Transfer'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS',
    sampleRaastOrIban: 'Raast ID: 0345-7190442 (Easypaisa IBFT)',
    processingNote: 'Instant digital wallet transfer via Easypaisa mobile app.',
    isSample: true,
  },
  {
    code: 'SADAPAY_NAYAPAY',
    name: 'SadaPay / NayaPay / Raast Digital',
    shortName: 'SadaPay · NayaPay · Raast',
    category: 'Digital Online Bank',
    channels: ['Raast Instant Transfer', 'Mobile Wallet App', 'Online Banking / IBFT'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS',
    sampleRaastOrIban: 'PK94 SADA 0000 0031 4458 9201',
    processingNote: 'Zero-fee Raast transfer from SadaPay, NayaPay, or Zindigi.',
    isSample: true,
  },
  {
    code: 'OTHER_BANK',
    name: 'Other Pakistani Bank / Online Bank (Faysal, Askari, BOP, SCB, Soneri)',
    shortName: 'Other Online Bank / IBFT',
    category: 'Commercial Bank',
    channels: ['Online Banking / IBFT', 'Raast Instant Transfer', 'Branch / ATM Deposit'],
    sampleMerchantAccountTitle: 'TRIPWISE PAKISTAN TRAVELS (PVT) LTD',
    sampleRaastOrIban: 'PK36 HABB 0004 2979 0014 8203',
    processingNote: 'Enter your bank name (e.g. Faysal Bank, Askari, Bank of Punjab, Standard Chartered) and IBFT / Raast TID.',
    isSample: true,
  },
];

export const BANK_TRANSFER_CHANNELS: BankTransferChannel[] = [
  'Raast Instant Transfer',
  'Online Banking / IBFT',
  'Mobile Wallet App',
  'Branch / ATM Deposit',
];

export interface BankPaymentDetails {
  method: 'bank_transfer' | 'online_bank' | 'payfast';
  bankCode: string;
  bankName: string;
  channel: BankTransferChannel | 'PayFast Gateway';
  accountHolderName: string;
  accountLast4?: string;
  transactionReference: string;
  status: 'paid_recorded' | 'pending_bank_verification' | 'complete' | 'initiated';
  paidAt?: string;
}

export interface BookedPassengerDetail {
  fullName: string;
  email: string;
  phone: string;
  cnicLast4?: string;
  gender?: string;
  bornOn?: string;
  seatOrUnits?: string;
  pickupOrNotes?: string;
}

export interface CancellationBreakdown {
  deductionPercent: 10 | 15;
  refundPercent: 85 | 90;
  originalAmount: number;
  deductionAmount: number;
  refundNetAmount: number;
  policyReason: string;
}

export function calculateCancellationBreakdown(
  totalAmount: number,
  travelStartDate?: string,
  nowMs: number = Date.now(),
): CancellationBreakdown {
  const safeTotal = Math.max(0, Number(totalAmount) || 0);
  let deductionPercent: 10 | 15 = 15;
  let policyReason =
    'Standard same-day / express cancellation: 15% fee deducted, 85% repaid to your bank/account.';

  if (travelStartDate) {
    const startMs = Date.parse(`${travelStartDate.slice(0, 10)}T00:00:00Z`);
    const hoursUntilDeparture = (startMs - nowMs) / 3600000;
    if (!Number.isNaN(hoursUntilDeparture) && hoursUntilDeparture >= 48) {
      deductionPercent = 10;
      policyReason =
        'Early cancellation (48h+ before departure): 10% fee deducted, 90% repaid to your bank/account.';
    }
  }

  const refundPercent = (100 - deductionPercent) as 85 | 90;
  const deductionAmount = Number(((safeTotal * deductionPercent) / 100).toFixed(2));
  const refundNetAmount = Number((safeTotal - deductionAmount).toFixed(2));

  return {
    deductionPercent,
    refundPercent,
    originalAmount: safeTotal,
    deductionAmount,
    refundNetAmount,
    policyReason,
  };
}

export interface StoredTicketRecord {
  id: string;
  bookingType: 'flight' | 'hotel' | 'bus' | 'train' | 'private_transport';
  status: string;
  provider: string;
  providerReference: string;
  title: string;
  summary: string;
  originCity: string;
  originPoint?: string;
  destinationCity: string;
  destinationPoint?: string;
  travelStartDate: string;
  travelEndDate: string;
  departureTime?: string;
  travelDuration?: string;
  serviceClassOrVehicle?: string;
  operatorOrCarrier?: string;
  pilotName?: string;
  selectedSeats?: string[];
  scheduleScopeKey?: string;
  earlyArrivalNote?: string;
  usedAt?: string;
  cancellation?: {
    cancelledAt: string;
    deductionPercent: 10 | 15;
    refundPercent: 85 | 90;
    deductionAmount: number;
    refundNetAmount: number;
    refundDestination: string;
    policyReason: string;
  };
  totalAmount: number;
  currency: string;
  passengers: BookedPassengerDetail[];
  payment: BankPaymentDetails;
  userEmail: string;
  userId?: string;
  createdAt: string;
}
