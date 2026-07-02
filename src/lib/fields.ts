import type { AppData, TxRecord } from "./types";

export type Kind = keyof AppData;

export type FieldType = "text" | "number" | "date" | "select" | "suggest" | "percent";

export interface FieldDef {
  key: string;
  label: string;
  type: FieldType;
  options?: string[]; // select 목록
  suggest?: "projectCodes" | "partnerNames"; // datalist 자동완성(자유 입력 허용)
  required?: boolean;
}

export const KIND_LABEL: Record<Kind, string> = {
  sales: "매출",
  purchases: "매입",
  expenses: "경비",
  projects: "프로젝트",
  partners: "거래처",
  employees: "직원",
  accounts: "계좌",
};

export const DEPTS = ["경영지원", "공무", "공사", "안전", "영업", "임원"];
export const PAY_METHODS = ["계좌이체", "어음", "현금", "카드"];
export const EXPENSE_CATEGORIES = [
  "급여", "4대보험", "임차료", "통신비", "차량유지비", "복리후생", "사무용품",
  "소모품비", "지급수수료", "보험료", "교육훈련비", "세금과공과", "기타",
];

const txFields = (isSales: boolean): FieldDef[] => [
  { key: "date", label: "일자", type: "date", required: true },
  { key: "projectCode", label: "프로젝트코드", type: "suggest", suggest: "projectCodes" },
  { key: "partner", label: "거래처명", type: "suggest", suggest: "partnerNames", required: true },
  { key: "description", label: isSales ? "내용" : "품목/내용", type: "text" },
  { key: "supply", label: "공급가액(원)", type: "number", required: true },
  {
    key: "status",
    label: isSales ? "수금상태" : "지급상태",
    type: "select",
    options: isSales ? ["수금완료", "미수"] : ["지급완료", "미지급"],
    required: true,
  },
  { key: "settledDate", label: isSales ? "수금일" : "지급일", type: "date" },
  { key: "payMethod", label: "결제방식", type: "select", options: PAY_METHODS },
  {
    key: "taxInvoice",
    label: "세금계산서",
    type: "select",
    options: isSales ? ["발행", "미발행"] : ["수취", "미수취"],
  },
  { key: "manager", label: "담당자", type: "text" },
  { key: "note", label: "비고", type: "text" },
];

export const FIELDS: Record<Kind, FieldDef[]> = {
  sales: txFields(true),
  purchases: txFields(false),
  expenses: [
    { key: "date", label: "일자", type: "date", required: true },
    { key: "dept", label: "부서", type: "select", options: DEPTS },
    { key: "category", label: "분류", type: "select", options: EXPENSE_CATEGORIES, required: true },
    { key: "description", label: "내용", type: "text" },
    { key: "amount", label: "금액(원)", type: "number", required: true },
    { key: "payMethod", label: "결제수단", type: "select", options: ["법인카드", "계좌이체", "현금"] },
    {
      key: "evidence",
      label: "증빙",
      type: "select",
      options: ["세금계산서", "카드전표", "현금영수증", "간이영수증", "기타"],
    },
    { key: "manager", label: "담당자", type: "text" },
    { key: "note", label: "비고", type: "text" },
  ],
  projects: [
    { key: "code", label: "프로젝트코드", type: "text", required: true },
    { key: "name", label: "프로젝트명", type: "text", required: true },
    { key: "client", label: "발주처", type: "suggest", suggest: "partnerNames" },
    { key: "type", label: "구분", type: "select", options: ["신축", "증축", "리모델링", "토목", "기타"] },
    { key: "contractAmount", label: "계약금액(원)", type: "number" },
    { key: "contractDate", label: "계약일", type: "date" },
    { key: "startDate", label: "착공일", type: "date" },
    { key: "dueDate", label: "준공예정일", type: "date" },
    { key: "status", label: "진행상태", type: "select", options: ["예정", "진행중", "준공", "보류"], required: true },
    { key: "progress", label: "기성률(%)", type: "percent" },
    { key: "manager", label: "현장담당자", type: "text" },
    { key: "note", label: "비고", type: "text" },
  ],
  partners: [
    { key: "code", label: "거래처코드", type: "text" },
    { key: "name", label: "거래처명", type: "text", required: true },
    { key: "type", label: "구분", type: "select", options: ["발주처", "협력업체", "자재", "장비", "용역", "기타"] },
    { key: "bizNo", label: "사업자등록번호", type: "text" },
    { key: "ceo", label: "대표자", type: "text" },
    { key: "phone", label: "연락처", type: "text" },
    { key: "email", label: "이메일", type: "text" },
    { key: "address", label: "주소", type: "text" },
    { key: "note", label: "비고", type: "text" },
  ],
  employees: [
    { key: "id", label: "사번", type: "text" },
    { key: "name", label: "성명", type: "text", required: true },
    { key: "dept", label: "부서", type: "select", options: DEPTS },
    { key: "position", label: "직급", type: "text" },
    { key: "joinDate", label: "입사일", type: "date" },
    { key: "phone", label: "연락처", type: "text" },
    { key: "email", label: "이메일", type: "text" },
    { key: "salary", label: "월기본급(원)", type: "number" },
    { key: "status", label: "재직상태", type: "select", options: ["재직", "휴직", "퇴사"], required: true },
    { key: "note", label: "비고", type: "text" },
  ],
  accounts: [
    { key: "bank", label: "은행", type: "text", required: true },
    { key: "number", label: "계좌번호", type: "text" },
    { key: "purpose", label: "용도", type: "text" },
    { key: "balance", label: "잔액(원)", type: "number" },
    { key: "asOf", label: "기준일", type: "date" },
    { key: "note", label: "비고", type: "text" },
  ],
};

