import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  FileText, 
  ClipboardList, 
  Database, 
  ShieldCheck,
  Settings,
  ChevronRight
} from 'lucide-react';

const Sidebar = () => {
  const navItems = [
    { name: '대시보드', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: '용역 접수/관리', path: '/requests', icon: <ClipboardList size={20} /> },
    { name: '문서 발행', path: '/documents', icon: <FileText size={20} /> },
    { name: '기준정보 관리', path: '/master', icon: <Database size={20} /> },
    { name: '관리자/보안', path: '/admin', icon: <ShieldCheck size={20} /> },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 bg-slate-900 text-white flex flex-col z-50 shadow-xl">
      {/* Logo Area */}
      <div className="h-16 flex items-center px-6 border-b border-slate-700 bg-slate-950">
        <div className="font-bold text-2xl tracking-tighter flex items-center">
          <span className="text-dck-orange">D</span>
          <span className="text-dck-orange">C</span>
          <span className="text-gray-400">K</span>
          <span className="ml-2 text-xs font-medium text-gray-500 mt-1">ERP System</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center px-6 py-3 text-sm font-medium transition-colors duration-200 relative group
                  ${isActive 
                    ? 'bg-dck-orange text-white' 
                    : 'text-gray-400 hover:bg-slate-800 hover:text-white'
                  }`
                }
              >
                <span className="mr-3">{item.icon}</span>
                {item.name}
                <ChevronRight size={14} className="absolute right-4 opacity-0 group-hover:opacity-100 transition-opacity" />
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer Info */}
      <div className="p-4 border-t border-slate-700 bg-slate-950">
        <div className="flex items-center text-xs text-gray-500">
          <Settings size={14} className="mr-2" />
          <span>v1.0.0 (Internal Only)</span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
