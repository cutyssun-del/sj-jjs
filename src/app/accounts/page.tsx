"use client";

import DataTable, { type Column } from "@/components/DataTable";
import FileLoader from "@/components/FileLoader";
import KpiCard from "@/components/KpiCard";
import { fmtDate, fmtEok, fmtKRW } from "@/lib/format";
import type { AccountRecord } from "@/lib/types";
import { useData } from "@/store/data-context";

export default function AccountsPage() {
  const { ready, data } = useData();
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
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">계좌</h1>
        <p className="text-sm text-slate-500">법인 계좌 잔액 현황 ({rows.length}개)</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <KpiCard label="총 잔액" value={`${fmtEok(total)}원`} tone="good" sub="계좌 시트 기준일 기준" />
      </div>

      <DataTable columns={columns} rows={rows} searchable={false} />
    </div>
  );
}
