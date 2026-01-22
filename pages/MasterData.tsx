
import React, { useState } from 'react';
import { 
  Building2, ShoppingBag, FileText
} from 'lucide-react';
import PartnerManagement from '../components/master/PartnerManagement';
import ItemManagement from '../components/master/ItemManagement';
import TemplateManagement from '../components/master/TemplateManagement';

const TABS = [
  { id: 'PARTNERS', label: '거래처/고객 관리', icon: <Building2 size={16} /> },
  { id: 'ITEMS', label: '단가/품목 관리', icon: <ShoppingBag size={16} /> },
  { id: 'TEMPLATES', label: '템플릿/문구 관리', icon: <FileText size={16} /> },
];

const MasterData = () => {
  const [activeTab, setActiveTab] = useState('PARTNERS');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">기준정보 관리</h1>
          <p className="text-sm text-gray-500 mt-1">거래처, 품목단가, 문서 템플릿 등 시스템 기초 데이터를 관리합니다.</p>
        </div>
      </div>

      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`
                whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center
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

      <div className="bg-white rounded-lg shadow border border-gray-200 min-h-[600px] p-6">
        {activeTab === 'PARTNERS' && <PartnerManagement />}
        {activeTab === 'ITEMS' && <ItemManagement />}
        {activeTab === 'TEMPLATES' && <TemplateManagement />}
      </div>
    </div>
  );
};

export default MasterData;
