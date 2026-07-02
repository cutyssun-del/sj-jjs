"use client";

import FileLoader from "@/components/FileLoader";
import KpiCard from "@/components/KpiCard";
import MonthlyChart from "@/components/MonthlyChart";
import StatusBadge from "@/components/StatusBadge";
import {
  computeKpis,
  expenseByCategory,
  monthlySeries,
  projectSummaries,
} from "@/lib/aggregate";
import { fmtEok, fmtKRW, fmtPct } from "@/lib/format";
import { useData } from "@/store/data-context";

export default function DashboardPage() {
  const { ready, data, year } = useData();
  if (!ready) return null;
  if (!data) return <FileLoader />;

  const k = computeKpis(data, year);
  const monthly = monthlySeries(data, year);
  const projects = projectSummaries(data).filter((p) => p.status !== "준공");
  const categories = expenseByCategory(data, year).slice(0, 6);
  const maxCat = categories[0]?.amount ?? 1;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-bold text-slate-800">대시보드</h1>
        <p className="text-sm text-slate-500">{year}년 경영 현황 요약</p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KpiCard label={`매출 (${year}년)`} value={`${fmtEok(k.sales)}원`} sub="공급가액 기준" tone="pos" />
        <KpiCard label={`매입 (${year}년)`} value={`${fmtEok(k.purchases)}원`} sub="공급가액 기준" />
        <KpiCard label={`경비 (${year}년)`} value={`${fmtEok(k.expenses)}원`} />
        <KpiCard
          label={`수지 (${year}년)`}
          value={`${fmtEok(k.net)}원`}
          sub="매출 − 매입 − 경비"
          tone={k.net >= 0 ? "good" : "neg"}
        />
        <KpiCard label="미수금 잔액" value={`${fmtEok(k.receivable)}원`} sub="부가세 포함, 전체 기간" tone="neg" />
        <KpiCard label="미지급 잔액" value={`${fmtEok(k.payable)}원`} sub="부가세 포함, 전체 기간" tone="warn" />
        <KpiCard label="계좌 잔액 합계" value={`${fmtEok(k.cash)}원`} sub="계좌 시트 기준일 기준" tone="good" />
        <KpiCard label="진행중 프로젝트" value={`${k.activeProjects}건`} />
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="mb-3 text-sm font-bold text-slate-700">월별 매출 · 매입 · 경비</h2>
        <MonthlyChart rows={monthly} />
      </section>

      <div className="grid gap-5 xl:grid-cols-5">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-3">
          <h2 className="mb-3 text-sm font-bold text-slate-700">진행 프로젝트 현황</h2>
          <div className="space-y-4">
            {projects.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400">진행중인 프로젝트가 없습니다.</p>
            )}
            {projects.map((p) => (
              <div key={p.code} className="rounded-lg border border-slate-100 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-800">{p.name}</div>
                    <div className="text-xs text-slate-400">
                      {p.code} · {p.client}
                    </div>
                  </div>
                  <StatusBadge value={p.status} />
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#2E75B6]"
                      style={{ width: `${Math.min(p.progress * 100, 100)}%` }}
                    />
                  </div>
                  <span className="w-10 shrink-0 text-right text-xs font-semibold text-slate-600">
                    {fmtPct(p.progress)}
                  </span>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-slate-500 sm:grid-cols-4">
                  <span>계약 {fmtEok(p.contractAmount)}</span>
                  <span>청구 {fmtEok(p.billed)}</span>
                  <span>수금 {fmtEok(p.collected)}</span>
                  <span className={p.outstanding > 0 ? "font-semibold text-red-500" : ""}>
                    미수 {fmtEok(p.outstanding)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
          <h2 className="mb-3 text-sm font-bold text-slate-700">경비 분류 TOP ({year}년)</h2>
          <div className="space-y-3">
            {categories.length === 0 && (
              <p className="py-6 text-center text-sm text-slate-400">경비 데이터가 없습니다.</p>
            )}
            {categories.map((c) => (
              <div key={c.category}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="font-medium text-slate-600">{c.category}</span>
                  <span className="tabular-nums text-slate-500">{fmtKRW(c.amount)}원</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-[#E8A13A]"
                    style={{ width: `${(c.amount / maxCat) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
