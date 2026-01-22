
import React, { useState, useMemo } from 'react';
import { 
  CheckSquare, Square, Search, Eye
} from 'lucide-react';
import { 
  MOCK_COMPANIES, MOCK_USER, MOCK_LINES
} from '../store/mockData';
import { 
  ServiceRequest, RequestStatus, DocType, Document, DocumentStatus
} from '../types';
import { useToast } from './ToastProvider';
import DocumentPreviewModal from './DocumentPreviewModal';

interface IssuanceViewProps {
  type: DocType;
  allRequests: ServiceRequest[];
  onIssue: (doc: Document, reqIds: string[]) => void;
}

const IssuanceView: React.FC<IssuanceViewProps> = ({ type, allRequests, onIssue }) => {
  const { addToast } = useToast();
  
  // Filters
  const [selectedCompanyId, setSelectedCompanyId] = useState<string>('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  
  // Selection
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  
  // Preview State
  const [previewDoc, setPreviewDoc] = useState<Document | null>(null);
  const [previewLines, setPreviewLines] = useState<any[]>([]);

  // Filter Logic
  const filteredRequests = useMemo(() => {
    if (!selectedCompanyId) return [];

    return allRequests.filter(req => {
      // 1. Company Match
      if (req.company_id !== selectedCompanyId) return false;
      
      // 2. Status Match based on DocType
      if (type === DocType.STATEMENT || type === DocType.REPORT) {
        // Only COMPLETED requests can have Statements/Reports
        if (req.status !== RequestStatus.COMPLETED && req.status !== RequestStatus.ISSUED) return false;
      } else if (type === DocType.ESTIMATE) {
        // CANCELLED cannot have estimates
        if (req.status === RequestStatus.CANCELLED) return false;
      }

      // 3. Date Range
      if (startDate && req.received_date < startDate) return false;
      if (endDate && req.received_date > endDate) return false;
      
      return true;
    });
  }, [allRequests, selectedCompanyId, type, startDate, endDate]);

  // Totals Calculation
  const selectionTotals = useMemo(() => {
    let totalSupply = 0;
    filteredRequests.forEach(req => {
      if (selectedIds.has(req.request_id)) {
        totalSupply += (req.total_amount || 0);
      }
    });
    const vat = Math.floor(totalSupply * 0.1);
    return { supply: totalSupply, vat: vat, total: totalSupply + vat };
  }, [filteredRequests, selectedIds]);

  // Handlers
  const handleToggleId = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else {
      // Reports usually 1 per request, but let's allow multi
      newSet.add(id);
    }
    setSelectedIds(newSet);
  };

  const handleSelectAll = () => {
    if (selectedIds.size === filteredRequests.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(filteredRequests.map(r => r.request_id)));
  };

  const handlePreview = () => {
    if (selectedIds.size === 0) {
      addToast("발행할 항목을 선택해주세요.", "error");
      return;
    }
    
    const company = MOCK_COMPANIES.find(c => c.company_id === selectedCompanyId);
    if (!company) return;

    // Generate Doc No
    const dateStr = new Date().toISOString().slice(0, 7).replace('-', '');
    const yearMonth = new Date().toISOString().slice(2, 7).replace('-', '');
    const randomSeq = Math.floor(Math.random() * 100).toString().padStart(2, '0');
    // Example: CP25012 (CP + YYMM + SEQ)
    const docNo = `${company.company_code || 'CP'}${yearMonth}${randomSeq}`;

    // Collect Lines
    const lines: any[] = [];
    let lineIdx = 1;
    filteredRequests.forEach(req => {
      if (selectedIds.has(req.request_id)) {
        const reqLines = MOCK_LINES.filter(l => l.request_id === req.request_id);
        reqLines.forEach(rl => {
          lines.push({
            no: lineIdx++,
            itemName: rl.item_name_snapshot,
            spec: rl.spec_snapshot,
            unit: rl.unit_snapshot,
            qty: rl.qty,
            price: rl.unit_price_applied,
            amount: rl.amount,
            note: req.analysis_title // Put analysis title in note for reference
          });
        });
      }
    });

    // Determine Contact
    const firstReq = filteredRequests.find(r => selectedIds.has(r.request_id));
    const contactName = firstReq?.contact_name || '';
    const contactId = firstReq?.contact_id || '';

    // Create Draft Document
    const newDoc: Document = {
      document_id: `doc_${Date.now()}`,
      doc_type: type,
      doc_no: docNo,
      company_id: company.company_id,
      company_name: company.company_name,
      contact_id: contactId,
      contact_name: contactName,
      issue_date: new Date().toISOString().split('T')[0],
      total_supply_amount: selectionTotals.supply,
      vat_amount: selectionTotals.vat,
      total_amount: selectionTotals.total,
      status: DocumentStatus.ISSUED,
      version_no: 1,
      created_by: MOCK_USER.name, // Provider manager
      created_at: new Date().toLocaleString(),
      period_from: startDate,
      period_to: endDate
    } as Document; 

    setPreviewDoc(newDoc);
    setPreviewLines(lines);
  };

  const confirmIssue = () => {
    if (previewDoc) {
      onIssue(previewDoc, Array.from(selectedIds));
      setPreviewDoc(null);
      setPreviewLines([]);
      setSelectedIds(new Set());
    }
  };

  return (
    <>
      <div className="space-y-4">
        {/* Filter Bar */}
        <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 grid grid-cols-1 md:grid-cols-4 gap-4 animate-in slide-in-from-top-2">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-1">거래처 선택 (필수)</label>
            <select 
              className="block w-full border border-gray-400 bg-white rounded-md shadow-sm text-sm px-3 py-2 focus:ring-dck-orange focus:border-dck-orange"
              value={selectedCompanyId}
              onChange={(e) => {
                setSelectedCompanyId(e.target.value);
                setSelectedIds(new Set());
              }}
            >
              <option value="">-- 거래처 선택 --</option>
              {MOCK_COMPANIES.map(c => (
                <option key={c.company_id} value={c.company_id}>{c.company_name} ({c.company_code})</option>
              ))}
            </select>
          </div>
          <div>
             <label className="block text-xs font-medium text-gray-500 mb-1">조회 시작일</label>
             <input 
               type="date" 
               className="block w-full border border-gray-400 rounded-md shadow-sm text-sm px-3 py-2 focus:ring-dck-orange focus:border-dck-orange" 
               value={startDate} 
               onChange={(e) => setStartDate(e.target.value)} 
             />
          </div>
          <div>
             <label className="block text-xs font-medium text-gray-500 mb-1">조회 종료일</label>
             <input 
               type="date" 
               className="block w-full border border-gray-400 rounded-md shadow-sm text-sm px-3 py-2 focus:ring-dck-orange focus:border-dck-orange" 
               value={endDate} 
               onChange={(e) => setEndDate(e.target.value)} 
             />
          </div>
          <div className="flex flex-col justify-end pb-1">
             <span className="text-xs text-gray-400">* {type === DocType.ESTIMATE ? '모든 상태 조회' : '완료된 건만 조회'}</span>
             <span className="text-xs text-gray-400">* 거래처 선택 후 조회 가능</span>
          </div>
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto border border-gray-200 rounded-md shadow-sm">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left w-10">
                   <button onClick={handleSelectAll} className="text-gray-500 hover:text-gray-700">
                     {filteredRequests.length > 0 && selectedIds.size === filteredRequests.length ? <CheckSquare size={16} /> : <Square size={16} />}
                   </button>
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">접수번호</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">분석명 (LOT)</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">접수일/완료일</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">상태</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">합계금액</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredRequests.length > 0 ? (
                filteredRequests.map(req => (
                  <tr key={req.request_id} className="hover:bg-gray-50 cursor-pointer transition-colors" onClick={() => handleToggleId(req.request_id)}>
                    <td className="px-4 py-3 text-gray-500">
                      {selectedIds.has(req.request_id) ? <CheckSquare size={16} className="text-dck-orange" /> : <Square size={16} />}
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-900 font-mono">{req.request_no}</td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-gray-900">{req.analysis_title}</div>
                      <div className="text-xs text-gray-500 font-mono">{req.lot_no}</div>
                    </td>
                    <td className="px-4 py-3 text-sm text-gray-500">{req.received_date}</td>
                    <td className="px-4 py-3 text-xs">
                      <span className={`px-2 py-0.5 rounded-full font-bold ${req.status === RequestStatus.COMPLETED ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-sm font-bold text-gray-900">{(req.total_amount || 0).toLocaleString()}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center">
                      <Search size={32} className="text-gray-300 mb-2" />
                      <p>{selectedCompanyId ? '조건에 맞는 접수 건이 없습니다.' : '상단에서 거래처를 먼저 선택해주세요.'}</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Footer Action */}
        <div className="bg-slate-900 text-white p-4 rounded-lg flex flex-col md:flex-row justify-between items-center shadow-lg animate-in slide-in-from-bottom-2">
          <div className="flex space-x-6 text-sm mb-4 md:mb-0">
            <div><span className="text-gray-400 mr-2">선택된 항목:</span><span className="font-bold text-lg">{selectedIds.size}</span> 건</div>
            <div>
               <span className="text-gray-400 mr-2">총 공급가액:</span><span className="font-bold text-lg text-yellow-400">{selectionTotals.supply.toLocaleString()}</span> 원
               <span className="mx-2 text-gray-600">|</span>
               <span className="text-gray-400 mr-2">합계(VAT포함):</span><span className="font-bold text-lg">{selectionTotals.total.toLocaleString()}</span> 원
            </div>
          </div>
          <button 
            onClick={handlePreview}
            disabled={selectedIds.size === 0}
            className="flex items-center bg-dck-orange hover:bg-orange-600 text-white px-6 py-2.5 rounded-md text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-xl"
          >
            <Eye size={18} className="mr-2" />
            {type === DocType.REPORT ? '보고서 미리보기' : type === DocType.ESTIMATE ? '견적서 미리보기' : '거래명세서 미리보기'}
          </button>
        </div>
      </div>

      {/* --- Preview Modal --- */}
      {previewDoc && (
        <DocumentPreviewModal 
          doc={previewDoc} 
          lines={previewLines} 
          onClose={() => setPreviewDoc(null)} 
          onConfirm={confirmIssue} 
        />
      )}
    </>
  );
};

export default IssuanceView;
