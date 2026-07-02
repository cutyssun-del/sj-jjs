"use client";

import { useState } from "react";
import DataTable, { type Column } from "@/components/DataTable";
import EntityEditor from "@/components/EntityEditor";
import FileLoader from "@/components/FileLoader";
import KpiCard from "@/components/KpiCard";
import StatusBadge from "@/components/StatusBadge";
import { yearOf } from "@/lib/aggregate";
import { fmtDate, fmtEok, fmtKRW } from "@/lib/format";
import type { TxRecord } from "@/lib/types";
import { useData } from "@/store/data-context";

/** 매출/매입 공용 화면 */
export default function TxPage({ kind }: { kind: "sales" | "purchases" }) {
  const { ready, data, year } = useData();
  const [editing, setEditing] = useState<TxRecord | "new" | null>(null);

  if (!ready) return null;
  if (!data) return <FileLoader />;

  const isSales = kind === "sales";
  const all = isSales ? data.sales : data.purchases;
  const rows = all
    .filter((r) => yearOf(r.date) === year)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));

  const supply = rows.reduce((a, r) => a + r.supply, 0);
  const total = rows.reduce((a, r) => a + r.total, 0);
  const openStatus = isSales ? "미수" : "미지급";
  const outstanding = rows.filter((r) => r.status === openStatus).reduce((a, r) => a + r.total, 0);

  const columns: Column<TxRecord>[] = [
    { label: "일자", render: (r) => fmtDate(r.date) },
    { label: "프로젝트", align: "center", render: (r) => r.projectCode || "-" },
    { label: "거래처", render: (r) => r.partner },
    { label: isSales ? "내용" : "품목/내용", render: (r) => r.description },
    { label: "공급가액", align: "right", render: (r) => fmtKRW(r.supply) },
    { label: "부가세", align: "right", render: (r) => fmtKRW(r.vat) },
    { label: "합계", align: "right", render: (r) => <b>{fmtKRW(r.total)}</b> },
    { label: "상태", align: "center", render: (r) => <StatusBadge value={r.status} /> },
    { label: isSales ? "수금일" : "지급일", render: (r) => fmtDate(r.settledDate) },
    { label: "결제", align: "center", render: (r) => r.payMethod || "-" },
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
          <h1 className="text-xl font-bold text-slate-800">{isSales ? "매출 관리" : "매입 관리"}</h1>
          <p className="text-sm text-slate-500">
            {year}년 {isSales ? "청구·수금" : "매입·지급"} 내역 ({rows.length}건)
          </p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-lg bg-[#1F4E79] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173d5f]"
        >
          ＋ {isSales ? "매출" : "매입"} 추가
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label={`공급가액 합계 (${year}년)`} value={`${fmtEok(supply)}원`} tone="pos" />
        <KpiCard label="부가세 포함 합계" value={`${fmtEok(total)}원`} />
        <KpiCard
          label={isSales ? "수금 완료" : "지급 완료"}
          value={`${fmtEok(total - outstanding)}원`}
          tone="good"
        />
        <KpiCard
          label={isSales ? "미수 잔액" : "미지급 잔액"}
          value={`${fmtEok(outstanding)}원`}
          tone={isSales ? "neg" : "warn"}
        />
      </div>

      <DataTable columns={columns} rows={rows} />

      {editing && (
        <EntityEditor
          kind={kind}
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
