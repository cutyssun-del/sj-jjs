import type { AppData, TxRecord } from "./types";

type Sheet = Record<string, unknown> & { "!cols"?: Array<{ wch: number }> };

const TX_HEADER = [
  "번호", "일자", "프로젝트코드", "거래처명", "내용", "공급가액(원)", "부가세(원)",
  "합계(원)", "수금상태", "수금일", "결제방식", "세금계산서", "담당자", "비고",
];

const cols = (widths: number[]) => widths.map((wch) => ({ wch }));

/**
 * 현재 데이터를 표준 양식 워크북으로 생성한다.
 * - 부가세/합계 열은 실제 엑셀 수식(=ROUND(F*0.1,0), =F+G)으로 기록
 * - 요약/가이드 시트는 포함하지 않음 (대시보드가 요약 역할을 대신함)
 */
export async function buildWorkbook(data: AppData) {
  const XLSX = await import("xlsx");
  const wb = XLSX.utils.book_new();

  const txSheet = (rows: TxRecord[], isSales: boolean) => {
    const header = isSales
      ? TX_HEADER
      : TX_HEADER.map((h) => (h === "내용" ? "품목/내용" : h === "수금상태" ? "지급상태" : h === "수금일" ? "지급일" : h));
    const aoa: unknown[][] = [
      header,
      ...rows.map((r, i) => [
        r.no ?? i + 1, r.date ?? "", r.projectCode, r.partner, r.description,
        r.supply, r.vat, r.total, r.status, r.settledDate ?? "",
        r.payMethod, r.taxInvoice, r.manager, r.note,
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(aoa) as Sheet;
    rows.forEach((r, i) => {
      const n = i + 2;
      ws[`G${n}`] = { t: "n", v: r.vat, f: `ROUND(F${n}*0.1,0)` };
      ws[`H${n}`] = { t: "n", v: r.total, f: `F${n}+G${n}` };
    });
    ws["!cols"] = cols([6, 12, 12, 20, 30, 15, 13, 15, 10, 12, 10, 10, 9, 18]);
    return ws;
  };

  XLSX.utils.book_append_sheet(wb, txSheet(data.sales, true), "매출");
  XLSX.utils.book_append_sheet(wb, txSheet(data.purchases, false), "매입");

  const expenses = XLSX.utils.aoa_to_sheet([
    ["번호", "일자", "부서", "분류", "내용", "금액(원)", "결제수단", "증빙", "담당자", "비고"],
    ...data.expenses.map((r, i) => [
      r.no ?? i + 1, r.date ?? "", r.dept, r.category, r.description,
      r.amount, r.payMethod, r.evidence, r.manager, r.note,
    ]),
  ]) as Sheet;
  expenses["!cols"] = cols([6, 12, 10, 12, 32, 13, 10, 12, 9, 18]);
  XLSX.utils.book_append_sheet(wb, expenses, "경비");

  const projects = XLSX.utils.aoa_to_sheet([
    ["프로젝트코드", "프로젝트명", "발주처", "구분", "계약금액(원)", "계약일", "착공일", "준공예정일", "진행상태", "기성률", "현장담당자", "비고"],
    ...data.projects.map((r) => [
      r.code, r.name, r.client, r.type, r.contractAmount, r.contractDate ?? "",
      r.startDate ?? "", r.dueDate ?? "", r.status, r.progress, r.manager, r.note,
    ]),
  ]) as Sheet;
  projects["!cols"] = cols([12, 36, 18, 10, 16, 12, 12, 12, 10, 9, 11, 18]);
  XLSX.utils.book_append_sheet(wb, projects, "프로젝트");

  const partners = XLSX.utils.aoa_to_sheet([
    ["거래처코드", "거래처명", "구분", "사업자등록번호", "대표자", "연락처", "이메일", "주소", "비고"],
    ...data.partners.map((r) => [r.code, r.name, r.type, r.bizNo, r.ceo, r.phone, r.email, r.address, r.note]),
  ]) as Sheet;
  partners["!cols"] = cols([10, 18, 10, 15, 9, 14, 24, 34, 14]);
  XLSX.utils.book_append_sheet(wb, partners, "거래처");

  const employees = XLSX.utils.aoa_to_sheet([
    ["사번", "성명", "부서", "직급", "입사일", "연락처", "이메일", "월기본급(원)", "재직상태", "비고"],
    ...data.employees.map((r) => [
      r.id, r.name, r.dept, r.position, r.joinDate ?? "", r.phone, r.email, r.salary, r.status, r.note,
    ]),
  ]) as Sheet;
  employees["!cols"] = cols([8, 9, 10, 12, 12, 14, 24, 13, 9, 14]);
  XLSX.utils.book_append_sheet(wb, employees, "직원");

  const accounts = XLSX.utils.aoa_to_sheet([
    ["은행", "계좌번호", "용도", "잔액(원)", "기준일", "비고"],
    ...data.accounts.map((r) => [r.bank, r.number, r.purpose, r.balance, r.asOf ?? "", r.note]),
  ]) as Sheet;
  accounts["!cols"] = cols([12, 20, 14, 15, 12, 16]);
  XLSX.utils.book_append_sheet(wb, accounts, "계좌");

  return wb;
}

/** 현재 데이터를 sj-data.xlsx 파일로 다운로드 */
export async function exportToExcel(data: AppData) {
  const XLSX = await import("xlsx");
  const wb = await buildWorkbook(data);
  XLSX.writeFile(wb, "sj-data.xlsx");
}
