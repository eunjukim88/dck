
// 3.1 기준정보 (Master Data)

// (1) 거래처 (Company)
export interface Company {
  company_id: string;
  company_name: string;
  company_code: string; // SE, CF, AR etc.
  business_number?: string;
  address?: string;
  phone?: string;
  fax?: string;
  memo?: string;
  settlement_manager?: string; // 정산담당자
  updated_at?: string; // 업데이트 날짜
  is_active: boolean;
}

// (2) 거래처 부서 (Department) - Deprecated logic (merged into Contact)
export interface Department {
  dept_id: string;
  company_id: string;
  dept_name: string; 
  team_name?: string; 
  dept_code?: string; 
  memo?: string;
  is_active: boolean;
}

// (3) 고객/담당자 (Contact)
export interface Contact {
  contact_id: string;
  company_id: string;
  // dept_id removed, using direct string fields
  dept_name?: string; // 부서명 (직접 입력)
  team_name?: string; // 팀명 (직접 입력)
  name: string;
  job_title?: string; // 직급
  email: string;
  phone: string; // 휴대폰번호
  fax?: string;
  memo?: string;
  updated_at?: string; // 업데이트 날짜
  is_active: boolean;
}

// (4) 단가/품목 (Item)
export enum UnitType {
  EA = 'EA',
  MH = 'MH', // Man Hour
  SET = 'SET',
  PKG = 'PKG'
}

export enum VatType {
  TAXABLE = 'TAXABLE', // 과세
  TAX_FREE = 'TAX_FREE', // 면세
  ZERO_RATE = 'ZERO_RATE' // 영세
}

export enum ItemType {
  MAIN = 'MAIN', // 메인 분석
  ADD = 'ADD'    // 추가 분석 (옵션)
}

export interface Item {
  item_id: string;
  // 1. 품목구분 (Relaxed to string to allow custom additions)
  item_type: string; 
  // 2. DCK 품목코드
  dck_code: string;
  // 3. 작업위치
  work_location: string;
  // 4. work 구분
  work_type: string;
  // 5. 품목코드 (Internal/Legacy Code)
  item_code: string;
  // 6. 품목명
  item_name: string;
  // 7. 규격
  spec: string;
  // 8. 상세규격
  detail_spec?: string;
  // 9. 단위 (Relaxed to string to allow custom additions)
  unit: string;
  // 10. 단가 (공급가액)
  base_price: number;
  // 11. 할인단가
  discount_price?: number;
  // 12. 일반단가 (단가 * 부가세 포함 금액)
  standard_price: number; 
  // 13. 개정일
  revision_date: string;
  
  vat_type: VatType; // Keeping for logic
  is_active: boolean;
}

// (5) 거래처별 계약단가
export interface CompanyItemPrice {
  id: string;
  company_id: string;
  item_id: string;
  contract_price: number;
  start_date: string;
  end_date?: string;
  priority: number;
  is_active: boolean;
}

// (6) 문서 템플릿 설정
export interface TemplateConfig {
  type: DocType;
  header_text: string;
  footer_text: string;
  bank_info: string;
  manager_info: string;
  show_stamp: boolean;
}

// (7) 공급자 정보 설정 (Provider/Company Info)
export interface ProviderConfig {
  name: string;
  reg_no: string;
  ceo_name: string;
  address: string;
  contact_info: string; // "T: ... F: ... www..."
  sender_name: string;  // 발신인 (담당자)
  phone: string;        // 대표 전화
  email: string;
  stamp_image?: string; // Base64 image string
}

// 3.2 접수 및 용역 (Service Request)

export enum RequestStatus {
  RECEIVED = 'RECEIVED',        // 접수
  IN_PROGRESS = 'IN_PROGRESS',  // 진행
  COMPLETED = 'COMPLETED',      // 완료
  PENDING_ISSUE = 'PENDING_ISSUE', // 발행대기 (Deprecated logic, keeps for backward compat)
  ISSUED = 'ISSUED',            // 발행완료 (Deprecated logic)
  CANCELLED = 'CANCELLED'       // 취소
}

export enum BillingStatus {
  NOT_BILLED = 'NOT_BILLED',    // 미정산
  CONFIRMED = 'CONFIRMED',      // 정산확정
  BILLED = 'BILLED'             // 청구완료
}

// (1) 용역 접수 헤더
export interface ServiceRequest {
  request_id: string;
  no_seq: number;
  request_no: string; // 업체코드-YYYYMMDD-00X
  company_id: string;
  dept_id?: string; // Deprecated, kept for compat if needed, or used for string storage
  contact_id: string;
  
  // Sample & Dates Info
  lot_no: string;
  analysis_title: string;
  
