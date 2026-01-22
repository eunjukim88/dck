
import { 
  Company, Contact, Department, Item, UnitType, VatType, ItemType,
  ServiceRequest, RequestStatus, BillingStatus, ServiceRequestLine,
  User, UserRole, CompanyItemPrice, Document, DocType, DocumentStatus, DocumentLine,
  TemplateConfig, AccessLog, AuditLog, SystemConfig, ProviderConfig
} from '../types';

// Mock Users
export const MOCK_USER: User = {
  user_id: 'u1',
  username: 'manager_kim',
  name: '김관리',
  role: UserRole.MANAGER,
  department: '기술영업팀',
  email: 'kim@dck.com',
  is_active: true,
  last_login: '2024-01-15 09:00:00'
};

export const MOCK_USERS: User[] = [
  MOCK_USER,
  {
    user_id: 'u2', username: 'admin', name: '시스템관리자', role: UserRole.ADMIN, 
    department: 'IT팀', email: 'admin@dck.com', is_active: true, last_login: '2024-01-15 08:30:00'
  },
  {
    user_id: 'u3', username: 'op_park', name: '박연구', role: UserRole.OPERATOR, 
    department: '분석팀', email: 'park@dck.com', is_active: true, last_login: '2024-01-15 08:45:00'
  },
  {
    user_id: 'u4', username: 'guest', name: '참관인', role: UserRole.VIEWER, 
    department: '경영지원팀', email: 'guest@dck.com', is_active: false, last_login: '2023-12-20 10:00:00'
  }
];

// Mock Logs
export const MOCK_ACCESS_LOGS: AccessLog[] = [
  { id: 'al1', user_id: 'u1', user_name: '김관리', timestamp: '2024-01-15 09:00:00', ip_address: '192.168.0.10', action: 'LOGIN' },
  { id: 'al2', user_id: 'u3', user_name: '박연구', timestamp: '2024-01-15 08:45:00', ip_address: '192.168.0.15', action: 'LOGIN' },
  { id: 'al3', user_id: 'u2', user_name: '시스템관리자', timestamp: '2024-01-15 08:30:00', ip_address: '10.0.0.5', action: 'LOGIN' },
  { id: 'al4', user_id: 'u1', user_name: '김관리', timestamp: '2024-01-14 18:00:00', ip_address: '192.168.0.10', action: 'LOGOUT' },
  { id: 'al5', user_id: 'unknown', user_name: 'unknown', timestamp: '2024-01-14 23:12:00', ip_address: '211.23.45.67', action: 'LOGIN_FAIL', details: 'Wrong password' },
];

export const MOCK_AUDIT_LOGS: AuditLog[] = [
  { id: 'aud1', user_id: 'u1', user_name: '김관리', timestamp: '2024-01-15 10:00:00', target_type: 'DOCUMENT', target_id: 'EST-202401-001', action_type: 'ISSUE', change_summary: '견적서 발행 (Total: 100,000)' },
  { id: 'aud2', user_id: 'u3', user_name: '박연구', timestamp: '2024-01-15 09:30:00', target_type: 'REQUEST', target_id: 'SK-20240108-002', action_type: 'UPDATE', change_summary: 'Status changed: RECEIVED -> IN_PROGRESS' },
  { id: 'aud3', user_id: 'u2', user_name: '시스템관리자', timestamp: '2024-01-14 14:00:00', target_type: 'COMPANY', target_id: 'c3', action_type: 'UPDATE', change_summary: 'LG디스플레이 담당자 정보 수정' },
];

// Mock System Config
export const MOCK_SYSTEM_CONFIG: SystemConfig = {
  allow_ip_restriction: true,
  allowed_ip_ranges: '192.168.0.0/24, 10.0.0.0/8',
  session_timeout_minutes: 60,
  password_expiry_days: 90,
  lock_settled_items: true
};

// Mock Provider Info
export const MOCK_PROVIDER_CONFIG: ProviderConfig = {
  name: "디지콘셉코리아",
  reg_no: "121-22-43443",
  ceo_name: "임동빈",
  address: "인천광역시 남동구 논현고잔로110번길 65 (고잔동)",
  contact_info: "T : 032-710-6116, F : 032-424-6116, www.dck-fa.com",
  sender_name: "임차혜",
  phone: "032-710-6116",
  email: "info@dck-fa.com",
  stamp_image: "" // Empty by default
};

