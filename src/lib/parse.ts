import type {
  AccountRecord,
  AppData,
  EmployeeRecord,
  ExpenseRecord,
  PartnerRecord,
  ProjectRecord,
  TxRecord,
} from "./types";

const s = (v: unknown): string => (v == null ? "" : String(v).trim());

const num = (v: unknown): number => {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  const t = s(v).replace(/[,₩원\s]/g, "");
  if (!t) return 0;
  const x = Number(t);
  return Number.isFinite(x) ? x : 0;
};

const iso = (y: number, m: number, d: number) =>
  `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

/** 엑셀 날짜(시리얼 숫자·Date·문자열)를 yyyy-mm-dd 문자열로 통일 */
const dateStr = (v: unknown): string | null => {
  if (v == null || v === "") return null;
  if (v instanceof Date) {
    return Number.isNaN(v.getTime()) ? null : iso(v.getFullYear(), v.getMonth() + 1, v.getDate());
  }
  if (typeof v === "number" && Number.isFinite(v) && v > 0) {
    // 엑셀 시리얼(1900 기준) → UTC 기준 변환으로 타임존 오차 방지
    const dt = new Date(Math.round((v - 25569) * 86400000));
    return iso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate());
  }
  const t = s(v).replace(/[./]/g, "-");
  const m = t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? iso(+m[1], +m[2], +m[3]) : null;
};

/** 기성률: 0.78 / 78 / "78%" 어떤 표기든 0~1로 통일 */
const pct = (v: unknown): number => {
  const t = s(v);
  const x = typeof v === "number" ? v : Number(t.replace(/[%\s]/g, ""));
  if (!Number.isFinite(x)) return 0;
  return x > 1.5 || t.includes("%") ? x / 100 : x;
};

/**
 * sj-data.xlsx 워크북을 AppData로 파싱한다.
 * 브라우저 안에서만 실행되며 파일 내용은 어디로도 전송되지 않는다.
 */
export async function parseWorkbook(buf: ArrayBuffer): Promise<AppData> {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(buf, { type: "array" });

  if (!wb.SheetNames.includes("매출") && !wb.SheetNames.includes("매입")) {
    throw new Error(
      '"매출"/"매입" 시트를 찾을 수 없습니다. 표준 양식(sj-data.xlsx)이 맞는지 확인해 주세요.'
    );
  }

  // 1행(머리글) 제외, 완전히 빈 행 제거 — 열 순서는 가이드 시트의 표준 양식 기준
  const grid = (name: string): unknown[][] => {
    const ws = wb.Sheets[name];
    if (!ws) return [];
    const rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null }) as unknown[][];
    return rows.slice(1).filter((r) => Array.isArray(r) && r.some((c) => c != null && s(c) !== ""));
  };

  const tx = (r: unknown[]): TxRecord => ({
    no: r[0] == null ? null : num(r[0]),
    date: dateStr(r[1]),
    projectCode: s(r[2]),
    partner: s(r[3]),
    description: s(r[4]),
    supply: num(r[5]),
    vat: num(r[6]),
    total: num(r[7]) || num(r[5]) + num(r[6]),
    status: s(r[8]),
    settledDate: dateStr(r[9]),
    payMethod: s(r[10]),
    taxInvoice: s(r[11]),
    manager: s(r[12]),
    note: s(r[13]),
  });

  return {
    sales: grid("매출").map(tx),
    purchases: grid("매입").map(tx),
    expenses: grid("경비").map(
      (r): ExpenseRecord => ({
        no: r[0] == null ? null : num(r[0]),
        date: dateStr(r[1]),
        dept: s(r[2]),
        category: s(r[3]),
        description: s(r[4]),
        amount: num(r[5]),
        payMethod: s(r[6]),
        evidence: s(r[7]),
        manager: s(r[8]),
        note: s(r[9]),
      })
    ),
    projects: grid("프로젝트").map(
      (r): ProjectRecord => ({
        code: s(r[0]),
        name: s(r[1]),
        client: s(r[2]),
        type: s(r[3]),
        contractAmount: num(r[4]),
        contractDate: dateStr(r[5]),
        startDate: dateStr(r[6]),
        dueDate: dateStr(r[7]),
        status: s(r[8]),
        progress: pct(r[9]),
        manager: s(r[10]),
        note: s(r[11]),
      })
    ),
    partners: grid("거래처").map(
      (r): PartnerRecord => ({
        code: s(r[0]),
        name: s(r[1]),
        type: s(r[2]),
        bizNo: s(r[3]),
        ceo: s(r[4]),
        phone: s(r[5]),
        email: s(r[6]),
        address: s(r[7]),
        note: s(r[8]),
      })
    ),
    employees: grid("직원").map(
      (r): EmployeeRecord => ({
        id: s(r[0]),
        name: s(r[1]),
        dept: s(r[2]),
        position: s(r[3]),
        joinDate: dateStr(r[4]),
        phone: s(r[5]),
        email: s(r[6]),
        salary: num(r[7]),
        status: s(r[8]),
        note: s(r[9]),
      })
    ),
    accounts: grid("계좌").map(
      (r): AccountRecord => ({
        bank: s(r[0]),
        number: s(r[1]),
        purpose: s(r[2]),
        balance: num(r[3]),
        asOf: dateStr(r[4]),
        note: s(r[5]),
      })
    ),
  };
}
