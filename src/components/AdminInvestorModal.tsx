import React, { useState } from 'react';
import {
  KeyRound,
  MinusCircle,
  PackageMinus,
  PackagePlus,
  PlusCircle,
  Trash2,
  X,
} from 'lucide-react';
import { formatZar } from '../data/saBanks';
import type { AdminDashboardResponse, AdminUserRecord, FarmPackage } from '../types';
import { PackageIcon } from './PackageIcon';

interface AdminInvestorModalProps {
  user: AdminUserRecord;
  packages: FarmPackage[];
  adminToken: string;
  onClose: () => void;
  onUpdated: (dashboard: AdminDashboardResponse, message: string) => void;
}

export function AdminInvestorModal({
  user,
  packages,
  adminToken,
  onClose,
  onUpdated,
}: AdminInvestorModalProps) {
  const [balanceAmount, setBalanceAmount] = useState('');
  const [balanceNote, setBalanceNote] = useState('');
  const [selectedPackageId, setSelectedPackageId] = useState(packages[0]?.id || '');
  const [chargeBalance, setChargeBalance] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleBalance(operation: 'credit' | 'deduct') {
    setError('');
    const num = Number(balanceAmount);
    if (!Number.isFinite(num) || num <= 0) {
      setError('Enter a valid ZAR amount greater than 0.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/balance`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ operation, amount: num, note: balanceNote }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update member balance.');
        return;
      }
      setBalanceAmount('');
      setBalanceNote('');
      onUpdated(
        data,
        operation === 'credit'
          ? `Credited ${formatZar(num)} to ${user.phone}.`
          : `Deducted ${formatZar(num)} from ${user.phone}.`
      );
    } catch {
      setError('Network error updating balance.');
    } finally {
      setBusy(false);
    }
  }

  async function handleAddPackage(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedPackageId) return;
    setError('');
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/farms`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ packageId: selectedPackageId, chargeBalance }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not add package to member.');
        return;
      }
      onUpdated(data, `Package added to ${user.phone}.`);
    } catch {
      setError('Network error adding package.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeductFarm(farmId: string, refund: boolean) {
    setError('');
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/users/${user.id}/farms/${farmId}?refund=${refund ? 'true' : 'false'}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminToken}` },
        }
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not deduct package.');
        return;
      }
      onUpdated(
        data,
        refund
          ? `Package deducted and refunded to ${user.phone}.`
          : `Package deducted from ${user.phone}.`
      );
    } catch {
      setError('Network error deducting package.');
    } finally {
      setBusy(false);
    }
  }

  async function handlePasswordReset(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}/password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not reset password.');
        return;
      }
      setNewPassword('');
      onUpdated(data, `Password updated for ${user.phone}.`);
    } catch {
      setError('Network error resetting password.');
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteUser() {
    setError('');
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/users/${user.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not delete member.');
        return;
      }
      onUpdated(data, `Member ${user.phone} removed.`);
      onClose();
    } catch {
      setError('Network error deleting member.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#047857]">
              Manage Investor Account
            </p>
            <h2 className="text-lg font-bold text-slate-900 font-mono mt-0.5">{user.phone}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ref: {user.referralCode} ·{' '}
              {user.hasApprovedDeposit ? 'Deposit Verified' : 'No Approved Deposit Yet'} ·{' '}
              {user.welcomeBonusUnlocked ? 'R15 Bonus Unlocked' : 'R15 Bonus Pending'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[42px] min-h-[42px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-3 gap-2.5 bg-slate-50 border border-slate-200/70 rounded-2xl p-3.5 text-center tabular-nums">
          <div>
            <p className="text-[11px] text-slate-500">Available</p>
            <p className="text-sm sm:text-base font-bold text-[#047857]">
              {formatZar(user.availableBalance)}
            </p>
          </div>
          <div className="border-x border-slate-200/80">
            <p className="text-[11px] text-slate-500">Total Invested</p>
            <p className="text-sm sm:text-base font-bold text-slate-900">
              {formatZar(user.totalInvested)}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-slate-500">Total Earnings</p>
            <p className="text-sm sm:text-base font-bold text-slate-900">
              {formatZar(user.totalEarnings)}
            </p>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700 font-medium">
            {error}
          </div>
        )}

        {/* 1. Credit / Deduct ZAR Balance */}
        <section className="rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Credit or Deduct Balance (ZAR)</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={balanceAmount}
              onChange={(e) => setBalanceAmount(e.target.value)}
              placeholder="Amount ZAR (e.g. 50)"
              className="h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-mono"
            />
            <input
              type="text"
              value={balanceNote}
              onChange={(e) => setBalanceNote(e.target.value)}
              placeholder="Optional note / reason"
              className="h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => handleBalance('credit')}
              className="min-h-[42px] rounded-xl bg-[#047857] hover:bg-[#065f46] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Credit Balance</span>
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => handleBalance('deduct')}
              className="min-h-[42px] rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5"
            >
              <MinusCircle className="w-4 h-4" />
              <span>Deduct Balance</span>
            </button>
          </div>
        </section>

        {/* 2. Add Package to Member */}
        <form
          onSubmit={handleAddPackage}
          className="rounded-2xl border border-slate-200/80 p-4 space-y-3"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <PackagePlus className="w-4 h-4 text-[#047857]" />
            <h3>Add Farm Package to Member</h3>
          </div>
          {packages.length === 0 ? (
            <p className="text-xs text-slate-500">Create a package in Farm Packages first.</p>
          ) : (
            <>
              <select
                value={selectedPackageId}
                onChange={(e) => setSelectedPackageId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {packages.map((pkg) => (
                  <option key={pkg.id} value={pkg.id}>
                    {pkg.name} · {formatZar(pkg.price)} ({formatZar(pkg.dailyProfit)}/day ·{' '}
                    {pkg.durationDays}d)
                  </option>
                ))}
              </select>
              <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={chargeBalance}
                  onChange={(e) => setChargeBalance(e.target.checked)}
                  className="rounded border-slate-300 text-[#047857]"
                />
                <span>Deduct package price from member balance (unchecked = grant free)</span>
              </label>
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[42px] rounded-xl bg-[#047857] hover:bg-[#065f46] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold"
              >
                Add Package to Account
              </button>
            </>
          )}
        </form>

        {/* 3. Active Member Packages (Deduct / Remove) */}
        <section className="rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <PackageMinus className="w-4 h-4 text-rose-600" />
            <h3>Active Packages ({user.activeFarms.length})</h3>
          </div>
          {user.activeFarms.length === 0 ? (
            <p className="text-xs text-slate-500">This member has no active farm packages.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {user.activeFarms.map((farm) => (
                <div
                  key={farm.id}
                  className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <PackageIcon
                      icon={farm.icon}
                      alt={farm.name}
                      className="w-10 h-10 rounded-xl"
                      emojiClassName="text-xl"
                      fallbackEmoji="🌱"
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                        {farm.name}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        {formatZar(farm.dailyYield)}/day · {farm.daysCredited}/{farm.durationDays}{' '}
                        days {farm.price > 0 ? `· Paid ${formatZar(farm.price)}` : '· Free/Admin'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {farm.price > 0 && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleDeductFarm(farm.id, true)}
                        className="min-h-[34px] px-2.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold"
                      >
                        Deduct & Refund
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleDeductFarm(farm.id, false)}
                      className="min-h-[34px] px-2.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold"
                    >
                      Deduct Package
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 4. Password Reset & Delete Member */}
        <section className="rounded-2xl border border-slate-200/80 p-4 space-y-3">
          <form onSubmit={handlePasswordReset} className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <KeyRound className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                minLength={6}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New member password (min 6 chars)"
                className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[40px] px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold shrink-0"
            >
              Reset Password
            </button>
          </form>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-500">Remove this member permanently</span>
            {confirmDelete ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleDeleteUser}
                  className="min-h-[36px] px-3 rounded-xl bg-rose-600 text-white text-xs font-semibold"
                >
                  Confirm Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="min-h-[36px] px-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="min-h-[36px] px-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Member</span>
              </button>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