// Mock Companies
export const MOCK_COMPANIES: Company[] = [
  { 
    company_id: 'c1', company_name: '삼성전자', company_code: 'SE', is_active: true, 
    business_number: '123-45-67890', address: '경기도 수원시 영통구 삼성로 129', phone: '031-000-0000',
    settlement_manager: '이정산', updated_at: '2024-01-10'
  },
  { 
    company_id: 'c2', company_name: 'SK하이닉스', company_code: 'SK', is_active: true, 
    business_number: '234-56-78901', address: '경기도 이천시 부발읍 경충대로 2091', phone: '031-111-1111',
    settlement_manager: '박회계', updated_at: '2024-01-11'
  },
  { 
    company_id: 'c3', company_name: 'LG디스플레이', company_code: 'LG', is_active: true, 
    business_number: '345-67-89012', address: '경기도 파주시 월롱면 엘씨디로 245', phone: '031-222-2222',
    settlement_manager: '최재무', updated_at: '2024-01-12'
  },
];

// Mock Departments (Deprecated in UI but kept for ref if needed)
export const MOCK_DEPARTMENTS: Department[] = [
  { dept_id: 'd1', company_id: 'c1', dept_name: '파운드리사업부', team_name: '공정개발1팀', dept_code: 'F-DEV-01', is_active: true },
  { dept_id: 'd2', company_id: 'c1', dept_name: '메모리사업부', team_name: 'Flash설계팀', dept_code: 'M-DES-02', is_active: true },
  { dept_id: 'd3', company_id: 'c2', dept_name: '패키지개발본부', team_name: 'PKT팀', dept_code: 'P-TEST-99', is_active: true },
  { dept_id: 'd4', company_id: 'c3', dept_name: 'TV패널개발그룹', team_name: 'OLED팀', dept_code: 'T-OLED-01', is_active: true },
];

// Mock Contacts (Updated with direct dept/team strings)
export const MOCK_CONTACTS: Contact[] = [
  { 
    contact_id: 'ct1', company_id: 'c1', name: '이수석', job_title: '수석연구원', 
    dept_name: '파운드리사업부', team_name: '공정개발1팀',
    email: 'lee@samsung.com', phone: '010-1111-2222', is_active: true, updated_at: '2024-01-10' 
  },
  { 
    contact_id: 'ct2', company_id: 'c2', name: '최책임', job_title: '책임연구원', 
    dept_name: '패키지개발본부', team_name: 'PKT팀',
    email: 'choi@sk.com', phone: '010-3333-4444', is_active: true, updated_at: '2024-01-11' 
  },
  { 
    contact_id: 'ct3', company_id: 'c3', name: '정선임', job_title: '선임연구원', 
    dept_name: 'TV패널개발그룹', team_name: 'OLED팀',
    email: 'jung@lg.com', phone: '010-5555-6666', is_active: true, updated_at: '2024-01-12' 
  },
  { 
    contact_id: 'ct4', company_id: 'c1', name: '박수석', job_title: '수석연구원', 
    dept_name: '메모리사업부', team_name: 'Flash설계팀',
    email: 'park@samsung.com', phone: '010-7777-8888', is_active: true, updated_at: '2024-01-13' 
  },
];

