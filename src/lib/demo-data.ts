import type { AppData, ExpenseRecord, TxRecord } from "./types";

/**
 * 데모(가상) 데이터 — 실제 회사 정보가 아니며, 엑셀 파일 없이
 * 대시보드 화면을 미리 살펴보기 위한 용도.
 */

let seq = 0;
const tx = (
  date: string,
  projectCode: string,
  partner: string,
  description: string,
  supply: number,
  status: string,
  settledDate: string | null,
  manager: string,
  taxInvoice: string
): TxRecord => ({
  no: ++seq,
  date,
  projectCode,
  partner,
  description,
  supply,
  vat: Math.round(supply * 0.1),
  total: supply + Math.round(supply * 0.1),
  status,
  settledDate,
  payMethod: "계좌이체",
  taxInvoice,
  manager,
  note: "",
});

const sale = (d: string, p: string, c: string, m: string, a: number, st: string, sd: string | null) =>
  tx(d, p, c, m, a, st, sd, "이수진", "발행");
const buy = (d: string, p: string, c: string, m: string, a: number, st: string, sd: string | null) =>
  tx(d, p, c, m, a, st, sd, "김태호", "수취");

const sales: TxRecord[] = [
  sale("2026-01-15", "P2401", "(주)한울종합건설", "12월 기성금(11회차)", 380_000_000, "수금완료", "2026-01-30"),
  sale("2026-01-20", "P2502", "개인(김영호)", "6회차 중도금", 120_000_000, "수금완료", "2026-01-28"),
  sale("2026-02-14", "P2401", "(주)한울종합건설", "1월 기성금(12회차)", 402_000_000, "수금완료", "2026-02-27"),
  sale("2026-02-18", "P2502", "개인(김영호)", "7회차 중도금", 115_000_000, "수금완료", "2026-02-26"),
  sale("2026-03-13", "P2401", "(주)한울종합건설", "2월 기성금(13회차)", 365_000_000, "수금완료", "2026-03-30"),
  sale("2026-03-20", "P2601", "(주)미래자산개발", "계약 선급금", 320_000_000, "수금완료", "2026-03-27"),
  sale("2026-04-10", "P2402", "대한물류(주)", "준공 정산 잔금", 145_000_000, "수금완료", "2026-04-24"),
  sale("2026-04-15", "P2401", "(주)한울종합건설", "3월 기성금(14회차)", 410_000_000, "수금완료", "2026-04-29"),
  sale("2026-04-18", "P2601", "(주)미래자산개발", "1회차 기성금", 185_000_000, "수금완료", "2026-04-30"),
  sale("2026-05-15", "P2401", "(주)한울종합건설", "4월 기성금(15회차)", 395_000_000, "수금완료", "2026-05-29"),
  sale("2026-05-19", "P2601", "(주)미래자산개발", "2회차 기성금", 240_000_000, "수금완료", "2026-05-28"),
  sale("2026-06-12", "P2401", "(주)한울종합건설", "5월 기성금(16회차)", 428_000_000, "수금완료", "2026-06-29"),
  sale("2026-06-18", "P2601", "(주)미래자산개발", "3회차 기성금", 265_000_000, "미수", null),
  sale("2026-06-20", "P2502", "개인(김영호)", "11회차 중도금", 120_000_000, "미수", null),
  sale("2026-06-25", "P2602", "오포로지스(주)", "계약 선급금", 110_000_000, "수금완료", "2026-06-30"),
  sale("2026-07-01", "P2401", "(주)한울종합건설", "6월 기성금(17회차)", 405_000_000, "미수", null),
];

