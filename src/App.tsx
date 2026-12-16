import { useEffect, useState } from 'react';
import { Handshake, Home, Tractor, Wallet } from 'lucide-react';
import { AdminPortal } from './components/AdminPortal';
import { AuthScreen } from './components/AuthScreen';
import { BrandMark } from './components/BrandMark';
import { CertificateModal } from './components/CertificateModal';
import { FarmsView } from './components/FarmsView';
import { HomeView } from './components/HomeView';
import { SupportHeaderIcons } from './components/SupportGroupsCard';
import { TeamView } from './components/TeamView';
import { DepositModal, InvestModal, WithdrawModal } from './components/WalletModals';
import { WalletView } from './components/WalletView';
import { formatSastClock, formatZar } from './data/saBanks';
import type { DashboardResponse, FarmPackage } from './types';

type TabKey = 'home' | 'farms' | 'team' | 'wallet';
const USER_TOKEN_KEY = 'farmsa_user_token';

function readStoredUserToken(): string | null {
  try {
    return window.localStorage.getItem(USER_TOKEN_KEY);
  } catch {
    return null;
  }
}

function writeStoredUserToken(nextToken: string | null): void {
  try {
    if (nextToken) {
      window.localStorage.setItem(USER_TOKEN_KEY, nextToken);
    } else {
      window.localStorage.removeItem(USER_TOKEN_KEY);
    }
  } catch {
    // Ignore storage restriction
  }
}

