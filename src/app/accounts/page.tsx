"use client";

import { useState } from "react";
import DataTable, { type Column } from "@/components/DataTable";
import EntityEditor from "@/components/EntityEditor";
import FileLoader from "@/components/FileLoader";
import KpiCard from "@/components/KpiCard";
import { fmtDate, fmtEok, fmtKRW } from "@/lib/format";
import type { AccountRecord } from "@/lib/types";
import { useData } from "@/store/data-context";

export default function AccountsPage() {
  const { ready, data } = useData();
  const [editing, setEditing] = useState<AccountRecord | "new" | null>(null);

  if (!ready) return null;
  if (!data) return <FileLoader />;

  const rows = data.accounts;
  const total = rows.reduce((a, r) => a + r.balance, 0);

  const columns: Column<AccountRecord>[] = [
    { label: "은행", render: (r) => <b>{r.bank}</b> },
    { label: "계좌번호", render: (r) => r.number },
    { label: "용도", align: "center", render: (r) => r.purpose || "-" },
    { label: "잔액", align: "right", render: (r) => <b>{fmtKRW(r.balance)}</b> },
    { label: "기준일", align: "center", render: (r) => fmtDate(r.asOf) },
    { label: "비고", render: (r) => r.note || "-" },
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
          <h1 className="text-xl font-bold text-slate-800">계좌</h1>
          <p className="text-sm text-slate-500">법인 계좌 잔액 현황 ({rows.length}개)</p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-lg bg-[#1F4E79] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173d5f]"
        >
          ＋ 계좌 추가
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <KpiCard label="총 잔액" value={`${fmtEok(total)}원`} tone="good" sub="계좌 시트 기준일 기준" />
      </div>

      <DataTable columns={columns} rows={rows} searchable={false} />

      {editing && (
        <EntityEditor
          kind="accounts"
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
