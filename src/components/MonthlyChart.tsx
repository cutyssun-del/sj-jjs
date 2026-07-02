"use client";

import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { MonthlyRow } from "@/lib/aggregate";
import { fmtEok, fmtKRW } from "@/lib/format";

export default function MonthlyChart({ rows }: { rows: MonthlyRow[] }) {
  return (
    <div className="h-80 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
          <XAxis dataKey="label" tick={{ fontSize: 12 }} tickLine={false} />
          <YAxis
            tickFormatter={(v: number) => fmtEok(v)}
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            width={56}
          />
          <Tooltip formatter={(v) => `${fmtKRW(Number(v))}원`} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="sales" name="매출" fill="#2E75B6" radius={[3, 3, 0, 0]} />
          <Bar dataKey="purchases" name="매입" fill="#E8A13A" radius={[3, 3, 0, 0]} />
          <Bar dataKey="expenses" name="경비" fill="#94A3B8" radius={[3, 3, 0, 0]} />
          <Line dataKey="net" name="수지" stroke="#16A34A" strokeWidth={2} dot={{ r: 3 }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
