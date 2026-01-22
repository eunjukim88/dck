
import React from 'react';
import { RequestStatus } from '../../types';

const RequestStatusBadge = ({ status }: { status: RequestStatus }) => {
  const styles = {
    [RequestStatus.RECEIVED]: "bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-600/20",
    [RequestStatus.IN_PROGRESS]: "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-600/20",
    [RequestStatus.COMPLETED]: "bg-green-50 text-green-700 ring-1 ring-inset ring-green-600/20",
    [RequestStatus.PENDING_ISSUE]: "bg-purple-50 text-purple-700 ring-1 ring-inset ring-purple-600/20",
    [RequestStatus.ISSUED]: "bg-slate-50 text-slate-700 ring-1 ring-inset ring-slate-600/20",
    [RequestStatus.CANCELLED]: "bg-red-50 text-red-700 ring-1 ring-inset ring-red-600/20",
  };
  
  const labels = {
    [RequestStatus.RECEIVED]: "접수",
    [RequestStatus.IN_PROGRESS]: "진행중",
    [RequestStatus.COMPLETED]: "완료",
    [RequestStatus.PENDING_ISSUE]: "발행대기",
    [RequestStatus.ISSUED]: "발행완료",
    [RequestStatus.CANCELLED]: "취소",
  };

  return (
    <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap ${styles[status]}`}>
      {labels[status]}
    </span>
  );
};

export default RequestStatusBadge;
