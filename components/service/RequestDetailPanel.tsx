
import React, { useState, useEffect } from 'react';
import { 
  X, User as UserIcon, Clock, ChevronDown, Building, Search, 
  Calendar, ArrowRight, CheckCircle, Package, Plus, Truck, Tag, Trash2, Save 
} from 'lucide-react';
import { 
  ServiceRequest, ServiceRequestLine, Company, Contact, Item, User, 
  RequestStatus, BillingStatus, ItemType, UnitType 
} from '../../types';
import { MOCK_CONTRACT_PRICES } from '../../store/mockData'; // Assuming static mock config is here
import { useToast } from '../ToastProvider';

interface DetailPanelProps {
  request: ServiceRequest;
  initialLines: ServiceRequestLine[];
  companies: Company[];
  contacts: Contact[];
  items: Item[];
  users: User[];
  onClose: () => void;
  onSave: (req: ServiceRequest, lines: ServiceRequestLine[]) => void;
  onDelete: (id: string) => void;
}

const RequestDetailPanel: React.FC<DetailPanelProps> = ({ 
  request, initialLines, companies, contacts, items, users, onClose, onSave, onDelete 
}) => {
  const { addToast } = useToast();
  
  // Local Form State
  const [formData, setFormData] = useState<ServiceRequest>(request);
  const [lines, setLines] = useState<ServiceRequestLine[]>(initialLines.length > 0 ? initialLines : []);
  
  // UI Helpers
  const [contactSearch, setContactSearch] = useState(() => {
    // If we have contact name & company name, combine them. 
    // Otherwise fallback to what we have.
    const cName = request.contact_name || contacts.find(c => c.contact_id === request.contact_id)?.name || '';
    const compName = request.company_name || companies.find(c => c.company_id === request.company_id)?.company_name || '';
    return cName && compName ? `${compName} ${cName}` : (cName || compName);
  });
  const [showContactResults, setShowContactResults] = useState(false);
  
  // Calculate Totals
  const totalAmount = lines.reduce((sum, line) => sum + line.amount, 0);

  // Sync total amount to form data
  useEffect(() => {
    setFormData(prev => ({ ...prev, total_amount: totalAmount }));
  }, [totalAmount]);

  // Initial Empty Line if none
  useEffect(() => {
    if (lines.length === 0) addNewLine();
  }, []);

  // --- Handlers ---
  const handleInputChange = (field: keyof ServiceRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleContactSelect = (contact: Contact) => {
    const comp = companies.find(c => c.company_id === contact.company_id);
    setFormData(prev => ({
      ...prev,
      contact_id: contact.contact_id,
      contact_name: contact.name,
      company_id: contact.company_id,
      company_name: comp?.company_name,
    }));
    setContactSearch(`${comp?.company_name || ''} ${contact.name}`);
    setShowContactResults(false);

    // Update pricing for existing lines
    if (comp) {
      setLines(prevLines => prevLines.map(line => {
        if (line.item_id) {
          const price = getPrice(line.item_id, comp.company_id);
          return { ...line, unit_price_applied: price, amount: price * line.qty };
        }
        return line;
      }));
    }
  };

  const getPrice = (itemId: string, companyId: string): number => {
    const contract = MOCK_CONTRACT_PRICES.find(cp => cp.company_id === companyId && cp.item_id === itemId && cp.is_active);
    if (contract) return contract.contract_price;
    const item = items.find(i => i.item_id === itemId);
    return item ? item.base_price : 0;
  };

  // Line Handlers
  const addNewLine = () => {
    const newLine: ServiceRequestLine = {
      line_id: `temp_${Date.now()}`,
      request_id: formData.request_id,
      line_index: lines.length,
      line_type: ItemType.MAIN,
      item_id: '',
      item_name_snapshot: '',
      unit_snapshot: UnitType.EA,
      unit_price_applied: 0,
      qty: 1,
      amount: 0,
      is_active: true
    };
    setLines(prev => [...prev, newLine]);
  };

  const updateLine = (id: string, field: keyof ServiceRequestLine, value: any) => {
    setLines(prev => prev.map(line => {
      if (line.line_id === id) {
        const updated = { ...line, [field]: value };
        if (field === 'item_id') {
          const item = items.find(i => i.item_id === value);
          if (item) {
             const price = getPrice(value, formData.company_id);
             updated.item_name_snapshot = item.item_name;
             updated.spec_snapshot = item.spec;
             updated.unit_snapshot = item.unit;
             updated.line_type = item.item_type;
             updated.unit_price_applied = price;
             updated.amount = price * updated.qty;
          }
        }
        if (field === 'qty' || field === 'unit_price_applied') {
          updated.amount = updated.qty * updated.unit_price_applied;
        }
        return updated;
      }
      return line;
    }));
  };

  const removeLine = (id: string) => {
    if (lines.length > 1) {
      setLines(prev => prev.filter(l => l.line_id !== id));
    }
  };

  // Save Validation
  const handleSave = () => {
    if (!formData.company_id || !formData.contact_id) {
      addToast('고객 및 거래처 정보는 필수입니다.', 'error');
      return;
    }
    if (!formData.analysis_title) {
       // Auto title
       const firstItem = lines[0]?.item_name_snapshot;
       if(firstItem) {
           formData.analysis_title = `${firstItem} 외 ${lines.length - 1}건`;
       } else {
           addToast('분석명 혹은 품목을 입력해주세요.', 'error');
           return;
       }
    }
    onSave(formData, lines);
  };

  const filteredContacts = contacts.filter(c => {
    const term = contactSearch.toLowerCase();
    const comp = companies.find(cp => cp.company_id === c.company_id);
    return c.name.toLowerCase().includes(term) || comp?.company_name.toLowerCase().includes(term);
  });

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

      {/* Panel */}
      <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
        <div className="pointer-events-auto w-screen max-w-3xl transform transition ease-in-out duration-500 bg-white flex flex-col h-full shadow-2xl">
          
          {/* Header */}
          <div className="px-6 py-4 bg-slate-50 border-b border-gray-200 flex items-center justify-between shrink-0">
             <div className="flex items-center gap-4">
                <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                  {formData.request_no === 'NEW-REQUEST' ? '신규 접수 등록' : formData.request_no}
                </h2>
                <div className="text-xs text-gray-500 flex items-center pt-1 border-l border-gray-300 pl-4 h-4">
                   <UserIcon size={12} className="mr-1"/> 작성자: {formData.created_by} 
                   <span className="mx-2">|</span>
                   <Clock size={12} className="mr-1"/> 최근수정: {formData.updated_at}
                </div>
             </div>
             
             <div className="flex items-center space-x-3">
                {/* Status Select (Moved Here) */}
                <div className="relative group">
                   <select 
                    value={formData.status}
                    onChange={(e) => handleInputChange('status', e.target.value)}
                    className={`appearance-none pl-3 pr-8 py-1.5 rounded-md text-xs font-bold border shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-1 cursor-pointer transition-all uppercase ${
                        formData.status === RequestStatus.RECEIVED ? "bg-blue-50 text-blue-700 border-blue-300 ring-blue-500/20" :
                        formData.status === RequestStatus.IN_PROGRESS ? "bg-orange-50 text-orange-700 border-orange-300 ring-orange-500/20" :
                        formData.status === RequestStatus.COMPLETED ? "bg-green-50 text-green-700 border-green-300 ring-green-500/20" :
                        formData.status === RequestStatus.PENDING_ISSUE ? "bg-purple-50 text-purple-700 border-purple-300 ring-purple-500/20" :
                        formData.status === RequestStatus.ISSUED ? "bg-slate-50 text-slate-700 border-slate-300 ring-slate-500/20" :
                        "bg-red-50 text-red-700 border-red-300 ring-red-500/20"
                    }`}
                   >
                     <option value={RequestStatus.RECEIVED}>접수 (RECEIVED)</option>
                     <option value={RequestStatus.IN_PROGRESS}>진행중 (IN PROGRESS)</option>
                     <option value={RequestStatus.COMPLETED}>완료 (COMPLETED)</option>
                     <option value={RequestStatus.PENDING_ISSUE}>발행대기 (PENDING)</option>
                     <option value={RequestStatus.ISSUED}>발행완료 (ISSUED)</option>
                     <option value={RequestStatus.CANCELLED}>취소 (CANCELLED)</option>
                   </select>
                   <ChevronDown size={14} className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity" />
                </div>

                <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-200 transition-colors">
                   <X size={24} />
                </button>
             </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto bg-gray-50/50 p-6 space-y-6">
             
             {/* 1. Basic Info & Customer (Clean Card) */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-400 p-6">
                <h3 className="text-sm font-bold text-gray-900 mb-5 flex items-center">
                   <Building size={18} className="mr-2 text-dck-orange" />
                   의뢰자 및 기본 정보
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    {/* Customer Search */}
                    <div className="relative z-20">
                        <label className="block text-xs font-bold text-gray-700 mb-1.5">고객/담당자 검색 <span className="text-red-500">*</span></label>
                        <div className="relative">
                            <Search size={18} className="absolute left-3 top-2.5 text-gray-400" />
                            <input 
                            type="text" 
                            className="block w-full pl-10 pr-4 py-2.5 border border-gray-500 rounded-lg text-sm focus:ring-2 focus:ring-dck-orange focus:border-dck-orange shadow-sm placeholder-gray-400 font-bold text-gray-900"
                            placeholder="담당자 이름 또는 회사명을 입력하세요..."
                            value={contactSearch}
                            onChange={e => { setContactSearch(e.target.value); setShowContactResults(true); }}
                            onFocus={() => setShowContactResults(true)}
                            />
                            {showContactResults && contactSearch && (
                                <div className="absolute top-full left-0 right-0 mt-1 bg-white shadow-xl rounded-lg border border-slate-200 max-h-60 overflow-y-auto z-30">
                                {filteredContacts.map(c => (
                                    <div 
                                        key={c.contact_id} 
                                        className="px-4 py-3 hover:bg-orange-50 cursor-pointer border-b border-gray-100 last:border-0"
                                        onClick={() => handleContactSelect(c)}
                                    >
                                        <div className="font-bold text-sm text-gray-900">{c.name} <span className="font-normal text-gray-500">({c.job_title})</span></div>
                                        <div className="text-xs text-gray-500 mt-0.5">
                                        {companies.find(co => co.company_id === c.company_id)?.company_name} / {c.dept_name || '-'}
                                        </div>
                                    </div>
                                ))}
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Internal Manager */}
                    <div>
                        <label className="block text-xs font-bold text-gray-600 mb-1.5">당사 담당자</label>
                        <select 
                            className="w-full border border-gray-500 rounded-lg text-sm px-3 py-2.5 bg-white focus:ring-1 focus:ring-dck-orange focus:border-dck-orange"
                            value={formData.manager_name || ''}
                            onChange={e => handleInputChange('manager_name', e.target.value)}
                        >
                            <option value="">담당자 선택</option>
                            {users.map(u => (
                            <option key={u.user_id} value={u.name}>{u.name} ({u.department})</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Analysis Title (Full Width) */}
                <div className="mb-6">
                    <label className="block text-xs font-bold text-gray-600 mb-1.5">분석 건명 (Title) <span className="text-red-500">*</span></label>
                    <input 
                        type="text" 
                        className="w-full border border-gray-500 rounded-lg text-sm px-3 py-2.5 font-medium bg-white focus:ring-1 focus:ring-dck-orange focus:border-dck-orange"
                        value={formData.analysis_title}
                        onChange={e => handleInputChange('analysis_title', e.target.value)}
                        placeholder="분석 내용을 요약하여 입력하세요"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   {/* LOT & Return No */}
                   <div>
                       <label className="block text-xs font-bold text-gray-600 mb-1.5">LOT No.</label>
                       <input 
                         type="text" 
                         className="w-full border border-gray-500 rounded-lg text-sm px-3 py-2.5 bg-white focus:ring-1 focus:ring-dck-orange focus:border-dck-orange"
                         value={formData.lot_no}
                         onChange={e => handleInputChange('lot_no', e.target.value)}
                         placeholder="LOT 번호 입력"
                       />
                   </div>
                   <div>
                       <label className="block text-xs font-bold text-gray-600 mb-1.5">반출 번호</label>
                       <input 
                         type="text" 
                         className="w-full border border-gray-500 rounded-lg text-sm px-3 py-2.5 bg-white focus:ring-1 focus:ring-dck-orange focus:border-dck-orange"
                         value={formData.return_no || ''}
                         onChange={e => handleInputChange('return_no', e.target.value)}
                         placeholder="반출증 번호"
                       />
                   </div>
                </div>
             </div>

             {/* 2. Schedule & Samples (Clean Card) */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-400 p-6">
                <h3 className="text-sm font-bold text-gray-900 mb-5 flex items-center">
                   <Calendar size={18} className="mr-2 text-dck-orange" />
                   진행 일정 및 시료
                </h3>
                
                {/* Timeline Grid */}
                <div className="flex flex-col md:flex-row gap-4 items-end mb-6 relative">
                   <div className="flex-1 w-full grid grid-cols-2 gap-3">
                       <div>
                          <label className="block text-xs font-bold text-blue-600 mb-1.5">접수일</label>
                          <input type="date" className="block w-full border border-blue-400 bg-blue-50/30 rounded-lg text-sm px-3 py-2 font-medium text-gray-700 min-w-[130px]" value={formData.received_date} onChange={e => handleInputChange('received_date', e.target.value)} />
                       </div>
                       <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1.5">시료수령</label>
                          <input type="date" className="block w-full border border-gray-500 rounded-lg text-sm px-3 py-2 text-gray-700 min-w-[130px]" value={formData.sample_received_date} onChange={e => handleInputChange('sample_received_date', e.target.value)} />
                       </div>
                   </div>
                   
                   <div className="hidden md:flex justify-center items-center pb-3 text-gray-300 shrink-0 px-2">
                       <ArrowRight size={24} />
                   </div>

                   <div className="flex-1 w-full grid grid-cols-2 gap-3">
                       <div>
                          <label className="block text-xs font-medium text-gray-500 mb-1.5">시작일</label>
                          <input type="date" className="block w-full border border-gray-500 rounded-lg text-sm px-3 py-2 text-gray-700 min-w-[130px]" value={formData.start_date || ''} onChange={e => handleInputChange('start_date', e.target.value)} />
                       </div>
                       <div>
                          <label className="block text-xs font-bold text-red-500 mb-1.5">납기일</label>
                          <input type="date" className="block w-full border border-red-400 bg-red-50/30 rounded-lg text-sm px-3 py-2 font-medium text-red-700 min-w-[130px]" value={formData.due_date || ''} onChange={e => handleInputChange('due_date', e.target.value)} />
                       </div>
                   </div>
                </div>

                <div className="border-t border-gray-100 pt-5 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
                    <div className="flex space-x-4">
                         <div>
                            <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">전체 시료</label>
                            <div className="relative">
                                <input type="number" min="1" className="w-20 pl-3 pr-2 py-1.5 border border-gray-500 bg-gray-50 rounded-md text-center font-bold text-gray-800 focus:ring-1 focus:ring-dck-orange" value={formData.sample_count_total} onChange={e => handleInputChange('sample_count_total', parseInt(e.target.value))} />
                                <span className="absolute right-2 top-1.5 text-xs text-gray-400">ea</span>
                            </div>
                         </div>
                         <div>
                            <label className="block text-[10px] uppercase font-bold text-gray-400 mb-1">분석 시료</label>
                            <div className="relative">
                                <input type="number" min="1" className="w-20 pl-3 pr-2 py-1.5 border border-dck-orange bg-orange-50/30 rounded-md text-center font-bold text-dck-orange focus:ring-1 focus:ring-dck-orange" value={formData.sample_count_execution} onChange={e => handleInputChange('sample_count_execution', parseInt(e.target.value))} />
                                <span className="absolute right-2 top-1.5 text-xs text-orange-300">ea</span>
                            </div>
                         </div>
                    </div>
                    <div className="md:col-span-2 bg-green-50/50 p-3 rounded-lg border border-green-400 flex items-center justify-between">
                        <label className="text-xs font-bold text-green-700 flex items-center">
                            <CheckCircle size={14} className="mr-2"/> 작업 완료 / 성적서 발송일
                        </label>
                        <input type="date" className="w-36 border border-green-500 rounded text-sm px-2 py-1 text-green-800 bg-white text-center font-bold" value={formData.completed_date || ''} onChange={e => handleInputChange('completed_date', e.target.value)} />
                    </div>
                </div>
             </div>

             {/* 3. Items & Financials (Clean Card) */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-400 p-6">
                <div className="flex justify-between items-center mb-5">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center">
                       <Package size={18} className="mr-2 text-dck-orange" />
                       분석 품목 및 비용
                    </h3>
                    <button onClick={addNewLine} className="px-3 py-1.5 bg-blue-50 text-blue-600 rounded-md text-xs font-bold hover:bg-blue-100 flex items-center transition-colors">
                        <Plus size={14} className="mr-1"/> 품목 추가
                    </button>
                </div>
                
                {/* Clean Table Layout */}
                <div className="space-y-2 mb-6">
                   {/* Table Header */}
                   <div className="grid grid-cols-12 gap-3 px-3 py-2 bg-gray-50 rounded-md text-xs font-bold text-gray-500 uppercase border border-gray-400">
                       <div className="col-span-5">품목명 / 규격</div>
                       <div className="col-span-2 text-center">수량 / 단위</div>
                       <div className="col-span-2 text-right">단가</div>
                       <div className="col-span-2 text-right">금액</div>
                       <div className="col-span-1 text-center">삭제</div>
                   </div>

                   {/* Rows */}
                   {lines.map((line) => (
                      <div key={line.line_id} className="grid grid-cols-12 gap-3 px-3 py-3 border border-gray-400 rounded-md items-start hover:border-dck-orange/50 transition-colors bg-white">
                         <div className="col-span-5 space-y-2">
                             <select 
                                className="w-full text-sm font-bold text-gray-900 bg-transparent border-none p-0 focus:ring-0 cursor-pointer"
                                value={line.item_id}
                                onChange={e => updateLine(line.line_id, 'item_id', e.target.value)}
                             >
                                <option value="" className="text-gray-400 font-normal">-- 품목 선택 --</option>
                                {items.map(i => <option key={i.item_id} value={i.item_id}>{i.item_name}</option>)}
                             </select>
                             <input 
                               type="text" 
                               className="w-full text-xs text-gray-500 bg-transparent border-b border-dashed border-gray-400 p-0 pb-0.5 focus:border-dck-orange focus:ring-0 placeholder-gray-300" 
                               placeholder="상세 규격 또는 비고 입력..." 
                               value={line.spec_snapshot || ''} 
                               onChange={e => updateLine(line.line_id, 'spec_snapshot', e.target.value)}
                             />
                         </div>
                         <div className="col-span-2 flex flex-col items-center justify-start">
                             <div className="flex items-center bg-gray-50 rounded border border-gray-400">
                                <input 
                                  type="number" className="w-12 text-center text-sm font-bold bg-transparent border-none p-1 focus:ring-0"
                                  value={line.qty}
                                  onChange={e => updateLine(line.line_id, 'qty', parseInt(e.target.value))}
                                />
                                <span className="text-[10px] text-gray-400 pr-2 border-l border-gray-400 pl-2">{line.unit_snapshot}</span>
                             </div>
                         </div>
                         <div className="col-span-2 text-right pt-1.5">
                             <div className="text-sm text-gray-600">{line.unit_price_applied.toLocaleString()}</div>
                         </div>
                         <div className="col-span-2 text-right pt-1.5">
                             <div className="text-sm font-bold text-gray-900">{line.amount.toLocaleString()}</div>
                         </div>
                         <div className="col-span-1 flex justify-center pt-1.5">
                             <button onClick={() => removeLine(line.line_id)} className="text-gray-300 hover:text-red-500 transition-colors">
                                 <Trash2 size={16} />
                             </button>
                         </div>
                      </div>
                   ))}
                </div>
                
                {/* Logistics & Totals */}
                <div className="bg-gray-50/80 rounded-lg p-4 border border-gray-400 grid grid-cols-1 md:grid-cols-2 gap-8">
                     {/* Logistics */}
                     <div>
                        <h4 className="text-xs font-bold text-gray-500 uppercase mb-3 flex items-center">
                            <Truck size={12} className="mr-1"/> 물류비용 (Logistics)
                        </h4>
                        <div className="space-y-3">
                            <div className="flex justify-between items-center">
                                <label className="text-xs text-gray-600">입고 (Inbound)</label>
                                <div className="flex items-center">
                                    <input 
                                        type="number" 
                                        className="w-24 text-right text-xs border border-gray-500 rounded px-2 py-1 focus:ring-dck-orange focus:border-dck-orange"
                                        value={formData.inbound_logistics_cost || 0}
                                        onChange={e => handleInputChange('inbound_logistics_cost', parseInt(e.target.value))}
                                    />
                                    <span className="ml-1 text-xs text-gray-400">원</span>
                                </div>
                            </div>
                            <div className="flex justify-between items-center">
                                <label className="text-xs text-gray-600">출고 (Outbound)</label>
                                <div className="flex items-center">
                                    <input 
                                        type="number" 
                                        className="w-24 text-right text-xs border border-gray-500 rounded px-2 py-1 focus:ring-dck-orange focus:border-dck-orange"
                                        value={formData.outbound_logistics_cost || 0}
                                        onChange={e => handleInputChange('outbound_logistics_cost', parseInt(e.target.value))}
                                    />
                                    <span className="ml-1 text-xs text-gray-400">원</span>
                                </div>
                            </div>
                        </div>
                     </div>

                     {/* Grand Total */}
                     <div className="flex flex-col justify-center items-end border-l border-gray-400 pl-8">
                         <div className="text-xs font-bold text-gray-400 uppercase mb-1">Total Amount (VAT Excl.)</div>
                         <div className="text-2xl font-bold text-dck-orange tracking-tight mb-1">
                             {totalAmount.toLocaleString()} <span className="text-sm font-medium text-gray-500">KRW</span>
                         </div>
                         <div className="text-xs text-gray-400">
                             (물류비 제외, 순수 분석 비용)
                         </div>
                     </div>
                </div>
             </div>

             {/* 4. Memo & Remarks (Clean Card) */}
             <div className="bg-white rounded-xl shadow-sm border border-gray-400 p-6">
                 <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center">
                     <Tag size={16} className="mr-2 text-dck-orange" /> 비고 및 특이사항
                 </h3>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <div>
                         <label className="block text-xs font-medium text-gray-500 mb-1">내부 메모 (Memo)</label>
                         <textarea 
                           className="w-full text-xs border border-gray-500 rounded-lg p-3 h-20 resize-none focus:ring-dck-orange focus:border-dck-orange" 
                           placeholder="내부 확인용 메모..."
                           value={formData.memo || ''}
                           onChange={e => handleInputChange('memo', e.target.value)}
                         />
                     </div>
                     <div>
                         <label className="block text-xs font-medium text-gray-500 mb-1">성적서/견적서 기재사항 (Remarks)</label>
                         <textarea 
                           className="w-full text-xs border border-gray-500 rounded-lg p-3 h-20 resize-none focus:ring-dck-orange focus:border-dck-orange" 
                           placeholder="고객 요청에 의한 특이사항 기재..."
                           value={formData.remarks || ''}
                           onChange={e => handleInputChange('remarks', e.target.value)}
                         />
                     </div>
                 </div>
             </div>

          </div>

          {/* Footer Actions */}
          <div className="px-6 py-4 bg-white border-t border-gray-200 shrink-0 flex justify-between items-center z-10">
             <div className="flex space-x-2">
                {formData.request_no !== 'NEW-REQUEST' && (
                  <button onClick={() => onDelete(formData.request_id)} className="p-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="삭제">
                      <Trash2 size={20} />
                  </button>
                )}
             </div>
             <div className="flex space-x-3">
                <button onClick={onClose} className="px-6 py-2.5 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors">
                    취소
                </button>
                <button onClick={handleSave} className="px-8 py-2.5 bg-dck-orange text-white rounded-lg text-sm font-bold hover:bg-orange-600 shadow-md transition-all flex items-center">
                   <Save size={18} className="mr-2" /> 저장하기
                </button>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default RequestDetailPanel;
