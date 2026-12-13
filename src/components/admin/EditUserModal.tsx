"use client";

import { useEffect, useState } from "react";
import { FiX, FiUser, FiPhone, FiLock, FiHash } from "react-icons/fi";
import type { ManagedUser } from "@/lib/adminData";

const inputClass =
  "w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white text-slate-900 text-sm outline-none focus:border-[#0e2060] focus:ring-2 focus:ring-[#0e2060]/15";

interface Props {
  user: ManagedUser | null;
  onClose: () => void;
  onSubmit: (
    id: string,
    body: {
      name: string;
      mobile_no: string;
      pin?: string;
      max_account_limit: number;
      is_active: boolean;
    }
  ) => Promise<void>;
}

export default function EditUserModal({ user, onClose, onSubmit }: Props) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState("");
  const [limit, setLimit] = useState(3);
  const [active, setActive] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name);
    setMobile(user.mobile_no);
    setPin("");
    setLimit(user.max_account_limit);
    setActive(user.is_active);
    setError(null);
  }, [user]);

  if (!user) return null;

  const handleSave = async () => {
    setError(null);
    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters.");
      return;
    }
    if (!/^\d{10}$/.test(mobile)) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (pin && !/^\d{5}$/.test(pin)) {
      setError("PIN must be exactly 5 digits.");
      return;
    }

    setSaving(true);
    try {
      await onSubmit(user.id, {
        name: name.trim(),
        mobile_no: mobile,
        max_account_limit: limit,
        is_active: active,
        ...(pin ? { pin } : {}),
      });
      onClose();
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Update failed.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
      <div className="relative w-full sm:max-w-md bg-white border border-slate-200 rounded-t-2xl sm:rounded-xl shadow-xl max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-[#0e2060]" style={{ fontFamily: "var(--font-sora)" }}>
            Edit user
          </h2>
          <button type="button" onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700">
            <FiX size={20} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {error && (
            <p className="text-sm text-rose-700 bg-rose-50 border border-rose-100 rounded-lg px-4 py-3">{error}</p>
          )}

          <label className="block">
            <span className="text-xs text-slate-500 flex items-center gap-1.5 mb-2">
              <FiUser size={12} /> Name
            </span>
            <input value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </label>

          <label className="block">
            <span className="text-xs text-slate-500 flex items-center gap-1.5 mb-2">
              <FiPhone size={12} /> Mobile
            </span>
            <input
              inputMode="numeric"
              maxLength={10}
              value={mobile}
              onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
              className={`${inputClass} font-mono`}
            />
          </label>

          <label className="block">
            <span className="text-xs text-slate-500 flex items-center gap-1.5 mb-2">
              <FiLock size={12} /> New PIN (optional)
            </span>
            <input
              inputMode="numeric"
              maxLength={5}
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 5))}
              placeholder="Leave blank to keep current"
              className={`${inputClass} font-mono`}
            />
          </label>

          <label className="block">
            <span className="text-xs text-slate-500 flex items-center gap-1.5 mb-2">
              <FiHash size={12} /> Max UPI accounts
            </span>
            <input
              type="number"
              min={1}
              max={20}
              value={limit}
              onChange={(e) => setLimit(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
              className={inputClass}
            />
          </label>

          <label className="flex items-center justify-between p-4 rounded-lg border border-slate-200 bg-slate-50">
            <span className="text-sm text-slate-700">Account active</span>
            <button
              type="button"
              role="switch"
              aria-checked={active}
              onClick={() => setActive(!active)}
              className={`relative w-11 h-6 rounded-full transition-colors ${active ? "bg-[#0e2060]" : "bg-slate-300"}`}
            >
              <span
                className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  active ? "translate-x-5" : ""
                }`}
              />
            </button>
          </label>
        </div>

        <div className="p-5 pt-0 flex flex-col-reverse sm:flex-row gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-slate-200 text-slate-700 text-sm hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="flex-1 py-2.5 rounded-lg bg-[#0e2060] hover:bg-[#1a3a8f] text-white text-sm font-semibold disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save changes"}
          </button>
        </div>
      </div>
    </div>
  );
}