  received_date: string;    // 의뢰일(접수일)
  sample_received_date: string; // 시료 수령일
  start_date?: string;      // 분석 시작일
  due_date?: string;        // 납기일(작업완료예정일)
  completed_date?: string;  // 완료일(시료송부일)

  // Sample Counts
  sample_count_total: number;    // 예비포함 전체 전달된 시료 수
  sample_count_execution: number; // 실제 용역 수행 시료 수
  
  return_no?: string;       // 반출번호

  // Tracking Dates (Document Issuance)
  estimate_date?: string;    // 견적서 발행일
  statement_date?: string;   // 거래명세서 발행일
  tax_invoice_date?: string; // 세금계산서 발행일

  // Logistics Costs
  inbound_logistics_cost?: number;  // 입고 물류비
  outbound_logistics_cost?: number; // 출고 물류비

  status: RequestStatus;
  billing_status: BillingStatus;
  
  memo?: string; // 비고
  remarks?: string; // 특이사항/추가사항

  manager_name?: string; // 우리 담당자
  created_by: string;
  created_at: string;
  updated_at: string;

  // Computed for UI convenience (Not necessarily stored, but useful for types)
  company_name?: string;
  contact_name?: string;
  total_amount?: number;
}

// (2) 용역 라인
export interface ServiceRequestLine {
  line_id: string;
  request_id: string;
  line_index: number;
  line_type: string; // Renamed from LineType to ItemType for consistency, relaxed to string
  item_id: string;
  // Snapshots for stability
  item_name_snapshot: string;
  spec_snapshot?: string;
  unit_snapshot: string; // Relaxed to string
  unit_price_applied: number;
  qty: number;
  amount: number; // unit_price * qty
  note?: string;
  is_active: boolean;
}

// 3.3 문서 (Document)
export enum DocType {
  ESTIMATE = 'ESTIMATE',    // 견적서
  STATEMENT = 'STATEMENT',  // 거래명세서
  REPORT = 'REPORT'         // 완료보고서
}

export enum DocumentStatus {
  ISSUED = 'ISSUED',       // 발행됨
  DISCARDED = 'DISCARDED', // 폐기됨
  REPLACED = 'REPLACED'    // 대체됨(재발행)
}

export interface Document {
  document_id: string;
  doc_type: DocType;
  doc_no: string;
  company_id: string;
  company_name?: string; // Denormalized for display
  dept_id?: string;
  contact_id?: string;
  contact_name?: string;
  
  issue_date: string;
  period_from?: string; // For statements/integrated estimates
  period_to?: string;

  total_supply_amount: number; // 공급가액
  vat_amount: number;          // 부가세
  total_amount: number;        // 합계

  status: DocumentStatus;
  version_no: number;
  reissue_reason?: string;
  
  created_by: string;
  created_at: string;
}

export interface DocumentLine {
  document_line_id: string;
  document_id: string;
  request_id: string;
  line_id?: string; // Optional if summarized
  
  // Snapshots at time of issuance
  lot_no_snapshot: string;
  analysis_title_snapshot: string;
  item_name_snapshot: string;
  unit_snapshot: string;
  qty: number;
  unit_price: number;
  amount: number;
}

// UI & Auth Types
export enum UserRole {
  ADMIN = 'ADMIN',      // All access
  MANAGER = 'MANAGER',  // Master Data (Partial) + Request/Issue
  OPERATOR = 'OPERATOR',// Request/Edit/Complete
  VIEWER = 'VIEWER'     // Read Only
}

export interface User {
  user_id: string;
  username: string;
  role: UserRole;
  name: string;
  department: string;
  email?: string;
  last_login?: string;
  is_active?: boolean;
}

// Security & Logs
export interface AccessLog {
  id: string;
  user_id: string;
  user_name: string;
  timestamp: string;
  ip_address: string;
  action: 'LOGIN' | 'LOGOUT' | 'LOGIN_FAIL';
  details?: string;
}

export interface AuditLog {
  id: string;
  user_id: string;
  user_name: string;
  timestamp: string;
  target_type: 'REQUEST' | 'COMPANY' | 'DOCUMENT' | 'USER' | 'SYSTEM';
  target_id: string;
  action_type: 'CREATE' | 'UPDATE' | 'DELETE' | 'ISSUE' | 'CONFIRM' | 'CANCEL';
  change_summary: string;
}

export interface SystemConfig {
  allow_ip_restriction: boolean;
  allowed_ip_ranges: string; // Comma separated CIDRs
  session_timeout_minutes: number;
  password_expiry_days: number;
  lock_settled_items: boolean; // Prevent editing after billing confirmed
}
