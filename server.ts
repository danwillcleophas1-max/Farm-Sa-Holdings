import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import type {
  ActiveFarm,
  AdminDashboardResponse,
  BankSettings,
  CompanyCertificate,
  DepositRequest,
  FarmPackage,
  PlatformSettings,
  TransactionRecord,
  WithdrawalRequest,
} from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_PATH = path.resolve(DATA_DIR, 'farmsa-db.json');
const SECRET_PATH = path.resolve(DATA_DIR, '.session-secret');
const MS_PER_DAY = 86_400_000;

function loadOrCreateSessionSecret(): string {
  const fromEnv = process.env.SESSION_SECRET?.trim();
  if (fromEnv) return fromEnv;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(SECRET_PATH)) {
      const saved = fs.readFileSync(SECRET_PATH, 'utf8').trim();
      if (saved.length >= 32) return saved;
    }
    const generated = crypto.randomBytes(32).toString('hex');
    fs.writeFileSync(SECRET_PATH, generated, { encoding: 'utf8', mode: 0o600 });
    return generated;
  } catch {
    return crypto.randomBytes(32).toString('hex');
  }
}

const SESSION_SECRET = loadOrCreateSessionSecret();

const SA_BANK_NAMES = new Set([
  'ABSA Bank',
  'African Bank',
  'Access Bank South Africa',
  'Albaraka Bank',
  'Bank Zero',
  'Bidvest Bank',
  'Capitec Bank',
  'Citibank South Africa',
  'Discovery Bank',
  'Finbond Mutual Bank',
  'First National Bank (FNB)',
  'GoTyme Bank',
  'Grindrod Bank',
  'HBZ Bank',
  'Investec Bank',
  'Mercantile Bank',
  'Nedbank',
  'Old Mutual / Ubank',
  'Sasfin Bank',
  'Standard Bank',
  'Standard Chartered Bank',
  'TymeBank',
]);

interface UserRecord {
  id: string;
  phone: string;
  passwordHash: string;
  referralCode: string;
  referredByUserId: string | null;
  availableBalance: number;
  welcomeBonusCredit: number;
  welcomeBonusUnlocked?: boolean;
  totalInvested: number;
  totalEarnings: number;
  teamBonus: number;
  lastCheckInSastDate: string | null;
  lastCheckInAt?: string | null;
  createdAt: string;
  createdAtSastDate: string;
}

interface AdminCredential {
  login: string;
  passwordHash: string;
  claimedAt: string;
}

interface DatabaseState {
  admin: AdminCredential | null;
  bankSettings: BankSettings;
  platformSettings: PlatformSettings;
  companyCertificate: CompanyCertificate;
  packages: FarmPackage[];
  users: UserRecord[];
  activeFarms: ActiveFarm[];
  transactions: TransactionRecord[];
  deposits: DepositRequest[];
  withdrawals: WithdrawalRequest[];
}

const POSTER_PACKAGE_ICON_BY_ID: Record<string, string> = {
  'pkg-r50-365': '/assets/package-icons/carrots.png',
  'pkg-r100-365': '/assets/package-icons/chicken.png',
  'pkg-r200-365': '/assets/package-icons/tomatoes.png',
  'pkg-r400-365': '/assets/package-icons/pig.png',
  'pkg-r600-365': '/assets/package-icons/crops.png',
  'pkg-r800-365': '/assets/package-icons/cow.png',
  'pkg-r1000-365': '/assets/package-icons/barn.png',
};

function getDefaultPackages(): FarmPackage[] {
  const nowIso = new Date().toISOString();
  return [
    {
      id: 'pkg-r50-365',
      name: 'Seedling Starter Plot',
      icon: POSTER_PACKAGE_ICON_BY_ID['pkg-r50-365'],
      description: '365-day entry agricultural plot returning R2,50 daily (R912,50 total).',
      price: 50,
      dailyProfit: 2.5,
      durationDays: 365,
      active: true,
      createdAt: nowIso,
    },
    {
      id: 'pkg-r100-365',
      name: 'Free-Range Poultry Coop',
      icon: POSTER_PACKAGE_ICON_BY_ID['pkg-r100-365'],
      description: '365-day poultry farming share returning R5,00 daily (R1 825,00 total).',
      price: 100,
      dailyProfit: 5,
      durationDays: 365,
      active: true,
      createdAt: nowIso,
    },
    {
      id: 'pkg-r200-365',
      name: 'Karoo Maize Acre',
      icon: POSTER_PACKAGE_ICON_BY_ID['pkg-r200-365'],
      description: '365-day irrigated maize plot returning R10,00 daily (R3 650,00 total).',
      price: 200,
      dailyProfit: 10,
      durationDays: 365,
      active: true,
      createdAt: nowIso,
    },
    {
      id: 'pkg-r400-365',
      name: 'Pasture Piglet Share',
      icon: POSTER_PACKAGE_ICON_BY_ID['pkg-r400-365'],
      description: '365-day livestock co-ownership returning R20,00 daily (R7 300,00 total).',
      price: 400,
      dailyProfit: 20,
      durationDays: 365,
      active: true,
      createdAt: nowIso,
    },
    {
      id: 'pkg-r600-365',
      name: 'Solar Drip Irrigation',
      icon: POSTER_PACKAGE_ICON_BY_ID['pkg-r600-365'],
      description: '365-day commercial crop irrigation returning R30,00 daily (R10 950,00 total).',
      price: 600,
      dailyProfit: 30,
      durationDays: 365,
      active: true,
      createdAt: nowIso,
    },
    {
      id: 'pkg-r800-365',
      name: 'Dairy Cattle Herd',
      icon: POSTER_PACKAGE_ICON_BY_ID['pkg-r800-365'],
      description: '365-day dairy cattle yield contract returning R40,00 daily (R14 600,00 total).',
      price: 800,
      dailyProfit: 40,
      durationDays: 365,
      active: true,
      createdAt: nowIso,
    },
    {
      id: 'pkg-r1000-365',
      name: 'Commercial Farm Estate',
      icon: POSTER_PACKAGE_ICON_BY_ID['pkg-r1000-365'],
      description: '365-day full-estate harvest plan returning R50,00 daily (R18 250,00 total).',
      price: 1000,
      dailyProfit: 50,
      durationDays: 365,
      active: true,
      createdAt: nowIso,
    },
  ];
}

