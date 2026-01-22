
import React, { useState, useEffect } from 'react';
import { Plus, X } from 'lucide-react';

interface SelectWithAddProps {
  label: string;
  name: string;
  options: string[];
  defaultValue?: string;
  placeholder?: string;
  onAddOption: (newValue: string) => void;
}

const SelectWithAdd: React.FC<SelectWithAddProps> = ({ 
  label, name, options, defaultValue = '', placeholder = '선택', onAddOption 
}) => {
  const [val, setVal] = useState(defaultValue);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newOpt, setNewOpt] = useState('');

  // Sync with prop changes
  useEffect(() => {
    setVal(defaultValue);
  }, [defaultValue]);

  const handleSave = () => {
    if (newOpt.trim()) {
      onAddOption(newOpt.trim());
      setVal(newOpt.trim()); // Select the newly added option
      setIsModalOpen(false);
      setNewOpt('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent form submission if inside a form
      handleSave();
    }
  };

  return (
    <div className="w-full">
      <label className="block text-xs font-medium text-gray-600 mb-1">{label}</label>
      {/* Hidden input to pass value to FormData */}
      <input type="hidden" name={name} value={val} />

      <div className="flex gap-1 group">
        <div className="relative flex-1">
          <select 
            className="w-full border border-gray-300 rounded-md text-sm px-3 py-2 appearance-none bg-white focus:border-dck-orange focus:ring-1 focus:ring-dck-orange"
            value={val}
            onChange={(e) => setVal(e.target.value)}
          >
            <option value="" disabled>{placeholder}</option>
            {options.map((opt, idx) => (
              <option key={`${opt}-${idx}`} value={opt}>{opt}</option>
            ))}
          </select>
          {/* Custom Arrow */}
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-500">
            <svg className="h-4 w-4 fill-current" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
          </div>
        </div>
        <button 
          type="button" 
          onClick={() => setIsModalOpen(true)} 
          className="px-2.5 bg-gray-50 hover:bg-blue-50 border border-gray-300 rounded-md text-gray-500 hover:text-blue-600 hover:border-blue-300 transition-all shadow-sm"
          title={`${label} 항목 추가`}
        >
          <Plus size={16} />
        </button>
      </div>

      {/* Mini Modal for Adding - High Z-Index to overlap parent modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] overflow-y-auto" role="dialog" aria-modal="true">
            <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
                <div className="fixed inset-0 bg-gray-900 bg-opacity-50 transition-opacity" onClick={() => setIsModalOpen(false)}></div>
                <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
                
                <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-sm sm:w-full border border-gray-200 z-[70]">
                    <div className="bg-slate-900 px-4 py-3 flex justify-between items-center">
                        <h3 className="text-sm font-bold text-white flex items-center">
                            <Plus size={16} className="mr-2 text-dck-orange"/>
                            {label} 항목 추가
                        </h3>
                        <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-white transition-colors">
                            <X size={18} />
                        </button>
                    </div>
                    
                    <div className="p-6 bg-white">
                        <label className="block text-xs font-bold text-gray-700 mb-2">새로운 항목 이름</label>
                        <input 
                            type="text" 
                            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-dck-orange focus:border-dck-orange outline-none"
                            placeholder="입력하세요..."
                            value={newOpt}
                            onChange={(e) => setNewOpt(e.target.value)}
                            onKeyDown={handleKeyDown}
                            autoFocus
                        />
                        <p className="text-[10px] text-gray-500 mt-2">
                            * 추가된 항목은 목록에 즉시 반영되며 저장됩니다.
                        </p>
                    </div>

                    <div className="bg-gray-50 px-4 py-3 flex justify-end space-x-2 border-t border-gray-100">
                        <button 
                            type="button"
                            onClick={() => setIsModalOpen(false)} 
                            className="px-3 py-2 bg-white border border-gray-300 rounded text-xs font-medium text-gray-700 hover:bg-gray-50"
                        >
                            취소
                        </button>
                        <button 
                            type="button"
                            onClick={handleSave} 
                            className="px-3 py-2 bg-dck-orange text-white rounded text-xs font-bold hover:bg-orange-600 shadow-sm"
                        >
                            추가하기
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default SelectWithAdd;
