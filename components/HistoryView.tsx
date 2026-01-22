
import React, { useState } from 'react';
import { Search, Eye, Trash2 } from 'lucide-react';
import { Document, DocumentStatus, DocType } from '../types';
import Pagination from './Pagination';
import DocumentPreviewModal from './DocumentPreviewModal';

interface HistoryViewProps {
  documents: Document[];
  onStatusChange: (id: string, status: DocumentStatus) => void;
}

const HistoryView: React.FC<HistoryViewProps> = ({ documents, onStatusChange }) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [filterKeyword, setFilterKeyword] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Viewing state
  const [viewDoc, setViewDoc] = useState<Document | null>(null);

  const filteredDocs = documents.filter(d => {
    if (filterType !== 'ALL' && d.doc_type !== filterType) return false;
    const searchStr = `${d.doc_no} ${d.company_name} ${d.created_by}`.toLowerCase();
    if (filterKeyword && !searchStr.includes(filterKeyword.toLowerCase())) return false;
    return true;
  });

  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentDocs = filteredDocs.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredDocs.length / itemsPerPage);

  const handleOpenView = (doc: Document) => {
     // Re-construct mock lines for preview since we don't persist lines in this mock
     // In real app, fetch lines from API
     setViewDoc(doc);
  };

  const getStatusBadge = (status: DocumentStatus) => {
     switch(status) {
        case DocumentStatus.ISSUED: return <span className="bg-green-100 text-green-700 px-2 py-0.5 rounded-full text-xs font-bold">발행완료</span>;
        case DocumentStatus.DISCARDED: return <span className="bg-red-100 text-red-700 px-2 py-0.5 rounded-full text-xs font-bold">폐기됨</span>;
        case DocumentStatus.REPLACED: return <span className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full text-xs font-bold">재발행됨</span>;
        default: return null;
     }
  };

  return (
     <div className="space-y-4">
        {/* Filters */}
        <div className="flex flex-col md:flex-row justify-between gap-4 bg-gray-50 p-4 rounded-lg border border-gray-200">
           <div className="flex space-x-2">
              <select 
                className="border border-gray-400 bg-white rounded text-sm px-3 py-2 focus:ring-dck-orange focus:border-dck-orange"
                value={filterType}
                onChange={e => setFilterType(e.target.value)}
              >
                 <option value="ALL">전체 문서</option>
                 <option value={DocType.ESTIMATE}>견적서</option>
                 <option value={DocType.STATEMENT}>거래명세서</option>
                 <option value={DocType.REPORT}>완료보고서</option>
              </select>
              <div className="relative">
                 <input 
                   type="text" 
                   className="pl-8 pr-3 py-2 border border-gray-400 rounded text-sm w-64 focus:ring-dck-orange focus:border-dck-orange" 
                   placeholder="문서번호, 거래처명 검색"
                   value={filterKeyword}
                   onChange={e => setFilterKeyword(e.target.value)}
                 />
                 <Search size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
              </div>
           </div>
        </div>

        {/* List */}
        <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
           <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                 <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">발행일</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">문서번호</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">종류</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">거래처</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">합계금액</th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">상태</th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">관리</th>
                 </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                 {currentDocs.length > 0 ? currentDocs.map(doc => (
                    <tr key={doc.document_id} className="hover:bg-gray-50">
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{doc.issue_date}</td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">{doc.doc_no}</td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-medium">
                          {doc.doc_type === DocType.ESTIMATE ? '견적서' : doc.doc_type === DocType.STATEMENT ? '거래명세서' : '완료보고서'}
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{doc.company_name}</td>
                       <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-bold text-gray-900">{doc.total_amount.toLocaleString()}</td>
                       <td className="px-6 py-4 whitespace-nowrap text-center">
                          {getStatusBadge(doc.status)}
                       </td>
                       <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                          <div className="flex justify-center space-x-2">
                             <button onClick={() => handleOpenView(doc)} className="text-gray-400 hover:text-blue-600 transition-colors" title="보기/인쇄">
                                <Eye size={18} />
                             </button>
                             {doc.status === DocumentStatus.ISSUED && (
                                <button onClick={() => {
                                   if(window.confirm('문서를 폐기하시겠습니까? (복구 불가)')) onStatusChange(doc.document_id, DocumentStatus.DISCARDED);
                                }} className="text-gray-400 hover:text-red-600 transition-colors" title="폐기">
                                   <Trash2 size={18} />
                                </button>
                             )}
                          </div>
                       </td>
                    </tr>
                 )) : (
                    <tr><td colSpan={7} className="px-6 py-12 text-center text-gray-500">발행된 문서 내역이 없습니다.</td></tr>
                 )}
              </tbody>
           </table>
        </div>
        
        <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={setCurrentPage} />

        {/* View Modal (Using Preview Component in Read-Only Mode) */}
        {viewDoc && (
           <DocumentPreviewModal 
              doc={viewDoc} 
              // Mocking lines for history view - in real app, these would come from the doc object or API
              lines={[
                  { no: 1, itemName: 'SEM Analysis', spec: 'Surface 50k', unit: 'EA', qty: 1, price: viewDoc.total_supply_amount, amount: viewDoc.total_supply_amount, note: 'History View Mock' }
              ]}
              onClose={() => setViewDoc(null)} 
              readonly={true}
           />
        )}
     </div>
  );
};

export default HistoryView;