function getDefaultDb(): DatabaseState {
  return {
    admin: null,
    bankSettings: {
      bankName: 'GoTyme Bank',
      accountHolder: 'Farm SA',
      accountNumber: '51139505171',
      branchCode: '678910',
      accountType: 'Cheque / Current',
      minDeposit: 50,
      minWithdrawal: 40,
    },
    platformSettings: {
      welcomeBonus: 15,
      dailyCheckIn: 1,
      freeFarmDaily: 2,
      freeFarmDays: 30,
      level1Rate: 10,
      level2Rate: 5,
      level3Rate: 1,
      whatsappGroupUrl: '',
      telegramGroupUrl: '',
    },
    companyCertificate: {
      companyName: 'Farm SA Agricultural Holdings (Pty) Ltd',
      registrationNumber: '',
      issueDate: getSastDateKey(),
      registeredAddress: 'Republic of South Africa',
      directorName: '',
      notes: 'Registered South African agricultural yield platform operating on farmsa.site in ZAR and SAST.',
      imageDataUrl: '',
      updatedAt: '',
    },
    packages: getDefaultPackages(),
    users: [],
    activeFarms: [],
    transactions: [],
    deposits: [],
    withdrawals: [],
  };
}

function loadDb(): DatabaseState {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = getDefaultDb();
    saveDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseState>;
    const defaults = getDefaultDb();
    const bankSettings = { ...defaults.bankSettings, ...(parsed.bankSettings || {}) };
    if (!bankSettings.bankName) {
      bankSettings.bankName = defaults.bankSettings.bankName;
      bankSettings.accountHolder = defaults.bankSettings.accountHolder;
      bankSettings.accountNumber = defaults.bankSettings.accountNumber;
      bankSettings.branchCode = defaults.bankSettings.branchCode;
    }
    const existingPackages = Array.isArray(parsed.packages) ? parsed.packages : [];
    const packages = (existingPackages.length > 0 ? existingPackages : defaults.packages).map((pkg) => {
      const posterIcon = POSTER_PACKAGE_ICON_BY_ID[pkg.id];
      if (posterIcon && (!pkg.icon || !pkg.icon.startsWith('/assets/'))) {
        return { ...pkg, icon: posterIcon };
      }
      return pkg;
    });
    const activeFarms = (Array.isArray(parsed.activeFarms) ? parsed.activeFarms : []).map((farm) => {
      const posterIcon = POSTER_PACKAGE_ICON_BY_ID[farm.packageId];
      const nextIcon =
        posterIcon && (!farm.icon || !farm.icon.startsWith('/assets/')) ? posterIcon : farm.icon;
      const createdMs = Date.parse(farm.createdAt);
      const fallbackAnchorMs = Number.isFinite(createdMs)
        ? createdMs + (farm.daysCredited || 0) * MS_PER_DAY
        : Date.now();
      const lastCreditedAt =
        farm.lastCreditedAt && Number.isFinite(Date.parse(farm.lastCreditedAt))
          ? farm.lastCreditedAt
          : new Date(fallbackAnchorMs).toISOString();
      return {
        ...farm,
        icon: nextIcon,
        lastCreditedAt,
      };
    });
    return {
      admin: parsed.admin ?? null,
      bankSettings,
      platformSettings: { ...defaults.platformSettings, ...(parsed.platformSettings || {}) },
      companyCertificate: { ...defaults.companyCertificate, ...(parsed.companyCertificate || {}) },
      packages,
      users: Array.isArray(parsed.users) ? parsed.users : [],
      activeFarms,
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      deposits: Array.isArray(parsed.deposits) ? parsed.deposits : [],
      withdrawals: Array.isArray(parsed.withdrawals) ? parsed.withdrawals : [],
    };
  } catch {
    return getDefaultDb();
  }
}

function saveDb(state: DatabaseState): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpPath = `${DB_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(state, null, 2), 'utf8');
  fs.renameSync(tmpPath, DB_PATH);
}

let db: DatabaseState = loadDb();

function getSastDateKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Africa/Johannesburg',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

function resolveFarmAnchorMs(farm: ActiveFarm): number {
  if (farm.lastCreditedAt) {
    const parsed = Date.parse(farm.lastCreditedAt);
    if (Number.isFinite(parsed)) return parsed;
  }
  const createdMs = Date.parse(farm.createdAt);
  if (Number.isFinite(createdMs)) {
    return createdMs + (farm.daysCredited || 0) * MS_PER_DAY;
  }
  return Date.now();
}

function formatFarmForClient(farm: ActiveFarm): ActiveFarm {
  const anchorMs = resolveFarmAnchorMs(farm);
  const nextCreditAt =
    farm.daysCredited < farm.durationDays ? new Date(anchorMs + MS_PER_DAY).toISOString() : null;
  return {
    ...farm,
    lastCreditedAt: new Date(anchorMs).toISOString(),
    nextCreditAt,
  };
}

function roundZar(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derived = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

interface TokenPayload {
  sub: string;
  role: 'user' | 'admin';
  exp: number;
}

function signToken(payload: TokenPayload): string {
  const data = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [data, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8')) as TokenPayload;
    if (!parsed || typeof parsed.sub !== 'string' || typeof parsed.exp !== 'number') {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function normalizeSaPhone(input: unknown): string | null {
  if (typeof input !== 'string') return null;
  const digits = input.replace(/[^\d+]/g, '');
  let local = '';
  if (digits.startsWith('+27')) {
    local = '0' + digits.slice(3);
  } else if (digits.startsWith('27') && digits.length === 11) {
    local = '0' + digits.slice(2);
  } else if (digits.startsWith('0')) {
    local = digits;
  } else {
    return null;
  }
  if (!/^0[678]\d{8}$/.test(local) && !/^0\d{9}$/.test(local)) {
    return null;
  }
  return local;
}

function maskPhone(phone: string): string {
  if (phone.length < 7) return phone;
  return `${phone.slice(0, 3)}****${phone.slice(-3)}`;
}

function generateReferralCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = 'FSA';
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i] % chars.length];
  }
  if (db.users.some((u) => u.referralCode === code)) {
    return generateReferralCode();
  }
  return code;
}

function accrueUserFarms(userId: string): boolean {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return false;

  const nowMs = Date.now();
  let changed = false;

  for (const farm of db.activeFarms) {
    if (farm.userId !== userId) continue;
    if (farm.daysCredited >= farm.durationDays) continue;

    const anchorMs = resolveFarmAnchorMs(farm);
    const elapsedCycles = Math.floor((nowMs - anchorMs) / MS_PER_DAY);
    const daysToCredit = Math.min(Math.max(0, elapsedCycles), farm.durationDays - farm.daysCredited);

    if (daysToCredit > 0) {
      const credit = roundZar(daysToCredit * farm.dailyYield);
      const nextAnchorMs = anchorMs + daysToCredit * MS_PER_DAY;
      const nextAnchorDate = new Date(nextAnchorMs);
      user.availableBalance = roundZar(user.availableBalance + credit);
      user.totalEarnings = roundZar(user.totalEarnings + credit);
      farm.daysCredited += daysToCredit;
      farm.lastCreditedAt = nextAnchorDate.toISOString();
      farm.lastCreditedSastDate = getSastDateKey(nextAnchorDate);
      db.transactions.unshift({
        id: crypto.randomUUID(),
        userId: user.id,
        type: 'farm_yield',
        title:
          daysToCredit === 1
            ? `${farm.name} 24h Yield`
            : `${farm.name} Yield (${daysToCredit} × 24h)`,
        amount: credit,
        createdAt: nextAnchorDate.toISOString(),
      });
      changed = true;
    }
  }

  return changed;
}

function accrueAllUsers(): boolean {
  let mutated = false;
  for (const u of db.users) {
    if (accrueUserFarms(u.id)) mutated = true;
  }
  if (mutated) saveDb(db);
  return mutated;
}

function buildTeamOverview(user: UserRecord) {
  const level1Users = db.users.filter((u) => u.referredByUserId === user.id);
  const level1Ids = new Set(level1Users.map((u) => u.id));
  const level2Users = db.users.filter((u) => u.referredByUserId && level1Ids.has(u.referredByUserId));
  const level2Ids = new Set(level2Users.map((u) => u.id));
  const level3Users = db.users.filter((u) => u.referredByUserId && level2Ids.has(u.referredByUserId));

  return {
    referralCode: user.referralCode,
    shareLink: `https://farmsa.site/?ref=${user.referralCode}`,
    totalTeamCount: level1Users.length + level2Users.length + level3Users.length,
    teamCommission: user.teamBonus,
    level1Count: level1Users.length,
    level2Count: level2Users.length,
    level3Count: level3Users.length,
    directMembers: level1Users
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((m) => ({
        id: m.id,
        maskedPhone: maskPhone(m.phone),
        joinedAt: m.createdAt,
        totalInvested: m.totalInvested,
        commissionEarned: roundZar(m.totalInvested * (db.platformSettings.level1Rate / 100)),
      })),
  };
}