// Mock Items (Updated with 13 Required Fields)
export const MOCK_ITEMS: Item[] = [
  { 
    item_id: 'i1',
    item_type: ItemType.MAIN, 
    dck_code: 'D-SEM-001',
    work_location: '분석실 A',
    work_type: '표면분석',
    item_code: 'A001', 
    item_name: 'SEM 분석', 
    spec: 'Surface Analysis (100k)', 
    detail_spec: 'Hitachi S-4800, High Vaccum',
    unit: UnitType.EA, 
    base_price: 50000, 
    discount_price: 45000,
    standard_price: 55000, 
    revision_date: '2023-12-01',
    vat_type: VatType.TAXABLE, 
    is_active: true 
  },
  { 
    item_id: 'i2', 
    item_type: ItemType.MAIN,
    dck_code: 'D-TEM-001',
    work_location: '분석실 B',
    work_type: '단면분석',
    item_code: 'A002', 
    item_name: 'TEM 분석', 
    spec: 'Cross-section / STEM', 
    detail_spec: 'FIB Lift-out, 200kV',
    unit: UnitType.EA, 
    base_price: 150000, 
    standard_price: 165000,
    revision_date: '2023-12-01',
    vat_type: VatType.TAXABLE, 
    is_active: true 
  },
  { 
    item_id: 'i3', 
    item_type: ItemType.MAIN,
    dck_code: 'D-FIB-001',
    work_location: '분석실 B',
    work_type: '회로수정',
    item_code: 'A003', 
    item_name: 'FIB 가공', 
    spec: 'Circuit Edit / Pt Depo', 
    detail_spec: 'Dual Beam, Ga Source',
    unit: UnitType.MH, 
    base_price: 200000, 
    standard_price: 220000,
    revision_date: '2023-12-01',
    vat_type: VatType.TAXABLE, 
    is_active: true 
  },
  { 
    item_id: 'i4', 
    item_type: ItemType.ADD,
    dck_code: 'D-PRE-001',
    work_location: '전처리실',
    work_type: '코팅',
    item_code: 'S001', 
    item_name: '시료 전처리', 
    spec: 'Gold Coating', 
    detail_spec: 'Sputter Coater, 60s',
    unit: UnitType.EA, 
    base_price: 10000, 
    standard_price: 11000,
    revision_date: '2023-12-01',
    vat_type: VatType.TAXABLE, 
    is_active: true 
  },
  { 
    item_id: 'i5', 
    item_type: ItemType.ADD,
    dck_code: 'D-SVC-001',
    work_location: '사무실',
    work_type: '서비스',
    item_code: 'S002', 
    item_name: '추가 이미지', 
    spec: 'Additional 10 cuts', 
    detail_spec: 'Digital Files',
    unit: UnitType.SET, 
    base_price: 20000, 
    standard_price: 22000,
    revision_date: '2023-12-01',
    vat_type: VatType.TAXABLE, 
    is_active: true 
  },
];

// Mock Contract Prices
export const MOCK_CONTRACT_PRICES: CompanyItemPrice[] = [
  {
    id: 'cp1', company_id: 'c1', item_id: 'i1', // Samsung -> SEM
    contract_price: 45000, // Regular 50,000 -> 45,000
    start_date: '2024-01-01', priority: 1, is_active: true
  }
];

// Mock Templates
export const MOCK_TEMPLATES: TemplateConfig[] = [
  {
    type: DocType.ESTIMATE,
    header_text: '귀사의 무궁한 발전을 기원합니다.',
    footer_text: '본 견적의 유효기간은 발행일로부터 1개월입니다.',
    bank_info: '신한은행 110-123-456789 예금주: 디지콘셉코리아',
    manager_info: '기술영업팀 031-123-4567',
    show_stamp: true
  },
  {
    type: DocType.STATEMENT,
    header_text: '',
    footer_text: '위와 같이 청구합니다.',
    bank_info: '신한은행 110-123-456789 예금주: 디지콘셉코리아',
    manager_info: '경영지원팀 031-123-4568',
    show_stamp: true
  },
  {
    type: DocType.REPORT,
    header_text: 'Analysis Report',
    footer_text: 'This report is confidential.',
    bank_info: '',
    manager_info: '',
    show_stamp: false
  }
];

