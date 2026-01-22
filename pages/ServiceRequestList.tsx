
import React, { useState, useMemo, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { 
  MOCK_REQUESTS, MOCK_LINES, MOCK_CONTACTS, MOCK_COMPANIES, 
  MOCK_ITEMS, MOCK_USER, MOCK_USERS 
} from '../store/mockData';
import { 
  ServiceRequest, RequestStatus, BillingStatus, Contact, 
  ServiceRequestLine, Company, Item, User
} from '../types';
import { useToast } from '../components/ToastProvider';
import RequestFilters from '../components/service/RequestFilters';
import RequestTable from '../components/service/RequestTable';
import RequestDetailPanel from '../components/service/RequestDetailPanel';

// --- Storage Keys (Sync with MasterData) ---
const STORAGE_KEYS = {
  REQUESTS: 'dck_requests',
  LINES: 'dck_request_lines',
  COMPANIES: 'dck_companies',
  CONTACTS: 'dck_contacts',
  ITEMS: 'dck_items',
  USERS: 'dck_users'
};

const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (e) {
    console.warn(`Failed to load ${key}`, e);
    return fallback;
  }
};

const saveToStorage = <T,>(key: string, data: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn(`Failed to save ${key}`, e);
  }
};

// --- Main Page Component ---
const ServiceRequestList = () => {
  const { addToast } = useToast();
  
  // Data State (LocalStorage)
  const [requests, setRequests] = useState<ServiceRequest[]>(() => 
    loadFromStorage(STORAGE_KEYS.REQUESTS, MOCK_REQUESTS)
  );
  const [allLines, setAllLines] = useState<ServiceRequestLine[]>(() => 
    loadFromStorage(STORAGE_KEYS.LINES, MOCK_LINES)
  );

  // Reference Data (for names)
  const [companies] = useState<Company[]>(() => loadFromStorage(STORAGE_KEYS.COMPANIES, MOCK_COMPANIES));
  const [contacts] = useState<Contact[]>(() => loadFromStorage(STORAGE_KEYS.CONTACTS, MOCK_CONTACTS));
  const [users] = useState<User[]>(() => loadFromStorage(STORAGE_KEYS.USERS, MOCK_USERS));
  const [items] = useState<Item[]>(() => loadFromStorage(STORAGE_KEYS.ITEMS, MOCK_ITEMS));

  // Sync Updates
  useEffect(() => { saveToStorage(STORAGE_KEYS.REQUESTS, requests); }, [requests]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.LINES, allLines); }, [allLines]);

  // UI State
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedReq, setSelectedReq] = useState<ServiceRequest | null>(null); 
  const [isEditMode, setIsEditMode] = useState(false);
  
  // Filter
  const [keyword, setKeyword] = useState('');
  
  // Date Filters
  const [dateField, setDateField] = useState('received_date');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Handler to change date field and reset range
  const handleDateFieldChange = (newField: string) => {
    setDateField(newField);
    setStartDate('');
    setEndDate('');
  };

  // Derived Data (Global Filter Only)
  // NOTE: Pagination logic moved to RequestTable to support sorting/filtering on full dataset
  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      // 1. Keyword
      // Resolve dynamic names if not stored directly
      const compName = req.company_name || companies.find(c => c.company_id === req.company_id)?.company_name || '';
      const searchContent = `${req.request_no} ${compName} ${req.analysis_title} ${req.contact_name}`.toLowerCase();
      
      if (keyword && !searchContent.includes(keyword.toLowerCase())) return false;
      
      // 2. Date Range
      if (startDate || endDate) {
        const targetDate = (req as any)[dateField];
        // If the record doesn't have this date field set, exclude it
        if (!targetDate) return false;

        // String comparison works for ISO dates (YYYY-MM-DD)
        if (startDate && targetDate < startDate) return false;
        if (endDate && targetDate > endDate) return false;
      }

      return true;
    });
  }, [requests, keyword, companies, dateField, startDate, endDate]);

  // --- Handlers ---
  const handleOpenDetail = (req?: ServiceRequest) => {
    if (req) {
      setSelectedReq(req);
      setIsEditMode(true);
    } else {
      const newReq = {
        request_id: `new_${Date.now()}`,
        no_seq: 0,
        request_no: 'NEW-REQUEST',
        company_id: '',
        contact_id: '',
        status: RequestStatus.RECEIVED,
        billing_status: BillingStatus.NOT_BILLED,
        received_date: new Date().toISOString().split('T')[0],
        sample_received_date: new Date().toISOString().split('T')[0],
        sample_count_total: 1,
        sample_count_execution: 1,
        lot_no: '',
        analysis_title: '',
        created_at: '',
        updated_at: '',
        created_by: MOCK_USER.name,
        manager_name: MOCK_USER.name,
        inbound_logistics_cost: 0,
        outbound_logistics_cost: 0
      } as ServiceRequest;
      setSelectedReq(newReq);
      setIsEditMode(false);
    }
    setIsDetailOpen(true);
  };

  const handleSaveRequest = (updatedReq: ServiceRequest, updatedLines: ServiceRequestLine[]) => {
    // Determine Company Code for ID generation
    const comp = companies.find(c => c.company_id === updatedReq.company_id);
    const code = comp?.company_code || 'XX';
    
    if (isEditMode) {
      setRequests(prev => prev.map(r => r.request_id === updatedReq.request_id ? updatedReq : r));
      setAllLines(prev => [...prev.filter(l => l.request_id !== updatedReq.request_id), ...updatedLines]);
      addToast('수정되었습니다.', 'success');
    } else {
      const dateStr = updatedReq.received_date.replace(/-/g, '');
      const prefix = `${code}-${dateStr}`;
      const existingCount = requests.filter(r => r.request_no.startsWith(prefix)).length;
      const seqStr = String(existingCount + 1).padStart(3, '0');
      
      const newReqWithNo = {
        ...updatedReq,
        no_seq: requests.length + 1,
        request_no: `${prefix}-${seqStr}`,
        created_at: new Date().toLocaleString(),
        updated_at: new Date().toLocaleString(),
      };
      
      setRequests(prev => [newReqWithNo, ...prev]);
      const finalLines = updatedLines.map(l => ({...l, request_id: newReqWithNo.request_id}));
      setAllLines(prev => [...prev, ...finalLines]);
      addToast('등록되었습니다.', 'success');
    }
    setIsDetailOpen(false);
  };

  const handleDeleteRequest = (reqId: string) => {
    if (window.confirm('정말 삭제하시겠습니까?')) {
      setRequests(prev => prev.filter(r => r.request_id !== reqId));
      setAllLines(prev => prev.filter(l => l.request_id !== reqId));
      setIsDetailOpen(false);
      addToast('삭제되었습니다.', 'info');
    }
  };

  return (
    <div className="relative h-full flex flex-col">
      {/* --- Page Header --- */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">용역 접수 관리</h1>
          <p className="text-sm text-gray-500 mt-1">분석 의뢰 접수, 일정, 비용, 물류 및 문서 발행 이력 통합 관리</p>
        </div>
        <button 
          onClick={() => handleOpenDetail()}
          className="flex items-center px-4 py-2 bg-slate-900 text-white rounded-lg shadow-sm hover:bg-slate-800 transition-all font-medium text-sm"
        >
          <Plus size={18} className="mr-2" />
          신규 접수 등록
        </button>
      </div>

      {/* --- Filter --- */}
      <RequestFilters 
        keyword={keyword}
        setKeyword={setKeyword}
        dateField={dateField}
        setDateField={handleDateFieldChange}
        startDate={startDate}
        setStartDate={setStartDate}
        endDate={endDate}
        setEndDate={setEndDate}
      />

      {/* --- Table --- */}
      {/* Passed full filteredRequests to Table for internal sorting/filtering/pagination */}
      <RequestTable 
        requests={filteredRequests} 
        allLines={allLines}
        companies={companies}
        contacts={contacts}
        onRowClick={handleOpenDetail}
      />

      {/* --- Detail Panel --- */}
      {isDetailOpen && selectedReq && (
        <RequestDetailPanel 
          request={selectedReq}
          initialLines={allLines.filter(l => l.request_id === selectedReq.request_id)}
          companies={companies}
          contacts={contacts}
          users={users}
          items={items}
          onClose={() => setIsDetailOpen(false)}
          onSave={handleSaveRequest}
          onDelete={handleDeleteRequest}
        />
      )}
    </div>
  );
};

export default ServiceRequestList;
