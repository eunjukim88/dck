
import React, { useState } from 'react';
import { 
  FileText, FileCheck, Printer, History
} from 'lucide-react';
import { 
  MOCK_REQUESTS, MOCK_DOCUMENTS
} from '../store/mockData';
import { 
  ServiceRequest, RequestStatus, DocType, Document, DocumentStatus
} from '../types';
import { useToast } from '../components/ToastProvider';
import HistoryView from '../components/HistoryView';
import IssuanceView from '../components/IssuanceView';

// --- Types ---
type TabType = DocType | 'HISTORY';

// --- Main Component ---
const DocumentIssuance = () => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabType>(DocType.ESTIMATE);
  
  // Local Data State (initialized from Mocks)
  const [documents, setDocuments] = useState<Document[]>(MOCK_DOCUMENTS);
  const [requests, setRequests] = useState<ServiceRequest[]>(MOCK_REQUESTS);
  
  const tabs = [
    { id: DocType.ESTIMATE, label: '견적서 발행', icon: <FileText size={16} /> },
    { id: DocType.STATEMENT, label: '거래명세서 발행', icon: <FileCheck size={16} /> },
    { id: DocType.REPORT, label: '작업완료보고서 발행', icon: <Printer size={16} /> },
    { id: 'HISTORY', label: '문서함 (이력/재발행)', icon: <History size={16} /> },
  ];

  // Handler: Issue New Document
  const handleIssueDocument = (newDoc: Document, selectedReqIds: string[]) => {
    // 1. Add Document
    setDocuments(prev => [newDoc, ...prev]);
    
    // 2. Update Request Status
    setRequests(prev => prev.map(req => {
      if (selectedReqIds.includes(req.request_id)) {
        // If Estimate -> PENDING_ISSUE (Wait for work), If Statement/Report -> ISSUED
        const nextStatus = newDoc.doc_type === DocType.ESTIMATE 
          ? RequestStatus.RECEIVED // Status doesn't necessarily change on estimate, but let's keep it
          : RequestStatus.ISSUED; 
        return { ...req, status: nextStatus };
      }
      return req;
    }));

    addToast(`${newDoc.doc_no} 문서가 정상적으로 발행되었습니다.`, "success");
    setActiveTab('HISTORY');
  };

  // Handler: Update Document Status (Discard/Cancel)
  const handleStatusChange = (docId: string, status: DocumentStatus) => {
    setDocuments(prev => prev.map(d => d.document_id === docId ? { ...d, status } : d));
    const statusMsg = status === DocumentStatus.DISCARDED ? '폐기' : '상태 변경';
    addToast(`문서가 ${statusMsg} 처리되었습니다.`, "info");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">문서 발행 및 관리</h1>
          <p className="text-sm text-gray-500 mt-1">견적서, 거래명세서, 완료보고서를 발행하고 이력을 관리합니다.</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center transition-colors
                ${activeTab === tab.id
                  ? 'border-dck-orange text-dck-orange'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}
              `}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-lg shadow border border-gray-200 min-h-[600px] p-6">
        {activeTab === 'HISTORY' ? (
          <HistoryView 
            documents={documents} 
            onStatusChange={handleStatusChange} 
          />
        ) : (
          <IssuanceView 
            type={activeTab as DocType} 
            allRequests={requests} 
            onIssue={handleIssueDocument} 
          />
        )}
      </div>
    </div>
  );
};

export default DocumentIssuance;
