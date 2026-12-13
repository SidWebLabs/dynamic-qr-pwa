"use client";

import { useEffect, useMemo, useState } from "react";
import { FiChevronLeft, FiChevronRight } from "react-icons/fi";
import {
  MONTHS,
  buildMonthGrid,
  compareYmd,
  formatLongDate,
  formatShortDisplay,
  parseYmd,
  todayYmdLocal,
} from "@/lib/calendar";
import { ADMIN } from "@/lib/adminTheme";

export type CustomDateResult = { from: string; to: string; mode: "single" | "range" };

interface Props {
  open: boolean;
  initialFrom?: string;
  initialTo?: string;
  onClose: () => void;
  onApply: (result: CustomDateResult) => void;
}

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function CustomDateModal({
  open,
  initialFrom,
  initialTo,
  onClose,
  onApply,
}: Props) {
  const today = todayYmdLocal();
  const [mode, setMode] = useState<"single" | "range">("single");
  const [view, setView] = useState(() => parseYmd(initialFrom || today));
  const [from, setFrom] = useState(initialFrom || today);
  const [to, setTo] = useState(initialTo || initialFrom || today);
  const [rangePick, setRangePick] = useState<"start" | "end">("start");

  useEffect(() => {
    if (!open) return;
    const f = initialFrom || today;
    const t = initialTo || f;
    setFrom(f);
    setTo(t);
    setMode(t !== f ? "range" : "single");
    setView(parseYmd(f));
    setRangePick("start");
  }, [open, initialFrom, initialTo, today]);

  const grid = useMemo(() => buildMonthGrid(view.y, view.m), [view]);

  if (!open) return null;

  const years = Array.from({ length: 16 }, (_, i) => new Date().getFullYear() - 10 + i);

  const onDayClick = (ymd: string) => {
    if (mode === "single") {
      setFrom(ymd);
      setTo(ymd);
      return;
    }
    if (rangePick === "start") {
      setFrom(ymd);
      setTo(ymd);
      setRangePick("end");
      return;
    }
    if (compareYmd(ymd, from) < 0) {
      setFrom(ymd);
      setTo(from);
    } else {
      setTo(ymd);
    }
    setRangePick("start");
  };

  const isInRange = (ymd: string) => {
    if (mode === "single") return ymd === from;
    const a = from <= to ? from : to;
    const b = from <= to ? to : from;
    return compareYmd(ymd, a) >= 0 && compareYmd(ymd, b) <= 0;
  };

  const isEnd = (ymd: string) => ymd === from || ymd === to;

  const handleApply = () => {
    if (!from) return;
    const f = from;
    const t = mode === "single" ? from : to || from;
    onApply({
      from: f <= t ? f : t,
      to: f <= t ? t : f,
      mode,
    });
    onClose();
  };

  const selectedLabel =
    mode === "single" || from === to
      ? `Selected Date: ${formatShortDisplay(from).replace(/,/g, "")}`
      : `Selected: ${formatShortDisplay(from)} – ${formatShortDisplay(to)}`;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <button type="button" aria-label="Close" className="absolute inset-0 bg-black/35" onClick={onClose} />
      <div className="relative w-full max-w-[420px] bg-white rounded-2xl shadow-2xl p-6 sm:p-8">
        <h2
          className="text-center text-[22px] font-semibold text-slate-900 mb-6"
          style={{ fontFamily: ADMIN.heading }}
        >
          Select Custom Date
        </h2>

        <div className="flex rounded-full bg-slate-100 p-1 mb-5">
          {(["single", "range"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                if (m === "single") setTo(from);
              }}
              className={`flex-1 py-2 text-sm rounded-full transition-all ${
                mode === m ? "bg-white shadow font-medium text-slate-900" : "text-slate-500"
              }`}
              style={{ fontFamily: ADMIN.body }}
            >
              {m === "single" ? "Single Day" : "Date Range"}
            </button>
          ))}
        </div>

        <div className={`grid gap-3 mb-5 ${mode === "range" ? "grid-cols-2" : "grid-cols-1"}`}>
          <div
            className="px-4 py-3 rounded-xl text-sm text-center"
            style={{
              border: `2px solid ${ADMIN.navy}`,
              color: ADMIN.navy,
              fontFamily: ADMIN.body,
              background: "#f8fafc",
            }}
          >
            {formatLongDate(from)}
          </div>
          {mode === "range" && (
            <div
              className="px-4 py-3 rounded-xl text-sm text-center border-2 border-slate-200 bg-slate-50 text-slate-600"
              style={{ fontFamily: ADMIN.body }}
            >
              {formatLongDate(to)}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between mb-3 px-1">
          <button
            type="button"
            className="p-1.5 text-slate-400 hover:text-slate-700"
            onClick={() => setView((v) => (v.m === 0 ? { y: v.y - 1, m: 11, d: 1 } : { ...v, m: v.m - 1 }))}
          >
            <FiChevronLeft size={22} />
          </button>
          <div className="flex items-center gap-3" style={{ fontFamily: ADMIN.heading }}>
            <select
              value={view.m}
              onChange={(e) => setView((v) => ({ ...v, m: Number(e.target.value) }))}
              className="text-[15px] font-medium bg-transparent cursor-pointer"
            >
              {MONTHS.map((name, i) => (
                <option key={name} value={i}>
                  {name}
                </option>
              ))}
            </select>
            <select
              value={view.y}
              onChange={(e) => setView((v) => ({ ...v, y: Number(e.target.value) }))}
              className="text-[15px] font-medium bg-transparent cursor-pointer"
            >
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="p-1.5 text-slate-400 hover:text-slate-700"
            onClick={() => setView((v) => (v.m === 11 ? { y: v.y + 1, m: 0, d: 1 } : { ...v, m: v.m + 1 }))}
          >
            <FiChevronRight size={22} />
          </button>
        </div>

        <div className="grid grid-cols-7 text-center text-[13px] text-slate-400 mb-2" style={{ fontFamily: ADMIN.body }}>
          {WEEKDAYS.map((d) => (
            <span key={d} className="py-1">
              {d}
            </span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1 mb-4">
          {grid.map((cell, idx) =>
            !cell.day || !cell.ymd ? (
              <span key={idx} className="h-10" />
            ) : (
              <button
                key={cell.ymd}
                type="button"
                onClick={() => onDayClick(cell.ymd!)}
                style={{
                  fontFamily: ADMIN.body,
                  ...(isEnd(cell.ymd)
                    ? { backgroundColor: ADMIN.navy, color: "#fff", fontWeight: 600 }
                    : isInRange(cell.ymd)
                      ? { backgroundColor: ADMIN.selectedBg, color: ADMIN.navy }
                      : { color: "#334155" }),
                }}
                className="h-10 w-10 mx-auto rounded-full text-[15px] hover:bg-slate-100"
              >
                {cell.day}
              </button>
            )
          )}
        </div>

        <p
          className="text-[15px] text-center mb-7 font-semibold"
          style={{ color: ADMIN.navy, fontFamily: ADMIN.heading }}
        >
          {selectedLabel}
        </p>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-lg border-2 border-slate-900 text-slate-900 text-sm uppercase tracking-wide"
            style={{ fontFamily: ADMIN.heading }}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 py-3 rounded-lg text-white text-sm uppercase tracking-wide"
            style={{ backgroundColor: ADMIN.navy, fontFamily: ADMIN.heading }}
          >
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}