const purchases: TxRecord[] = [
  buy("2026-01-08", "P2401", "(주)대성철강", "철근 D10~D25", 85_000_000, "지급완료", "2026-01-30"),
  buy("2026-01-22", "P2401", "그린설비(주)", "기계설비 기성 5회", 66_000_000, "지급완료", "2026-02-10"),
  buy("2026-02-05", "P2401", "(주)대성철강", "철근 추가 발주", 78_000_000, "지급완료", "2026-02-27"),
  buy("2026-02-12", "P2502", "대림창호(주)", "창호 제작/설치 1차", 44_000_000, "지급완료", "2026-03-10"),
  buy("2026-03-10", "P2601", "(주)대성철강", "철근 초기 발주", 96_000_000, "지급완료", "2026-04-10"),
  buy("2026-03-19", "P2401", "그린설비(주)", "기계설비 기성 6회", 58_000_000, "지급완료", "2026-04-10"),
  buy("2026-04-03", "P2601", "한성레미콘(주)", "기초 콘크리트 타설", 52_000_000, "지급완료", "2026-04-30"),
  buy("2026-04-21", "P2401", "(주)동아전기", "전기공사 기성 7회", 61_000_000, "지급완료", "2026-05-11"),
  buy("2026-05-07", "P2601", "(주)대성철강", "철근 발주", 88_000_000, "지급완료", "2026-05-29"),
  buy("2026-05-20", "P2401", "그린설비(주)", "기계설비 기성 7회", 54_000_000, "지급완료", "2026-06-10"),
  buy("2026-06-09", "P2601", "(주)대성철강", "철근 발주", 74_000_000, "미지급", null),
  buy("2026-06-19", "P2401", "(주)동아전기", "전기공사 기성 8회", 48_000_000, "미지급", null),
  buy("2026-06-26", "P2602", "성일중장비", "부지 정지 장비", 9_500_000, "미지급", null),
];

const expenseItems: Array<[number, string, string, string, number, string, string]> = [
  [5, "경영지원", "임차료", "본사 사무실 임차료", 2_750_000, "계좌이체", "세금계산서"],
  [10, "경영지원", "4대보험", "4대보험료 납부", 7_600_000, "계좌이체", "기타"],
  [12, "공사", "차량유지비", "현장 차량 유류/정비", 1_450_000, "법인카드", "카드전표"],
  [15, "경영지원", "복리후생", "직원 중식대", 1_600_000, "법인카드", "카드전표"],
  [25, "경영지원", "급여", "임직원 급여", 42_000_000, "계좌이체", "기타"],
];

let eseq = 0;
const expenses: ExpenseRecord[] = [];
for (let m = 1; m <= 6; m++) {
  for (const [dd, dept, category, description, amount, payMethod, evidence] of expenseItems) {
    expenses.push({
      no: ++eseq,
      date: `2026-${String(m).padStart(2, "0")}-${String(dd).padStart(2, "0")}`,
      dept,
      category,
      description,
      amount,
      payMethod,
      evidence,
      manager: "박지현",
      note: "",
    });
  }
}

