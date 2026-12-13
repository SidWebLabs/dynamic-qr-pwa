"use client";

import { useEffect, useRef, useState } from "react";
import { FiChevronDown } from "react-icons/fi";
import CustomDateModal from "@/components/admin/CustomDateModal";
import {
  DROPDOWN_PERIODS,
  DATE_PERIOD_LABELS,
  getFilterDisplayLabel,
  type AdminDateFilterState,
  type AdminDatePeriod,
} from "@/lib/adminDateFilter";
import { ADMIN } from "@/lib/adminTheme";

interface Props {
  value: AdminDateFilterState;
  onChange: (next: AdminDateFilterState) => void;
}

export default function DateFilterDropdown({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  const pick = (period: AdminDatePeriod) => {
    setOpen(false);
    if (period === "custom") {
      setCustomOpen(true);
      return;
    }
    onChange({ period });
  };

  return (
    <>
      <div ref={ref} className="relative w-full max-w-[280px]">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="relative w-full text-left px-4 pt-[22px] pb-2.5 rounded-lg border-2 bg-white"
          style={{
            borderColor: open ? ADMIN.navy : "#cbd5e1",
            fontFamily: ADMIN.body,
          }}
        >
          <span
            className="absolute left-3 -top-2 px-1.5 text-[13px] font-medium bg-white"
            style={{ color: ADMIN.navy, fontFamily: ADMIN.heading }}
          >
            Filter
          </span>
          <span className="flex items-center justify-between gap-2 text-[15px] text-slate-800">
            {getFilterDisplayLabel(value)}
            <FiChevronDown
              size={18}
              className={`text-slate-500 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
            />
          </span>
        </button>

        {open && (
          <ul className="absolute z-20 mt-1.5 w-full bg-white border border-slate-200 rounded-lg shadow-lg py-1 overflow-hidden">
            {DROPDOWN_PERIODS.map((p) => {
              const selected = value.period === p && (p !== "custom" || !!value.from);
              return (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => pick(p)}
                    className="w-full text-left px-4 py-2.5 text-[15px]"
                    style={{
                      fontFamily: ADMIN.body,
                      backgroundColor: selected ? ADMIN.lavender : "transparent",
                      color: "#1e293b",
                      fontWeight: selected ? 500 : 400,
                    }}
                  >
                    {DATE_PERIOD_LABELS[p]}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <CustomDateModal
        open={customOpen}
        initialFrom={value.from}
        initialTo={value.to}
        onClose={() => setCustomOpen(false)}
        onApply={({ from, to }) => onChange({ period: "custom", from, to })}
      />
    </>
  );
}