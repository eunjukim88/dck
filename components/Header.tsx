
import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  User, Bell, Search, LogOut,
  LayoutDashboard, ClipboardList, FileText, Database, ShieldCheck 
} from 'lucide-react';
import { MOCK_USER } from '../store/mockData';

const Header = () => {
  const navItems = [
    { name: '대시보드', path: '/', icon: <LayoutDashboard size={18} /> },
    { name: '용역 접수/관리', path: '/requests', icon: <ClipboardList size={18} /> },
    { name: '문서 발행', path: '/documents', icon: <FileText size={18} /> },
    { name: '기준정보 관리', path: '/master', icon: <Database size={18} /> },
    { name: '관리자/보안', path: '/admin', icon: <ShieldCheck size={18} /> },
  ];

  return (
    <header className="fixed top-0 left-0 right-0 h-16 bg-slate-900 text-white z-50 flex items-center justify-between px-6 shadow-md">
      {/* 1. Logo Section */}
      <div className="flex items-center shrink-0 w-64">
        <div className="font-bold text-2xl tracking-tighter flex items-center">
          <span className="text-dck-orange">D</span>
          <span className="text-dck-orange">C</span>
          <span className="text-gray-400">K</span>
          <span className="ml-2 text-xs font-medium text-gray-400 mt-1 hidden sm:block tracking-normal opacity-80">ERP System</span>
        </div>
      </div>

      {/* 2. Main Navigation (Horizontal) */}
      <nav className="hidden lg:flex flex-1 items-center space-x-1 overflow-x-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 whitespace-nowrap
              ${isActive 
                ? 'bg-dck-orange text-white shadow-sm' 
                : 'text-gray-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <span className="mr-2 opacity-80">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      {/* 3. Right Actions */}
      <div className="flex items-center justify-end w-auto min-w-fit space-x-4 pl-4">
        {/* Search Input */}
        <div className="relative hidden xl:block w-64">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={16} className="text-gray-400" />
          </span>
          <input 
            type="text" 
            placeholder="접수번호, 업체명 검색..." 
            className="block w-full pl-10 pr-3 py-1.5 border border-slate-700 rounded-md leading-5 bg-slate-800 text-gray-200 placeholder-gray-500 focus:outline-none focus:border-dck-orange focus:ring-1 focus:ring-dck-orange sm:text-sm transition duration-150 ease-in-out"
          />
        </div>

        {/* Icons */}
        <div className="flex items-center space-x-3">
          <button className="relative p-2 text-gray-400 hover:text-white transition-colors rounded-full hover:bg-slate-800">
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 block h-2 w-2 rounded-full bg-red-500 ring-2 ring-slate-900"></span>
          </button>

          <div className="h-6 w-px bg-slate-700 mx-1"></div>

          <div className="flex items-center space-x-3 group cursor-pointer">
            <div className="text-right hidden md:block">
              <p className="text-sm font-semibold text-gray-200 group-hover:text-white transition-colors">{MOCK_USER.name}</p>
              <p className="text-xs text-gray-500 group-hover:text-gray-400 transition-colors">{MOCK_USER.department}</p>
            </div>
            <div className="h-9 w-9 rounded-full bg-slate-700 flex items-center justify-center text-gray-300 border border-slate-600 group-hover:border-slate-500 transition-colors">
              <User size={18} />
            </div>
            <button className="text-gray-400 hover:text-white transition-colors" title="로그아웃">
               <LogOut size={18} />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
