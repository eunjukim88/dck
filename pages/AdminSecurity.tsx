
import React, { useState } from 'react';
import { 
  Users, Activity, Settings, Building
} from 'lucide-react';
import UserManagement from '../components/admin/UserManagement';
import CompanyInfoManagement from '../components/admin/CompanyInfoManagement';
import SecurityLogs from '../components/admin/SecurityLogs';
import SystemPolicy from '../components/admin/SystemPolicy';

// --- Tab Configuration ---
const TABS = [
  { id: 'USERS', label: '사용자 및 권한 관리', icon: <Users size={16} /> },
  { id: 'COMPANY_INFO', label: '회사 정보 관리', icon: <Building size={16} /> },
  { id: 'LOGS', label: '보안 및 감사 로그', icon: <Activity size={16} /> },
  { id: 'SYSTEM', label: '시스템 운영 정책', icon: <Settings size={16} /> },
];

const AdminSecurity = () => {
  const [activeTab, setActiveTab] = useState('USERS');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">관리자/보안</h1>
          <p className="text-sm text-gray-500 mt-1">사용자 권한, 시스템 정책, 회사 기본 정보 및 보안 감사 로그를 관리합니다.</p>
        </div>
      </div>

      {/* Tabs */}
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

      {/* Content Area */}
      <div className="bg-white rounded-lg shadow border border-gray-200 min-h-[600px] p-6">
        {activeTab === 'USERS' && <UserManagement />}
        {activeTab === 'COMPANY_INFO' && <CompanyInfoManagement />}
        {activeTab === 'LOGS' && <SecurityLogs />}
        {activeTab === 'SYSTEM' && <SystemPolicy />}
      </div>
    </div>
  );
};

export default AdminSecurity;
