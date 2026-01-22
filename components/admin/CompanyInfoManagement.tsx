
import React, { useState } from 'react';
import { Building, ImageIcon, Save } from 'lucide-react';
import { ProviderConfig } from '../../types';
import { MOCK_PROVIDER_CONFIG } from '../../store/mockData';
import { useToast } from '../ToastProvider';

const CompanyInfoManagement = () => {
  const { addToast } = useToast();
  const [config, setConfig] = useState<ProviderConfig>(() => {
    try {
      const stored = localStorage.getItem('dck_provider_config');
      return stored ? JSON.parse(stored) : MOCK_PROVIDER_CONFIG;
    } catch {
      return MOCK_PROVIDER_CONFIG;
    }
  });

  const handleInputChange = (field: keyof ProviderConfig, value: string) => {
    setConfig(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 500 * 1024) { // 500KB limit
         addToast("이미지 크기는 500KB 이하여야 합니다.", "error");
         return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setConfig(prev => ({ ...prev, stamp_image: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    localStorage.setItem('dck_provider_config', JSON.stringify(config));
    addToast("회사 정보가 저장되었습니다. 모든 문서에 반영됩니다.", "success");
  };

  return (
    <div className="max-w-4xl space-y-8">
       {/* 1. Basic Info */}
       <section>
          <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 flex items-center">
             <Building size={20} className="mr-2 text-dck-orange" /> 기본 사업자 정보
          </h3>
          <div className="grid grid-cols-2 gap-6">
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">회사명 (상호)</label>
                <input 
                  type="text" 
                  className="w-full border-gray-300 rounded-md p-2 text-sm focus:ring-dck-orange focus:border-dck-orange"
                  value={config.name}
                  onChange={e => handleInputChange('name', e.target.value)}
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">사업자등록번호</label>
                <input 
                  type="text" 
                  className="w-full border-gray-300 rounded-md p-2 text-sm focus:ring-dck-orange focus:border-dck-orange"
                  value={config.reg_no}
                  onChange={e => handleInputChange('reg_no', e.target.value)}
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">대표자명</label>
                <input 
                  type="text" 
                  className="w-full border-gray-300 rounded-md p-2 text-sm focus:ring-dck-orange focus:border-dck-orange"
                  value={config.ceo_name}
                  onChange={e => handleInputChange('ceo_name', e.target.value)}
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">대표 전화번호</label>
                <input 
                  type="text" 
                  className="w-full border-gray-300 rounded-md p-2 text-sm focus:ring-dck-orange focus:border-dck-orange"
                  value={config.phone}
                  onChange={e => handleInputChange('phone', e.target.value)}
                />
             </div>
             <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">사업장 주소</label>
                <input 
                  type="text" 
                  className="w-full border-gray-300 rounded-md p-2 text-sm focus:ring-dck-orange focus:border-dck-orange"
                  value={config.address}
                  onChange={e => handleInputChange('address', e.target.value)}
                />
             </div>
             <div className="col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">연락처 정보 (하단 표시용)</label>
                <input 
                  type="text" 
                  className="w-full border-gray-300 rounded-md p-2 text-sm focus:ring-dck-orange focus:border-dck-orange"
                  value={config.contact_info}
                  onChange={e => handleInputChange('contact_info', e.target.value)}
                  placeholder="예: T: 000-0000, F: 000-0000, www.website.com"
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">담당자/발신인 명</label>
                <input 
                  type="text" 
                  className="w-full border-gray-300 rounded-md p-2 text-sm focus:ring-dck-orange focus:border-dck-orange"
                  value={config.sender_name}
                  onChange={e => handleInputChange('sender_name', e.target.value)}
                />
             </div>
             <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">대표 이메일</label>
                <input 
                  type="email" 
                  className="w-full border-gray-300 rounded-md p-2 text-sm focus:ring-dck-orange focus:border-dck-orange"
                  value={config.email}
                  onChange={e => handleInputChange('email', e.target.value)}
                />
             </div>
          </div>
       </section>

       {/* 2. Stamp Image */}
       <section>
          <h3 className="text-lg font-bold text-gray-800 border-b pb-2 mb-4 flex items-center">
             <ImageIcon size={20} className="mr-2 text-red-500" /> 직인(도장) 이미지 관리
          </h3>
          <div className="flex gap-8 items-start">
             <div className="w-48 h-48 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50 relative overflow-hidden group">
                 {config.stamp_image ? (
                    <img src={config.stamp_image} alt="Stamp" className="max-w-full max-h-full object-contain" />
                 ) : (
                    <span className="text-gray-400 text-sm">이미지 없음</span>
                 )}
             </div>
             <div className="flex-1 space-y-4">
                 <p className="text-sm text-gray-600">
                    견적서, 거래명세서 등 문서 발행 시 '(인)' 위에 자동으로 겹쳐질 도장 이미지를 등록합니다. <br/>
                    배경이 투명한 PNG 파일을 권장합니다.
                 </p>
                 <div className="flex items-center space-x-4">
                    <label className="cursor-pointer px-4 py-2 bg-white border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-50 shadow-sm">
                        이미지 업로드
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                    </label>
                    {config.stamp_image && (
                        <button 
                          onClick={() => setConfig(prev => ({ ...prev, stamp_image: '' }))}
                          className="text-red-600 text-sm hover:underline"
                        >
                           이미지 삭제
                        </button>
                    )}
                 </div>
             </div>
          </div>
       </section>

       <div className="flex justify-end pt-6 border-t border-gray-100">
           <button 
             onClick={handleSave}
             className="flex items-center px-6 py-2.5 bg-slate-900 text-white rounded-md text-sm font-bold hover:bg-slate-800 transition-colors"
           >
              <Save size={18} className="mr-2" /> 저장하기
           </button>
       </div>
    </div>
  );
};

export default CompanyInfoManagement;
