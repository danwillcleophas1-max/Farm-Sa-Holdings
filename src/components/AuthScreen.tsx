import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, FileCheck2, Lock, Phone, Sprout, Ticket } from 'lucide-react';
import type { CompanyCertificate } from '../types';
import { BrandMark } from './BrandMark';
import { CertificateModal } from './CertificateModal';
import { SupportGroupsCard, SupportHeaderIcons } from './SupportGroupsCard';

interface AuthScreenProps {
  initialReferralCode: string;
  onSuccess: (token: string, dashboard: any) => void;
  sastClock: string;
}

export function AuthScreen({ initialReferralCode, onSuccess, sastClock }: AuthScreenProps) {
  const [mode, setMode] = useState<'register' | 'login'>(initialReferralCode ? 'register' : 'register');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [referralCode, setReferralCode] = useState(initialReferralCode);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [certificate, setCertificate] = useState<CompanyCertificate | null>(null);
  const [showCertificate, setShowCertificate] = useState(false);
  const [supportLinks, setSupportLinks] = useState({ whatsappGroupUrl: '', telegramGroupUrl: '' });

  useEffect(() => {
    fetch('/api/certificate')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setCertificate(data);
      })
      .catch(() => {});

    fetch('/api/support-links')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) {
          setSupportLinks({
            whatsappGroupUrl: data.whatsappGroupUrl || '',
            telegramGroupUrl: data.telegramGroupUrl || '',
          });
        }
      })
      .catch(() => {});
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login';
      const payload =
        mode === 'register'
          ? { phone, password, confirmPassword, referralCode: referralCode.trim() }
          : { phone, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      onSuccess(data.token, data.dashboard);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f4f7f6] flex flex-col">
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BrandMark size={34} />
            <div className="leading-tight">
              <div className="text-base font-bold text-slate-900 tracking-tight">Farm SA</div>
              <div className="text-[11px] font-medium text-[#047857]">farmsa.site</div>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <SupportHeaderIcons
              whatsappUrl={supportLinks.whatsappGroupUrl}
              telegramUrl={supportLinks.telegramGroupUrl}
            />
            <div className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-mono font-medium tabular-nums whitespace-nowrap">
              {sastClock}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-6 md:py-8 space-y-5">
        <section className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-7 shadow-sm">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
                mode === 'register'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`min-h-[44px] rounded-lg text-sm font-semibold transition-colors ${
                mode === 'login'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            {mode === 'register' ? 'Create Investor Account' : 'Welcome Back'}
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {mode === 'register'
              ? 'Register with your SA mobile number and password only.'
              : 'Sign in with your registered mobile number.'}
          </p>

          {error && (
            <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                South African Mobile Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="082 123 4567"
                  autoComplete="tel"
                  className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                  className="w-full h-12 pl-10 pr-12 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 hover:text-slate-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      autoComplete="new-password"
                      className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Referral Code <span className="font-normal text-slate-400">(Optional)</span>
                  </label>
                  <div className="relative">
                    <Ticket className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={referralCode}
                      onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                      placeholder="e.g. FSA98050LF"
                      className="w-full h-12 pl-10 pr-4 rounded-xl border border-slate-200 bg-slate-50/70 text-slate-900 text-sm font-mono uppercase focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                    />
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 rounded-xl bg-[#047857] hover:bg-[#065f46] disabled:opacity-60 text-white font-semibold text-sm transition-colors shadow-sm"
            >
              {loading
                ? 'Please wait...'
                : mode === 'register'
                ? 'Create Account & Activate Free Farm'
                : 'Sign In to Farm SA'}
            </button>
          </form>
        </section>

        <section className="bg-gradient-to-br from-[#065f46] via-[#054e3a] to-[#033a2b] text-white rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-2 text-[#facc15] text-xs font-semibold tracking-wide">
            <Sprout className="w-4 h-4" />
            <span>SOUTH AFRICAN AGRICULTURAL YIELDS</span>
          </div>
          <h1 className="mt-3 text-2xl md:text-3xl font-bold tracking-tight leading-tight text-balance">
            Grow daily ZAR returns on Farm SA
          </h1>
          <p className="mt-2.5 text-sm text-emerald-100/90 leading-relaxed">
            Register in seconds with your South African mobile number. All balances start at R0,00 until you check in or invest.
          </p>

          <div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-emerald-100">Welcome Bonus Credit</span>
              <span className="font-mono font-semibold text-[#facc15] tabular-nums">R15,00</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-emerald-100">Free 30-Day Starter Farm</span>
              <span className="font-mono font-semibold text-white tabular-nums">R2,00 / day</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-emerald-100">Daily SAST Check-In</span>
              <span className="font-mono font-semibold text-white tabular-nums">R1,00 / day</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-emerald-100">3-Tier Team Commissions</span>
              <span className="font-mono font-semibold text-emerald-200 tabular-nums">10% · 5% · 1%</span>
            </div>
          </div>

          {certificate && (
            <button
              type="button"
              onClick={() => setShowCertificate(true)}
              className="mt-5 w-full min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/18 border border-white/15 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <FileCheck2 className="w-4 h-4 text-[#facc15]" />
              <span>View Company Certificate</span>
            </button>
          )}
        </section>

        <SupportGroupsCard
          whatsappUrl={supportLinks.whatsappGroupUrl}
          telegramUrl={supportLinks.telegramGroupUrl}
        />
      </main>

      {showCertificate && certificate && (
        <CertificateModal certificate={certificate} onClose={() => setShowCertificate(false)} />
      )}
    </div>
  );
}
