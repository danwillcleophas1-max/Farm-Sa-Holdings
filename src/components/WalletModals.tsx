import React, { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { SOUTH_AFRICAN_BANKS, formatZar, safeCopyToClipboard } from '../data/saBanks';
import type { BankSettings, FarmPackage } from '../types';
import { PackageIcon } from './PackageIcon';

interface DepositModalProps {
  bankSettings: BankSettings;
  userPhone: string;
  token: string;
  onClose: () => void;
  onSuccess: (dashboard: any) => void;
}

export function DepositModal({
  bankSettings,
  userPhone,
  token,
  onClose,
  onSuccess,
}: DepositModalProps) {
  const minDepositAmount = Math.max(50, bankSettings.minDeposit || 50);
  const [amount, setAmount] = useState(String(minDepositAmount));
  const [senderBank, setSenderBank] = useState(SOUTH_AFRICAN_BANKS[6].name);
  const [reference, setReference] = useState(userPhone);
  const [copiedAcc, setCopiedAcc] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const bankConfigured = Boolean(bankSettings.bankName && bankSettings.accountNumber);

  async function copyAccountNumber() {
    if (!bankSettings.accountNumber) return;
    await safeCopyToClipboard(bankSettings.accountNumber);
    setCopiedAcc(true);
    setTimeout(() => setCopiedAcc(false), 1800);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/deposits', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount: Number(amount), senderBank, reference }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit deposit.');
        return;
      }
      onSuccess(data);
      onClose();
    } catch {
      setError('Network error submitting deposit.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-3 sm:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Deposit ZAR (SA EFT)</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {!bankConfigured ? (
          <div className="mt-4 rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">
            Deposit bank details have not been added by the administrator yet. Please check back once the admin updates banking settings.
          </div>
        ) : (
          <>
            <div className="mt-3 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 p-4 space-y-2 text-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                Official Farm SA Bank Account
              </p>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Bank</span>
                <span className="font-semibold text-slate-900">{bankSettings.bankName}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Account Holder</span>
                <span className="font-semibold text-slate-900">{bankSettings.accountHolder}</span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-slate-600">Account Number</span>
                <button
                  type="button"
                  onClick={copyAccountNumber}
                  className="inline-flex items-center gap-1.5 font-mono font-bold text-slate-900 hover:text-[#047857]"
                >
                  <span>{bankSettings.accountNumber}</span>
                  {copiedAcc ? <Check className="w-3.5 h-3.5 text-[#047857]" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
              {bankSettings.branchCode && (
                <div className="flex justify-between gap-2">
                  <span className="text-slate-600">Branch Code</span>
                  <span className="font-mono font-semibold text-slate-900">{bankSettings.branchCode}</span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-slate-600">Account Type</span>
                <span className="font-semibold text-slate-900">{bankSettings.accountType}</span>
              </div>
              <div className="flex justify-between gap-2 pt-1 border-t border-emerald-200/60">
                <span className="text-slate-600">Use Reference</span>
                <span className="font-mono font-bold text-[#047857]">{userPhone}</span>
              </div>
            </div>

            {error && (
              <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deposit Amount (Min {formatZar(minDepositAmount)})
                </label>
                <input
                  type="number"
                  min={minDepositAmount}
                  step="0.01"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Your Sending South African Bank
                </label>
                <select
                  value={senderBank}
                  onChange={(e) => setSenderBank(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                >
                  {SOUTH_AFRICAN_BANKS.map((b) => (
                    <option key={b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  EFT Payment Reference
                </label>
                <input
                  type="text"
                  required
                  value={reference}
                  onChange={(e) => setReference(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 rounded-2xl bg-[#047857] hover:bg-[#065f46] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
              >
                {loading ? 'Submitting...' : 'Submit EFT Deposit Notification'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

interface WithdrawModalProps {
  availableBalance: number;
  minWithdrawal: number;
  token: string;
  onClose: () => void;
  onSuccess: (dashboard: any) => void;
}

export function WithdrawModal({
  availableBalance,
  minWithdrawal,
  token,
  onClose,
  onSuccess,
}: WithdrawModalProps) {
  const [amount, setAmount] = useState('');
  const [bankName, setBankName] = useState(SOUTH_AFRICAN_BANKS[6].name);
  const [branchCode, setBranchCode] = useState(SOUTH_AFRICAN_BANKS[6].branchCode);
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function handleBankChange(selectedName: string) {
    setBankName(selectedName);
    const match = SOUTH_AFRICAN_BANKS.find((b) => b.name === selectedName);
    if (match) setBranchCode(match.branchCode);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/withdrawals', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          amount: Number(amount),
          bankName,
          branchCode,
          accountNumber,
          accountHolder,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not submit withdrawal.');
        return;
      }
      onSuccess(data);
      onClose();
    } catch {
      setError('Network error submitting withdrawal.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-3 sm:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Withdraw ZAR</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-2 rounded-2xl bg-slate-50 border border-slate-200/70 p-3.5 flex items-center justify-between text-sm">
          <span className="text-slate-600">Withdrawable Balance</span>
          <span className="font-bold text-[#047857] tabular-nums">{formatZar(availableBalance)}</span>
        </div>

        {error && (
          <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Amount ZAR (Min {formatZar(Math.max(40, minWithdrawal || 40))})
            </label>
            <input
              type="number"
              min={Math.max(40, minWithdrawal || 40)}
              step="0.01"
              required
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              South African Bank
            </label>
            <select
              value={bankName}
              onChange={(e) => handleBankChange(e.target.value)}
              className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
            >
              {SOUTH_AFRICAN_BANKS.map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Branch Code
              </label>
              <input
                type="text"
                required
                value={branchCode}
                onChange={(e) => setBranchCode(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Account Number
              </label>
              <input
                type="text"
                required
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="10-digit account"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Account Holder Full Name
            </label>
            <input
              type="text"
              required
              value={accountHolder}
              onChange={(e) => setAccountHolder(e.target.value)}
              placeholder="Name as registered at bank"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 rounded-2xl bg-[#0f172a] hover:bg-slate-800 disabled:opacity-60 text-white font-semibold text-sm transition-colors"
          >
            {loading ? 'Processing...' : 'Request ZAR Withdrawal'}
          </button>
        </form>
      </div>
    </div>
  );
}

interface InvestModalProps {
  pkg: FarmPackage;
  availableBalance: number;
  token: string;
  onClose: () => void;
  onSuccess: (dashboard: any) => void;
  onOpenDeposit: () => void;
}

export function InvestModal({
  pkg,
  availableBalance,
  token,
  onClose,
  onSuccess,
  onOpenDeposit,
}: InvestModalProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const canAfford = availableBalance >= pkg.price;

  async function confirmInvest() {
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/invest', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ packageId: pkg.id }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not complete investment.');
        return;
      }
      onSuccess(data);
      onClose();
    } catch {
      setError('Network error processing investment.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto mb-3 sm:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Confirm Farm Investment</h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-3.5">
          <PackageIcon
            icon={pkg.icon}
            alt={pkg.name}
            className="w-14 h-14 rounded-2xl"
            emojiClassName="text-2xl"
          />
          <div>
            <h3 className="text-base font-bold text-slate-900">{pkg.name}</h3>
            <p className="text-xs text-slate-500">
              {pkg.durationDays} days · {formatZar(pkg.dailyProfit)}/day SAST yield
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-2xl bg-slate-50 border border-slate-200/70 p-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-slate-600">Investment Price</span>
            <span className="font-bold text-slate-900 tabular-nums">{formatZar(pkg.price)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-600">Total {pkg.durationDays}-Day Return</span>
            <span className="font-bold text-[#047857] tabular-nums">
              {formatZar(pkg.dailyProfit * pkg.durationDays)}
            </span>
          </div>
          <div className="flex justify-between pt-2 border-t border-slate-200/70">
            <span className="text-slate-600">Your Available Balance</span>
            <span
              className={`font-bold tabular-nums ${
                canAfford ? 'text-[#047857]' : 'text-rose-600'
              }`}
            >
              {formatZar(availableBalance)}
            </span>
          </div>
        </div>

        {error && (
          <div className="mt-3 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="mt-5">
          {canAfford ? (
            <button
              type="button"
              disabled={loading}
              onClick={confirmInvest}
              className="w-full h-12 rounded-2xl bg-[#047857] hover:bg-[#065f46] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
            >
              {loading ? 'Activating Farm...' : `Invest ${formatZar(pkg.price)} Now`}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenDeposit();
              }}
              className="w-full h-12 rounded-2xl bg-[#facc15] hover:bg-[#eab308] text-slate-950 font-semibold text-sm transition-colors"
            >
              Insufficient Balance · Deposit ZAR EFT
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