export default function App() {
  const [sastClock, setSastClock] = useState(() => formatSastClock());
  const [isAdminRoute, setIsAdminRoute] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return window.location.pathname.startsWith('/admin') || params.get('portal') === 'admin';
  });
  const [initialReferralCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return (params.get('ref') || '').trim().toUpperCase();
  });

  const [token, setToken] = useState<string | null>(() => readStoredUserToken());
  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [restoringSession, setRestoringSession] = useState<boolean>(() => Boolean(readStoredUserToken()));
  const [activeTab, setActiveTab] = useState<TabKey>('home');
  const [checkingIn, setCheckingIn] = useState(false);
  const [toast, setToast] = useState('');

  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [showCertificate, setShowCertificate] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<FarmPackage | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setSastClock(formatSastClock());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!token) {
      setRestoringSession(false);
      return;
    }

    let cancelled = false;

    async function syncDashboard(isInitial: boolean) {
      try {
        const res = await fetch('/api/me', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (cancelled) return;
        if (res.status === 401 || res.status === 403 || res.status === 404) {
          writeStoredUserToken(null);
          setToken(null);
          setDashboard(null);
          return;
        }
        if (res.ok) {
          const data: DashboardResponse = await res.json();
          if (!cancelled) setDashboard(data);
        }
      } catch {
        // Keep current state on transient network hiccup
      } finally {
        if (isInitial && !cancelled) {
          setRestoringSession(false);
        }
      }
    }

    syncDashboard(true);
    const poll = setInterval(() => syncDashboard(false), 15_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        syncDashboard(false);
      }
    };
    const onFocus = () => syncDashboard(false);
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onFocus);

    return () => {
      cancelled = true;
      clearInterval(poll);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onFocus);
    };
  }, [token]);

  function showNotification(msg: string) {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? '' : prev));
    }, 3200);
  }

  async function handleCheckIn() {
    if (!token || checkingIn) return;
    setCheckingIn(true);
    try {
      const res = await fetch('/api/checkin', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) {
        showNotification(data.error || 'Could not claim daily check-in.');
        return;
      }
      setDashboard(data);
      const rewardAmt = formatZar(data.platformSettings?.dailyCheckIn ?? 1);
      showNotification(`Claimed ${rewardAmt} SAST Daily Check-In! Added to your balance.`);
    } catch {
      showNotification('Network error claiming check-in.');
    } finally {
      setCheckingIn(false);
    }
  }

  function handleExitAdmin() {
    if (window.location.pathname.startsWith('/admin') || window.location.search.includes('portal=admin')) {
      window.history.replaceState({}, '', '/');
    }
    setIsAdminRoute(false);
  }

  if (isAdminRoute) {
    return <AdminPortal sastClock={sastClock} onExitAdmin={handleExitAdmin} />;
  }

  if (restoringSession) {
    return (
      <div className="min-h-screen bg-[#f4f7f6] flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl border border-slate-200/80 px-6 py-5 shadow-xs flex items-center gap-3">
          <BrandMark size={36} />
          <div>
            <p className="text-sm font-bold text-slate-900">Farm SA</p>
            <p className="text-xs text-slate-500">Syncing your ZAR balance...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!token || !dashboard) {
    return (
      <AuthScreen
        initialReferralCode={initialReferralCode}
        sastClock={sastClock}
        onSuccess={(newToken, initialDashboard) => {
          writeStoredUserToken(newToken);
          setToken(newToken);
          setDashboard(initialDashboard);
        }}
      />
    );
  }

  const navItems: Array<{ id: TabKey; label: string; icon: typeof Home }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'farms', label: 'Farms', icon: Tractor },
    { id: 'team', label: 'Team', icon: Handshake },
    { id: 'wallet', label: 'Wallet', icon: Wallet },
  ];

  return (
    <div className="min-h-screen bg-[#f4f7f6] pb-24 md:pb-10">
      {/* Top App Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <BrandMark size={34} />
            <div className="leading-tight">
              <div className="text-base font-bold text-slate-900 tracking-tight whitespace-nowrap">
                Farm SA
              </div>
              <div className="text-[11px] font-medium text-[#047857] whitespace-nowrap">
                farmsa.site
              </div>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === item.id
                    ? 'text-[#047857] font-bold border-b-2 border-[#047857]'
                    : 'hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <SupportHeaderIcons
              whatsappUrl={dashboard.platformSettings?.whatsappGroupUrl}
              telegramUrl={dashboard.platformSettings?.telegramGroupUrl}
              onUnavailable={(platform) =>
                showNotification(`${platform} support group link has not been added by Admin yet.`)
              }
            />
            <div className="bg-slate-100 text-slate-700 px-3 py-1.5 rounded-xl text-xs font-mono font-medium tabular-nums whitespace-nowrap shrink-0">
              {sastClock}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 pt-5">
        {toast && (
          <div className="mb-4 rounded-2xl bg-[#065f46] text-white px-4 py-3 text-sm font-medium shadow-sm">
            {toast}
          </div>
        )}

        {activeTab === 'home' && (
          <HomeView
            dashboard={dashboard}
            checkingIn={checkingIn}
            onCheckIn={handleCheckIn}
            onOpenDeposit={() => setShowDeposit(true)}
            onOpenWithdraw={() => setShowWithdraw(true)}
            onGoToFarms={() => setActiveTab('farms')}
            onGoToTeam={() => setActiveTab('team')}
            onOpenCertificate={() => setShowCertificate(true)}
          />
        )}

        {activeTab === 'farms' && (
          <FarmsView
            dashboard={dashboard}
            onSelectPackage={(pkg) => setSelectedPackage(pkg)}
          />
        )}

        {activeTab === 'team' && <TeamView dashboard={dashboard} />}

        {activeTab === 'wallet' && (
          <WalletView
            dashboard={dashboard}
            onOpenDeposit={() => setShowDeposit(true)}
            onOpenWithdraw={() => setShowWithdraw(true)}
            onOpenCertificate={() => setShowCertificate(true)}
            onSignOut={() => {
              writeStoredUserToken(null);
              setToken(null);
              setDashboard(null);
              setActiveTab('home');
            }}
          />
        )}
      </main>

      {/* Fixed Bottom Navigation (Mobile) */}
      <nav
        aria-label="Primary"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/80 pb-safe"
      >
        <div className="grid grid-cols-4 items-center h-16">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-[#047857]' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={active ? 2.4 : 1.9} />
                <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom Sheets / Modals */}
      {showDeposit && (
        <DepositModal
          bankSettings={dashboard.bankSettings}
          userPhone={dashboard.user.phone}
          token={token}
          onClose={() => setShowDeposit(false)}
          onSuccess={(nextDashboard) => {
            setDashboard(nextDashboard);
            showNotification('EFT deposit submitted for admin approval.');
          }}
        />
      )}

      {showWithdraw && (
        <WithdrawModal
          availableBalance={dashboard.user.availableBalance}
          minWithdrawal={dashboard.bankSettings.minWithdrawal}
          token={token}
          onClose={() => setShowWithdraw(false)}
          onSuccess={(nextDashboard) => {
            setDashboard(nextDashboard);
            showNotification('Withdrawal request submitted.');
          }}
        />
      )}

      {selectedPackage && (
        <InvestModal
          pkg={selectedPackage}
          availableBalance={dashboard.user.availableBalance}
          token={token}
          onClose={() => setSelectedPackage(null)}
          onOpenDeposit={() => setShowDeposit(true)}
          onSuccess={(nextDashboard) => {
            setDashboard(nextDashboard);
            setActiveTab('home');
            showNotification(`Activated ${selectedPackage.name}!`);
          }}
        />
      )}

      {showCertificate && (
        <CertificateModal
          certificate={dashboard.companyCertificate}
          onClose={() => setShowCertificate(false)}
        />
      )}
    </div>
  );
}
