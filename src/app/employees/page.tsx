"use client";

import { useState } from "react";
import DataTable, { type Column } from "@/components/DataTable";
import EntityEditor from "@/components/EntityEditor";
import FileLoader from "@/components/FileLoader";
import KpiCard from "@/components/KpiCard";
import StatusBadge from "@/components/StatusBadge";
import { fmtDate, fmtEok, fmtKRW } from "@/lib/format";
import type { EmployeeRecord } from "@/lib/types";
import { useData } from "@/store/data-context";

export default function EmployeesPage() {
  const { ready, data } = useData();
  const [editing, setEditing] = useState<EmployeeRecord | "new" | null>(null);

  if (!ready) return null;
  if (!data) return <FileLoader />;

  const rows = data.employees;
  const working = rows.filter((r) => r.status === "재직");
  const payroll = working.reduce((a, r) => a + r.salary, 0);

  const columns: Column<EmployeeRecord>[] = [
    { label: "사번", align: "center", render: (r) => r.id },
    { label: "성명", render: (r) => <b>{r.name}</b> },
    { label: "부서", align: "center", render: (r) => r.dept || "-" },
    { label: "직급", render: (r) => r.position || "-" },
    { label: "입사일", render: (r) => fmtDate(r.joinDate) },
    { label: "연락처", render: (r) => r.phone || "-" },
    { label: "이메일", render: (r) => r.email || "-" },
    { label: "월기본급", align: "right", render: (r) => fmtKRW(r.salary) },
    { label: "상태", align: "center", render: (r) => <StatusBadge value={r.status} /> },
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
          <h1 className="text-xl font-bold text-slate-800">직원</h1>
          <p className="text-sm text-slate-500">임직원 명부 ({rows.length}명)</p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-lg bg-[#1F4E79] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173d5f]"
        >
          ＋ 직원 추가
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
        <KpiCard label="재직 인원" value={`${working.length}명`} tone="pos" />
        <KpiCard label="월 급여 합계 (재직)" value={`${fmtEok(payroll)}원`} sub="기본급 기준" />
        <KpiCard
          label="평균 월급여"
          value={working.length ? `${fmtEok(payroll / working.length)}원` : "-"}
        />
      </div>

      <DataTable columns={columns} rows={rows} />

      {editing && (
        <EntityEditor
          kind="employees"
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
