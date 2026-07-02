import type { Metadata } from "next";
import "./globals.css";
import Sidebar from "@/components/Sidebar";
import TopBar from "@/components/TopBar";
import { DataProvider } from "@/store/data-context";

export const metadata: Metadata = {
  title: "신정개발 경영지원 대시보드",
  description:
    "엑셀(sj-data.xlsx) 기반 경영지원 현황 대시보드 — 데이터는 브라우저 안에서만 처리됩니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen antialiased">
        <DataProvider>
          <div className="flex min-h-screen flex-col md:flex-row">
            <Sidebar />
            <div className="flex min-w-0 flex-1 flex-col">
              <TopBar />
              <main className="flex-1 px-4 py-5 md:px-6">{children}</main>
            </div>
          </div>
        </DataProvider>
      </body>
    </html>
  );
}
