import { useRef, useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { formatSastDateTime, formatZar, safeCopyToClipboard } from '../data/saBanks';
import type { DashboardResponse } from '../types';

interface TeamViewProps {
  dashboard: DashboardResponse;
}

export function TeamView({ dashboard }: TeamViewProps) {
  const { team, platformSettings } = dashboard;
  const l1Rate = platformSettings?.level1Rate ?? 10;
  const l2Rate = platformSettings?.level2Rate ?? 5;
  const l3Rate = platformSettings?.level3Rate ?? 1;
  const [copied, setCopied] = useState(false);
  const linkInputRef = useRef<HTMLInputElement | null>(null);

  async function copyLink() {
    const ok = await safeCopyToClipboard(team.shareLink);
    if (!ok && linkInputRef.current) {
      linkInputRef.current.focus();
      linkInputRef.current.select();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function shareInvite() {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Farm SA — South African Agricultural Investments',
          text: `Join Farm SA with my invite code ${team.referralCode} for a R15 welcome bonus and free R2/day farm.`,
          url: team.shareLink,
        });
        return;
      } catch {
        // Fallback to safe clipboard copy
      }
    }
    await copyLink();
  }

  return (
    <div className="space-y-5">
      {/* Dark Green Referral Code & Shareable Link Card */}
      <section className="bg-gradient-to-br from-[#065f46] via-[#054e3a] to-[#033a2b] text-white rounded-3xl p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-emerald-100">Your Referral Code</span>
          <span className="px-3.5 py-1 rounded-xl bg-white/12 text-[#facc15] font-mono text-sm font-bold tracking-wider">
            {team.referralCode}
          </span>
        </div>

        <p className="mt-4 text-xs font-medium text-emerald-100/90">
          Shareable Invite Link (farmsa.site)
        </p>

        <div className="mt-2 rounded-2xl bg-black/20 border border-white/10 p-1.5 pl-3.5 flex items-center justify-between gap-2">
          <input
            ref={linkInputRef}
            type="text"
            readOnly
            value={team.shareLink}
            onClick={(e) => e.currentTarget.select()}
            aria-label="Shareable invite link"
            className="w-full bg-transparent font-mono text-xs sm:text-sm text-white/95 focus:outline-none truncate"
          />
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={shareInvite}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors sm:hidden"
              aria-label="Share invite link"
            >
              <Share2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={copyLink}
              className="min-h-[40px] px-4 rounded-xl bg-[#facc15] hover:bg-[#eab308] text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* Team Counters */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Total Invited Team</p>
          <p className="mt-1.5 text-2xl font-bold text-slate-900 tabular-nums">
            {team.totalTeamCount}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-xs">
          <p className="text-xs text-slate-500">Team Commission</p>
          <p className="mt-1.5 text-2xl font-bold text-[#047857] tabular-nums">
            {formatZar(team.teamCommission)}
          </p>
        </div>
      </div>

      {/* 3-Level Commission Structure */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs space-y-3">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          3-Level Commission Structure
        </h2>

        <div className="rounded-2xl bg-emerald-50/75 border border-emerald-200/60 px-4 py-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900">Level 1 (Direct Referrals)</p>
            <p className="text-xs text-[#047857] mt-0.5 tabular-nums">
              Invited: {team.level1Count} {team.level1Count === 1 ? 'member' : 'members'}
            </p>
          </div>
          <span className="px-3.5 py-1 rounded-full bg-[#047857] text-white font-mono text-xs font-bold tabular-nums">
            {l1Rate}%
          </span>
        </div>

        <div className="rounded-2xl bg-slate-50/80 border border-slate-200/60 px-4 py-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900">Level 2 (2nd Generation)</p>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Invited: {team.level2Count} {team.level2Count === 1 ? 'member' : 'members'}
            </p>
          </div>
          <span className="px-3.5 py-1 rounded-full bg-[#0f172a] text-white font-mono text-xs font-bold tabular-nums">
            {l2Rate}%
          </span>
        </div>

        <div className="rounded-2xl bg-slate-50/80 border border-slate-200/60 px-4 py-3.5 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-bold text-slate-900">Level 3 (3rd Generation)</p>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              Invited: {team.level3Count} {team.level3Count === 1 ? 'member' : 'members'}
            </p>
          </div>
          <span className="px-3.5 py-1 rounded-full bg-slate-700 text-white font-mono text-xs font-bold tabular-nums">
            {l3Rate}%
          </span>
        </div>
      </section>

      {/* Direct Level 1 Members */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-xs">
        <h2 className="text-base sm:text-lg font-bold text-slate-900">
          Direct Level 1 Members
        </h2>

        {team.directMembers.length === 0 ? (
          <p className="mt-4 py-4 text-center text-sm text-slate-400">
            No members invited yet. Share your farmsa.site link to start earning!
          </p>
        ) : (
          <ul className="mt-3 divide-y divide-slate-100">
            {team.directMembers.map((member) => (
              <li key={member.id} className="py-3 flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                    {member.maskedPhone}
                  </p>
                  <p className="text-xs text-slate-400 tabular-nums">
                    Joined {formatSastDateTime(member.joinedAt)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#047857] tabular-nums">
                    +{formatZar(member.commissionEarned)}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums">
                    Invested {formatZar(member.totalInvested)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
