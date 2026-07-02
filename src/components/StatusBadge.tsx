const COLOR: Record<string, string> = {
  수금완료: "bg-emerald-100 text-emerald-700",
  지급완료: "bg-emerald-100 text-emerald-700",
  재직: "bg-emerald-100 text-emerald-700",
  준공: "bg-slate-200 text-slate-600",
  진행중: "bg-sky-100 text-sky-700",
  예정: "bg-indigo-100 text-indigo-700",
  미수: "bg-red-100 text-red-700",
  미지급: "bg-amber-100 text-amber-700",
  보류: "bg-red-100 text-red-700",
  휴직: "bg-amber-100 text-amber-700",
  퇴사: "bg-slate-200 text-slate-500",
};

export default function StatusBadge({ value }: { value: string }) {
  if (!value) return <span className="text-slate-300">-</span>;
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-semibold ${
        COLOR[value] ?? "bg-slate-100 text-slate-600"
      }`}
    >
      {value}
    </span>
  );
}