function buildUserDashboard(user: UserRecord) {
  const todaySast = getSastDateKey();
  const hasSuccessfulDeposit = db.deposits.some(
    (d) => d.userId === user.id && d.status === 'approved'
  );
  return {
    user: {
      id: user.id,
      phone: user.phone,
      referralCode: user.referralCode,
      availableBalance: user.availableBalance,
      welcomeBonusCredit: user.welcomeBonusCredit,
      welcomeBonusUnlocked: Boolean(user.welcomeBonusUnlocked),
      hasSuccessfulDeposit,
      totalInvested: user.totalInvested,
      totalEarnings: user.totalEarnings,
      teamBonus: user.teamBonus,
      checkedInTodaySast: user.lastCheckInSastDate === todaySast,
      lastCheckInSastDate: user.lastCheckInSastDate,
      lastCheckInAt: user.lastCheckInAt ?? null,
      createdAt: user.createdAt,
    },
    activeFarms: db.activeFarms
      .filter((f) => f.userId === user.id)
      .map(formatFarmForClient)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    packages: db.packages.filter((p) => p.active),
    transactions: db.transactions
      .filter((t) => t.userId === user.id)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 100),
    bankSettings: db.bankSettings,
    platformSettings: db.platformSettings,
    companyCertificate: db.companyCertificate,
    team: buildTeamOverview(user),
    sastDate: todaySast,
  };
}

function buildAdminDashboard(): AdminDashboardResponse {
  const totalApprovedDeposits = db.deposits
    .filter((d) => d.status === 'approved')
    .reduce((sum, d) => sum + d.amount, 0);
  const totalInvestedVolume = db.users.reduce((sum, u) => sum + u.totalInvested, 0);

  return {
    stats: {
      totalUsers: db.users.length,
      totalApprovedDeposits: roundZar(totalApprovedDeposits),
      pendingDepositsCount: db.deposits.filter((d) => d.status === 'pending').length,
      pendingWithdrawalsCount: db.withdrawals.filter((w) => w.status === 'pending').length,
      totalInvestedVolume: roundZar(totalInvestedVolume),
    },
    packages: db.packages.slice().sort((a, b) => a.price - b.price),
    bankSettings: db.bankSettings,
    platformSettings: db.platformSettings,
    companyCertificate: db.companyCertificate,
    deposits: db.deposits.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    withdrawals: db.withdrawals.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    users: db.users
      .slice()
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((u) => {
        const userFarms = db.activeFarms
          .filter((f) => f.userId === u.id)
          .map(formatFarmForClient)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        return {
          id: u.id,
          phone: u.phone,
          referralCode: u.referralCode,
          availableBalance: u.availableBalance,
          welcomeBonusCredit: u.welcomeBonusCredit,
          welcomeBonusUnlocked: Boolean(u.welcomeBonusUnlocked),
          hasApprovedDeposit: db.deposits.some(
            (d) => d.userId === u.id && d.status === 'approved'
          ),
          totalInvested: u.totalInvested,
          totalEarnings: u.totalEarnings,
          teamBonus: u.teamBonus,
          activeFarmsCount: userFarms.length,
          activeFarms: userFarms,
          createdAt: u.createdAt,
        };
      }),
  };
}

interface AuthedRequest extends Request {
  auth?: TokenPayload;
}

function requireUser(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const payload = verifyToken(header.slice(7));
  if (!payload || payload.role !== 'user') {
    res.status(401).json({ error: 'Invalid or expired session.' });
    return;
  }
  req.auth = payload;
  next();
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  const payload = verifyToken(header.slice(7));
  if (!payload || payload.role !== 'admin') {
    res.status(403).json({ error: 'Admin privileges required.' });
    return;
  }
  req.auth = payload;
  next();
}

