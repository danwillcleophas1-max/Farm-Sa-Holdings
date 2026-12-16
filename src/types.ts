export interface FarmPackage {
  id: string;
  name: string;
  icon: string;
  description: string;
  price: number;
  dailyProfit: number;
  durationDays: number;
  active: boolean;
  createdAt: string;
}

export interface ActiveFarm {
  id: string;
  userId: string;
  packageId: string;
  name: string;
  icon: string;
  isFree: boolean;
  price: number;
  dailyYield: number;
  durationDays: number;
  daysCredited: number;
  startedSastDate: string;
  lastCreditedSastDate: string;
  lastCreditedAt?: string;
  nextCreditAt?: string | null;
  createdAt: string;
}

export type TransactionType =
  | 'free_farm'
  | 'welcome_bonus'
  | 'checkin'
  | 'deposit_pending'
  | 'deposit_approved'
  | 'deposit_rejected'
  | 'invest'
  | 'farm_yield'
  | 'referral_bonus'
  | 'withdraw_pending'
  | 'withdraw_approved'
  | 'withdraw_rejected'
  | 'admin_credit'
  | 'admin_deduct'
  | 'admin_farm_add'
  | 'admin_farm_deduct';

export interface PlatformSettings {
  welcomeBonus: number;
  dailyCheckIn: number;
  freeFarmDaily: number;
  freeFarmDays: number;
  level1Rate: number;
  level2Rate: number;
  level3Rate: number;
  whatsappGroupUrl?: string;
  telegramGroupUrl?: string;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  type: TransactionType;
  title: string;
  amount: number;
  createdAt: string;
}

export interface BankSettings {
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  branchCode: string;
  accountType: string;
  minDeposit: number;
  minWithdrawal: number;
}

export interface CompanyCertificate {
  companyName: string;
  registrationNumber: string;
  issueDate: string;
  registeredAddress: string;
  directorName: string;
  notes: string;
  imageDataUrl: string;
  updatedAt: string;
}

export interface DepositRequest {
  id: string;
  userId: string;
  userPhone: string;
  amount: number;
  senderBank: string;
  reference: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt: string | null;
  ledgerTxId: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  userPhone: string;
  amount: number;
  bankName: string;
  branchCode: string;
  accountNumber: string;
  accountHolder: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  reviewedAt: string | null;
  ledgerTxId: string;
}

export interface UserSummary {
  id: string;
  phone: string;
  referralCode: string;
  availableBalance: number;
  welcomeBonusCredit: number;
  welcomeBonusUnlocked: boolean;
  hasSuccessfulDeposit: boolean;
  totalInvested: number;
  totalEarnings: number;
  teamBonus: number;
  checkedInTodaySast: boolean;
  lastCheckInSastDate: string | null;
  lastCheckInAt?: string | null;
  createdAt: string;
}

export interface DirectMember {
  id: string;
  maskedPhone: string;
  joinedAt: string;
  totalInvested: number;
  commissionEarned: number;
}

export interface TeamOverview {
  referralCode: string;
  shareLink: string;
  totalTeamCount: number;
  teamCommission: number;
  level1Count: number;
  level2Count: number;
  level3Count: number;
  directMembers: DirectMember[];
}

export interface DashboardResponse {
  user: UserSummary;
  activeFarms: ActiveFarm[];
  packages: FarmPackage[];
  transactions: TransactionRecord[];
  bankSettings: BankSettings;
  platformSettings: PlatformSettings;
  companyCertificate: CompanyCertificate;
  team: TeamOverview;
  sastDate: string;
}

export interface AdminUserRecord {
  id: string;
  phone: string;
  referralCode: string;
  availableBalance: number;
  welcomeBonusCredit: number;
  welcomeBonusUnlocked: boolean;
  hasApprovedDeposit: boolean;
  totalInvested: number;
  totalEarnings: number;
  teamBonus: number;
  activeFarmsCount: number;
  activeFarms: ActiveFarm[];
  createdAt: string;
}

export interface AdminDashboardResponse {
  stats: {
    totalUsers: number;
    totalApprovedDeposits: number;
    pendingDepositsCount: number;
    pendingWithdrawalsCount: number;
    totalInvestedVolume: number;
  };
  packages: FarmPackage[];
  bankSettings: BankSettings;
  platformSettings: PlatformSettings;
  companyCertificate: CompanyCertificate;
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
  users: AdminUserRecord[];
}
