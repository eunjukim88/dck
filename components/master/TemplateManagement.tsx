
import React, { useState, useEffect } from 'react';
import { 
  LayoutTemplate, Save, AlignLeft, Building2, Users, ImageIcon
} from 'lucide-react';
import { DocType, TemplateConfig } from '../../types';
import { MOCK_TEMPLATES } from '../../store/mockData';
import { useToast } from '../ToastProvider';

const STORAGE_KEYS = {
  TEMPLATES: 'dck_templates'
};

const loadFromStorage = <T,>(key: string, fallback: T): T => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch (e) {
    return fallback;
  }
};

const saveToStorage = <T,>(key: string, data: T) => {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn(`Failed to save ${key}`, e);
  }
};

const TemplateManagement = () => {
  const { addToast } = useToast();
  
  const [templates, setTemplates] = useState<TemplateConfig[]>(() => 
    loadFromStorage(STORAGE_KEYS.TEMPLATES, MOCK_TEMPLATES)
  );
  
  useEffect(() => { saveToStorage(STORAGE_KEYS.TEMPLATES, templates); }, [templates]);

  const [activeType, setActiveType] = useState<DocType>(DocType.ESTIMATE);

  const currentTemplate = templates.find(t => t.type === activeType) || {
    type: activeType, header_text: '', footer_text: '', bank_info: '', manager_info: '', show_stamp: false
  };

  const handleUpdate = (field: keyof TemplateConfig, value: any) => {
    setTemplates(prev => {
      const exists = prev.find(t => t.type === activeType);
      if (exists) {
        return prev.map(t => t.type === activeType ? { ...t, [field]: value } : t);
      } else {
        return [...prev, { ...currentTemplate, [field]: value }];
      }
    });
  };

  const handleSave = () => {
    addToast("템플릿 설정이 저장되었습니다.", "success");
  };

  const getTypeLabel = (type: DocType) => {
    switch(type) {
        case DocType.ESTIMATE: return '견적서';
        case DocType.STATEMENT: return '거래명세서';
        case DocType.REPORT: return '완료보고서';
        default: return type;
    }
  };

  return (
    <div className="flex h-full gap-8">
      {/* Sidebar selection */}
      <div className="w-64 shrink-0 border-r border-gray-100 pr-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 px-2">문서 서식 종류</h3>
        <nav className="space-y-1">
            {[DocType.ESTIMATE, DocType.STATEMENT, DocType.REPORT].map(type => (
                <button
                    key={type}
                    onClick={() => setActiveType(type)}
                    className={`w-full flex items-center px-3 py-2.5 text-sm font-medium rounded-md transition-colors
                        ${activeType === type 
                            ? 'bg-dck-orange text-white shadow-md shadow-orange-200' 
                            : 'text-gray-600 hover:bg-gray-100'}
                    `}
                >
                    <LayoutTemplate size={16} className="mr-3" />
                    {getTypeLabel(type)}
                </button>
            ))}
        </nav>
      </div>

      {/* Main Editor Area */}
      <div className="flex-1 max-w-4xl">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
             {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
                <div>
                    <h2 className="text-lg font-bold text-gray-900">{getTypeLabel(activeType)} 설정</h2>
                    <p className="text-xs text-gray-500 mt-0.5">해당 문서가 발행될 때 적용되는 기본 문구와 정보를 설정합니다.</p>
                </div>
                <button 
                    onClick={handleSave} 
                    className="flex items-center px-4 py-2 bg-slate-800 text-white rounded-md text-sm font-medium hover:bg-slate-700 transition-colors"
                >
                    <Save size={16} className="mr-2" /> 저장
                </button>
            </div>
            
            <div className="p-8 space-y-8 max-h-[600px] overflow-y-auto custom-scrollbar">
                {/* Header Text Section */}
                <section>
                    <label className="flex items-center text-sm font-bold text-gray-800 mb-2">
                        <AlignLeft size={16} className="mr-2 text-dck-orange" />
                        상단 인사말 (Header Text)
                    </label>
                    <div className="relative">
                        <textarea 
                            rows={4}
                            className="block w-full border-gray-300 rounded-lg shadow-sm text-sm focus:ring-dck-orange focus:border-dck-orange p-3 leading-relaxed"
                            value={currentTemplate.header_text}
                            onChange={(e) => handleUpdate('header_text', e.target.value)}
                            placeholder="문서 제목(예: 견적서) 아래, 품목 리스트 위에 표시될 인사말이나 안내 문구를 입력하세요."
                        />
                    </div>
                </section>

                {/* Visual Separator for Body Content */}
                <div className="py-6 border-y border-dashed border-gray-200 bg-gray-50/50 text-center rounded-md my-4">
                    <div className="flex flex-col items-center justify-center text-gray-400">
                        <LayoutTemplate size={24} className="mb-2 opacity-50" />
                        <span className="text-sm font-medium">[ 분석 품목 리스트 및 금액 상세 영역 (시스템 자동 생성) ]</span>
                        <span className="text-xs mt-1">이 영역은 편집할 수 없습니다.</span>
                    </div>
                </div>

                {/* Footer Text Section */}
                <section>
                    <label className="flex items-center text-sm font-bold text-gray-800 mb-2">
                        <AlignLeft size={16} className="mr-2 text-dck-orange" />
                        하단 맺음말 (Footer Text)
                    </label>
                    <textarea 
                        rows={3}
                        className="block w-full border-gray-300 rounded-lg shadow-sm text-sm focus:ring-dck-orange focus:border-dck-orange p-3 leading-relaxed"
                        value={currentTemplate.footer_text}
                        onChange={(e) => handleUpdate('footer_text', e.target.value)}
                        placeholder="문서 하단에 표시될 유효기간, 감사 인사 등을 입력하세요."
                    />
                </section>

                {/* Info Fields Grid */}
                {activeType !== DocType.REPORT && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-blue-50/50 p-6 rounded-lg border border-blue-100">
                        <div>
                            <label className="flex items-center text-sm font-bold text-gray-700 mb-2">
                                <Building2 size={14} className="mr-2 text-blue-500" />
                                입금 계좌 정보 (Bank Info)
                            </label>
                            <input 
                                type="text"
                                className="block w-full border-gray-300 rounded-md shadow-sm text-sm focus:ring-blue-500 focus:border-blue-500 p-2"
                                value={currentTemplate.bank_info}
                                onChange={(e) => handleUpdate('bank_info', e.target.value)}
                                placeholder="예: 신한은행 110-xxx-xxxxxx (주)디지콘셉"
                            />
                        </div>
                        <div>
                            <label className="flex items-center text-sm font-bold text-gray-700 mb-2">
                                <Users size={14} className="mr-2 text-blue-500" />
                                담당자/문의처 표기
                            </label>
                            <input 
                                type="text"
                                className="block w-full border-gray-300 rounded-md shadow-sm text-sm focus:ring-blue-500 focus:border-blue-500 p-2"
                                value={currentTemplate.manager_info}
                                onChange={(e) => handleUpdate('manager_info', e.target.value)}
                                placeholder="예: 기술영업팀 031-xxx-xxxx"
                            />
                        </div>
                    </div>
                )}

                {/* Stamp Option */}
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                    <div className="flex items-center">
                        <div className="bg-white p-2 rounded-full border border-gray-200 mr-3 text-red-500">
                            <ImageIcon size={20} />
                        </div>
                        <div>
                            <h4 className="text-sm font-bold text-gray-800">회사 직인(도장) 표시</h4>
                            <p className="text-xs text-gray-500">문서 하단 회사명 옆에 등록된 직인 이미지를 자동으로 첨부합니다.</p>
                        </div>
                    </div>
                    <div className="relative inline-block w-12 h-6 transition duration-200 ease-in-out rounded-full cursor-pointer">
                        <input 
                          type="checkbox" 
                          className="absolute w-6 h-6 opacity-0 z-10 cursor-pointer" 
                          checked={currentTemplate.show_stamp}
                          onChange={(e) => handleUpdate('show_stamp', e.target.checked)}
                        />
                        <span className={`block w-12 h-6 rounded-full transition-colors duration-200 ${currentTemplate.show_stamp ? 'bg-red-500' : 'bg-gray-300'}`}></span>
                        <span className={`absolute left-0 top-0 bg-white w-6 h-6 rounded-full shadow transform transition-transform duration-200 ${currentTemplate.show_stamp ? 'translate-x-6' : 'translate-x-0'}`}></span>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default TemplateManagement;
