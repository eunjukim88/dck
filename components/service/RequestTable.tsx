
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, ArrowUp, ArrowDown, Filter, Check, XCircle, Tag } from 'lucide-react';
import { ServiceRequest, ServiceRequestLine, Company, Contact, ItemType } from '../../types';
import Pagination from '../Pagination';
import RequestStatusBadge from './RequestStatusBadge';

interface RequestTableProps {
  requests: ServiceRequest[]; // Full list after global search
  allLines: ServiceRequestLine[];
  companies: Company[];
  contacts: Contact[];
  onRowClick: (req: ServiceRequest) => void;
}

// Helper: Format Number
const fmt = (n?: number) => n?.toLocaleString() || '0';

// Define Processed Data Type (Merge Request + Computed Columns)
type ProcessedRequest = ServiceRequest & {
  mainItemName: string;
  mainItemUnit: string;
  mainItemPrice: number;
  mainItemQty: number;
  mainItemAmount: number;
  displayCompany: string;
  displayContact: string;
};

// --- Header Cell Component for Sort/Filter ---
interface HeaderCellProps {
  label: string;
  columnKey: keyof ProcessedRequest;
  sortable?: boolean;
  filterable?: boolean;
  width?: string;
  className?: string;
  
  // Context Props
  currentSort: { key: string; direction: 'asc' | 'desc' } | null;
  onSort: (key: keyof ProcessedRequest) => void;
  filters: Record<string, string[]>;
  onFilter: (key: string, values: string[]) => void;
  uniqueValues: string[]; // For filter dropdown
}

const HeaderCell: React.FC<HeaderCellProps> = ({
  label, columnKey, sortable, filterable, width, className,
  currentSort, onSort, filters, onFilter, uniqueValues
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [tempSelected, setTempSelected] = useState<Set<string>>(new Set(filters[columnKey] || []));
  const filterRef = useRef<HTMLDivElement>(null);

  // Sync temp selection when menu opens
  useEffect(() => {
    if (isFilterOpen) {
      setTempSelected(new Set(filters[columnKey] || []));
    }
  }, [isFilterOpen, filters, columnKey]);

  // Click Outside to close filter
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterOpen(false);
      }
    };
    if (isFilterOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isFilterOpen]);

  const handleSort = () => {
    if (sortable) onSort(columnKey);
  };

  const toggleFilterValue = (val: string) => {
    const next = new Set(tempSelected);
    if (next.has(val)) next.delete(val);
    else next.add(val);
    setTempSelected(next);
  };

  const applyFilter = () => {
    onFilter(columnKey as string, Array.from(tempSelected));
    setIsFilterOpen(false);
  };

  const clearFilter = () => {
    onFilter(columnKey as string, []);
    setIsFilterOpen(false);
  };

  const isFiltered = filters[columnKey] && filters[columnKey].length > 0;
  const sortDir = currentSort?.key === columnKey ? currentSort.direction : null;

  return (
    <th className={`${className || ''} ${width || ''} relative select-none group`}>
      <div className="flex items-center justify-between h-full">
        <div 
          className={`flex items-center gap-1 cursor-pointer flex-1 h-full ${sortable ? 'hover:bg-black/5' : ''} px-2 -mx-2 transition-colors`}
          onClick={handleSort}
        >
          <span>{label}</span>
          <div className="flex flex-col text-gray-400 w-3">
            {sortDir === 'asc' && <ArrowUp size={12} className="text-dck-orange font-bold" />}
            {sortDir === 'desc' && <ArrowDown size={12} className="text-dck-orange font-bold" />}
          </div>
        </div>

        {filterable && (
          <div className="relative ml-1" ref={filterRef}>
            <button 
              onClick={(e) => { e.stopPropagation(); setIsFilterOpen(!isFilterOpen); }}
              className={`p-1 rounded hover:bg-slate-200 transition-colors ${isFiltered ? 'text-dck-orange bg-orange-100' : 'text-gray-400 opacity-0 group-hover:opacity-100'}`}
            >
              <Filter size={12} fill={isFiltered ? "currentColor" : "none"} />
            </button>

            {isFilterOpen && (
              <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-[60] text-left font-normal animate-in fade-in zoom-in-95 duration-100">
                <div className="p-3 border-b border-gray-100 bg-gray-50 rounded-t-lg flex justify-between items-center">
                  <span className="text-xs font-bold text-gray-700">필터: {label}</span>
                  {isFiltered && (
                    <button onClick={clearFilter} className="text-[10px] text-red-500 hover:underline flex items-center">
                      <XCircle size={10} className="mr-1"/> 초기화
                    </button>
                  )}
                </div>
                <div className="max-h-48 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                  {uniqueValues.map(val => (
                    <label key={val} className="flex items-center px-2 py-1.5 hover:bg-gray-50 rounded cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="rounded border-gray-300 text-dck-orange focus:ring-dck-orange mr-2 h-4 w-4"
                        checked={tempSelected.has(val)}
                        onChange={() => toggleFilterValue(val)}
                      />
                      <span className="text-xs text-gray-700 truncate" title={val}>{val || '(빈 값)'}</span>
                    </label>
                  ))}
                  {uniqueValues.length === 0 && <div className="text-xs text-gray-400 text-center py-2">데이터 없음</div>}
                </div>
                <div className="p-2 border-t border-gray-100 bg-gray-50 rounded-b-lg flex justify-end">
                  <button 
                    onClick={applyFilter}
                    className="px-3 py-1.5 bg-slate-800 text-white text-xs rounded hover:bg-slate-700 font-medium"
                  >
                    적용하기
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </th>
  );
};


