
import React, { useState } from 'react';
import { AccessLog, AuditLog } from '../../types';
import { MOCK_ACCESS_LOGS, MOCK_AUDIT_LOGS } from '../../store/mockData';

const SecurityLogs = () => {
  const [logType, setLogType] = useState<'ACCESS' | 'AUDIT'>('ACCESS');
  const [accessLogs] = useState<AccessLog[]>(MOCK_ACCESS_LOGS);
  const [auditLogs] = useState<AuditLog[]>(MOCK_AUDIT_LOGS);

  return (
    <div className="space-y-4">
      <div className="flex space-x-4 border-b border-gray-100 pb-2">
        <button 
          onClick={() => setLogType('ACCESS')}
          className={`pb-2 text-sm font-medium ${logType === 'ACCESS' ? 'text-dck-orange border-b-2 border-dck-orange' : 'text-gray-500'}`}
        >
          접속(로그인) 이력
        </button>
        <button 
          onClick={() => setLogType('AUDIT')}
          className={`pb-2 text-sm font-medium ${logType === 'AUDIT' ? 'text-dck-orange border-b-2 border-dck-orange' : 'text-gray-500'}`}
        >
          데이터 변경 감사(Audit) 로그
        </button>
      </div>

      {logType === 'ACCESS' ? (
        <div className="overflow-x-auto border border-gray-200 rounded-md">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">일시</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">사용자</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">IP 주소</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">활동(Action)</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">상세</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {accessLogs.map(log => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 text-sm text-gray-500">{log.timestamp}</td>
                  <td className="px-6 py-3 text-sm text-gray-900 font-medium">{log.user_name} ({log.user_id})</td>
                  <td className="px-6 py-3 text-sm text-gray-500">{log.ip_address}</td>
                  <td className="px-6 py-3 text-sm">
                    <span className={`
                      px-2 py-0.5 rounded text-xs font-bold
                      ${log.action === 'LOGIN' ? 'bg-blue-100 text-blue-700' : 
                        log.action === 'LOGIN_FAIL' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}
                    `}>
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm text-gray-400">{log.details || '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="overflow-x-auto border border-gray-200 rounded-md">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">일시</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">사용자</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">대상</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">유형</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">변경 내용 Summary</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {auditLogs.map(log => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-3 text-sm text-gray-500">{log.timestamp}</td>
                  <td className="px-6 py-3 text-sm text-gray-900 font-medium">{log.user_name} ({log.user_id})</td>
                  <td className="px-6 py-3 text-sm text-gray-600">{log.target_type} ({log.target_id})</td>
                  <td className="px-6 py-3 text-sm font-bold text-gray-700">{log.action_type}</td>
                  <td className="px-6 py-3 text-sm text-gray-800">{log.change_summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default SecurityLogs;
