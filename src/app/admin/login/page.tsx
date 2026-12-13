"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiArrowRight,
  FiAlertCircle,
  FiShield,
} from "react-icons/fi";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { ADMIN } from "@/lib/adminTheme";

export default function AdminLoginPage() {
  const { login } = useAdminAuth();
  const router = useRouter();

  const [mobile, setMobile] = useState("");
  const [pin, setPin] = useState(["", "", "", "", ""]);
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const pinRefs = useRef<(HTMLInputElement | null)[]>([]);

  const pinStr = pin.join("");
  const canSubmit = /^\d{10}$/.test(mobile) && pinStr.length === 5 && !submitting;

  const handlePinChange = (idx: number, val: string) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...pin];
    next[idx] = val.slice(-1);
    setPin(next);
    setError(null);
    if (val && idx < 4) pinRefs.current[idx + 1]?.focus();
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    setError(null);
    const result = await login({ mobile_no: mobile.trim(), pin: pinStr });
    if (result.success) {
      router.replace("/admin");
    } else {
      setError(result.error ?? "Login failed.");
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12 bg-[#f4f6fb]">
      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg mb-4"
            style={{ background: `linear-gradient(135deg, ${ADMIN.navyDeep} 0%, ${ADMIN.navy} 100%)` }}
          >
            <FiShield size={32} className="text-white" />
          </div>
          <h1 className="font-bold text-2xl mb-1" style={{ fontFamily: ADMIN.heading, color: ADMIN.navy }}>
            Admin sign in
          </h1>
          <p className="text-slate-500 text-sm text-center">QR Pay management dashboard</p>
        </div>

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200 shadow-sm">
          {error && (
            <div className="mb-5 flex items-start gap-2.5 px-4 py-3 rounded-lg bg-rose-50 border border-rose-100">
              <FiAlertCircle size={15} className="text-rose-600 flex-shrink-0 mt-0.5" />
              <p className="text-rose-700 text-xs leading-relaxed">{error}</p>
            </div>
          )}

          <div className="mb-5">
            <label className="block text-slate-600 text-xs font-medium mb-2">Mobile number</label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm flex items-center gap-1.5 border-r border-slate-200 pr-2.5">
                <FiPhone size={13} /> +91
              </span>
              <input
                type="tel"
                inputMode="numeric"
                maxLength={10}
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                className="w-full pl-20 pr-4 py-3 rounded-lg border border-slate-200 text-slate-900 text-sm outline-none font-mono focus:border-[#0e2060] focus:ring-2 focus:ring-[#0e2060]/15"
                placeholder="9876543210"
              />
            </div>
          </div>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <label className="text-slate-600 text-xs font-medium flex items-center gap-1.5">
                <FiLock size={11} /> 5-digit PIN
              </label>
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="text-slate-400 hover:text-slate-600 text-xs flex items-center gap-1"
              >
                {showPin ? <FiEyeOff size={12} /> : <FiEye size={12} />}
                {showPin ? "Hide" : "Show"}
              </button>
            </div>
            <div className="flex gap-2 justify-between">
              {pin.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    pinRefs.current[idx] = el;
                  }}
                  type={showPin ? "text" : "password"}
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handlePinChange(idx, e.target.value)}
                  className="w-12 h-12 sm:w-14 sm:h-14 text-center text-xl font-bold rounded-lg border-2 outline-none transition-all"
                  style={
                    digit
                      ? { backgroundColor: ADMIN.selectedBg, borderColor: ADMIN.navy, color: ADMIN.navy }
                      : { backgroundColor: "#fff", borderColor: "#e2e8f0", color: "#0f172a" }
                  }
                />
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={!canSubmit}
            className="w-full flex items-center justify-center gap-2 text-white font-semibold py-3.5 rounded-lg text-sm transition-all disabled:opacity-40"
            style={{ backgroundColor: ADMIN.navy, fontFamily: ADMIN.heading }}
          >
            {submitting ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                Enter dashboard <FiArrowRight size={16} />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}