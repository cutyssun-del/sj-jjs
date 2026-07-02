"use client";

import DataTable, { type Column } from "@/components/DataTable";
import FileLoader from "@/components/FileLoader";
import StatusBadge from "@/components/StatusBadge";
import type { PartnerRecord } from "@/lib/types";
import { useData } from "@/store/data-context";

export default function PartnersPage() {
  const { ready, data } = useData();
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
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">거래처</h1>
        <p className="text-sm text-slate-500">발주처·협력업체·자재상 마스터 ({data.partners.length}곳)</p>
      </div>
      <DataTable columns={columns} rows={data.partners} />
    </div>
  );
}
