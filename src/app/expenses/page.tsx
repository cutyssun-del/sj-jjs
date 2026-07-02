"use client";

import { useState } from "react";
import DataTable, { type Column } from "@/components/DataTable";
import EntityEditor from "@/components/EntityEditor";
import FileLoader from "@/components/FileLoader";
import KpiCard from "@/components/KpiCard";
import { expenseByCategory, yearOf } from "@/lib/aggregate";
import { fmtDate, fmtEok, fmtKRW } from "@/lib/format";
import type { ExpenseRecord } from "@/lib/types";
import { useData } from "@/store/data-context";

export default function ExpensesPage() {
  const { ready, data, year } = useData();
  const [editing, setEditing] = useState<ExpenseRecord | "new" | null>(null);

  if (!ready) return null;
  if (!data) return <FileLoader />;

  const rows = data.expenses
    .filter((r) => yearOf(r.date) === year)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
  const total = rows.reduce((a, r) => a + r.amount, 0);
  const top = expenseByCategory(data, year)[0];
  const monthCount = new Set(rows.map((r) => r.date?.slice(0, 7))).size || 1;

  const columns: Column<ExpenseRecord>[] = [
    { label: "일자", render: (r) => fmtDate(r.date) },
    { label: "부서", align: "center", render: (r) => r.dept || "-" },
    { label: "분류", align: "center", render: (r) => r.category || "-" },
    { label: "내용", render: (r) => r.description },
    { label: "금액", align: "right", render: (r) => <b>{fmtKRW(r.amount)}</b> },
    { label: "결제수단", align: "center", render: (r) => r.payMethod || "-" },
    { label: "증빙", align: "center", render: (r) => r.evidence || "-" },
    { label: "담당", align: "center", render: (r) => r.manager || "-" },
    {
      label: "관리",
      align: "center",
      render: (r) => (
        <button
          onClick={() => setEditing(r)}
          className="rounded border border-slate-200 px-2 py-0.5 text-xs text-slate-500 hover:border-[#1F4E79] hover:text-[#1F4E79]"
        >
          수정
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-800">경비 관리</h1>
          <p className="text-sm text-slate-500">
            {year}년 판매관리비 지출 내역 ({rows.length}건)
          </p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-lg bg-[#1F4E79] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173d5f]"
        >
          ＋ 경비 추가
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <KpiCard label={`총 경비 (${year}년)`} value={`${fmtEok(total)}원`} tone="warn" />
        <KpiCard label="월 평균 경비" value={`${fmtEok(total / monthCount)}원`} sub={`${monthCount}개월 기준`} />
        <KpiCard
          label="최다 지출 분류"
          value={top ? top.category : "-"}
          sub={top ? `${fmtKRW(top.amount)}원` : undefined}
        />
      </div>

      <DataTable columns={columns} rows={rows} />

      {editing && (
        <EntityEditor
          kind="expenses"
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
