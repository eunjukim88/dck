
import React from 'react';
import { Users, ClipboardList } from 'lucide-react';

const Dashboard = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-160px)] bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
      <div className="bg-orange-50 p-8 rounded-full mb-6 ring-8 ring-orange-50/50">
        <Users size={64} className="text-dck-orange" />
      </div>
      <h2 className="text-3xl font-bold text-gray-900 mb-4 tracking-tight">대시보드 기획 회의 필요</h2>
      <div className="w-16 h-1 bg-gray-200 rounded-full mb-6"></div>
      <p className="text-gray-500 text-lg max-w-lg leading-relaxed mb-8">
        현재 대시보드 화면 구성에 대한 상세 기획 및 논의가 필요합니다.<br />
        <span className="font-medium text-gray-700">주요 KPI, 차트 종류, 데이터 시각화 방식</span>을 확정한 후<br />
        개발이 진행될 예정입니다.
      </p>
      <div className="flex gap-3 text-sm text-gray-400 bg-gray-50 px-6 py-4 rounded-lg border border-gray-100">
        <div className="flex items-center">
            <ClipboardList size={16} className="mr-2" />
            <span>기획안 확정 대기중</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