export const DEMO_DATA: AppData = {
  sales,
  purchases,
  expenses,
  projects: [
    { code: "P2401", name: "성남 판교 A2블록 오피스텔 신축공사", client: "(주)한울종합건설", type: "신축", contractAmount: 4_850_000_000, contractDate: "2024-03-15", startDate: "2024-05-01", dueDate: "2026-10-31", status: "진행중", progress: 0.78, manager: "최현우", note: "" },
    { code: "P2402", name: "용인 기흥 물류센터 증축공사", client: "대한물류(주)", type: "증축", contractAmount: 2_300_000_000, contractDate: "2024-09-01", startDate: "2024-10-15", dueDate: "2026-04-30", status: "준공", progress: 1, manager: "최현우", note: "" },
    { code: "P2501", name: "수원 영통 근린생활시설 리모델링", client: "영통자산관리(주)", type: "리모델링", contractAmount: 980_000_000, contractDate: "2025-02-10", startDate: "2025-03-02", dueDate: "2025-12-20", status: "준공", progress: 1, manager: "정우람", note: "" },
    { code: "P2502", name: "화성 동탄 상가주택 신축공사", client: "개인(김영호)", type: "신축", contractAmount: 1_450_000_000, contractDate: "2025-06-20", startDate: "2025-08-01", dueDate: "2026-08-31", status: "진행중", progress: 0.65, manager: "정우람", note: "" },
    { code: "P2601", name: "안양 관양동 도시형생활주택 신축공사", client: "(주)미래자산개발", type: "신축", contractAmount: 3_200_000_000, contractDate: "2026-01-15", startDate: "2026-03-02", dueDate: "2027-06-30", status: "진행중", progress: 0.22, manager: "최현우", note: "" },
    { code: "P2602", name: "광주 오포 창고시설 신축공사", client: "오포로지스(주)", type: "신축", contractAmount: 1_100_000_000, contractDate: "2026-05-10", startDate: "2026-07-01", dueDate: "2027-01-31", status: "진행중", progress: 0.03, manager: "정우람", note: "" },
  ],
  partners: [
    { code: "C001", name: "(주)한울종합건설", type: "발주처", bizNo: "124-81-33562", ceo: "한정민", phone: "031-702-1234", email: "contact@hanwool.co.kr", address: "경기 성남시 분당구 판교로 255", note: "" },
    { code: "C002", name: "대한물류(주)", type: "발주처", bizNo: "135-81-77821", ceo: "송기범", phone: "031-283-5566", email: "info@dhlogis.co.kr", address: "경기 용인시 기흥구 신수로 767", note: "" },
    { code: "C005", name: "(주)미래자산개발", type: "발주처", bizNo: "110-81-45120", ceo: "박준서", phone: "02-556-7788", email: "biz@miraeasset-dev.co.kr", address: "서울 강남구 테헤란로 311", note: "" },
    { code: "C007", name: "(주)대성철강", type: "자재", bizNo: "119-81-22456", ceo: "권대성", phone: "031-498-3300", email: "sales@dsst.co.kr", address: "경기 안산시 단원구 별망로 178", note: "" },
    { code: "C010", name: "(주)동아전기", type: "협력업체", bizNo: "125-81-30984", ceo: "안동섭", phone: "031-435-2020", email: "donga@dongaelec.co.kr", address: "경기 군포시 공단로 140", note: "" },
    { code: "C011", name: "그린설비(주)", type: "협력업체", bizNo: "134-81-88472", ceo: "백승기", phone: "031-457-6611", email: "green@greenmech.co.kr", address: "경기 의왕시 이미로 40", note: "" },
  ],
  employees: [
    { id: "E001", name: "김성진", dept: "임원", position: "대표이사", joinDate: "2015-03-02", phone: "010-3402-1122", email: "sjkim@sjdevel.com", salary: 9_000_000, status: "재직", note: "" },
    { id: "E002", name: "김태호", dept: "공무", position: "부장", joinDate: "2016-07-01", phone: "010-8823-4451", email: "thkim@sjdevel.com", salary: 6_200_000, status: "재직", note: "" },
    { id: "E003", name: "박지현", dept: "경영지원", position: "과장", joinDate: "2019-04-15", phone: "010-2214-7789", email: "jhpark@sjdevel.com", salary: 4_600_000, status: "재직", note: "" },
    { id: "E004", name: "이수진", dept: "경영지원", position: "대리", joinDate: "2022-01-10", phone: "010-9182-3345", email: "sjlee@sjdevel.com", salary: 3_600_000, status: "재직", note: "" },
    { id: "E005", name: "최현우", dept: "공사", position: "부장(현장소장)", joinDate: "2017-05-08", phone: "010-5567-2210", email: "hwchoi@sjdevel.com", salary: 6_500_000, status: "재직", note: "" },
    { id: "E006", name: "정우람", dept: "공사", position: "과장", joinDate: "2020-09-01", phone: "010-7743-9987", email: "wrjung@sjdevel.com", salary: 4_500_000, status: "재직", note: "" },
    { id: "E007", name: "한지민", dept: "안전", position: "대리(안전관리자)", joinDate: "2023-03-02", phone: "010-4456-1130", email: "jmhan@sjdevel.com", salary: 3_800_000, status: "재직", note: "" },
    { id: "E008", name: "오세훈", dept: "공사", position: "기사", joinDate: "2024-08-01", phone: "010-6690-5524", email: "shoh@sjdevel.com", salary: 3_300_000, status: "재직", note: "" },
  ],
  accounts: [
    { bank: "IBK기업은행", number: "123-456789-01-011", purpose: "주거래(운영)", balance: 385_420_000, asOf: "2026-07-01", note: "" },
    { bank: "KB국민은행", number: "456789-01-123456", purpose: "급여", balance: 58_300_000, asOf: "2026-07-01", note: "" },
    { bank: "신한은행", number: "110-123-456789", purpose: "세금 납부", balance: 92_150_000, asOf: "2026-07-01", note: "" },
    { bank: "NH농협은행", number: "301-1234-5678-91", purpose: "공사대금 수금", balance: 512_760_000, asOf: "2026-07-01", note: "" },
  ],
};
