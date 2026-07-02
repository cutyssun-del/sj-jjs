"use client";

import { useState } from "react";
import DataTable, { type Column } from "@/components/DataTable";
import EntityEditor from "@/components/EntityEditor";
import FileLoader from "@/components/FileLoader";
import KpiCard from "@/components/KpiCard";
import StatusBadge from "@/components/StatusBadge";
import { projectSummaries, type ProjectSummary } from "@/lib/aggregate";
import { fmtDate, fmtEok, fmtPct } from "@/lib/format";
import type { ProjectRecord } from "@/lib/types";
import { useData } from "@/store/data-context";

export default function ProjectsPage() {
  const { ready, data } = useData();
  const [editing, setEditing] = useState<ProjectRecord | "new" | null>(null);

  if (!ready) return null;
  if (!data) return <FileLoader />;

  const rows = projectSummaries(data);
  const active = rows.filter((p) => p.status === "진행중");
  const backlog = active.reduce((a, p) => a + p.contractAmount * (1 - p.progress), 0);

  // 요약행 → 원본 프로젝트 레코드 찾기 (수정 대상은 원본이어야 함)
  const originalOf = (s: ProjectSummary) => data.projects.find((p) => p.code === s.code) ?? null;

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
    {
      label: "관리",
      align: "center",
      render: (r) => (
        <button
          onClick={() => setEditing(originalOf(r))}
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
          <h1 className="text-xl font-bold text-slate-800">프로젝트</h1>
          <p className="text-sm text-slate-500">수주 공사 현황 ({rows.length}건)</p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-lg bg-[#1F4E79] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173d5f]"
        >
          ＋ 프로젝트 추가
        </button>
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

      {editing && (
        <EntityEditor
          kind="projects"
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
