"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MENU = [
  { href: "/", icon: "📊", label: "대시보드" },
  { href: "/sales", icon: "💰", label: "매출 관리" },
  { href: "/purchases", icon: "🧾", label: "매입 관리" },
  { href: "/expenses", icon: "💳", label: "경비 관리" },
  { href: "/projects", icon: "🏗️", label: "프로젝트" },
  { href: "/partners", icon: "🤝", label: "거래처" },
  { href: "/employees", icon: "👥", label: "직원" },
  { href: "/accounts", icon: "🏦", label: "계좌" },
];

export default function Sidebar() {
  const pathname = usePathname();
  return (
    <aside className="sticky top-0 z-20 flex w-full shrink-0 flex-row items-center gap-1 overflow-x-auto bg-[#14304a] px-3 py-2 text-white md:h-screen md:w-60 md:flex-col md:items-stretch md:gap-1 md:overflow-x-visible md:px-4 md:py-6">
      <div className="mr-2 shrink-0 md:mr-0 md:mb-8 md:px-2">
        <div className="text-base font-bold tracking-tight md:text-lg">신정개발</div>
        <div className="hidden text-xs text-sky-200/80 md:block">경영지원 대시보드</div>
      </div>
      {MENU.map((m) => {
        const active = pathname === m.href;
        return (
          <Link
            key={m.href}
            href={m.href}
            className={`flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-white/15 font-semibold text-white"
                : "text-sky-100/75 hover:bg-white/10 hover:text-white"
            }`}
          >
            <span aria-hidden>{m.icon}</span>
            <span>{m.label}</span>
          </Link>
        );
      })}
      <div className="mt-auto hidden px-2 pt-6 text-[11px] leading-relaxed text-sky-200/50 md:block">
        데이터는 브라우저에서만 처리되며
        <br />
        서버로 전송되지 않습니다.
      </div>
    </aside>
  );
}
