
import React from 'react';
import { Search, Calendar, X } from 'lucide-react';

interface RequestFiltersProps {
  keyword: string;
  setKeyword: (val: string) => void;
  
  // Date Filters
  dateField: string;
  setDateField: (val: string) => void;
  startDate: string;
  setStartDate: (val: string) => void;
  endDate: string;
  setEndDate: (val: string) => void;
}

const DATE_FIELDS = [
  { value: 'received_date', label: '의뢰일' },
  { value: 'sample_received_date', label: '시료수령' },
  { value: 'start_date', label: '시작일' },
  { value: 'due_date', label: '납기일' },
  { value: 'completed_date', label: '완료일' },
  { value: 'estimate_date', label: '견적일' },
  { value: 'tax_invoice_date', label: '계산서일' },
];

const RequestFilters: React.FC<RequestFiltersProps> = ({ 
  keyword, setKeyword,
  dateField, setDateField, startDate, setStartDate, endDate, setEndDate
}) => {
  return (
    <div className="flex flex-col xl:flex-row gap-3 mb-4">
      {/* 1. Keyword Search */}
      <div className="relative flex-1 min-w-[250px]">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input 
          type="text" 
          placeholder="접수번호, 업체명, 담당자, 분석명 검색..." 
          className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-400 rounded-lg text-sm text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-dck-orange focus:border-transparent shadow-sm transition-shadow"
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
        />
      </div>
      
      {/* 2. Date Range Filter (Merged Design) */}
      <div className="flex items-center bg-white border border-gray-400 rounded-lg shadow-sm overflow-hidden focus-within:ring-2 focus-within:ring-dck-orange focus-within:border-transparent transition-shadow">
          <div className="bg-gray-50 border-r border-gray-300 px-3 py-2.5 flex items-center h-full">
             <Calendar size={16} className="text-gray-500 mr-2" />
             <select
               className="bg-transparent text-sm font-bold text-gray-700 focus:outline-none cursor-pointer"
               value={dateField}
               onChange={(e) => setDateField(e.target.value)}
             >
               {DATE_FIELDS.map(f => <option key={f.value} value={f.value}>{f.label}</option>)}
             </select>
          </div>
          <div className="flex items-center px-2 py-1">
             <input 
               type="date" 
               className="text-sm text-gray-600 focus:outline-none font-medium bg-transparent px-1 h-full"
               value={startDate}
               onChange={(e) => setStartDate(e.target.value)}
             />
             <span className="text-gray-400 mx-1">~</span>
             <input 
               type="date" 
               className="text-sm text-gray-600 focus:outline-none font-medium bg-transparent px-1 h-full"
               value={endDate}
               onChange={(e) => setEndDate(e.target.value)}
             />
          </div>
          {(startDate || endDate) && (
             <button 
               onClick={() => { setStartDate(''); setEndDate(''); }}
               className="pr-3 pl-1 text-gray-400 hover:text-red-500 transition-colors flex items-center h-full"
               title="날짜 필터 초기화"
             >
               <X size={16} />
             </button>
          )}
      </div>
    </div>
  );
};

export default RequestFilters;