function hasEnvAdmin(): boolean {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  return Boolean(envPass && envPass.length > 0);
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/certificate', (_req, res) => {
    res.json(db.companyCertificate);
  });

  app.get('/api/support-links', (_req, res) => {
    res.json({
      whatsappGroupUrl: db.platformSettings.whatsappGroupUrl || '',
      telegramGroupUrl: db.platformSettings.telegramGroupUrl || '',
    });
  });

  // --- Auth Routes ---
  app.post('/api/auth/register', (req, res) => {
    const { phone: rawPhone, password, confirmPassword, referralCode } = req.body ?? {};
    const phone = normalizeSaPhone(rawPhone);
    if (!phone) {
      res.status(400).json({ error: 'Enter a valid South African mobile number (e.g. 0821234567).' });
      return;
    }
    if (typeof password !== 'string' || password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }
    if (db.users.some((u) => u.phone === phone)) {
      res.status(409).json({ error: 'This mobile number is already registered.' });
      return;
    }

    let referredByUserId: string | null = null;
    if (typeof referralCode === 'string' && referralCode.trim().length > 0) {
      const cleanCode = referralCode.trim().toUpperCase();
      const inviter = db.users.find((u) => u.referralCode === cleanCode);
      if (!inviter) {
        res.status(400).json({ error: 'Referral code not found. Leave blank or check the code.' });
        return;
      }
      referredByUserId = inviter.id;
    }

    const nowIso = new Date().toISOString();
    const todaySast = getSastDateKey();
    const welcomeBonus = roundZar(db.platformSettings.welcomeBonus);
    const freeFarmDaily = roundZar(db.platformSettings.freeFarmDaily);
    const freeFarmDays = Math.max(1, Math.round(db.platformSettings.freeFarmDays));

    const user: UserRecord = {
      id: crypto.randomUUID(),
      phone,
      passwordHash: hashPassword(password),
      referralCode: generateReferralCode(),
      referredByUserId,
      availableBalance: 0,
      welcomeBonusCredit: welcomeBonus,
      welcomeBonusUnlocked: false,
      totalInvested: 0,
      totalEarnings: 0,
      teamBonus: 0,
      lastCheckInSastDate: null,
      lastCheckInAt: null,
      createdAt: nowIso,
      createdAtSastDate: todaySast,
    };

    const freeFarm: ActiveFarm = {
      id: crypto.randomUUID(),
      userId: user.id,
      packageId: 'FREE_WELCOME',
      name: `Free Welcome Farm (${freeFarmDays} Days)`,
      icon: '🌱',
      isFree: true,
      price: 0,
      dailyYield: freeFarmDaily,
      durationDays: freeFarmDays,
      daysCredited: 0,
      startedSastDate: todaySast,
      lastCreditedSastDate: todaySast,
      lastCreditedAt: nowIso,
      createdAt: nowIso,
    };

    db.users.push(user);
    db.activeFarms.push(freeFarm);
    db.transactions.push(
      {
        id: crypto.randomUUID(),
        userId: user.id,
        type: 'free_farm',
        title: `Free R${freeFarmDaily.toFixed(2)}/Day Farm Activated (${freeFarmDays} Days)`,
        amount: 0,
        createdAt: nowIso,
      },
      {
        id: crypto.randomUUID(),
        userId: user.id,
        type: 'welcome_bonus',
        title: `R${welcomeBonus.toFixed(2)} Welcome Bonus Credited`,
        amount: welcomeBonus,
        createdAt: nowIso,
      }
    );
    saveDb(db);

    const token = signToken({
      sub: user.id,
      role: 'user',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      token,
      dashboard: buildUserDashboard(user),
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const { phone: rawPhone, password } = req.body ?? {};
    const phone = normalizeSaPhone(rawPhone);
    if (!phone || typeof password !== 'string') {
      res.status(400).json({ error: 'Enter your mobile number and password.' });
      return;
    }
    const user = db.users.find((u) => u.phone === phone);
    if (!user || !verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid mobile number or password.' });
      return;
    }

    if (accrueUserFarms(user.id)) {
      saveDb(db);
    }

    const token = signToken({
      sub: user.id,
      role: 'user',
      exp: Date.now() + 7 * 24 * 60 * 60 * 1000,
    });

    res.json({
      token,
      dashboard: buildUserDashboard(user),
    });
  });

  // --- Investor Protected Routes ---
  app.get('/api/me', requireUser, (req: AuthedRequest, res) => {
    const user = db.users.find((u) => u.id === req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    if (accrueUserFarms(user.id)) {
      saveDb(db);
    }
    res.json(buildUserDashboard(user));
  });

  app.post('/api/checkin', requireUser, (req: AuthedRequest, res) => {
    const user = db.users.find((u) => u.id === req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    accrueUserFarms(user.id);
    const todaySast = getSastDateKey();
    const checkInReward = roundZar(db.platformSettings.dailyCheckIn);
    if (user.lastCheckInSastDate === todaySast) {
      res.status(400).json({ error: `You already claimed your R${checkInReward.toFixed(2).replace('.', ',')} SAST daily check-in today.` });
      return;
    }

    const nowIso = new Date().toISOString();
    user.lastCheckInSastDate = todaySast;
    user.lastCheckInAt = nowIso;
    user.availableBalance = roundZar(user.availableBalance + checkInReward);
    user.totalEarnings = roundZar(user.totalEarnings + checkInReward);
    db.transactions.unshift({
      id: crypto.randomUUID(),
      userId: user.id,
      type: 'checkin',
      title: 'Daily SAST Check-In Reward',
      amount: checkInReward,
      createdAt: nowIso,
    });
    saveDb(db);

    res.json(buildUserDashboard(user));
  });

  app.post('/api/invest', requireUser, (req: AuthedRequest, res) => {
    const user = db.users.find((u) => u.id === req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    accrueUserFarms(user.id);

    const { packageId } = req.body ?? {};
    if (typeof packageId !== 'string') {
      res.status(400).json({ error: 'Select a valid farm package.' });
      return;
    }
    const pkg = db.packages.find((p) => p.id === packageId && p.active);
    if (!pkg) {
      res.status(404).json({ error: 'Farm package is unavailable.' });
      return;
    }
    if (user.availableBalance < pkg.price) {
      res.status(400).json({
        error: `Insufficient available balance. Deposit ZAR EFT first (need R${pkg.price.toFixed(2)}).`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const todaySast = getSastDateKey();

    user.availableBalance = roundZar(user.availableBalance - pkg.price);
    user.totalInvested = roundZar(user.totalInvested + pkg.price);

    db.activeFarms.push({
      id: crypto.randomUUID(),
      userId: user.id,
      packageId: pkg.id,
      name: pkg.name,
      icon: pkg.icon,
      isFree: false,
      price: pkg.price,
      dailyYield: pkg.dailyProfit,
      durationDays: pkg.durationDays,
      daysCredited: 0,
      startedSastDate: todaySast,
      lastCreditedSastDate: todaySast,
      lastCreditedAt: nowIso,
      createdAt: nowIso,
    });

    db.transactions.unshift({
      id: crypto.randomUUID(),
      userId: user.id,
      type: 'invest',
      title: `Invested in ${pkg.name}`,
      amount: -pkg.price,
      createdAt: nowIso,
    });

    // 3-Tier Referral Commissions
    const rates = [
      { level: 1, rate: db.platformSettings.level1Rate / 100 },
      { level: 2, rate: db.platformSettings.level2Rate / 100 },
      { level: 3, rate: db.platformSettings.level3Rate / 100 },
    ];
    let currentInviterId = user.referredByUserId;
    for (const tier of rates) {
      if (!currentInviterId) break;
      const upline = db.users.find((u) => u.id === currentInviterId);
      if (!upline) break;
      const bonus = roundZar(pkg.price * tier.rate);
      if (bonus > 0) {
        upline.availableBalance = roundZar(upline.availableBalance + bonus);
        upline.teamBonus = roundZar(upline.teamBonus + bonus);
        upline.totalEarnings = roundZar(upline.totalEarnings + bonus);
        db.transactions.unshift({
          id: crypto.randomUUID(),
          userId: upline.id,
          type: 'referral_bonus',
          title: `Level ${tier.level} Referral Bonus (${tier.rate * 100}%) · ${maskPhone(user.phone)}`,
          amount: bonus,
          createdAt: nowIso,
        });
      }
      currentInviterId = upline.referredByUserId;
    }

    saveDb(db);
    res.json(buildUserDashboard(user));
  });

  app.post('/api/deposits', requireUser, (req: AuthedRequest, res) => {
    const user = db.users.find((u) => u.id === req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    if (!db.bankSettings.bankName || !db.bankSettings.accountNumber) {
      res.status(400).json({ error: 'Deposit banking details are not configured by Admin yet.' });
      return;
    }

    const { amount, senderBank, reference } = req.body ?? {};
    const numAmount = Number(amount);
    const effectiveMinDeposit = Math.max(50, db.bankSettings.minDeposit || 50);
    if (!Number.isFinite(numAmount) || numAmount < effectiveMinDeposit) {
      res.status(400).json({
        error: `Minimum deposit is R${effectiveMinDeposit.toFixed(2)}.`,
      });
      return;
    }
    if (typeof senderBank !== 'string' || !SA_BANK_NAMES.has(senderBank)) {
      res.status(400).json({ error: 'Select a valid South African bank.' });
      return;
    }
    const cleanRef = typeof reference === 'string' && reference.trim() ? reference.trim().slice(0, 60) : user.phone;
    const rounded = roundZar(numAmount);
    const nowIso = new Date().toISOString();
    const txId = crypto.randomUUID();

    const deposit: DepositRequest = {
      id: crypto.randomUUID(),
      userId: user.id,
      userPhone: user.phone,
      amount: rounded,
      senderBank,
      reference: cleanRef,
      status: 'pending',
      createdAt: nowIso,
      reviewedAt: null,
      ledgerTxId: txId,
    };

    db.deposits.unshift(deposit);
    db.transactions.unshift({
      id: txId,
      userId: user.id,
      type: 'deposit_pending',
      title: `Deposit Submitted (${senderBank}) - Pending`,
      amount: rounded,
      createdAt: nowIso,
    });
    saveDb(db);

    res.status(201).json(buildUserDashboard(user));
  });

  app.post('/api/withdrawals', requireUser, (req: AuthedRequest, res) => {
    const user = db.users.find((u) => u.id === req.auth!.sub);
    if (!user) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    accrueUserFarms(user.id);

    const hasApprovedDeposit = db.deposits.some(
      (d) => d.userId === user.id && d.status === 'approved'
    );
    if (!hasApprovedDeposit) {
      res.status(400).json({
        error: 'Your account is not yet eligible to submit a withdrawal request.',
      });
      return;
    }

    const { amount, bankName, branchCode, accountNumber, accountHolder } = req.body ?? {};
    const numAmount = Number(amount);
    const effectiveMinWithdrawal = Math.max(40, db.bankSettings.minWithdrawal || 40);
    if (!Number.isFinite(numAmount) || numAmount < effectiveMinWithdrawal) {
      res.status(400).json({
        error: `Minimum withdrawal is R${effectiveMinWithdrawal.toFixed(2)}.`,
      });
      return;
    }
    const rounded = roundZar(numAmount);
    if (rounded > user.availableBalance) {
      res.status(400).json({ error: 'Amount exceeds your withdrawable balance.' });
      return;
    }
    if (typeof bankName !== 'string' || !SA_BANK_NAMES.has(bankName)) {
      res.status(400).json({ error: 'Select a valid South African bank.' });
      return;
    }
    if (typeof accountNumber !== 'string' || !/^\d{6,16}$/.test(accountNumber.trim())) {
      res.status(400).json({ error: 'Enter a valid South African bank account number (6-16 digits).' });
      return;
    }
    if (typeof accountHolder !== 'string' || accountHolder.trim().length < 2) {
      res.status(400).json({ error: 'Enter the bank account holder name.' });
      return;
    }

    const cleanBranch =
      typeof branchCode === 'string' && /^\d{4,8}$/.test(branchCode.trim()) ? branchCode.trim() : '';
    const nowIso = new Date().toISOString();
    const txId = crypto.randomUUID();

    user.availableBalance = roundZar(user.availableBalance - rounded);

    const withdrawal: WithdrawalRequest = {
      id: crypto.randomUUID(),
      userId: user.id,
      userPhone: user.phone,
      amount: rounded,
      bankName,
      branchCode: cleanBranch,
      accountNumber: accountNumber.trim(),
      accountHolder: accountHolder.trim().slice(0, 80),
      status: 'pending',
      createdAt: nowIso,
      reviewedAt: null,
      ledgerTxId: txId,
    };

    db.withdrawals.unshift(withdrawal);
    db.transactions.unshift({
      id: txId,
      userId: user.id,
      type: 'withdraw_pending',
      title: `Withdrawal Requested (${bankName}) - Pending`,
      amount: -rounded,
      createdAt: nowIso,
    });
    saveDb(db);

    res.status(201).json(buildUserDashboard(user));
  });

  // --- Admin Auth & Portal Routes ---
  app.get('/api/admin/status', (_req, res) => {
    const envConfigured = hasEnvAdmin();
    const claimed = Boolean(db.admin);
    res.json({
      configured: envConfigured || claimed,
      mode: envConfigured ? 'env' : claimed ? 'claimed' : 'unclaimed',
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    if (hasEnvAdmin() || db.admin) {
      res.status(403).json({ error: 'Admin portal is already claimed and locked.' });
      return;
    }
    const { login, password, confirmPassword } = req.body ?? {};
    if (typeof login !== 'string' || login.trim().length < 3) {
      res.status(400).json({ error: 'Admin username or phone must be at least 3 characters.' });
      return;
    }
    if (typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: 'Admin password must be at least 8 characters.' });
      return;
    }
    if (password !== confirmPassword) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    db.admin = {
      login: login.trim(),
      passwordHash: hashPassword(password),
      claimedAt: new Date().toISOString(),
    };
    saveDb(db);

    const token = signToken({
      sub: db.admin.login,
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });

    res.status(201).json({
      token,
      dashboard: buildAdminDashboard(),
    });
  });

  app.post('/api/admin/login', (req, res) => {
    const { login, password } = req.body ?? {};
    if (typeof login !== 'string' || typeof password !== 'string') {
      res.status(400).json({ error: 'Enter admin login and password.' });
      return;
    }

    let valid = false;
    let adminSub = login.trim();

    if (hasEnvAdmin()) {
      const expectedPass = process.env.ADMIN_PASSWORD!.trim();
      const expectedLogin = process.env.ADMIN_LOGIN?.trim() || 'admin';
      const passMatch =
        password.length === expectedPass.length &&
        crypto.timingSafeEqual(Buffer.from(password, 'utf8'), Buffer.from(expectedPass, 'utf8'));
      const loginMatch = login.trim().toLowerCase() === expectedLogin.toLowerCase();
      valid = passMatch && loginMatch;
      adminSub = expectedLogin;
    } else if (db.admin) {
      valid =
        login.trim().toLowerCase() === db.admin.login.toLowerCase() &&
        verifyPassword(password, db.admin.passwordHash);
      adminSub = db.admin.login;
    } else {
      res.status(400).json({ error: 'Admin portal has not been claimed yet.' });
      return;
    }

    if (!valid) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }

    const token = signToken({
      sub: adminSub,
      role: 'admin',
      exp: Date.now() + 24 * 60 * 60 * 1000,
    });

    res.json({
      token,
      dashboard: buildAdminDashboard(),
    });
  });

  app.get('/api/admin/dashboard', requireAdmin, (_req, res) => {
    let mutated = false;
    for (const u of db.users) {
      if (accrueUserFarms(u.id)) mutated = true;
    }
    if (mutated) saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.post('/api/admin/packages', requireAdmin, (req, res) => {
    const { name, icon, description, price, dailyProfit, durationDays } = req.body ?? {};
    if (typeof name !== 'string' || name.trim().length < 2) {
      res.status(400).json({ error: 'Package name is required.' });
      return;
    }
    const numPrice = Number(price);
    const numDaily = Number(dailyProfit);
    const numDays = Number(durationDays || 30);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      res.status(400).json({ error: 'Package price must be greater than R0.' });
      return;
    }
    if (!Number.isFinite(numDaily) || numDaily <= 0) {
      res.status(400).json({ error: 'Daily profit must be greater than R0.' });
      return;
    }
    if (!Number.isInteger(numDays) || numDays < 1 || numDays > 365) {
      res.status(400).json({ error: 'Duration must be between 1 and 365 days.' });
      return;
    }

    const sanitizeIcon = (raw: unknown): string => {
      if (typeof raw !== 'string') return '/assets/package-icons/cow.png';
      const trimmed = raw.trim();
      if (/^\/assets\/package-icons\/[a-z0-9_-]+\.png$/i.test(trimmed)) {
        return trimmed;
      }
      return trimmed ? trimmed.slice(0, 8) : '/assets/package-icons/cow.png';
    };

    const pkg: FarmPackage = {
      id: crypto.randomUUID(),
      name: name.trim().slice(0, 60),
      icon: sanitizeIcon(icon),
      description:
        typeof description === 'string' && description.trim()
          ? description.trim().slice(0, 200)
          : 'South African agricultural yield contract.',
      price: roundZar(numPrice),
      dailyProfit: roundZar(numDaily),
      durationDays: numDays,
      active: true,
      createdAt: new Date().toISOString(),
    };

    db.packages.push(pkg);
    saveDb(db);
    res.status(201).json(buildAdminDashboard());
  });

  app.patch('/api/admin/packages/:id', requireAdmin, (req, res) => {
    const pkg = db.packages.find((p) => p.id === req.params.id);
    if (!pkg) {
      res.status(404).json({ error: 'Package not found.' });
      return;
    }
    const { name, icon, description, price, dailyProfit, durationDays, active } = req.body ?? {};
    if (typeof name === 'string' && name.trim().length >= 2) pkg.name = name.trim().slice(0, 60);
    if (typeof icon === 'string' && icon.trim()) {
      const trimmedIcon = icon.trim();
      pkg.icon = /^\/assets\/package-icons\/[a-z0-9_-]+\.png$/i.test(trimmedIcon)
        ? trimmedIcon
        : trimmedIcon.slice(0, 8);
    }
    if (typeof description === 'string') pkg.description = description.trim().slice(0, 200);
    if (price !== undefined && Number.isFinite(Number(price)) && Number(price) > 0) {
      pkg.price = roundZar(Number(price));
    }
    if (dailyProfit !== undefined && Number.isFinite(Number(dailyProfit)) && Number(dailyProfit) > 0) {
      pkg.dailyProfit = roundZar(Number(dailyProfit));
    }
    if (
      durationDays !== undefined &&
      Number.isInteger(Number(durationDays)) &&
      Number(durationDays) >= 1 &&
      Number(durationDays) <= 365
    ) {
      pkg.durationDays = Number(durationDays);
    }
    if (typeof active === 'boolean') pkg.active = active;

    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.delete('/api/admin/packages/:id', requireAdmin, (req, res) => {
    const idx = db.packages.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Package not found.' });
      return;
    }
    db.packages.splice(idx, 1);
    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.put('/api/admin/bank-settings', requireAdmin, (req, res) => {
    const { bankName, accountHolder, accountNumber, branchCode, accountType, minDeposit, minWithdrawal } =
      req.body ?? {};
    if (typeof bankName !== 'string' || !SA_BANK_NAMES.has(bankName)) {
      res.status(400).json({ error: 'Select a valid South African bank.' });
      return;
    }
    if (typeof accountHolder !== 'string' || accountHolder.trim().length < 2) {
      res.status(400).json({ error: 'Account holder name is required.' });
      return;
    }
    if (typeof accountNumber !== 'string' || !/^\d{6,16}$/.test(accountNumber.trim())) {
      res.status(400).json({ error: 'Enter a valid bank account number (6-16 digits).' });
      return;
    }

    db.bankSettings = {
      bankName,
      accountHolder: accountHolder.trim().slice(0, 80),
      accountNumber: accountNumber.trim(),
      branchCode: typeof branchCode === 'string' ? branchCode.trim().slice(0, 12) : '',
      accountType:
        typeof accountType === 'string' && accountType.trim() ? accountType.trim().slice(0, 40) : 'Cheque / Current',
      minDeposit: Number.isFinite(Number(minDeposit)) && Number(minDeposit) >= 50 ? roundZar(Number(minDeposit)) : 50,
      minWithdrawal:
        Number.isFinite(Number(minWithdrawal)) && Number(minWithdrawal) >= 40 ? roundZar(Number(minWithdrawal)) : 40,
    };
    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.put('/api/admin/certificate', requireAdmin, (req, res) => {
    const {
      companyName,
      registrationNumber,
      issueDate,
      registeredAddress,
      directorName,
      notes,
      imageDataUrl,
    } = req.body ?? {};

    if (typeof companyName !== 'string' || companyName.trim().length < 2) {
      res.status(400).json({ error: 'Company name is required.' });
      return;
    }

    let safeImage = db.companyCertificate.imageDataUrl;
    if (typeof imageDataUrl === 'string') {
      const trimmed = imageDataUrl.trim();
      if (trimmed === '') {
        safeImage = '';
      } else {
        const isSafeDataImg = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed);
        if (!isSafeDataImg) {
          res.status(400).json({ error: 'Certificate image must be a valid PNG, JPG, or WEBP file.' });
          return;
        }
        if (trimmed.length > 3_000_000) {
          res.status(400).json({ error: 'Certificate image must be under 2 MB.' });
          return;
        }
        safeImage = trimmed;
      }
    }

    db.companyCertificate = {
      companyName: companyName.trim().slice(0, 120),
      registrationNumber:
        typeof registrationNumber === 'string' ? registrationNumber.trim().slice(0, 60) : '',
      issueDate:
        typeof issueDate === 'string' && issueDate.trim() ? issueDate.trim().slice(0, 30) : getSastDateKey(),
      registeredAddress:
        typeof registeredAddress === 'string' && registeredAddress.trim()
          ? registeredAddress.trim().slice(0, 160)
          : 'Republic of South Africa',
      directorName: typeof directorName === 'string' ? directorName.trim().slice(0, 80) : '',
      notes: typeof notes === 'string' ? notes.trim().slice(0, 300) : '',
      imageDataUrl: safeImage,
      updatedAt: new Date().toISOString(),
    };

    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.post('/api/admin/deposits/:id/review', requireAdmin, (req, res) => {
    const deposit = db.deposits.find((d) => d.id === req.params.id);
    if (!deposit) {
      res.status(404).json({ error: 'Deposit not found.' });
      return;
    }
    if (deposit.status !== 'pending') {
      res.status(400).json({ error: 'Deposit already reviewed.' });
      return;
    }
    const { action } = req.body ?? {};
    if (action !== 'approve' && action !== 'reject') {
      res.status(400).json({ error: 'Action must be approve or reject.' });
      return;
    }

    const nowIso = new Date().toISOString();
    deposit.reviewedAt = nowIso;

    if (action === 'approve') {
      deposit.status = 'approved';
      const user = db.users.find((u) => u.id === deposit.userId);
      if (user) {
        user.availableBalance = roundZar(user.availableBalance + deposit.amount);
        db.transactions.unshift({
          id: crypto.randomUUID(),
          userId: user.id,
          type: 'deposit_approved',
          title: `EFT Deposit Approved (${deposit.senderBank})`,
          amount: deposit.amount,
          createdAt: nowIso,
        });

        if (!user.welcomeBonusUnlocked && user.welcomeBonusCredit > 0) {
          const bonus = roundZar(user.welcomeBonusCredit);
          user.welcomeBonusUnlocked = true;
          user.availableBalance = roundZar(user.availableBalance + bonus);
          db.transactions.unshift({
            id: crypto.randomUUID(),
            userId: user.id,
            type: 'welcome_bonus',
            title: 'R15.00 Welcome Bonus Credited to Balance',
            amount: bonus,
            createdAt: nowIso,
          });
        }
      }
    } else {
      deposit.status = 'rejected';
      db.transactions.unshift({
        id: crypto.randomUUID(),
        userId: deposit.userId,
        type: 'deposit_rejected',
        title: `EFT Deposit Rejected (${deposit.senderBank})`,
        amount: 0,
        createdAt: nowIso,
      });
    }

    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.post('/api/admin/withdrawals/:id/review', requireAdmin, (req, res) => {
    const withdrawal = db.withdrawals.find((w) => w.id === req.params.id);
    if (!withdrawal) {
      res.status(404).json({ error: 'Withdrawal not found.' });
      return;
    }
    if (withdrawal.status !== 'pending') {
      res.status(400).json({ error: 'Withdrawal already reviewed.' });
      return;
    }
    const { action } = req.body ?? {};
    if (action !== 'approve' && action !== 'reject') {
      res.status(400).json({ error: 'Action must be approve or reject.' });
      return;
    }

    const nowIso = new Date().toISOString();
    withdrawal.reviewedAt = nowIso;

    if (action === 'approve') {
      withdrawal.status = 'approved';
      db.transactions.unshift({
        id: crypto.randomUUID(),
        userId: withdrawal.userId,
        type: 'withdraw_approved',
        title: `Withdrawal Paid (${withdrawal.bankName})`,
        amount: 0,
        createdAt: nowIso,
      });
    } else {
      withdrawal.status = 'rejected';
      const user = db.users.find((u) => u.id === withdrawal.userId);
      if (user) {
        user.availableBalance = roundZar(user.availableBalance + withdrawal.amount);
        db.transactions.unshift({
          id: crypto.randomUUID(),
          userId: user.id,
          type: 'withdraw_rejected',
          title: `Withdrawal Refunded (${withdrawal.bankName})`,
          amount: withdrawal.amount,
          createdAt: nowIso,
        });
      }
    }

    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.put('/api/admin/platform-settings', requireAdmin, (req, res) => {
    const {
      welcomeBonus,
      dailyCheckIn,
      freeFarmDaily,
      freeFarmDays,
      level1Rate,
      level2Rate,
      level3Rate,
      whatsappGroupUrl,
      telegramGroupUrl,
    } = req.body ?? {};

    const numWelcome = Number(welcomeBonus);
    const numCheckIn = Number(dailyCheckIn);
    const numFreeDaily = Number(freeFarmDaily);
    const numFreeDays = Number(freeFarmDays);
    const numL1 = Number(level1Rate);
    const numL2 = Number(level2Rate);
    const numL3 = Number(level3Rate);

    if (!Number.isFinite(numWelcome) || numWelcome < 0) {
      res.status(400).json({ error: 'Welcome bonus must be R0 or higher.' });
      return;
    }
    if (!Number.isFinite(numCheckIn) || numCheckIn < 0) {
      res.status(400).json({ error: 'Daily check-in must be R0 or higher.' });
      return;
    }
    if (!Number.isFinite(numFreeDaily) || numFreeDaily < 0) {
      res.status(400).json({ error: 'Free farm daily yield must be R0 or higher.' });
      return;
    }
    if (!Number.isInteger(numFreeDays) || numFreeDays < 1 || numFreeDays > 365) {
      res.status(400).json({ error: 'Free farm duration must be 1 to 365 days.' });
      return;
    }
    if (
      !Number.isFinite(numL1) || numL1 < 0 || numL1 > 100 ||
      !Number.isFinite(numL2) || numL2 < 0 || numL2 > 100 ||
      !Number.isFinite(numL3) || numL3 < 0 || numL3 > 100
    ) {
      res.status(400).json({ error: 'Referral rates must be between 0% and 100%.' });
      return;
    }

    const validateSupportUrl = (raw: unknown, label: string): string | null => {
      if (raw === undefined || raw === null) return '';
      if (typeof raw !== 'string') return null;
      const trimmed = raw.trim().slice(0, 300);
      if (!trimmed) return '';
      try {
        const parsed = new URL(trimmed);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          return parsed.toString();
        }
      } catch {
        // invalid URL
      }
      res.status(400).json({ error: `${label} must be a valid https:// or http:// link.` });
      return null;
    };

    const safeWhatsapp = validateSupportUrl(whatsappGroupUrl, 'WhatsApp support link');
    if (safeWhatsapp === null) return;
    const safeTelegram = validateSupportUrl(telegramGroupUrl, 'Telegram support link');
    if (safeTelegram === null) return;

    db.platformSettings = {
      welcomeBonus: roundZar(numWelcome),
      dailyCheckIn: roundZar(numCheckIn),
      freeFarmDaily: roundZar(numFreeDaily),
      freeFarmDays: numFreeDays,
      level1Rate: roundZar(numL1),
      level2Rate: roundZar(numL2),
      level3Rate: roundZar(numL3),
      whatsappGroupUrl:
        whatsappGroupUrl !== undefined ? safeWhatsapp : db.platformSettings.whatsappGroupUrl || '',
      telegramGroupUrl:
        telegramGroupUrl !== undefined ? safeTelegram : db.platformSettings.telegramGroupUrl || '',
    };
    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.post('/api/admin/users/:userId/balance', requireAdmin, (req, res) => {
    const user = db.users.find((u) => u.id === req.params.userId);
    if (!user) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    accrueUserFarms(user.id);

    const { operation, amount, note } = req.body ?? {};
    const numAmount = Number(amount);
    if (operation !== 'credit' && operation !== 'deduct') {
      res.status(400).json({ error: 'Operation must be credit or deduct.' });
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      res.status(400).json({ error: 'Amount must be greater than R0.' });
      return;
    }

    const rounded = roundZar(numAmount);
    const cleanNote = typeof note === 'string' && note.trim() ? note.trim().slice(0, 80) : '';
    const nowIso = new Date().toISOString();

    if (operation === 'credit') {
      user.availableBalance = roundZar(user.availableBalance + rounded);
      db.transactions.unshift({
        id: crypto.randomUUID(),
        userId: user.id,
        type: 'admin_credit',
        title: cleanNote ? `Admin Credit · ${cleanNote}` : 'Balance Credited by Admin',
        amount: rounded,
        createdAt: nowIso,
      });
    } else {
      if (rounded > user.availableBalance) {
        res.status(400).json({
          error: `Deduction exceeds member available balance (R${user.availableBalance.toFixed(2)}).`,
        });
        return;
      }
      user.availableBalance = roundZar(user.availableBalance - rounded);
      db.transactions.unshift({
        id: crypto.randomUUID(),
        userId: user.id,
        type: 'admin_deduct',
        title: cleanNote ? `Admin Deduction · ${cleanNote}` : 'Balance Deducted by Admin',
        amount: -rounded,
        createdAt: nowIso,
      });
    }

    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.post('/api/admin/users/:userId/farms', requireAdmin, (req, res) => {
    const user = db.users.find((u) => u.id === req.params.userId);
    if (!user) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    accrueUserFarms(user.id);

    const { packageId, chargeBalance } = req.body ?? {};
    const pkg = db.packages.find((p) => p.id === packageId);
    if (!pkg) {
      res.status(404).json({ error: 'Farm package not found.' });
      return;
    }

    const shouldCharge = Boolean(chargeBalance);
    if (shouldCharge && user.availableBalance < pkg.price) {
      res.status(400).json({
        error: `Insufficient member balance (R${user.availableBalance.toFixed(2)} < R${pkg.price.toFixed(2)}).`,
      });
      return;
    }

    const nowIso = new Date().toISOString();
    const todaySast = getSastDateKey();

    if (shouldCharge) {
      user.availableBalance = roundZar(user.availableBalance - pkg.price);
      user.totalInvested = roundZar(user.totalInvested + pkg.price);
    }

    db.activeFarms.push({
      id: crypto.randomUUID(),
      userId: user.id,
      packageId: pkg.id,
      name: pkg.name,
      icon: pkg.icon,
      isFree: !shouldCharge,
      price: shouldCharge ? pkg.price : 0,
      dailyYield: pkg.dailyProfit,
      durationDays: pkg.durationDays,
      daysCredited: 0,
      startedSastDate: todaySast,
      lastCreditedSastDate: todaySast,
      lastCreditedAt: nowIso,
      createdAt: nowIso,
    });

    db.transactions.unshift({
      id: crypto.randomUUID(),
      userId: user.id,
      type: 'admin_farm_add',
      title: shouldCharge
        ? `Package Assigned by Admin (${pkg.name})`
        : `Package Added by Admin (${pkg.name})`,
      amount: shouldCharge ? -pkg.price : 0,
      createdAt: nowIso,
    });

    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.delete('/api/admin/users/:userId/farms/:farmId', requireAdmin, (req, res) => {
    const user = db.users.find((u) => u.id === req.params.userId);
    if (!user) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    const farmIdx = db.activeFarms.findIndex(
      (f) => f.id === req.params.farmId && f.userId === user.id
    );
    if (farmIdx === -1) {
      res.status(404).json({ error: 'Active farm package not found on this member.' });
      return;
    }

    const [removed] = db.activeFarms.splice(farmIdx, 1);
    const shouldRefund = req.query.refund === 'true' || Boolean(req.body?.refund);
    const nowIso = new Date().toISOString();

    let refundedAmount = 0;
    if (shouldRefund && removed.price > 0) {
      refundedAmount = roundZar(removed.price);
      user.availableBalance = roundZar(user.availableBalance + refundedAmount);
      user.totalInvested = Math.max(0, roundZar(user.totalInvested - refundedAmount));
    }

    db.transactions.unshift({
      id: crypto.randomUUID(),
      userId: user.id,
      type: 'admin_farm_deduct',
      title:
        refundedAmount > 0
          ? `Package Deducted & Refunded by Admin (${removed.name})`
          : `Package Deducted by Admin (${removed.name})`,
      amount: refundedAmount,
      createdAt: nowIso,
    });

    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.post('/api/admin/users/:userId/password', requireAdmin, (req, res) => {
    const user = db.users.find((u) => u.id === req.params.userId);
    if (!user) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    const { newPassword } = req.body ?? {};
    if (typeof newPassword !== 'string' || newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }
    user.passwordHash = hashPassword(newPassword);
    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.delete('/api/admin/users/:userId', requireAdmin, (req, res) => {
    const idx = db.users.findIndex((u) => u.id === req.params.userId);
    if (idx === -1) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    const [removed] = db.users.splice(idx, 1);
    db.activeFarms = db.activeFarms.filter((f) => f.userId !== removed.id);
    db.transactions = db.transactions.filter((t) => t.userId !== removed.id);
    db.deposits = db.deposits.filter((d) => d.userId !== removed.id);
    db.withdrawals = db.withdrawals.filter((w) => w.userId !== removed.id);
    saveDb(db);
    res.json(buildAdminDashboard());
  });

  app.delete('/api/admin/users', requireAdmin, (_req, res) => {
    db.users = [];
    db.activeFarms = [];
    db.transactions = [];
    db.deposits = [];
    db.withdrawals = [];
    saveDb(db);
    res.json(buildAdminDashboard());
  });

  // --- Vite Middleware / Static Production Assets ---
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  accrueAllUsers();
  setInterval(accrueAllUsers, 60_000).unref();

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Farm SA server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
