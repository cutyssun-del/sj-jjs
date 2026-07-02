const nf = new Intl.NumberFormat("ko-KR");

/** 1234567 → "1,234,567" */
export const fmtKRW = (v: number): string => nf.format(Math.round(v));

/** 큰 금액 축약: 486000000 → "4.9억", 45600000 → "4,560만" */
export const fmtEok = (v: number): string => {
  const abs = Math.abs(v);
  if (abs >= 1e8) return `${(v / 1e8).toFixed(1)}억`;
  if (abs >= 1e4) return `${nf.format(Math.round(v / 1e4))}만`;
  return nf.format(Math.round(v));
};

export const fmtDate = (v: string | null): string => v ?? "-";

export const fmtPct = (v: number): string => `${Math.round(v * 100)}%`;
