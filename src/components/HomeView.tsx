import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, CalendarCheck, Check, Clock, FileCheck2, Plus, Users } from 'lucide-react';
import { formatZar } from '../data/saBanks';
import type { DashboardResponse } from '../types';
import { DEFAULT_CERTIFICATE_IMAGE } from './CertificateModal';
import { PackageIcon } from './PackageIcon';
import { SupportGroupsCard } from './SupportGroupsCard';

interface HomeViewProps {
  dashboard: DashboardResponse;
  checkingIn: boolean;
  onCheckIn: () => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onGoToFarms: () => void;
  onGoToTeam: () => void;
  onOpenCertificate: () => void;
}

export function HomeView({
  dashboard,
  checkingIn,
  onCheckIn,
  onOpenDeposit,
  onOpenWithdraw,
  onGoToFarms,
  onGoToTeam,
  onOpenCertificate,
}: HomeViewProps) {
  const { user, activeFarms, companyCertificate, platformSettings } = dashboard;
  const [nowMs, setNowMs] = useState(() => Date.now());
  const checkInAmount = platformSettings?.dailyCheckIn ?? 1;
  const l1Rate = platformSettings?.level1Rate ?? 10;
  const l2Rate = platformSettings?.level2Rate ?? 5;
  const l3Rate = platformSettings?.level3Rate ?? 1;

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  function formatNextPayout(nextCreditAt?: string | null, completed?: boolean): string {
    if (completed) return 'Contract Completed';
    if (!nextCreditAt) return 'Credits every 24h';
    const targetMs = Date.parse(nextCreditAt);
    if (!Number.isFinite(targetMs)) return 'Credits every 24h';
    const diffMs = targetMs - nowMs;
    if (diffMs <= 0) return '24h Payout Due';
    const totalMinutes = Math.ceil(diffMs / 60_000);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    return `Next 24h payout in ${hours}h ${minutes}m`;
  }

  const todayDayNum = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Johannesburg',
    day: '2-digit',
  }).format(new Date());

  const todayMonthShort = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Johannesburg',
    month: 'short',
  }).format(new Date());

  return (
    <div className="space-y-5">
      {/* Main ZAR Hero Balance Card */}
      <section className="bg-gradient-to-br from-[#065f46] via-[#054e3a] to-[#033a2b] text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-200/90">
              Available Balance (ZAR)
            </p>
            <div className="mt-1.5 text-3xl sm:text-4xl font-bold tracking-tight tabular-nums">
              {formatZar(user.availableBalance)}
            </div>
          </div>

          <div className="text-right shrink-0">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#facc15]">
              Welcome Bonus
            </p>
            <div className="mt-1 inline-flex items-center px-3 py-1 rounded-xl bg-white/12 text-[#facc15] font-mono text-sm font-semibold tabular-nums">
              {formatZar(user.welcomeBonusCredit)}
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/15 grid grid-cols-3 gap-2 text-center">
          <div>
            <p className="text-[11px] text-emerald-200/80">Total Invested</p>
            <p className="mt-0.5 text-sm sm:text-base font-bold tabular-nums">
              {formatZar(user.totalInvested)}
            </p>
          </div>
          <div className="border-x border-white/10 px-1">
            <p className="text-[11px] text-emerald-200/80">Total Earnings</p>
            <p className="mt-0.5 text-sm sm:text-base font-bold tabular-nums">
              {formatZar(user.totalEarnings)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-emerald-200/80">Team Bonus</p>
            <p className="mt-0.5 text-sm sm:text-base font-bold tabular-nums">
              {formatZar(user.teamBonus)}
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onOpenDeposit}
            className="min-h-[46px] rounded-2xl bg-[#facc15] hover:bg-[#eab308] active:scale-[0.99] text-slate-950 font-semibold text-sm flex items-center justify-center gap-1.5 transition-all"
          >
            <ArrowDown className="w-4 h-4" />
            <span>Deposit ZAR</span>
          </button>
          <button
            type="button"
            onClick={onOpenWithdraw}
            className="min-h-[46px] rounded-2xl bg-white/12 hover:bg-white/18 active:scale-[0.99] border border-white/15 text-white font-semibold text-sm flex items-center justify-center gap-1.5 transition-all"
          >
            <ArrowUp className="w-4 h-4" />
            <span>Withdraw</span>
          </button>
        </div>
      </section>

      {/* Daily SAST Check-In */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/70 flex flex-col items-center justify-center shrink-0">
            <span className="text-[9px] font-bold uppercase text-rose-600 leading-none">
              {todayMonthShort}
            </span>
            <span className="text-base font-bold text-slate-900 leading-tight tabular-nums">
              {todayDayNum}
            </span>
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              Daily SAST Check-In
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Claim <span className="font-semibold text-[#047857]">{formatZar(checkInAmount)}</span> to your balance daily
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCheckIn}
          disabled={user.checkedInTodaySast || checkingIn}
          className={`min-h-[44px] px-4 rounded-xl text-sm font-semibold flex items-center gap-1.5 shrink-0 transition-colors ${
            user.checkedInTodaySast
              ? 'bg-slate-100 text-slate-400 cursor-default'
              : 'bg-[#047857] hover:bg-[#065f46] text-white'
          }`}
        >
          {user.checkedInTodaySast ? (
            <>
              <span>Claimed</span>
              <Check className="w-4 h-4" />
            </>
          ) : (
            <>
              <CalendarCheck className="w-4 h-4" />
              <span>{checkingIn ? 'Claiming...' : `Claim ${formatZar(checkInAmount)}`}</span>
            </>
          )}
        </button>
      </section>

      {/* Your Active Farms */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-slate-900">
            Your Active Farms ({activeFarms.length})
          </h2>
          <button
            type="button"
            onClick={onGoToFarms}
            className="min-h-[40px] px-2 text-sm font-semibold text-[#047857] hover:text-[#065f46] flex items-center gap-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add Farm</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {activeFarms.map((farm) => {
            const pct = Math.min(100, Math.round((farm.daysCredited / farm.durationDays) * 100));
            const totalContract = farm.dailyYield * farm.durationDays;

            return (
              <div
                key={farm.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <PackageIcon
                      icon={farm.icon}
                      alt={farm.name}
                      className="w-12 h-12 rounded-2xl"
                      emojiClassName="text-2xl"
                      fallbackEmoji="🌱"
                    />
                    <div className="min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
                        {farm.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                        Daily Yield:{' '}
                        <span className="font-semibold text-[#047857] tabular-nums">
                          {formatZar(farm.dailyYield)}/day
                        </span>
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-[#047857] text-xs font-semibold tabular-nums whitespace-nowrap shrink-0">
                    {farm.daysCredited}/{farm.durationDays} Days
                  </span>
                </div>

                <div className="mt-4 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#047857] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1 text-[#047857] font-medium tabular-nums">
                    <Clock className="w-3.5 h-3.5" />
                    <span>
                      {formatNextPayout(
                        farm.nextCreditAt,
                        farm.daysCredited >= farm.durationDays
                      )}
                    </span>
                  </span>
                  <span className="tabular-nums">
                    Total Contract: {formatZar(totalContract)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3-Tier Referral Teaser */}
      <section className="bg-emerald-50/70 border border-emerald-200/70 rounded-2xl p-4 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
            3-Tier Referral Rewards
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900">
            Earn {l1Rate}% · {l2Rate}% · {l3Rate}% on Team Investments
          </p>
          <p className="mt-0.5 text-xs text-slate-600 truncate">
            Share your farmsa.site invite link to grow passive commissions
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToTeam}
          className="min-h-[44px] px-4 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-sm font-semibold flex items-center gap-1.5 shrink-0 transition-colors"
        >
          <Users className="w-4 h-4" />
          <span>Invite</span>
        </button>
      </section>

      {/* Official Support Groups */}
      <SupportGroupsCard
        whatsappUrl={platformSettings?.whatsappGroupUrl}
        telegramUrl={platformSettings?.telegramGroupUrl}
      />

      {/* Company Certificate Card */}
      <section className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-14 rounded-xl bg-emerald-50 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
            <img
              src={
                companyCertificate.imageDataUrl &&
                companyCertificate.imageDataUrl.startsWith('data:image/')
                  ? companyCertificate.imageDataUrl
                  : DEFAULT_CERTIFICATE_IMAGE
              }
              alt="Farm SA Company Certificate"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-slate-900 truncate flex items-center gap-1.5">
              <FileCheck2 className="w-4 h-4 text-[#047857] shrink-0" />
              <span className="truncate">
                {companyCertificate.companyName || 'Farm SA Agricultural Holdings (Pty) Ltd'}
              </span>
            </h3>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              {companyCertificate.registrationNumber
                ? `Reg No: ${companyCertificate.registrationNumber}`
                : 'South African Company Registration Certificate'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenCertificate}
          className="min-h-[42px] px-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
        >
          View Certificate
        </button>
      </section>
    </div>
  );
}
