"use client";

import { useRef, useState, type DragEvent } from "react";
import { useData } from "@/store/data-context";

/** 데이터가 없을 때 표시되는 파일 불러오기 화면 */
export default function FileLoader() {
  const { loadFile, loadDemo, openPicker, error, loading } = useData();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files?.[0];
    if (f) void loadFile(f);
  };

  const pickFile = async () => {
    const supported = await openPicker();
    if (!supported) inputRef.current?.click();
  };

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center gap-6 py-10">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        className={`flex w-full flex-col items-center gap-4 rounded-2xl border-2 border-dashed px-8 py-14 text-center transition-colors ${
          dragging ? "border-[#1F4E79] bg-sky-50" : "border-slate-300 bg-white"
        }`}
      >
        <div className="text-5xl" aria-hidden>
          📂
        </div>
        <div>
          <h2 className="text-lg font-bold text-slate-800">엑셀 데이터 불러오기</h2>
          <p className="mt-1 text-sm text-slate-500">
            <b>sj-data.xlsx</b> 파일을 여기로 끌어다 놓거나, 버튼을 눌러 선택하세요.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={pickFile}
            disabled={loading}
            className="rounded-lg bg-[#1F4E79] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#173d5f] disabled:opacity-50"
          >
            {loading ? "읽는 중…" : "파일 선택"}
          </button>
          <button
            onClick={loadDemo}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
          >
            샘플 데이터로 둘러보기
          </button>
        </div>
        {error && (
          <p className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-600">⚠️ {error}</p>
        )}
      </div>

      <div className="flex items-start gap-2 rounded-xl bg-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-500">
        <span aria-hidden>🔒</span>
        <span>
          선택한 파일은 <b>이 브라우저 안에서만</b> 읽고 계산합니다. 회사 데이터가 서버·GitHub 등
          외부로 전송되거나 업로드되는 일은 없습니다. (브라우저를 닫아도 이 PC에만 캐시가 남으며,
          상단의 &lsquo;지우기&rsquo;로 언제든 삭제할 수 있습니다)
        </span>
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
    </div>
  );
}
