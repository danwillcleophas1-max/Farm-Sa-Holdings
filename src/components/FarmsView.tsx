import { useState } from 'react';
import { Image as ImageIcon, Sprout, X } from 'lucide-react';
import { formatZar, formatZarDot } from '../data/saBanks';
import type { DashboardResponse, FarmPackage } from '../types';
import { PackageIcon } from './PackageIcon';

interface FarmsViewProps {
  dashboard: DashboardResponse;
  onSelectPackage: (pkg: FarmPackage) => void;
}

export function FarmsView({ dashboard, onSelectPackage }: FarmsViewProps) {
  const { user, packages, platformSettings } = dashboard;
  const [showPoster, setShowPoster] = useState(false);
  const freeDaily = platformSettings?.freeFarmDaily ?? 2;
  const freeDays = platformSettings?.freeFarmDays ?? 30;
  const freeTotal = freeDaily * freeDays;

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Farm Packages
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            365-day agricultural yield contracts · Min withdraw R40
          </p>
        </div>
        <div className="text-right shrink-0">
          <p className="text-xs text-slate-500">Balance</p>
          <p className="text-base font-bold text-[#047857] tabular-nums">
            {formatZar(user.availableBalance)}
          </p>
        </div>
      </div>

      {/* Active Free Plan Banner */}
      <section className="bg-gradient-to-r from-[#065f46] to-[#033a2b] text-white rounded-3xl p-4 sm:p-5 flex items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-white/10 flex items-center justify-center shrink-0">
            <Sprout className="w-6 h-6 text-emerald-300" />
          </div>
          <div className="min-w-0">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-[#facc15] text-slate-950 text-[10px] font-bold uppercase tracking-wide">
              Active Free Plan
            </span>
            <p className="mt-1.5 text-sm sm:text-base font-bold truncate">
              Free {formatZarDot(freeDaily)}/Day Farm ({freeDays} Days)
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="text-lg font-bold text-[#facc15] tabular-nums">{formatZarDot(freeTotal)}</p>
          <p className="text-[11px] text-emerald-100/80">Total Return</p>
        </div>
      </section>

      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-slate-500">
          Showing {packages.length} active 365-day plans
        </p>
        <button
          type="button"
          onClick={() => setShowPoster(true)}
          className="min-h-[38px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 inline-flex items-center gap-1.5"
        >
          <ImageIcon className="w-3.5 h-3.5 text-[#047857]" />
          <span>Official Plan Sheet</span>
        </button>
      </div>

      {showPoster && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-4 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">Farm SA Official Plans</h2>
              <button
                type="button"
                onClick={() => setShowPoster(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src="/assets/aistudio/file_000000005418820eb901cb8494640fa2_468b0cd6.png"
              alt="Farm SA 365-Day Investment Plans"
              referrerPolicy="no-referrer"
              className="w-full h-auto max-h-[75vh] object-contain rounded-2xl"
            />
          </div>
        </div>
      )}

      {/* Admin-Configured Investment Packages */}
      {packages.length === 0 ? (
        <section className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#047857] flex items-center justify-center mx-auto">
            <Sprout className="w-6 h-6" />
          </div>
          <h2 className="mt-3 text-base font-bold text-slate-900">
            No Investment Packages Published Yet
          </h2>
          <p className="mt-1 text-sm text-slate-500 max-w-md mx-auto">
            Your Free R2,00/Day Farm (30 Days) and Daily R1,00 SAST Check-In are active. Paid farm packages added by the platform administrator will appear here.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {packages.map((pkg) => {
            const totalReturn = pkg.dailyProfit * pkg.durationDays;
            return (
              <article
                key={pkg.id}
                className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start gap-3.5">
                    <PackageIcon
                      icon={pkg.icon}
                      alt={pkg.name}
                      className="w-16 h-16 rounded-2xl"
                      emojiClassName="text-3xl"
                    />
                    <div className="min-w-0">
                      <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                        {pkg.name}
                      </h2>
                      <p className="mt-1 text-sm text-slate-500 leading-relaxed">
                        {pkg.description}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl bg-slate-50/90 border border-slate-100 grid grid-cols-3 divide-x divide-slate-200/70 py-3 text-center">
                    <div className="px-2">
                      <p className="text-[11px] text-slate-500">Price</p>
                      <p className="mt-0.5 text-sm sm:text-base font-bold text-slate-900 tabular-nums">
                        {formatZar(pkg.price)}
                      </p>
                    </div>
                    <div className="px-2">
                      <p className="text-[11px] text-slate-500">Daily Profit</p>
                      <p className="mt-0.5 text-sm sm:text-base font-bold text-[#047857] tabular-nums">
                        {formatZar(pkg.dailyProfit)}
                      </p>
                    </div>
                    <div className="px-2">
                      <p className="text-[11px] text-slate-500">{pkg.durationDays}d Total</p>
                      <p className="mt-0.5 text-sm sm:text-base font-bold text-[#047857] tabular-nums">
                        {formatZar(totalReturn)}
                      </p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg)}
                  className="mt-4 w-full min-h-[48px] rounded-2xl bg-[#047857] hover:bg-[#065f46] active:scale-[0.99] text-white font-semibold text-sm transition-all"
                >
                  Invest Now · {formatZar(pkg.price)}
                </button>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
