"use client";

import { useMemo, useState, type ReactNode } from "react";

export interface Column<T> {
  label: string;
  align?: "left" | "right" | "center";
  render: (row: T, index: number) => ReactNode;
}

export default function DataTable<T>({
  columns,
  rows,
  searchable = true,
}: {
  columns: Column<T>[];
  rows: T[];
  searchable?: boolean;
}) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return rows;
    return rows.filter((r) => JSON.stringify(Object.values(r as object)).includes(q));
  }, [rows, query]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      {searchable && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-4 py-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="검색 (거래처, 내용, 상태 등)"
            className="w-64 max-w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm outline-none focus:border-[#1F4E79]"
          />
          <span className="shrink-0 text-xs text-slate-400">{filtered.length}건</span>
        </div>
      )}
      <div className="max-h-[65vh] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 z-10 bg-slate-50 text-xs text-slate-500">
            <tr>
              {columns.map((c, i) => (
                <th
                  key={i}
                  className={`whitespace-nowrap border-b border-slate-200 px-3 py-2.5 font-semibold ${
                    c.align === "right" ? "text-right" : c.align === "center" ? "text-center" : "text-left"
                  }`}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr>
                <td colSpan={columns.length} className="px-4 py-10 text-center text-slate-400">
                  표시할 데이터가 없습니다.
                </td>
              </tr>
            )}
            {filtered.map((row, ri) => (
              <tr key={ri} className="border-b border-slate-100 last:border-0 hover:bg-sky-50/40">
                {columns.map((c, ci) => (
                  <td
                    key={ci}
                    className={`whitespace-nowrap px-3 py-2 text-slate-700 ${
                      c.align === "right" ? "text-right tabular-nums" : c.align === "center" ? "text-center" : ""
                    }`}
                  >
                    {c.render(row, ri)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
