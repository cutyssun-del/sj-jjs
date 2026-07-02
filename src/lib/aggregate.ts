import type { AppData, ProjectRecord } from "./types";

export const yearOf = (date: string | null): number | null =>
  date ? Number(date.slice(0, 4)) : null;

const sum = <T,>(arr: T[], f: (x: T) => number): number =>
  arr.reduce((acc, x) => acc + f(x), 0);

/** 데이터에 존재하는 연도 목록(내림차순). 없으면 현재 연도 */
export function availableYears(data: AppData): number[] {
  const ys = new Set<number>();
  [...data.sales, ...data.purchases, ...data.expenses].forEach((r) => {
    const y = yearOf(r.date);
    if (y) ys.add(y);
  });
  const arr = [...ys].sort((a, b) => b - a);
  return arr.length ? arr : [new Date().getFullYear()];
}

export interface Kpis {
  sales: number;
  purchases: number;
  expenses: number;
  net: number;
  receivable: number; // 미수금 잔액(연도 무관)
  payable: number; // 미지급 잔액(연도 무관)
  cash: number; // 계좌 잔액 합계
  activeProjects: number;
}

export function computeKpis(data: AppData, year: number): Kpis {
  const inYear = (r: { date: string | null }) => yearOf(r.date) === year;
  const sales = sum(data.sales.filter(inYear), (r) => r.supply);
  const purchases = sum(data.purchases.filter(inYear), (r) => r.supply);
  const expenses = sum(data.expenses.filter(inYear), (r) => r.amount);
  return {
    sales,
    purchases,
    expenses,
    net: sales - purchases - expenses,
    receivable: sum(data.sales.filter((r) => r.status === "미수"), (r) => r.total),
    payable: sum(data.purchases.filter((r) => r.status === "미지급"), (r) => r.total),
    cash: sum(data.accounts, (a) => a.balance),
    activeProjects: data.projects.filter((p) => p.status === "진행중").length,
  };
}

export interface MonthlyRow {
  label: string; // "1월"
  sales: number;
  purchases: number;
  expenses: number;
  net: number;
}

export function monthlySeries(data: AppData, year: number): MonthlyRow[] {
  return Array.from({ length: 12 }, (_, i) => {
    const prefix = `${year}-${String(i + 1).padStart(2, "0")}`;
    const inMonth = (r: { date: string | null }) => r.date?.startsWith(prefix) ?? false;
    const sales = sum(data.sales.filter(inMonth), (r) => r.supply);
    const purchases = sum(data.purchases.filter(inMonth), (r) => r.supply);
    const expenses = sum(data.expenses.filter(inMonth), (r) => r.amount);
    return { label: `${i + 1}월`, sales, purchases, expenses, net: sales - purchases - expenses };
  });
}

export interface ProjectSummary extends ProjectRecord {
  billed: number; // 기성청구 누계(합계 기준)
  collected: number; // 수금액
  outstanding: number; // 미수금
}

export function projectSummaries(data: AppData): ProjectSummary[] {
  return data.projects.map((p) => {
    const tx = data.sales.filter((r) => r.projectCode === p.code);
    const billed = sum(tx, (r) => r.total);
    const collected = sum(tx.filter((r) => r.status === "수금완료"), (r) => r.total);
    return { ...p, billed, collected, outstanding: billed - collected };
  });
}

export interface CategoryAmount {
  category: string;
  amount: number;
}

export function expenseByCategory(data: AppData, year: number): CategoryAmount[] {
  const map = new Map<string, number>();
  data.expenses
    .filter((r) => yearOf(r.date) === year)
    .forEach((r) => {
      const key = r.category || "기타";
      map.set(key, (map.get(key) ?? 0) + r.amount);
    });
  return [...map.entries()]
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);
}
