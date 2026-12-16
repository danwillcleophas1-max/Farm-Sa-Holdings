import { FileCheck2, LogOut, Plus } from 'lucide-react';
import { formatSastDateTime, formatZar } from '../data/saBanks';
import type { DashboardResponse } from '../types';
import { SupportGroupsCard } from './SupportGroupsCard';

interface WalletViewProps {
  dashboard: DashboardResponse;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onOpenCertificate: () => void;
  onSignOut: () => void;
}

export function WalletView({
  dashboard,
  onOpenDeposit,
  onOpenWithdraw,
  onOpenCertificate,
  onSignOut,
}: WalletViewProps) {
  const { user, transactions } = dashboard;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Wallet & Ledger
          </h1>
          <p className="text-sm text-slate-500 mt-0.5 tabular-nums">Account: {user.phone}</p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="min-h-[40px] px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200/70 text-rose-600 text-xs sm:text-sm font-semibold flex items-center gap-1.5 transition-colors"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Balance Summary Card */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between gap-4">
          <span className="text-sm text-slate-600">Withdrawable Balance</span>
          <span className="text-2xl font-bold text-[#047857] tabular-nums">
            {formatZar(user.availableBalance)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-4 pt-3 border-t border-slate-100">
          <div>
            <span className="text-sm text-slate-600">Welcome Bonus Credit</span>
            {user.welcomeBonusUnlocked && (
              <p className="text-[11px] text-slate-400">Credited to available balance</p>
            )}
          </div>
          <span
            className={`text-base font-bold tabular-nums shrink-0 ${
              user.welcomeBonusUnlocked ? 'text-[#047857]' : 'text-amber-600'
            }`}
          >
            {formatZar(user.welcomeBonusCredit)}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenDeposit}
            className="min-h-[48px] rounded-2xl bg-[#047857] hover:bg-[#065f46] text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Deposit EFT</span>
          </button>
          <button
            type="button"
            onClick={onOpenWithdraw}
            className="min-h-[48px] rounded-2xl bg-[#0f172a] hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
          >
            Withdraw ZAR
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenCertificate}
          className="w-full min-h-[44px] rounded-2xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <FileCheck2 className="w-4 h-4 text-[#047857]" />
          <span>View Company Certificate</span>
        </button>
      </section>

      {/* Official Support Groups */}
      <SupportGroupsCard
        whatsappUrl={dashboard.platformSettings?.whatsappGroupUrl}
        telegramUrl={dashboard.platformSettings?.telegramGroupUrl}
      />

      {/* Transaction History */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">Transaction History</h2>

        {transactions.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No ledger entries recorded yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {transactions.map((tx) => {
              const isNegative = tx.amount < 0;
              const isPositive = tx.amount > 0;
              const amountText = isPositive
                ? `+${formatZar(tx.amount)}`
                : isNegative
                ? formatZar(tx.amount)
                : `+${formatZar(0)}`;

              return (
                <li
                  key={tx.id}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 leading-snug">
                      {tx.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400 tabular-nums">
                      {formatSastDateTime(tx.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold tabular-nums whitespace-nowrap shrink-0 ${
                      isNegative
                        ? 'text-rose-600'
                        : isPositive && tx.type !== 'deposit_pending'
                        ? 'text-[#047857]'
                        : tx.type === 'deposit_pending'
                        ? 'text-amber-600'
                        : 'text-slate-500'
                    }`}
                  >
                    {amountText}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