const RequestTable: React.FC<RequestTableProps> = ({ 
  requests, allLines, companies, contacts, onRowClick 
}) => {
  // 1. Data Processing: Merge necessary info for sorting/filtering
  const processedData = useMemo<ProcessedRequest[]>(() => {
    return requests.map(req => {
      // Find Lines
      const reqLines = allLines.filter(l => l.request_id === req.request_id);
      const main = reqLines.find(l => l.line_type === ItemType.MAIN) || reqLines[0];
      const otherCount = Math.max(0, reqLines.length - 1);
      
      const company = companies.find(c => c.company_id === req.company_id);
      const contact = contacts.find(c => c.contact_id === req.contact_id);

      return {
        ...req,
        displayCompany: req.company_name || company?.company_name || '',
        displayContact: req.contact_name || contact?.name || '',
        mainItemName: (main?.item_name_snapshot || '-') + (otherCount > 0 ? ` 외 ${otherCount}건` : ''),
        mainItemUnit: main?.unit_snapshot || '',
        mainItemPrice: main?.unit_price_applied || 0,
        mainItemQty: main?.qty || 0,
        mainItemAmount: main?.amount || 0
      };
    });
  }, [requests, allLines, companies, contacts]);

  // 2. State for Sort, Filter, Pagination
  const [sortConfig, setSortConfig] = useState<{ key: keyof ProcessedRequest; direction: 'asc' | 'desc' } | null>(null);
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  // 3. Handlers
  const handleSort = (key: keyof ProcessedRequest) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleFilter = (key: string, values: string[]) => {
    setFilters(prev => {
      const next = { ...prev };
      if (values.length === 0) delete next[key];
      else next[key] = values;
      return next;
    });
    setCurrentPage(1); // Reset page on filter
  };

  // 4. Derived Data (Filter -> Sort)
  const filteredSortedData = useMemo(() => {
    let data = [...processedData];

    // Apply Filters
    Object.keys(filters).forEach(key => {
      const selected = filters[key];
      if (selected.length > 0) {
        data = data.filter(item => {
          const itemVal = String(item[key as keyof ProcessedRequest] || '');
          return selected.includes(itemVal);
        });
      }
    });

    // Apply Sort
    if (sortConfig) {
      data.sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (aVal === bVal) return 0;
        if (aVal === null || aVal === undefined) return 1;
        if (bVal === null || bVal === undefined) return -1;

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
        } else {
          return sortConfig.direction === 'asc' 
            ? String(aVal).localeCompare(String(bVal))
            : String(bVal).localeCompare(String(aVal));
        }
      });
    } else {
        // Default Sort: No Seq desc (Latest first)
        data.sort((a, b) => b.no_seq - a.no_seq);
    }

    return data;
  }, [processedData, filters, sortConfig]);

  // 5. Pagination Logic
  const totalPages = Math.ceil(filteredSortedData.length / itemsPerPage);
  const currentItems = filteredSortedData.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Helper to get unique values for filters
  const getUniqueValues = (key: keyof ProcessedRequest): string[] => {
    const values = new Set(processedData.map(item => String(item[key] || '')));
    return Array.from(values).sort();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex-1 overflow-hidden flex flex-col min-h-[600px]">
        <div className="overflow-x-auto flex-1 custom-scrollbar">
          <table className="min-w-max border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-20 shadow-sm">
              <tr>
                {/* Fixed Column Group: Status & ID */}
                <HeaderCell 
                  label="상태" columnKey="status" width="w-24" className="sticky left-0 bg-slate-50 z-30 px-3 py-3 text-center text-xs font-bold text-gray-600 border-r border-slate-200"
                  sortable filterable uniqueValues={getUniqueValues('status')}
                  currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter}
                />
                <HeaderCell 
                  label="접수번호" columnKey="request_no" width="w-32" className="sticky left-24 bg-slate-50 z-30 px-3 py-3 text-center text-xs font-bold text-gray-600 border-r border-slate-200 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.1)]"
                  sortable 
                  currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]}
                />
                
                {/* Schedule Group */}
                <HeaderCell label="의뢰일" columnKey="received_date" sortable className="px-3 py-3 text-center text-xs font-bold text-blue-700 bg-blue-50/30 border-r border-blue-100" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="시료수령" columnKey="sample_received_date" sortable className="px-3 py-3 text-center text-xs font-bold text-blue-700 bg-blue-50/30 border-r border-blue-100" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="시작일" columnKey="start_date" sortable className="px-3 py-3 text-center text-xs font-bold text-blue-700 bg-blue-50/30 border-r border-blue-100" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="납기일" columnKey="due_date" sortable className="px-3 py-3 text-center text-xs font-bold text-blue-700 bg-blue-50/30 border-r border-blue-100" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="완료일" columnKey="completed_date" sortable className="px-3 py-3 text-center text-xs font-bold text-blue-700 bg-blue-50/30 border-r border-slate-200" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />

                {/* Customer Group */}
                <HeaderCell label="업체명" columnKey="displayCompany" sortable filterable uniqueValues={getUniqueValues('displayCompany')} className="px-4 py-3 text-left text-xs font-bold text-gray-600 border-r border-slate-200" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} />
                <HeaderCell label="의뢰자" columnKey="displayContact" sortable filterable uniqueValues={getUniqueValues('displayContact')} className="px-3 py-3 text-left text-xs font-bold text-gray-600 border-r border-slate-200" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} />
                <HeaderCell label="담당자(당사)" columnKey="manager_name" sortable filterable uniqueValues={getUniqueValues('manager_name')} className="px-3 py-3 text-left text-xs font-bold text-gray-600 border-r border-slate-200" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} />

                {/* Analysis Info Group - Split Columns */}
                <HeaderCell label="분석명" columnKey="analysis_title" sortable className="px-4 py-3 text-left text-xs font-bold text-gray-600 border-r border-slate-200 min-w-[180px]" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="품목명" columnKey="mainItemName" sortable className="px-4 py-3 text-left text-xs font-bold text-gray-600 border-r border-slate-200 min-w-[140px]" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />

                <HeaderCell label="시료수" columnKey="sample_count_execution" sortable className="px-3 py-3 text-center text-xs font-bold text-gray-600 border-r border-slate-200" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                
                {/* Financial Group */}
                <HeaderCell label="단가" columnKey="mainItemPrice" sortable className="px-3 py-3 text-right text-xs font-bold text-orange-700 bg-orange-50/30 border-r border-orange-100" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="수량" columnKey="mainItemQty" sortable className="px-2 py-3 text-center text-xs font-bold text-orange-700 bg-orange-50/30 border-r border-orange-100" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="분석금액" columnKey="mainItemAmount" sortable className="px-3 py-3 text-right text-xs font-bold text-orange-700 bg-orange-50/30 border-r border-orange-100" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="합계금액" columnKey="total_amount" sortable className="px-3 py-3 text-right text-xs font-bold text-orange-700 bg-orange-50/30 border-r border-slate-200" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />

                {/* Docs Group */}
                <HeaderCell label="견적서" columnKey="estimate_date" sortable className="px-3 py-3 text-center text-xs font-bold text-green-700 bg-green-50/30 border-r border-green-100" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="명세서" columnKey="statement_date" sortable className="px-3 py-3 text-center text-xs font-bold text-green-700 bg-green-50/30 border-r border-green-100" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />
                <HeaderCell label="계산서" columnKey="tax_invoice_date" sortable className="px-3 py-3 text-center text-xs font-bold text-green-700 bg-green-50/30 border-r border-slate-200" currentSort={sortConfig} onSort={handleSort} filters={filters} onFilter={handleFilter} uniqueValues={[]} />

                {/* Logistics & Misc */}
                <th className="px-3 py-3 text-right text-xs font-bold text-gray-500 border-r border-slate-200">입고비</th>
                <th className="px-3 py-3 text-right text-xs font-bold text-gray-500 border-r border-slate-200">출고비</th>
                <th className="px-3 py-3 text-center text-xs font-bold text-gray-500 border-r border-slate-200">반출번호</th>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 min-w-[150px]">비고/특이사항</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {currentItems.length > 0 ? currentItems.map(req => {
                return (
                  <tr 
                    key={req.request_id} 
                    onClick={() => onRowClick(req)}
                    className="group hover:bg-orange-50/50 transition-colors cursor-pointer text-xs text-gray-700"
                  >
                    {/* Fixed Columns */}
                    <td className="sticky left-0 bg-white group-hover:bg-orange-50/50 px-2 py-3 text-center border-r border-slate-200">
                      <RequestStatusBadge status={req.status} />
                    </td>
                    <td className="sticky left-24 bg-white group-hover:bg-orange-50/50 px-3 py-3 text-center font-mono font-medium text-slate-600 border-r border-slate-200 shadow-[4px_0_8px_-4px_rgba(0,0,0,0.1)]">
                      {req.request_no}
                    </td>

                    {/* Dates */}
                    <td className="px-3 py-3 text-center border-r border-slate-100">{req.received_date}</td>
                    <td className="px-3 py-3 text-center border-r border-slate-100">{req.sample_received_date}</td>
                    <td className="px-3 py-3 text-center border-r border-slate-100">{req.start_date || '-'}</td>
                    <td className="px-3 py-3 text-center font-medium text-red-600 border-r border-slate-100">{req.due_date || '-'}</td>
                    <td className="px-3 py-3 text-center font-bold text-slate-800 border-r border-slate-200">{req.completed_date || '-'}</td>

                    {/* Customer */}
                    <td className="px-4 py-3 border-r border-slate-100 font-medium">{req.displayCompany}</td>
                    <td className="px-3 py-3 border-r border-slate-100">{req.displayContact}</td>
                    <td className="px-3 py-3 border-r border-slate-200">{req.manager_name || req.created_by}</td>

                    {/* Analysis Info - Split Columns */}
                    <td className="px-4 py-3 border-r border-slate-100">
                      <div className="font-bold text-slate-800 text-sm truncate max-w-[200px]" title={req.analysis_title}>{req.analysis_title}</div>
                    </td>
                    <td className="px-4 py-3 border-r border-slate-200">
                       <span className="text-xs text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 inline-flex items-center gap-1 max-w-[150px]" title={req.mainItemName}>
                         <Tag size={10} className="text-dck-orange shrink-0" />
                         <span className="truncate">{req.mainItemName}</span>
                       </span>
                    </td>

                    <td className="px-3 py-3 text-center border-r border-slate-200">
                       {req.sample_count_execution} / <span className="text-gray-400">{req.sample_count_total}</span>
                    </td>

                    {/* Financials */}
                    <td className="px-3 py-3 text-right font-mono border-r border-slate-100">{fmt(req.mainItemPrice)}</td>
                    <td className="px-2 py-3 text-center border-r border-slate-100">{req.mainItemQty}</td>
                    <td className="px-3 py-3 text-right font-mono border-r border-slate-100">{fmt(req.mainItemAmount)}</td>
                    <td className="px-3 py-3 text-right font-mono font-bold text-dck-orange border-r border-slate-200">{fmt(req.total_amount)}</td>

                    {/* Docs */}
                    <td className="px-3 py-3 text-center text-[10px] border-r border-slate-100">{req.estimate_date || '-'}</td>
                    <td className="px-3 py-3 text-center text-[10px] border-r border-slate-100">{req.statement_date || '-'}</td>
                    <td className="px-3 py-3 text-center text-[10px] border-r border-slate-200">{req.tax_invoice_date || '-'}</td>

                    {/* Logistics & Misc */}
                    <td className="px-3 py-3 text-right font-mono text-[10px] border-r border-slate-100">{fmt(req.inbound_logistics_cost)}</td>
                    <td className="px-3 py-3 text-right font-mono text-[10px] border-r border-slate-100">{fmt(req.outbound_logistics_cost)}</td>
                    <td className="px-3 py-3 text-center text-[10px] border-r border-slate-100">{req.return_no || '-'}</td>
                    <td className="px-4 py-3 text-left text-[10px] text-gray-500 truncate max-w-[200px]" title={req.memo || req.remarks}>
                        {req.memo} {req.remarks ? `/ ${req.remarks}` : ''}
                    </td>
                  </tr>
                );
              }) : (
                <tr>
                  <td colSpan={24} className="px-6 py-24 text-center text-gray-400">
                    <div className="flex flex-col items-center">
                        <Search size={48} className="text-gray-200 mb-4"/>
                        <p>검색 결과가 없습니다.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />
      </div>
  );
};

export default RequestTable;
