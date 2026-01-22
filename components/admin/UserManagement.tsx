
import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { User, UserRole } from '../../types';
import { MOCK_USERS } from '../../store/mockData';

const UserManagement = () => {
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleRoleChange = (userId: string, newRole: UserRole) => {
    setUsers(prev => prev.map(u => u.user_id === userId ? { ...u, role: newRole } : u));
    setEditingId(null);
  };

  const toggleActive = (userId: string) => {
    setUsers(prev => prev.map(u => u.user_id === userId ? { ...u, is_active: !u.is_active } : u));
  };

  const handleResetPassword = (userId: string) => {
    alert(`사용자(ID: ${userId})의 비밀번호가 초기화 되었습니다. \n임시 비밀번호: dck1234!`);
  };

  const roleColors = {
    [UserRole.ADMIN]: 'bg-purple-100 text-purple-800',
    [UserRole.MANAGER]: 'bg-blue-100 text-blue-800',
    [UserRole.OPERATOR]: 'bg-green-100 text-green-800',
    [UserRole.VIEWER]: 'bg-gray-100 text-gray-800',
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-lg text-gray-800">사용자 계정 목록</h3>
        <button 
          onClick={() => alert("신규 사용자 등록 기능은 데모에서 제한됩니다.")} 
          className="px-4 py-2 bg-dck-orange text-white rounded text-sm hover:bg-orange-600"
        >
          사용자 등록
        </button>
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-md">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">사용자명(ID)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">이름 / 부서</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">역할(권한)</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">상태</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">최근 접속</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">관리</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.map(user => (
              <tr key={user.user_id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {user.username}
                  <div className="text-xs text-gray-400">{user.email}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                  {user.name}
                  <div className="text-xs text-gray-500">{user.department}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  {editingId === user.user_id ? (
                    <select 
                      className="text-sm border-gray-300 rounded p-1"
                      value={user.role}
                      onChange={(e) => handleRoleChange(user.user_id, e.target.value as UserRole)}
                      onBlur={() => setEditingId(null)}
                      autoFocus
                    >
                      {Object.keys(UserRole).map(role => (
                        <option key={role} value={role}>{role}</option>
                      ))}
                    </select>
                  ) : (
                    <span 
                      className={`px-2 py-0.5 rounded-full text-xs font-bold cursor-pointer hover:opacity-80 ${roleColors[user.role]}`}
                      onClick={() => setEditingId(user.user_id)}
                      title="클릭하여 권한 변경"
                    >
                      {user.role}
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm">
                  <button 
                    onClick={() => toggleActive(user.user_id)}
                    className={`px-2 py-0.5 rounded text-xs font-medium ${user.is_active ? 'text-green-600 bg-green-50' : 'text-red-600 bg-red-50'}`}
                  >
                    {user.is_active ? '활성' : '비활성'}
                  </button>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {user.last_login || '-'}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <button 
                    onClick={() => handleResetPassword(user.user_id)}
                    className="text-gray-500 hover:text-blue-600"
                    title="비밀번호 초기화"
                  >
                    <RefreshCw size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        * Admin: 전체 권한 | Manager: 승인/발행 | Operator: 접수/입력 | Viewer: 조회 전용
      </p>
    </div>
  );
};

export default UserManagement;
