import React, { useState } from 'react';
import { Pencil, X } from 'lucide-react';
import type { AdminDashboardResponse, FarmPackage } from '../types';
import { isImageIcon } from './PackageIcon';

interface IconOption {
  value: string;
  label: string;
}

interface AdminPackageEditModalProps {
  pkg: FarmPackage;
  icons: IconOption[];
  adminToken: string;
  onClose: () => void;
  onUpdated: (dashboard: AdminDashboardResponse, message: string) => void;
}

export function AdminPackageEditModal({
  pkg,
  icons,
  adminToken,
  onClose,
  onUpdated,
}: AdminPackageEditModalProps) {
  const [name, setName] = useState(pkg.name);
  const [icon, setIcon] = useState(pkg.icon);
  const [description, setDescription] = useState(pkg.description);
  const [price, setPrice] = useState(String(pkg.price));
  const [dailyProfit, setDailyProfit] = useState(String(pkg.dailyProfit));
  const [durationDays, setDurationDays] = useState(String(pkg.durationDays));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/packages/${pkg.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          name,
          icon,
          description,
          price: Number(price),
          dailyProfit: Number(dailyProfit),
          durationDays: Number(durationDays),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not update package.');
        return;
      }
      onUpdated(data, `Updated package "${name}".`);
      onClose();
    } catch {
      setError('Network error saving package.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[90vh] overflow-y-auto shadow-2xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Pencil className="w-4 h-4 text-[#047857]" />
            <h2 className="text-base font-bold text-slate-900">Edit Farm Package</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Package Icon
            </label>
            <div className="flex flex-wrap gap-2">
              {icons.map((ic) => (
                <button
                  key={ic.value}
                  type="button"
                  title={ic.label}
                  onClick={() => setIcon(ic.value)}
                  className={`w-10 h-10 rounded-xl overflow-hidden text-lg flex items-center justify-center border-2 transition-all ${
                    icon === ic.value
                      ? 'bg-emerald-50 border-[#047857]'
                      : 'bg-slate-50 border-slate-200'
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Package Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Price (ZAR)</label>
              <input
                type="number"
                min="1"
                step="0.01"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Daily (ZAR)</label>
              <input
                type="number"
                min="0.5"
                step="0.01"
                required
                value={dailyProfit}
                onChange={(e) => setDailyProfit(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Days</label>
              <input
                type="number"
                min="1"
                max="365"
                required
                value={durationDays}
                onChange={(e) => setDurationDays(e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-slate-200 text-sm font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full h-12 rounded-2xl bg-[#047857] hover:bg-[#065f46] disabled:opacity-60 text-white font-semibold text-sm"
          >
            {saving ? 'Saving Changes...' : 'Save Package Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
