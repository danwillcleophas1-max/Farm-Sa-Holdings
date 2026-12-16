import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  FileCheck2,
  LogOut,
  PackagePlus,
  PauseCircle,
  Pencil,
  PlayCircle,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Upload,
  Users,
  XCircle,
} from 'lucide-react';
import { SOUTH_AFRICAN_BANKS, formatSastDateTime, formatZar } from '../data/saBanks';
import type { AdminDashboardResponse, FarmPackage } from '../types';
import { AdminInvestorModal } from './AdminInvestorModal';
import { AdminPackageEditModal } from './AdminPackageEditModal';
import { BrandMark } from './BrandMark';
import { DEFAULT_CERTIFICATE_IMAGE } from './CertificateModal';
import { PackageIcon, isImageIcon } from './PackageIcon';

const ADMIN_TOKEN_KEY = 'farmsa_admin_token';

function readStoredAdminToken(): string | null {
  try {
    return window.localStorage.getItem(ADMIN_TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeStoredAdminToken(nextToken: string | null): void {
  try {
    if (nextToken) {
      window.localStorage.setItem(ADMIN_TOKEN_KEY, nextToken);
    } else {
      window.localStorage.removeItem(ADMIN_TOKEN_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

interface AdminPortalProps {
  sastClock: string;
  onExitAdmin: () => void;
}

const PACKAGE_ICONS = [
  { value: '/assets/package-icons/cow.png', label: 'Dairy Cow' },
  { value: '/assets/package-icons/chicken.png', label: 'Poultry Hen' },
  { value: '/assets/package-icons/pig.png', label: 'Pasture Pig' },
  { value: '/assets/package-icons/barn.png', label: 'Farm Barn' },
  { value: '/assets/package-icons/crops.png', label: 'Sunlit Crops' },
  { value: '/assets/package-icons/tomatoes.png', label: 'Tomatoes' },
  { value: '/assets/package-icons/carrots.png', label: 'Carrots' },
  { value: '/assets/package-icons/windmill.png', label: 'Windmill' },
  { value: '🌱', label: 'Seedling' },
  { value: '🐄', label: 'Cattle' },
  { value: '🐔', label: 'Chicken' },
  { value: '🐷', label: 'Pig' },
];

export function AdminPortal({ sastClock, onExitAdmin }: AdminPortalProps) {
  const [adminToken, setAdminToken] = useState<string | null>(() => readStoredAdminToken());
  const [restoringSession, setRestoringSession] = useState<boolean>(() => Boolean(readStoredAdminToken()));
  const [statusMode, setStatusMode] = useState<'loading' | 'unclaimed' | 'claimed' | 'env'>('loading');
  const [loginInput, setLoginInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [dashboard, setDashboard] = useState<AdminDashboardResponse | null>(null);
  const [activeTab, setActiveTab] = useState<'packages' | 'bank' | 'certificate' | 'ledger' | 'users'>('packages');
  const [notice, setNotice] = useState('');
  const [actionError, setActionError] = useState('');

  // New Package Form
  const [pkgName, setPkgName] = useState('');
  const [pkgIcon, setPkgIcon] = useState('/assets/package-icons/cow.png');
  const [pkgDesc, setPkgDesc] = useState('');
  const [pkgPrice, setPkgPrice] = useState('');
  const [pkgDaily, setPkgDaily] = useState('');
  const [pkgDays, setPkgDays] = useState('365');

  // Bank Settings Form
  const [bankName, setBankName] = useState(SOUTH_AFRICAN_BANKS[6].name);
  const [branchCode, setBranchCode] = useState(SOUTH_AFRICAN_BANKS[6].branchCode);
  const [accountHolder, setAccountHolder] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountType, setAccountType] = useState('Cheque / Current');
  const [minDeposit, setMinDeposit] = useState('50');
  const [minWithdrawal, setMinWithdrawal] = useState('40');

  // Company Certificate Form
  const [certCompanyName, setCertCompanyName] = useState('Farm SA Agricultural Holdings (Pty) Ltd');
  const [certRegNumber, setCertRegNumber] = useState('');
  const [certIssueDate, setCertIssueDate] = useState('');
  const [certAddress, setCertAddress] = useState('Republic of South Africa');
  const [certDirector, setCertDirector] = useState('');
  const [certNotes, setCertNotes] = useState('');
  const [certImageDataUrl, setCertImageDataUrl] = useState('');
  const [confirmClearUsers, setConfirmClearUsers] = useState(false);

  // Platform Rules & Rates Form
  const [welcomeBonusInput, setWelcomeBonusInput] = useState('15');
  const [dailyCheckInInput, setDailyCheckInInput] = useState('1');
  const [freeFarmDailyInput, setFreeFarmDailyInput] = useState('2');
  const [freeFarmDaysInput, setFreeFarmDaysInput] = useState('30');
  const [level1RateInput, setLevel1RateInput] = useState('10');
  const [level2RateInput, setLevel2RateInput] = useState('5');
  const [level3RateInput, setLevel3RateInput] = useState('1');
  const [whatsappGroupUrlInput, setWhatsappGroupUrlInput] = useState('');
  const [telegramGroupUrlInput, setTelegramGroupUrlInput] = useState('');

  // Edit Package & Manage Investor Modals
  const [editingPackage, setEditingPackage] = useState<FarmPackage | null>(null);
  const [managedUserId, setManagedUserId] = useState<string | null>(null);
  const [userSearch, setUserSearch] = useState('');

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((data) => {
        setStatusMode(data.mode || 'claimed');
      })
      .catch(() => setStatusMode('claimed'));
  }, []);

  useEffect(() => {
    if (!adminToken) {
      setRestoringSession(false);
      return;
    }

    let cancelled = false;

    async function syncAdminDashboard(isInitial: boolean) {
      try {
        const res = await fetch('/api/admin/dashboard', {
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (cancelled) return;
        if (res.status === 401 || res.status === 403) {
          writeStoredAdminToken(null);
          setAdminToken(null);
          setDashboard(null);
          return;
        }
        if (res.ok) {
          const data: AdminDashboardResponse = await res.json();
          if (!cancelled) {
            setDashboard(data);
            if (isInitial) syncBankForm(data);
          }
        }
      } catch {
        // Keep current dashboard on transient network hiccup
      } finally {
        if (isInitial && !cancelled) {
          setRestoringSession(false);
        }
      }
    }

    syncAdminDashboard(true);
    const poll = setInterval(() => syncAdminDashboard(false), 20_000);
    return () => {
      cancelled = true;
      clearInterval(poll);
    };
  }, [adminToken]);

  function syncBankForm(data: AdminDashboardResponse) {
    if (data.bankSettings.bankName) {
      setBankName(data.bankSettings.bankName);
      setBranchCode(data.bankSettings.branchCode);
      setAccountHolder(data.bankSettings.accountHolder);
      setAccountNumber(data.bankSettings.accountNumber);
      setAccountType(data.bankSettings.accountType || 'Cheque / Current');
    }
    setMinDeposit(String(data.bankSettings.minDeposit || 50));
    setMinWithdrawal(String(data.bankSettings.minWithdrawal || 40));
    if (data.platformSettings) {
      setWelcomeBonusInput(String(data.platformSettings.welcomeBonus ?? 15));
      setDailyCheckInInput(String(data.platformSettings.dailyCheckIn ?? 1));
      setFreeFarmDailyInput(String(data.platformSettings.freeFarmDaily ?? 2));
      setFreeFarmDaysInput(String(data.platformSettings.freeFarmDays ?? 30));
      setLevel1RateInput(String(data.platformSettings.level1Rate ?? 10));
      setLevel2RateInput(String(data.platformSettings.level2Rate ?? 5));
      setLevel3RateInput(String(data.platformSettings.level3Rate ?? 1));
      setWhatsappGroupUrlInput(data.platformSettings.whatsappGroupUrl || '');
      setTelegramGroupUrlInput(data.platformSettings.telegramGroupUrl || '');
    }
    if (data.companyCertificate) {
      setCertCompanyName(data.companyCertificate.companyName || 'Farm SA Agricultural Holdings (Pty) Ltd');
      setCertRegNumber(data.companyCertificate.registrationNumber || '');
      setCertIssueDate(data.companyCertificate.issueDate || '');
      setCertAddress(data.companyCertificate.registeredAddress || 'Republic of South Africa');
      setCertDirector(data.companyCertificate.directorName || '');
      setCertNotes(data.companyCertificate.notes || '');
      setCertImageDataUrl(data.companyCertificate.imageDataUrl || '');
    }
  }

  async function handleAdminAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const endpoint = statusMode === 'unclaimed' ? '/api/admin/claim' : '/api/admin/login';
      const body =
        statusMode === 'unclaimed'
          ? { login: loginInput, password: passwordInput, confirmPassword: confirmPasswordInput }
          : { login: loginInput, password: passwordInput };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Admin sign-in failed.');
        return;
      }
      writeStoredAdminToken(data.token);
      setAdminToken(data.token);
      setDashboard(data.dashboard);
      syncBankForm(data.dashboard);
    } catch {
      setAuthError('Network error.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function createPackage(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    setActionError('');
    setNotice('');
    try {
      const res = await fetch('/api/admin/packages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name: pkgName,
          icon: pkgIcon,
          description: pkgDesc,
          price: Number(pkgPrice),
          dailyProfit: Number(pkgDaily),
          durationDays: Number(pkgDays),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Could not add package.');
        return;
      }
      setDashboard(data);
      setPkgName('');
      setPkgDesc('');
      setPkgPrice('');
      setPkgDaily('');
      setPkgDays('365');
      setNotice('Farm package published to investors.');
    } catch {
      setActionError('Network error creating package.');
    }
  }

  async function togglePackage(id: string, active: boolean) {
    if (!adminToken) return;
    setActionError('');
    try {
      const res = await fetch(`/api/admin/packages/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ active: !active }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Could not update package status.');
        return;
      }
      setDashboard(data);
    } catch {
      setActionError('Network error updating package.');
    }
  }

  async function deletePackage(id: string) {
    if (!adminToken) return;
    setActionError('');
    try {
      const res = await fetch(`/api/admin/packages/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Could not remove package.');
        return;
      }
      setDashboard(data);
      setNotice('Package removed.');
    } catch {
      setActionError('Network error removing package.');
    }
  }

  async function saveBankSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    setActionError('');
    setNotice('');
    try {
      const res = await fetch('/api/admin/bank-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          bankName,
          branchCode,
          accountHolder,
          accountNumber,
          accountType,
          minDeposit: Number(minDeposit),
          minWithdrawal: Number(minWithdrawal),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Could not save bank settings.');
        return;
      }
      setDashboard(data);
      setNotice('South African EFT bank details saved.');
    } catch {
      setActionError('Network error saving bank details.');
    }
  }

  async function savePlatformSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    setActionError('');
    setNotice('');
    try {
      const res = await fetch('/api/admin/platform-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          welcomeBonus: Number(welcomeBonusInput),
          dailyCheckIn: Number(dailyCheckInInput),
          freeFarmDaily: Number(freeFarmDailyInput),
          freeFarmDays: Number(freeFarmDaysInput),
          level1Rate: Number(level1RateInput),
          level2Rate: Number(level2RateInput),
          level3Rate: Number(level3RateInput),
          whatsappGroupUrl: whatsappGroupUrlInput,
          telegramGroupUrl: telegramGroupUrlInput,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Could not save platform settings.');
        return;
      }
      setDashboard(data);
      syncBankForm(data);
      setNotice('Platform bonuses and referral rates updated.');
    } catch {
      setActionError('Network error saving platform settings.');
    }
  }

  function handleCertificateFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|jpg|webp)$/.test(file.type)) {
      setActionError('Please upload a PNG, JPG, or WEBP certificate image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setActionError('Certificate image must be smaller than 2 MB.');
      return;
    }
    setActionError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCertImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function saveCertificateSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!adminToken) return;
    setActionError('');
    setNotice('');
    try {
      const res = await fetch('/api/admin/certificate', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          companyName: certCompanyName,
          registrationNumber: certRegNumber,
          issueDate: certIssueDate,
          registeredAddress: certAddress,
          directorName: certDirector,
          notes: certNotes,
          imageDataUrl: certImageDataUrl,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Could not save company certificate.');
        return;
      }
      setDashboard(data);
      setNotice('Company certificate updated on platform.');
    } catch {
      setActionError('Network error saving certificate.');
    }
  }

  async function clearAllMembers() {
    if (!adminToken) return;
    setActionError('');
    setNotice('');
    try {
      const res = await fetch('/api/admin/users', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setActionError(data.error || 'Could not clear members.');
        return;
      }
      setDashboard(data);
      setConfirmClearUsers(false);
      setNotice('All member accounts, farms, deposits, and withdrawals have been cleared.');
    } catch {
      setActionError('Network error clearing members.');
    }
  }

  async function reviewItem(kind: 'deposits' | 'withdrawals', id: string, action: 'approve' | 'reject') {
    if (!adminToken) return;
    setActionError('');
    setNotice('');
    const res = await fetch(`/api/admin/${kind}/${id}/review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ action }),
    });
    const data = await res.json();
    if (!res.ok) {
      setActionError(data.error || 'Review failed.');
      return;
    }
    setDashboard(data);
    setNotice(
      kind === 'deposits'
        ? action === 'approve'
          ? 'Deposit approved and ZAR credited.'
          : 'Deposit rejected.'
        : action === 'approve'
        ? 'Withdrawal marked as paid.'
        : 'Withdrawal rejected and ZAR refunded.'
    );
  }

  if (restoringSession) {
    return (
      <div className="min-h-screen bg-[#f4f7f6] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-slate-200/80 px-6 py-5 shadow-xs flex items-center gap-3">
          <BrandMark size={36} />
          <div>
            <p className="text-sm font-bold text-slate-900">Farm SA Admin</p>
            <p className="text-xs text-slate-500">Restoring admin session...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!adminToken || !dashboard) {
    return (
      <div className="min-h-screen bg-[#f4f7f6] flex flex-col">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
          <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <BrandMark size={32} />
              <div>
                <div className="text-sm font-bold text-slate-900">Farm SA Admin Portal</div>
                <div className="text-[11px] text-[#047857]">farmsa.site</div>
              </div>
            </div>
            <button
              type="button"
              onClick={onExitAdmin}
              className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 flex items-center gap-1.5"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Investor App</span>
            </button>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#047857] flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>

            <h1 className="mt-4 text-xl font-bold text-slate-900">
              {statusMode === 'unclaimed' ? 'Claim Admin Portal' : 'Admin Portal Sign In'}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {statusMode === 'unclaimed'
                ? 'First-time setup: choose your private administrator login and password. Once claimed, registration locks permanently.'
                : 'Sign in with your administrator credentials to manage packages, SA bank details, and ZAR requests.'}
            </p>

            {authError && (
              <div className="mt-4 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
                {authError}
              </div>
            )}

            <form onSubmit={handleAdminAuth} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Login / Phone
                </label>
                <input
                  type="text"
                  required
                  value={loginInput}
                  onChange={(e) => setLoginInput(e.target.value)}
                  placeholder="e.g. admin or 0821234567"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Admin Password
                </label>
                <input
                  type="password"
                  required
                  minLength={statusMode === 'unclaimed' ? 8 : 1}
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder={statusMode === 'unclaimed' ? 'Minimum 8 characters' : 'Enter password'}
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                />
              </div>

              {statusMode === 'unclaimed' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Confirm Admin Password
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Re-enter admin password"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading || statusMode === 'loading'}
                className="w-full h-12 rounded-2xl bg-[#047857] hover:bg-[#065f46] disabled:opacity-60 text-white font-semibold text-sm transition-colors"
              >
                {authLoading
                  ? 'Verifying...'
                  : statusMode === 'unclaimed'
                  ? 'Claim & Lock Admin Portal'
                  : 'Sign In to Admin Portal'}
              </button>
            </form>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-10">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BrandMark size={32} />
            <div>
              <div className="text-sm font-bold text-slate-900">Farm SA Admin</div>
              <div className="text-[11px] font-mono text-slate-500 tabular-nums">{sastClock}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onExitAdmin}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Investor View
            </button>
            <button
              type="button"
              onClick={() => {
                writeStoredAdminToken(null);
                setAdminToken(null);
                setDashboard(null);
              }}
              className="min-h-[40px] px-3 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* KPI Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
            <p className="text-xs text-slate-500">Registered Investors</p>
            <p className="mt-1 text-2xl font-bold text-slate-900 tabular-nums">
              {dashboard.stats.totalUsers}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
            <p className="text-xs text-slate-500">Approved ZAR Deposits</p>
            <p className="mt-1 text-2xl font-bold text-[#047857] tabular-nums">
              {formatZar(dashboard.stats.totalApprovedDeposits)}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
            <p className="text-xs text-slate-500">Pending Deposits</p>
            <p className="mt-1 text-2xl font-bold text-amber-600 tabular-nums">
              {dashboard.stats.pendingDepositsCount}
            </p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
            <p className="text-xs text-slate-500">Pending Withdrawals</p>
            <p className="mt-1 text-2xl font-bold text-rose-600 tabular-nums">
              {dashboard.stats.pendingWithdrawalsCount}
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-white rounded-2xl border border-slate-200/80 w-fit">
          {[
            { id: 'packages', label: 'Farm Packages' },
            { id: 'bank', label: 'Bank & Rules' },
            { id: 'certificate', label: 'Company Certificate' },
            {
              id: 'ledger',
              label: `Deposits & Withdrawals (${
                dashboard.stats.pendingDepositsCount + dashboard.stats.pendingWithdrawalsCount
              })`,
            },
            { id: 'users', label: `Investors (${dashboard.users.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-[#047857] text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {notice && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-medium text-[#047857]">
            {notice}
          </div>
        )}
        {actionError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-medium text-rose-700">
            {actionError}
          </div>
        )}

        {/* Tab 1: Farm Packages */}
        {activeTab === 'packages' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={createPackage}
              className="lg:col-span-5 bg-white rounded-3xl border border-slate-200/80 p-5 space-y-4"
            >
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <PackagePlus className="w-5 h-5 text-[#047857]" />
                <h2>Add Custom Farm Package</h2>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Package Icon (Poster Animals & Farm Icons)
                </label>
                <div className="flex flex-wrap gap-2">
                  {PACKAGE_ICONS.map((ic) => (
                    <button
                      key={ic.value}
                      type="button"
                      title={ic.label}
                      onClick={() => setPkgIcon(ic.value)}
                      className={`w-11 h-11 rounded-xl overflow-hidden text-xl flex items-center justify-center border-2 transition-all ${
                        pkgIcon === ic.value
                          ? 'bg-emerald-50 border-[#047857] ring-2 ring-[#047857]/20'
                          : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {isImageIcon(ic.value) ? (
                        <img
                          src={ic.value}
                          alt={ic.label}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        ic.value
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Package Name
                </label>
                <input
                  type="text"
                  required
                  value={pkgName}
                  onChange={(e) => setPkgName(e.target.value)}
                  placeholder="e.g. Karoo Maize Plot"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={pkgDesc}
                  onChange={(e) => setPkgDesc(e.target.value)}
                  placeholder="Entry-level irrigated maize cultivation plot in Free State."
                  className="w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#047857]/25 focus:border-[#047857]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Price (ZAR)
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="0.01"
                    required
                    value={pkgPrice}
                    onChange={(e) => setPkgPrice(e.target.value)}
                    placeholder="100"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Daily (ZAR)
                  </label>
                  <input
                    type="number"
                    min="0.5"
                    step="0.01"
                    required
                    value={pkgDaily}
                    onChange={(e) => setPkgDaily(e.target.value)}
                    placeholder="12"
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    required
                    value={pkgDays}
                    onChange={(e) => setPkgDays(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-2xl bg-[#047857] hover:bg-[#065f46] text-white font-semibold text-sm transition-colors"
              >
                Publish Farm Package
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {dashboard.packages.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200/80 p-8 text-center text-sm text-slate-500">
                  No custom packages added yet. Use the form to publish your first Farm SA package.
                </div>
              ) : (
                dashboard.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start gap-3">
                      <PackageIcon
                        icon={pkg.icon}
                        alt={pkg.name}
                        className="w-12 h-12 rounded-2xl"
                        emojiClassName="text-2xl"
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-slate-900">{pkg.name}</h3>
                          <span className="text-xs font-semibold text-slate-500">
                            · {pkg.active ? 'Active' : 'Paused'}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">{pkg.description}</p>
                        <p className="text-xs font-mono text-[#047857] font-semibold mt-1 tabular-nums">
                          Price {formatZar(pkg.price)} · {formatZar(pkg.dailyProfit)}/day · {pkg.durationDays}d
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditingPackage(pkg)}
                        className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePackage(pkg.id, pkg.active)}
                        className="min-h-[40px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1"
                      >
                        {pkg.active ? <PauseCircle className="w-4 h-4" /> : <PlayCircle className="w-4 h-4" />}
                        <span>{pkg.active ? 'Pause' : 'Enable'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePackage(pkg.id)}
                        className="min-h-[40px] min-w-[40px] rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100 flex items-center justify-center"
                        aria-label="Delete package"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab 2: SA Bank Details & Platform Rules */}
        {activeTab === 'bank' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <form
              onSubmit={saveBankSettings}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <Building2 className="w-5 h-5 text-[#047857]" />
                <h2>Official South African Bank Details</h2>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  South African Bank
                </label>
                <select
                  value={bankName}
                  onChange={(e) => {
                    const chosen = e.target.value;
                    setBankName(chosen);
                    const found = SOUTH_AFRICAN_BANKS.find((b) => b.name === chosen);
                    if (found) setBranchCode(found.branchCode);
                  }}
                  className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white"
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
                  Account Holder Name
                </label>
                <input
                  type="text"
                  required
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="e.g. Farm SA Holdings (Pty) Ltd"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Account Number
                  </label>
                  <input
                    type="text"
                    required
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="10-digit account number"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Branch Code
                  </label>
                  <input
                    type="text"
                    value={branchCode}
                    onChange={(e) => setBranchCode(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Account Type
                  </label>
                  <select
                    value={accountType}
                    onChange={(e) => setAccountType(e.target.value)}
                    className="w-full h-11 px-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    <option value="Cheque / Current">Cheque / Current</option>
                    <option value="Savings">Savings</option>
                    <option value="Business Account">Business Account</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Min Deposit (ZAR)
                  </label>
                  <input
                    type="number"
                    min="50"
                    value={minDeposit}
                    onChange={(e) => setMinDeposit(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Min Withdraw (ZAR)
                  </label>
                  <input
                    type="number"
                    min="40"
                    value={minWithdrawal}
                    onChange={(e) => setMinWithdrawal(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-2xl bg-[#047857] hover:bg-[#065f46] text-white font-semibold text-sm transition-colors"
              >
                Save Bank Details
              </button>
            </form>

            <form
              onSubmit={savePlatformSettings}
              className="bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
                <SlidersHorizontal className="w-5 h-5 text-[#047857]" />
                <h2>Bonuses, Free Plan & Referral Rates</h2>
              </div>
              <p className="text-xs text-slate-500">
                Control member sign-up rewards, daily SAST check-in payout, free starter plan, and 3-tier referral commissions.
              </p>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Welcome Bonus (ZAR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={welcomeBonusInput}
                    onChange={(e) => setWelcomeBonusInput(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Daily Check-In (ZAR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={dailyCheckInInput}
                    onChange={(e) => setDailyCheckInInput(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Free Plan Daily (ZAR)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.5"
                    required
                    value={freeFarmDailyInput}
                    onChange={(e) => setFreeFarmDailyInput(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Free Plan Days
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    required
                    value={freeFarmDaysInput}
                    onChange={(e) => setFreeFarmDaysInput(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Level 1 (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    required
                    value={level1RateInput}
                    onChange={(e) => setLevel1RateInput(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Level 2 (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    required
                    value={level2RateInput}
                    onChange={(e) => setLevel2RateInput(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Level 3 (%)
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.5"
                    required
                    value={level3RateInput}
                    onChange={(e) => setLevel3RateInput(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
                  Support Group Links (WhatsApp & Telegram)
                </p>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    WhatsApp Support Group URL
                  </label>
                  <input
                    type="url"
                    value={whatsappGroupUrlInput}
                    onChange={(e) => setWhatsappGroupUrlInput(e.target.value)}
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Telegram Support Group URL
                  </label>
                  <input
                    type="url"
                    value={telegramGroupUrlInput}
                    onChange={(e) => setTelegramGroupUrlInput(e.target.value)}
                    placeholder="https://t.me/..."
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-12 rounded-2xl bg-[#0f172a] hover:bg-slate-800 text-white font-semibold text-sm transition-colors"
              >
                Save Platform Rules
              </button>
            </form>
          </div>
        )}

        {/* Tab 3: Company Certificate */}
        {activeTab === 'certificate' && (
          <form
            onSubmit={saveCertificateSettings}
            className="max-w-xl bg-white rounded-3xl border border-slate-200/80 p-6 space-y-4"
          >
            <div className="flex items-center gap-2 text-slate-900 font-bold text-base">
              <FileCheck2 className="w-5 h-5 text-[#047857]" />
              <h2>Company Registration Certificate</h2>
            </div>
            <p className="text-xs text-slate-500">
              Upload your official CIPC / company certificate image or fill in your registration details below to display on Farm SA.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Upload Certificate Image (PNG, JPG, WEBP · Optional)
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <label className="min-h-[42px] px-4 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 inline-flex items-center gap-2 cursor-pointer">
                  <Upload className="w-4 h-4 text-[#047857]" />
                  <span>{certImageDataUrl ? 'Replace Certificate Image' : 'Choose Image File'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleCertificateFile}
                    className="hidden"
                  />
                </label>
                {certImageDataUrl && (
                  <button
                    type="button"
                    onClick={() => setCertImageDataUrl('')}
                    className="min-h-[42px] px-3 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold"
                  >
                    Remove Image
                  </button>
                )}
              </div>
              <div className="mt-3 rounded-2xl border border-slate-200 p-2 bg-slate-50">
                <img
                  src={certImageDataUrl || DEFAULT_CERTIFICATE_IMAGE}
                  alt="Active company certificate preview"
                  referrerPolicy="no-referrer"
                  className="max-h-48 w-auto mx-auto rounded-xl object-contain"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Registered Company Name
              </label>
              <input
                type="text"
                required
                value={certCompanyName}
                onChange={(e) => setCertCompanyName(e.target.value)}
                placeholder="Farm SA Agricultural Holdings (Pty) Ltd"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  CIPC / Registration Number
                </label>
                <input
                  type="text"
                  value={certRegNumber}
                  onChange={(e) => setCertRegNumber(e.target.value)}
                  placeholder="e.g. 2026/123456/07"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Issue Date
                </label>
                <input
                  type="text"
                  value={certIssueDate}
                  onChange={(e) => setCertIssueDate(e.target.value)}
                  placeholder="YYYY-MM-DD"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registered Address
                </label>
                <input
                  type="text"
                  value={certAddress}
                  onChange={(e) => setCertAddress(e.target.value)}
                  placeholder="Johannesburg, South Africa"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Director / Authorized Signatory
                </label>
                <input
                  type="text"
                  value={certDirector}
                  onChange={(e) => setCertDirector(e.target.value)}
                  placeholder="Optional director name"
                  className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Certificate Notes
              </label>
              <textarea
                rows={2}
                value={certNotes}
                onChange={(e) => setCertNotes(e.target.value)}
                className="w-full p-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-2xl bg-[#047857] hover:bg-[#065f46] text-white font-semibold text-sm transition-colors"
            >
              Save Company Certificate
            </button>
          </form>
        )}

        {/* Tab 3: Deposits & Withdrawals */}
        {activeTab === 'ledger' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900">EFT Deposit Requests</h2>
              {dashboard.deposits.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No deposit requests submitted yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {dashboard.deposits.map((d) => (
                    <div key={d.id} className="py-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-900 tabular-nums">
                            {d.userPhone} · {formatZar(d.amount)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {d.senderBank} · Ref: {d.reference} · {formatSastDateTime(d.createdAt)}
                          </p>
                        </div>
                        <span className="text-xs font-bold uppercase text-slate-600">{d.status}</span>
                      </div>
                      {d.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => reviewItem('deposits', d.id, 'approve')}
                            className="min-h-[38px] px-3.5 rounded-xl bg-[#047857] text-white text-xs font-semibold flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Approve & Credit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => reviewItem('deposits', d.id, 'reject')}
                            className="min-h-[38px] px-3.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="bg-white rounded-3xl border border-slate-200/80 p-5 space-y-3">
              <h2 className="text-base font-bold text-slate-900">ZAR Withdrawal Requests</h2>
              {dashboard.withdrawals.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No withdrawal requests submitted yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {dashboard.withdrawals.map((w) => (
                    <div key={w.id} className="py-3.5 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-900 tabular-nums">
                            {w.userPhone} · {formatZar(w.amount)}
                          </p>
                          <p className="text-xs text-slate-500">
                            {w.bankName} ({w.branchCode}) · Acc {w.accountNumber} · {w.accountHolder}
                          </p>
                          <p className="text-xs text-slate-400 tabular-nums">
                            {formatSastDateTime(w.createdAt)}
                          </p>
                        </div>
                        <span className="text-xs font-bold uppercase text-slate-600">{w.status}</span>
                      </div>
                      {w.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => reviewItem('withdrawals', w.id, 'approve')}
                            className="min-h-[38px] px-3.5 rounded-xl bg-[#047857] text-white text-xs font-semibold flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Mark Paid</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => reviewItem('withdrawals', w.id, 'reject')}
                            className="min-h-[38px] px-3.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Reject & Refund</span>
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}

        {/* Tab 4: Investors */}
        {activeTab === 'users' && (
          <section className="bg-white rounded-3xl border border-slate-200/80 p-5 overflow-x-auto space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#047857]" />
                <h2 className="text-base font-bold text-slate-900">Registered Investor Accounts</h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {dashboard.users.length > 0 && (
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Search phone or ref..."
                      className="h-9 pl-9 pr-3 rounded-xl border border-slate-200 text-xs w-44 sm:w-52"
                    />
                  </div>
                )}

                {dashboard.users.length > 0 && (
                  <div className="flex items-center gap-2">
                    {confirmClearUsers ? (
                      <>
                        <button
                          type="button"
                          onClick={clearAllMembers}
                          className="min-h-[38px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold"
                        >
                          Confirm Clear All ({dashboard.users.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearUsers(false)}
                          className="min-h-[38px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmClearUsers(true)}
                        className="min-h-[38px] px-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Clear All Members</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>

            {dashboard.users.length === 0 ? (
              <p className="text-sm text-slate-500 py-4">No investors registered yet.</p>
            ) : (
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs text-slate-500">
                    <th className="py-2.5 pr-4">Mobile</th>
                    <th className="py-2.5 pr-4">Ref Code</th>
                    <th className="py-2.5 pr-4">Balance</th>
                    <th className="py-2.5 pr-4">Invested</th>
                    <th className="py-2.5 pr-4">Earnings</th>
                    <th className="py-2.5 pr-4">Packages</th>
                    <th className="py-2.5 pr-4">Joined (SAST)</th>
                    <th className="py-2.5 text-right">Controls</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 tabular-nums">
                  {dashboard.users
                    .filter((u) => {
                      const q = userSearch.trim().toLowerCase();
                      if (!q) return true;
                      return (
                        u.phone.toLowerCase().includes(q) ||
                        u.referralCode.toLowerCase().includes(q)
                      );
                    })
                    .map((u) => (
                      <tr key={u.id}>
                        <td className="py-3 pr-4 font-mono font-semibold text-slate-900">{u.phone}</td>
                        <td className="py-3 pr-4 font-mono text-xs text-slate-600">{u.referralCode}</td>
                        <td className="py-3 pr-4 font-semibold text-[#047857]">
                          {formatZar(u.availableBalance)}
                        </td>
                        <td className="py-3 pr-4">{formatZar(u.totalInvested)}</td>
                        <td className="py-3 pr-4">{formatZar(u.totalEarnings)}</td>
                        <td className="py-3 pr-4">{u.activeFarmsCount}</td>
                        <td className="py-3 pr-4 text-xs text-slate-500 whitespace-nowrap">
                          {formatSastDateTime(u.createdAt)}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setManagedUserId(u.id)}
                            className="min-h-[34px] px-3 rounded-xl bg-[#047857] hover:bg-[#065f46] text-white text-xs font-semibold"
                          >
                            Manage
                          </button>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            )}
          </section>
        )}
      </main>

      {editingPackage && adminToken && (
        <AdminPackageEditModal
          pkg={editingPackage}
          icons={PACKAGE_ICONS}
          adminToken={adminToken}
          onClose={() => setEditingPackage(null)}
          onUpdated={(nextDashboard, msg) => {
            setDashboard(nextDashboard);
            setNotice(msg);
          }}
        />
      )}

      {managedUserId &&
        adminToken &&
        (() => {
          const targetUser = dashboard.users.find((u) => u.id === managedUserId);
          if (!targetUser) return null;
          return (
            <AdminInvestorModal
              user={targetUser}
              packages={dashboard.packages}
              adminToken={adminToken}
              onClose={() => setManagedUserId(null)}
              onUpdated={(nextDashboard, msg) => {
                setDashboard(nextDashboard);
                setNotice(msg);
              }}
            />
          );
        })()}
    </div>
  );
}
