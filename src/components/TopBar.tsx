"use client";

import { useRef } from "react";
import { exportToExcel } from "@/lib/export";
import { useData } from "@/store/data-context";

export default function TopBar() {
  const {
    ready, data, fileName, loadedAt, source, edited, year, years, setYear,
    canRefresh, refresh, openPicker, loadFile, clear, loading, markExported,
  } = useData();
  const inputRef = useRef<HTMLInputElement>(null);

  if (!ready || !data) return null;

  const pickFile = async () => {
    const supported = await openPicker();
    if (!supported) inputRef.current?.click();
  };

  const download = async () => {
    await exportToExcel(data);
    markExported();
  };

  return (
    <header className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 bg-white px-6 py-3">
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            source === "demo" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {source === "demo" ? "데모 데이터" : "파일 연결됨"}
        </span>
        {edited && (
          <span className="shrink-0 rounded-full bg-orange-100 px-2.5 py-0.5 text-xs font-semibold text-orange-700">
            수정됨 · 다운로드 전
          </span>
        )}
        <span className="truncate text-sm font-medium text-slate-700">{fileName}</span>
        <span className="hidden text-xs text-slate-400 sm:inline">불러온 시각 {loadedAt}</span>
      </div>

      <div className="ml-auto flex flex-wrap items-center gap-2">
        <select
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-medium text-slate-700"
          aria-label="조회 연도"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}년
            </option>
          ))}
        </select>
        <button
          onClick={download}
          className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700"
          title="현재 데이터를 표준 양식 엑셀(sj-data.xlsx)로 저장합니다. 부가세·합계는 수식으로 기록됩니다."
        >
          ⬇ 엑셀 다운로드
        </button>
        {canRefresh && (
          <button
            onClick={refresh}
            disabled={loading}
            className="rounded-lg bg-[#1F4E79] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#173d5f] disabled:opacity-50"
          >
            {loading ? "읽는 중…" : "↻ 새로고침"}
          </button>
        )}
        <button
          onClick={pickFile}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
        >
          다른 파일 열기
        </button>
        <button
          onClick={clear}
          className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-400 hover:border-red-200 hover:text-red-500"
          title="브라우저에 저장된 데이터를 지웁니다"
        >
          지우기
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".xlsx"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) void loadFile(f);
          e.target.value = "";
        }}
      />
    </header>
  );
}
