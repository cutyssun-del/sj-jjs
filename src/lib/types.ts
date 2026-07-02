/** 매출/매입 공용 거래 레코드 (매출: 수금상태·수금일 / 매입: 지급상태·지급일) */
export interface TxRecord {
  no: number | null;
  date: string | null; // yyyy-mm-dd
  projectCode: string;
  partner: string;
  description: string;
  supply: number; // 공급가액
  vat: number;
  total: number;
  status: string; // 수금완료·미수 / 지급완료·미지급
  settledDate: string | null; // 수금일/지급일
  payMethod: string;
  taxInvoice: string;
  manager: string;
  note: string;
}

export interface ExpenseRecord {
  no: number | null;
  date: string | null;
  dept: string;
  category: string;
  description: string;
  amount: number;
  payMethod: string;
  evidence: string;
  manager: string;
  note: string;
}

export interface ProjectRecord {
  code: string;
  name: string;
  client: string;
  type: string;
  contractAmount: number;
  contractDate: string | null;
  startDate: string | null;
  dueDate: string | null; // 준공예정일
  status: string; // 예정·진행중·준공·보류
  progress: number; // 0~1 기성률
  manager: string;
  note: string;
}

export interface PartnerRecord {
  code: string;
  name: string;
  type: string; // 발주처·협력업체·자재·장비·용역·기타
  bizNo: string;
  ceo: string;
  phone: string;
  email: string;
  address: string;
  note: string;
}

export interface EmployeeRecord {
  id: string;
  name: string;
  dept: string;
  position: string;
  joinDate: string | null;
  phone: string;
  email: string;
  salary: number; // 월기본급
  status: string; // 재직·휴직·퇴사
  note: string;
}

export interface AccountRecord {
  bank: string;
  number: string;
  purpose: string;
  balance: number;
  asOf: string | null; // 기준일
  note: string;
}

export interface AppData {
  sales: TxRecord[];
  purchases: TxRecord[];
  expenses: ExpenseRecord[];
  projects: ProjectRecord[];
  partners: PartnerRecord[];
  employees: EmployeeRecord[];
  accounts: AccountRecord[];
}
