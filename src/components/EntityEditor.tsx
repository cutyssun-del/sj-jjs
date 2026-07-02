"use client";

import { useMemo, useState } from "react";
import {
  FIELDS,
  KIND_LABEL,
  formToRow,
  rowToForm,
  type FieldDef,
  type Kind,
} from "@/lib/fields";
import { useData } from "@/store/data-context";

/** 행 추가/수정/삭제 모달 (row가 null이면 새 행 추가) */
export default function EntityEditor({
  kind,
  row,
  onClose,
}: {
  kind: Kind;
  row: unknown | null;
  onClose: () => void;
}) {
  const { data, addRow, updateRow, deleteRow } = useData();
  const fields = FIELDS[kind];
  const [form, setForm] = useState<Record<string, string>>(() => rowToForm(fields, row));
  const [error, setError] = useState("");

  const suggestions = useMemo(
    () => ({
      projectCodes: data ? data.projects.map((p) => p.code).filter(Boolean) : [],
      partnerNames: data ? data.partners.map((p) => p.name).filter(Boolean) : [],
    }),
    [data]
  );

  if (!data) return null;

  const set = (key: string, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const save = () => {
    const missing = fields.filter((f) => f.required && !(form[f.key] ?? "").trim());
    if (missing.length) {
      setError(`필수 항목을 입력해 주세요: ${missing.map((f) => f.label).join(", ")}`);
      return;
    }
    const next = formToRow(kind, form, row, data);
    if (row) updateRow(kind, row, next);
    else addRow(kind, next);
    onClose();
  };

  const remove = () => {
    if (window.confirm("이 행을 삭제할까요? (엑셀 다운로드 전까지는 파일 원본에 영향 없음)")) {
      deleteRow(kind, row);
      onClose();
    }
  };

  const isTx = kind === "sales" || kind === "purchases";

  const input = (f: FieldDef) => {
    const common =
      "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#1F4E79]";
    const value = form[f.key] ?? "";
    if (f.type === "select") {
      const opts = f.options ?? [];
      return (
        <select value={value} onChange={(e) => set(f.key, e.target.value)} className={common}>
          <option value="">선택</option>
          {!opts.includes(value) && value && <option value={value}>{value}</option>}
          {opts.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      );
    }
    if (f.type === "suggest") {
      const listId = `dl-${kind}-${f.key}`;
      return (
        <>
          <input
            value={value}
            onChange={(e) => set(f.key, e.target.value)}
            list={listId}
            className={common}
            placeholder={f.suggest === "projectCodes" ? "예: P2601" : ""}
          />
          <datalist id={listId}>
            {(suggestions[f.suggest!] ?? []).map((o) => (
              <option key={o} value={o} />
            ))}
          </datalist>
        </>
      );
    }
    return (
      <input
        type={f.type === "date" ? "date" : f.type === "number" || f.type === "percent" ? "number" : "text"}
        value={value}
        onChange={(e) => set(f.key, e.target.value)}
        className={common}
        min={f.type === "percent" ? 0 : undefined}
        max={f.type === "percent" ? 100 : undefined}
      />
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">
            {KIND_LABEL[kind]} {row ? "수정" : "추가"}
          </h2>
          <button onClick={onClose} className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100">
            ✕
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {fields.map((f) => (
            <label key={f.key} className={f.key === "note" || f.key === "description" || f.key === "name" || f.key === "address" ? "sm:col-span-2" : ""}>
              <span className="mb-1 block text-xs font-medium text-slate-500">
                {f.label}
                {f.required && <span className="text-red-500"> *</span>}
              </span>
              {input(f)}
            </label>
          ))}
        </div>

        {isTx && (
          <p className="mt-3 text-xs text-slate-400">
            부가세(공급가액의 10%)와 합계는 저장 시 자동 계산됩니다.
          </p>
        )}
        {error && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}

        <div className="mt-5 flex items-center justify-between">
          {row ? (
            <button
              onClick={remove}
              className="rounded-lg border border-red-200 px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-50"
            >
              삭제
            </button>
          ) : (
            <span />
          )}
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              취소
            </button>
            <button
              onClick={save}
              className="rounded-lg bg-[#1F4E79] px-5 py-2 text-sm font-semibold text-white hover:bg-[#173d5f]"
            >
              저장
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