/** 레코드 → 폼 문자열 값 */
export function rowToForm(fields: FieldDef[], row: unknown | null): Record<string, string> {
  const src = (row ?? {}) as Record<string, unknown>;
  const form: Record<string, string> = {};
  for (const f of fields) {
    const v = src[f.key];
    if (f.type === "percent") {
      form[f.key] = typeof v === "number" ? String(Math.round(v * 100)) : "";
    } else if (f.type === "number") {
      form[f.key] = typeof v === "number" && v !== 0 ? String(v) : v ? String(v) : "";
    } else {
      form[f.key] = v == null ? "" : String(v);
    }
  }
  return form;
}

const num = (v: string): number => {
  const x = Number(v.replace(/[,\s]/g, ""));
  return Number.isFinite(x) ? x : 0;
};

const nextNo = (rows: Array<{ no: number | null }>): number =>
  Math.max(0, ...rows.map((r) => r.no ?? 0)) + 1;

/** 폼 값 → 타입 레코드 (부가세·합계 자동 계산, 번호 자동 부여) */
export function formToRow(
  kind: Kind,
  form: Record<string, string>,
  prev: unknown | null,
  data: AppData
): unknown {
  const t = (k: string) => (form[k] ?? "").trim();
  const d = (k: string) => t(k) || null;

  switch (kind) {
    case "sales":
    case "purchases": {
      const supply = num(t("supply"));
      const vat = Math.round(supply * 0.1);
      const prevTx = prev as TxRecord | null;
      return {
        no: prevTx?.no ?? nextNo(data[kind]),
        date: d("date"),
        projectCode: t("projectCode"),
        partner: t("partner"),
        description: t("description"),
        supply,
        vat,
        total: supply + vat,
        status: t("status"),
        settledDate: d("settledDate"),
        payMethod: t("payMethod"),
        taxInvoice: t("taxInvoice"),
        manager: t("manager"),
        note: t("note"),
      };
    }
    case "expenses": {
      const prevNo = (prev as { no: number | null } | null)?.no;
      return {
        no: prevNo ?? nextNo(data.expenses),
        date: d("date"),
        dept: t("dept"),
        category: t("category"),
        description: t("description"),
        amount: num(t("amount")),
        payMethod: t("payMethod"),
        evidence: t("evidence"),
        manager: t("manager"),
        note: t("note"),
      };
    }
    case "projects":
      return {
        code: t("code"),
        name: t("name"),
        client: t("client"),
        type: t("type"),
        contractAmount: num(t("contractAmount")),
        contractDate: d("contractDate"),
        startDate: d("startDate"),
        dueDate: d("dueDate"),
        status: t("status"),
        progress: Math.min(Math.max(num(t("progress")) / 100, 0), 1),
        manager: t("manager"),
        note: t("note"),
      };
    case "partners":
      return {
        code: t("code"),
        name: t("name"),
        type: t("type"),
        bizNo: t("bizNo"),
        ceo: t("ceo"),
        phone: t("phone"),
        email: t("email"),
        address: t("address"),
        note: t("note"),
      };
    case "employees":
      return {
        id: t("id"),
        name: t("name"),
        dept: t("dept"),
        position: t("position"),
        joinDate: d("joinDate"),
        phone: t("phone"),
        email: t("email"),
        salary: num(t("salary")),
        status: t("status"),
        note: t("note"),
      };
    case "accounts":
      return {
        bank: t("bank"),
        number: t("number"),
        purpose: t("purpose"),
        balance: num(t("balance")),
        asOf: d("asOf"),
        note: t("note"),
      };
  }
}
