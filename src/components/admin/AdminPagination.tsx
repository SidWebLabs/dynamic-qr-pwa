"use client";

import { ADMIN } from "@/lib/adminTheme";

interface Props {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  disabled?: boolean;
}

export default function AdminPagination({ page, totalPages, onPageChange, disabled }: Props) {
  if (totalPages <= 1) return null;

  const windowPages = getPageWindow(page, totalPages);

  return (
    <div className="flex items-center justify-center gap-2 py-5 flex-wrap">
      <PageBtn
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
        muted
      >
        Prev
      </PageBtn>

      {windowPages.map((p, idx) =>
        p === "…" ? (
          <span key={`ellipsis-${idx}`} className="px-1 text-slate-400 text-sm">
            …
          </span>
        ) : (
          <PageBtn
            key={`page-${p}`}
            active={p === page}
            disabled={disabled}
            onClick={() => onPageChange(p)}
          >
            {p}
          </PageBtn>
        )
      )}

      <PageBtn
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        navyText={page < totalPages}
      >
        Next
      </PageBtn>
    </div>
  );
}

function PageBtn({
  children,
  active,
  disabled,
  onClick,
  muted,
  navyText,
}: {
  children: React.ReactNode;
  active?: boolean;
  disabled?: boolean;
  onClick: () => void;
  muted?: boolean;
  navyText?: boolean;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{
        fontFamily: ADMIN.body,
        ...(active
          ? { backgroundColor: ADMIN.navy, borderColor: ADMIN.navy, color: "#fff", fontWeight: 600 }
          : navyText
            ? { color: ADMIN.navy, fontWeight: 500 }
            : muted
              ? { color: "#94a3b8" }
              : { color: "#334155" }),
      }}
      className="min-w-[40px] h-10 px-3.5 rounded-full text-sm border border-slate-200 bg-white disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-50"
    >
      {children}
    </button>
  );
}

function getPageWindow(current: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | "…")[] = [1];
  const left = Math.max(2, current - 1);
  const right = Math.min(total - 1, current + 1);

  if (left > 2) pages.push("…");
  for (let p = left; p <= right; p++) pages.push(p);
  if (right < total - 1) pages.push("…");
  pages.push(total);

  return pages;
}