"use client";

import DataTable, { type Column } from "@/components/DataTable";
import FileLoader from "@/components/FileLoader";
import KpiCard from "@/components/KpiCard";
import StatusBadge from "@/components/StatusBadge";
import { projectSummaries, type ProjectSummary } from "@/lib/aggregate";
import { fmtDate, fmtEok, fmtPct } from "@/lib/format";
import { useData } from "@/store/data-context";

export default function ProjectsPage() {
  const { ready, data } = useData();
  if (!ready) return null;
  if (!data) return <FileLoader />;

  const rows = projectSummaries(data);
  const active = rows.filter((p) => p.status === "진행중");
  const backlog = active.reduce((a, p) => a + p.contractAmount * (1 - p.progress), 0);

  const columns: Column<ProjectSummary>[] = [
    { label: "코드", align: "center", render: (r) => r.code },
    {
      label: "프로젝트명",
      render: (r) => (
        <span className="block max-w-72 truncate" title={r.name}>
          {r.name}
        </span>
      ),
    },
    { label: "발주처", render: (r) => r.client },
    { label: "구분", align: "center", render: (r) => r.type || "-" },
    { label: "계약금액", align: "right", render: (r) => fmtEok(r.contractAmount) },
    {
      label: "기성률",
      render: (r) => (
        <div className="flex w-32 items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#2E75B6]"
              style={{ width: `${Math.min(r.progress * 100, 100)}%` }}
            />
          </div>
          <span className="w-9 text-right text-xs tabular-nums">{fmtPct(r.progress)}</span>
        </div>
      ),
    },
    { label: "청구누계", align: "right", render: (r) => fmtEok(r.billed) },
    { label: "수금", align: "right", render: (r) => fmtEok(r.collected) },
    {
      label: "미수",
      align: "right",
      render: (r) =>
        r.outstanding > 0 ? (
          <span className="font-semibold text-red-500">{fmtEok(r.outstanding)}</span>
        ) : (
          "-"
        ),
    },
    { label: "착공일", render: (r) => fmtDate(r.startDate) },
    { label: "준공예정", render: (r) => fmtDate(r.dueDate) },
    { label: "상태", align: "center", render: (r) => <StatusBadge value={r.status} /> },
    { label: "담당", align: "center", render: (r) => r.manager || "-" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">프로젝트</h1>
        <p className="text-sm text-slate-500">수주 공사 현황 ({rows.length}건)</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label="전체 프로젝트" value={`${rows.length}건`} />
        <KpiCard label="진행중" value={`${active.length}건`} tone="pos" />
        <KpiCard
          label="총 계약금액 (진행중)"
          value={`${fmtEok(active.reduce((a, p) => a + p.contractAmount, 0))}원`}
        />
        <KpiCard label="잔여 수주고 (추정)" value={`${fmtEok(backlog)}원`} sub="계약금액 × (1 − 기성률)" tone="good" />
      </div>

      <DataTable columns={columns} rows={rows} />
    </div>
  );
}