// Mock Requests (Updated with Tracking Info)
export const MOCK_REQUESTS: ServiceRequest[] = [
  {
    request_id: 'r1',
    no_seq: 1,
    request_no: 'SE-20240108-001',
    company_id: 'c1',
    contact_id: 'ct1',
    lot_no: 'LOT-24-001',
    received_date: '2024-01-08',
    sample_received_date: '2024-01-08',
    start_date: '2024-01-08',
    due_date: '2024-01-10',
    sample_count_total: 5,
    sample_count_execution: 2,
    analysis_title: '10nm Wafer 표면 불량 분석',
    status: RequestStatus.RECEIVED,
    billing_status: BillingStatus.NOT_BILLED,
    estimate_date: '2024-01-08',
    created_by: '김관리',
    manager_name: '김관리',
    created_at: '2024-01-08 09:00',
    updated_at: '2024-01-08 09:00',
    company_name: '삼성전자',
    contact_name: '이수석',
    total_amount: 100000,
    memo: '긴급 분석 요청',
    remarks: '특이사항 없음',
    inbound_logistics_cost: 5000,
    outbound_logistics_cost: 0
  },
  {
    request_id: 'r2',
    no_seq: 2,
    request_no: 'SK-20240108-002',
    company_id: 'c2',
    contact_id: 'ct2',
    lot_no: 'LOT-SK-99',
    received_date: '2024-01-08',
    sample_received_date: '2024-01-08',
    start_date: '2024-01-09',
    due_date: '2024-01-11',
    sample_count_total: 1,
    sample_count_execution: 1,
    analysis_title: '패키지 크랙 분석',
    status: RequestStatus.IN_PROGRESS,
    billing_status: BillingStatus.NOT_BILLED,
    estimate_date: undefined,
    created_by: '박연구',
    manager_name: '박연구',
    created_at: '2024-01-08 10:30',
    updated_at: '2024-01-08 11:00',
    company_name: 'SK하이닉스',
    contact_name: '최책임',
    total_amount: 350000,
    inbound_logistics_cost: 0,
    outbound_logistics_cost: 0
  },
    {
    request_id: 'r3',
    no_seq: 3,
    request_no: 'LG-20240109-001',
    company_id: 'c3',
    contact_id: 'ct3',
    lot_no: 'OLED-PANEL-T1',
    received_date: '2024-01-09',
    sample_received_date: '2024-01-09',
    start_date: '2024-01-09',
    due_date: '2024-01-10',
    completed_date: '2024-01-10',
    sample_count_total: 10,
    sample_count_execution: 5,
    analysis_title: 'Burn-in 현상 정밀 분석',
    status: RequestStatus.COMPLETED,
    billing_status: BillingStatus.CONFIRMED,
    estimate_date: '2024-01-09',
    statement_date: '2024-01-11',
    tax_invoice_date: '2024-01-11',
    return_no: 'RT-202401-005',
    created_by: '김관리',
    manager_name: '김관리',
    created_at: '2024-01-09 14:20',
    updated_at: '2024-01-10 16:00',
    company_name: 'LG디스플레이',
    contact_name: '정선임',
    total_amount: 1200000,
    inbound_logistics_cost: 0,
    outbound_logistics_cost: 5000
  }
];

// Mock Request Lines
export const MOCK_LINES: ServiceRequestLine[] = [
  // Request 1
  {
    line_id: 'l1', request_id: 'r1', line_index: 0, line_type: ItemType.MAIN,
    item_id: 'i1', item_name_snapshot: 'SEM 분석', spec_snapshot: 'Surface Analysis (100k)', unit_snapshot: UnitType.EA,
    unit_price_applied: 45000, qty: 2, amount: 90000, note: '', is_active: true
  },
  {
    line_id: 'l2', request_id: 'r1', line_index: 1, line_type: ItemType.ADD,
    item_id: 'i4', item_name_snapshot: '시료 전처리', spec_snapshot: 'Gold Coating', unit_snapshot: UnitType.EA,
    unit_price_applied: 10000, qty: 1, amount: 10000, note: '', is_active: true
  },
  // Request 2
  {
    line_id: 'l3', request_id: 'r2', line_index: 0, line_type: ItemType.MAIN,
    item_id: 'i2', item_name_snapshot: 'TEM 분석', spec_snapshot: 'Cross-section / STEM', unit_snapshot: UnitType.EA,
    unit_price_applied: 150000, qty: 2, amount: 300000, note: '', is_active: true
  },
  {
    line_id: 'l4', request_id: 'r2', line_index: 1, line_type: ItemType.ADD,
    item_id: 'i1', item_name_snapshot: 'SEM 분석', spec_snapshot: 'Surface Analysis (100k)', unit_snapshot: UnitType.EA,
    unit_price_applied: 50000, qty: 1, amount: 50000, note: '사전 확인용', is_active: true
  },
  // Request 3
  {
    line_id: 'l5', request_id: 'r3', line_index: 0, line_type: ItemType.MAIN,
    item_id: 'i3', item_name_snapshot: 'FIB 가공', spec_snapshot: 'Circuit Edit / Pt Depo', unit_snapshot: UnitType.MH,
    unit_price_applied: 200000, qty: 6, amount: 1200000, note: 'Long run operation', is_active: true
  },
];

// Mock Documents
export const MOCK_DOCUMENTS: Document[] = [
  {
    document_id: 'doc1',
    doc_type: DocType.ESTIMATE,
    doc_no: 'EST-202401-001',
    company_id: 'c1',
    company_name: '삼성전자',
    issue_date: '2024-01-05',
    total_supply_amount: 90909,
    vat_amount: 9091,
    total_amount: 100000,
    status: DocumentStatus.ISSUED,
    version_no: 1,
    created_by: '김관리',
    created_at: '2024-01-05 10:00'
  }
];

export const MOCK_DOCUMENT_LINES: DocumentLine[] = [];
