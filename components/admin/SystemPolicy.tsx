
import React, { useState } from 'react';
import { AlertTriangle, Shield, Lock, FileText } from 'lucide-react';
import { SystemConfig } from '../../types';
import { MOCK_SYSTEM_CONFIG } from '../../store/mockData';

const SystemPolicy = () => {
  const [config, setConfig] = useState<SystemConfig>(MOCK_SYSTEM_CONFIG);

  const handleUpdate = (field: keyof SystemConfig, value: any) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="max-w-3xl">
      <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-md mb-6 flex items-start">
        <AlertTriangle className="text-yellow-600 mr-3 flex-shrink-0" size={24} />
        <div>
          <h4 className="font-bold text-yellow-800 text-sm">운영 정책 경고</h4>
          <p className="text-sm text-yellow-700 mt-1">
            이 설정은 시스템 전체 보안 및 데이터 무결성에 영향을 미칩니다. 변경 전 내부 승인을 득하시기 바랍니다.
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Network Security */}
        <div className="bg-white p-4 border border-gray-200 rounded-md shadow-sm">
          <h4 className="font-bold text-gray-800 border-b pb-2 mb-4 flex items-center">
            <Shield size={16} className="mr-2" /> 네트워크 및 접근 보안
          </h4>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700">IP 접속 제한 활성화</label>
                <p className="text-xs text-gray-500">사내망 IP 대역에서만 접속을 허용합니다.</p>
              </div>
              <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out rounded-full cursor-pointer">
                <input 
                  type="checkbox" 
                  className="absolute w-6 h-6 opacity-0 z-10 cursor-pointer" 
                  checked={config.allow_ip_restriction}
                  onChange={(e) => handleUpdate('allow_ip_restriction', e.target.checked)}
                />
                <span className={`block w-12 h-6 rounded-full transition-colors duration-200 ${config.allow_ip_restriction ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                <span className={`absolute left-0 top-0 bg-white w-6 h-6 rounded-full shadow transform transition-transform duration-200 ${config.allow_ip_restriction ? 'translate-x-6' : 'translate-x-0'}`}></span>
              </div>
            </div>
            
            {config.allow_ip_restriction && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">허용 IP 대역 (CIDR)</label>
                <input 
                  type="text" 
                  className="w-full border-gray-300 rounded text-sm p-2 bg-gray-50" 
                  value={config.allowed_ip_ranges}
                  onChange={(e) => handleUpdate('allowed_ip_ranges', e.target.value)}
                  placeholder="e.g. 192.168.0.0/24" 
                />
              </div>
            )}
          </div>
        </div>

        {/* Account Policy */}
        <div className="bg-white p-4 border border-gray-200 rounded-md shadow-sm">
           <h4 className="font-bold text-gray-800 border-b pb-2 mb-4 flex items-center">
            <Lock size={16} className="mr-2" /> 계정 및 세션 정책
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">세션 만료 시간 (분)</label>
              <input 
                type="number" 
                className="w-full border-gray-300 rounded text-sm p-2" 
                value={config.session_timeout_minutes}
                onChange={(e) => handleUpdate('session_timeout_minutes', parseInt(e.target.value))}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">비밀번호 만료 주기 (일)</label>
              <input 
                type="number" 
                className="w-full border-gray-300 rounded text-sm p-2" 
                value={config.password_expiry_days}
                onChange={(e) => handleUpdate('password_expiry_days', parseInt(e.target.value))}
              />
            </div>
          </div>
        </div>

        {/* Data Integrity */}
        <div className="bg-white p-4 border border-gray-200 rounded-md shadow-sm">
           <h4 className="font-bold text-gray-800 border-b pb-2 mb-4 flex items-center">
            <FileText size={16} className="mr-2" /> 데이터 무결성 정책
          </h4>
          <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700">정산 확정 건 잠금 (Lock)</label>
                <p className="text-xs text-gray-500">
                  완료 처리 후 정산(Billing) 확정된 건은 수정할 수 없으며, <br/>
                  수정을 위해서는 관리자 권한으로 '확정 취소' 프로세스를 거쳐야 합니다.
                </p>
              </div>
              <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out rounded-full cursor-pointer">
                <input 
                  type="checkbox" 
                  className="absolute w-6 h-6 opacity-0 z-10 cursor-pointer" 
                  checked={config.lock_settled_items}
                  onChange={(e) => handleUpdate('lock_settled_items', e.target.checked)}
                />
                <span className={`block w-12 h-6 rounded-full transition-colors duration-200 ${config.lock_settled_items ? 'bg-green-500' : 'bg-gray-300'}`}></span>
                <span className={`absolute left-0 top-0 bg-white w-6 h-6 rounded-full shadow transform transition-transform duration-200 ${config.lock_settled_items ? 'translate-x-6' : 'translate-x-0'}`}></span>
              </div>
            </div>
        </div>

        <div className="flex justify-end pt-4">
          <button 
            onClick={() => alert("시스템 정책이 저장되었습니다.")}
            className="px-6 py-2 bg-slate-900 text-white font-medium rounded hover:bg-slate-800"
          >
            정책 저장 적용
          </button>
        </div>
      </div>
    </div>
  );
};

export default SystemPolicy;
