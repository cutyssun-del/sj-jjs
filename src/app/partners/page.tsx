"use client";

import { useState } from "react";
import DataTable, { type Column } from "@/components/DataTable";
import EntityEditor from "@/components/EntityEditor";
import FileLoader from "@/components/FileLoader";
import StatusBadge from "@/components/StatusBadge";
import type { PartnerRecord } from "@/lib/types";
import { useData } from "@/store/data-context";

export default function PartnersPage() {
  const { ready, data } = useData();
  const [editing, setEditing] = useState<PartnerRecord | "new" | null>(null);

  if (!ready) return null;
  if (!data) return <FileLoader />;

  const columns: Column<PartnerRecord>[] = [
    { label: "코드", align: "center", render: (r) => r.code },
    { label: "거래처명", render: (r) => <b>{r.name}</b> },
    { label: "구분", align: "center", render: (r) => <StatusBadge value={r.type} /> },
    { label: "사업자등록번호", align: "center", render: (r) => r.bizNo || "-" },
    { label: "대표자", align: "center", render: (r) => r.ceo || "-" },
    { label: "연락처", render: (r) => r.phone || "-" },
    { label: "이메일", render: (r) => r.email || "-" },
    { label: "주소", render: (r) => r.address || "-" },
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
          <h1 className="text-xl font-bold text-slate-800">거래처</h1>
          <p className="text-sm text-slate-500">발주처·협력업체·자재상 마스터 ({data.partners.length}곳)</p>
        </div>
        <button
          onClick={() => setEditing("new")}
          className="rounded-lg bg-[#1F4E79] px-4 py-2 text-sm font-semibold text-white hover:bg-[#173d5f]"
        >
          ＋ 거래처 추가
        </button>
      </div>

      <DataTable columns={columns} rows={data.partners} />

      {editing && (
        <EntityEditor
          kind="partners"
          row={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
