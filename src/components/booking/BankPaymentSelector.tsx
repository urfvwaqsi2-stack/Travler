import { Building, CheckCircle2, Landmark, Smartphone } from 'lucide-react';
import {
  PAKISTAN_PAYMENT_BANKS,
  type BankTransferChannel,
} from '../../../shared/bankCatalog';

export interface BankPaymentDraft {
  bankCode: string;
  customBankName: string;
  channel: BankTransferChannel;
  accountHolderName: string;
  accountLast4: string;
  transactionReference: string;
}

interface BankPaymentSelectorProps {
  value: BankPaymentDraft;
  onChange: (next: BankPaymentDraft) => void;
  totalLabel: string;
  compact?: boolean;
}

export function createInitialBankPaymentDraft(defaultHolderName = ''): BankPaymentDraft {
  return {
    bankCode: 'HBL',
    customBankName: '',
    channel: 'Online Banking / IBFT',
    accountHolderName: defaultHolderName,
    accountLast4: '',
    transactionReference: '',
  };
}

export function resolveSelectedBankDisplayName(draft: BankPaymentDraft): string {
  const bank = PAKISTAN_PAYMENT_BANKS.find((b) => b.code === draft.bankCode);
  if (draft.bankCode === 'OTHER_BANK') {
    return draft.customBankName.trim() || 'Other Pakistani Online Bank';
  }
  return bank?.name || draft.bankCode;
}

export function BankPaymentSelector({
  value,
  onChange,
  totalLabel,
  compact = false,
}: BankPaymentSelectorProps) {
  const activeBank =
    PAKISTAN_PAYMENT_BANKS.find((b) => b.code === value.bankCode) || PAKISTAN_PAYMENT_BANKS[0];

  const update = (patch: Partial<BankPaymentDraft>) => {
    onChange({ ...value, ...patch });
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#D6E2F5] bg-[#F5F8FD] p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#006CE4]">
            <Landmark className="h-4 w-4" aria-hidden="true" />
            Payment by Pakistani Bank or Online Bank
          </p>
          <p className="mt-0.5 text-xs text-[#1A1A1A]/75">
            Pay {totalLabel} via HBL, Meezan, UBL, MCB, ABL, Bank Alfalah, JazzCash, Easypaisa,
            SadaPay/NayaPay, Raast, or any other Pakistani online bank.
          </p>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-[#003580] border border-[#D6E2F5]">
          IBFT · Raast · Online Bank
        </span>
      </div>

      {/* Bank Grid */}
      <div className={`grid gap-2 ${compact ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-2 sm:grid-cols-5'}`}>
        {PAKISTAN_PAYMENT_BANKS.map((bank) => {
          const selected = value.bankCode === bank.code;
          return (
            <button
              key={bank.code}
              type="button"
              onClick={() =>
                update({
                  bankCode: bank.code,
                  channel: bank.channels[0],
                })
              }
              aria-pressed={selected}
              className={`flex flex-col items-start rounded-xl border p-2.5 text-left transition ${
                selected
                  ? 'border-[#006CE4] bg-white shadow-sm ring-1 ring-[#006CE4]'
                  : 'border-[#D6E2F5] bg-white/75 hover:border-[#8DBCF5]'
              }`}
            >
              <div className="flex w-full items-center justify-between gap-1">
                <span className="text-[11px] font-bold text-[#003580]">{bank.code}</span>
                {selected && <CheckCircle2 className="h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />}
              </div>
              <span className="mt-0.5 line-clamp-1 text-xs font-semibold text-[#1A1A1A]">
                {bank.shortName}
              </span>
              <span className="text-[10px] text-[#1A1A1A]/60">{bank.category}</span>
            </button>
          );
        })}
      </div>

      {/* Merchant Bank Account Transfer Instructions */}
      <div className="rounded-xl border border-[#8DBCF5]/70 bg-white p-3.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-bold text-[#1A1A1A]">
            {activeBank.category === 'Digital Online Bank' ? (
              <Smartphone className="mr-1.5 inline h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
            ) : (
              <Building className="mr-1.5 inline h-3.5 w-3.5 text-[#006CE4]" aria-hidden="true" />
            )}
            Destination Account ({activeBank.name})
          </p>
          <span className="rounded-full bg-[#EBF3FF] px-2.5 py-0.5 text-[10px] font-semibold text-[#003580]">
            Sample Merchant IBAN / Raast
          </span>
        </div>
        <p className="mt-1.5 text-[#1A1A1A]/85">
          Account Title: <strong>{activeBank.sampleMerchantAccountTitle}</strong>
        </p>
        <p className="mt-0.5 font-mono text-[11px] font-semibold text-[#003580]">
          {activeBank.sampleRaastOrIban}
        </p>
        <p className="mt-1 text-[11px] text-[#1A1A1A]/70">{activeBank.processingNote}</p>
      </div>

      {value.bankCode === 'OTHER_BANK' && (
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
            Enter Other Pakistani Bank / Online Bank Name
          </label>
          <input
            type="text"
            required
            placeholder="e.g. Faysal Bank Digibank, Askari Bank, Bank of Punjab, Standard Chartered PK"
            value={value.customBankName}
            onChange={(e) => update({ customBankName: e.target.value })}
            className="roamora-input-3d w-full rounded-xl bg-white px-3 py-2 text-sm"
          />
        </div>
      )}

      {/* Channel & Transfer Details */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
            Banking Channel
          </label>
          <select
            aria-label="Banking Transfer Channel"
            value={value.channel}
            onChange={(e) => update({ channel: e.target.value as BankTransferChannel })}
            className="roamora-input-3d w-full rounded-xl bg-white px-3 py-2 text-sm"
          >
            {activeBank.channels.map((ch) => (
              <option key={ch} value={ch}>
                {ch}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
            Sender Bank Account / Wallet Title
          </label>
          <input
            type="text"
            required
            placeholder="Account Holder Full Name"
            value={value.accountHolderName}
            onChange={(e) => update({ accountHolderName: e.target.value })}
            className="roamora-input-3d w-full rounded-xl bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
            Transaction Reference / TID
          </label>
          <input
            type="text"
            required
            placeholder="e.g. TID-984512 or RAAST-PK2026"
            value={value.transactionReference}
            onChange={(e) => update({ transactionReference: e.target.value.toUpperCase() })}
            className="roamora-input-3d w-full rounded-xl bg-white px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-[#1A1A1A]/75">
            Sender Account / IBAN Last 4 (Optional)
          </label>
          <input
            type="text"
            maxLength={4}
            placeholder="e.g. 8203"
            value={value.accountLast4}
            onChange={(e) => update({ accountLast4: e.target.value.replace(/\D/g, '').slice(0, 4) })}
            className="roamora-input-3d w-full rounded-xl bg-white px-3 py-2 text-sm"
          />
        </div>
      </div>
    </div>
  );
}
