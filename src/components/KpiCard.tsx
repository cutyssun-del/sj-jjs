import type { ReactNode } from "react";

const TONES = {
  default: "text-slate-800",
  pos: "text-[#1F4E79]",
  neg: "text-red-600",
  warn: "text-amber-600",
  good: "text-emerald-600",
} as const;

export default function KpiCard({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: ReactNode;
  sub?: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="text-xs font-medium text-slate-500">{label}</div>
      <div className={`mt-1.5 text-xl font-bold tracking-tight ${TONES[tone]}`}>{value}</div>
      {sub && <div className="mt-0.5 text-[11px] text-slate-400">{sub}</div>}
    </div>
  );
}
