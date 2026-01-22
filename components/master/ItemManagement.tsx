
import React, { useState, useEffect } from 'react';
import { 
  Plus, Edit, Trash2, Search, Briefcase, Ruler, DollarSign
} from 'lucide-react';
import { Item, UnitType, VatType, ItemType } from '../../types';
import { MOCK_ITEMS } from '../../store/mockData';
import { useToast } from '../ToastProvider';
import Modal from '../Modal';
import SelectWithAdd from '../SelectWithAdd';

const STORAGE_KEYS = {
  ITEMS: 'dck_items',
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

const ItemManagement = () => {
  const { addToast } = useToast();
  
  const [items, setItems] = useState<Item[]>(() => 
    loadFromStorage(STORAGE_KEYS.ITEMS, MOCK_ITEMS)
  );

  useEffect(() => { saveToStorage(STORAGE_KEYS.ITEMS, items); }, [items]);

  const [isItemModalOpen, setItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [tempBasePrice, setTempBasePrice] = useState(0);
  const [tempStandardPrice, setTempStandardPrice] = useState(0);

  const [optionsMap, setOptionsMap] = useState({
      locations: [] as string[],
      workTypes: [] as string[],
      itemTypes: [] as string[],
      units: [] as string[]
  });

  useEffect(() => {
    if (isItemModalOpen) {
       const locations = Array.from(new Set(items.map(i => i.work_location).filter(Boolean)));
       const workTypes = Array.from(new Set(items.map(i => i.work_type).filter(Boolean)));
       const itemTypes = Array.from(new Set([
           ...Object.values(ItemType), 
           ...items.map(i => i.item_type)
       ])).filter(Boolean);
       const units = Array.from(new Set([
           ...Object.values(UnitType),
           ...items.map(i => i.unit)
       ])).filter(Boolean);
       
       setOptionsMap({ locations, workTypes, itemTypes, units });

       if (editingItem) {
          setTempBasePrice(editingItem.base_price);
          setTempStandardPrice(editingItem.standard_price);
       } else {
          setTempBasePrice(0);
          setTempStandardPrice(0);
       }
    }
  }, [isItemModalOpen, items, editingItem]);


  const handleBasePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const val = Number(e.target.value);
      setTempBasePrice(val);
      setTempStandardPrice(val + Math.floor(val * 0.1));
  };
  
  const handleAddOption = (category: keyof typeof optionsMap, newValue: string) => {
    setOptionsMap(prev => {
      if (prev[category].includes(newValue)) return prev;
      return {
        ...prev,
        [category]: [...prev[category], newValue]
      };
    });
    addToast(`${newValue} 항목이 추가되었습니다.`, "success");
  };

  const filteredItems = items.filter(i => 
    i.item_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.dck_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.item_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleSaveItem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    const newItem: Item = {
      item_id: editingItem ? editingItem.item_id : `i_${Date.now()}`,
      item_type: formData.get('item_type') as string,
      dck_code: formData.get('dck_code') as string,
      work_location: formData.get('work_location') as string,
      work_type: formData.get('work_type') as string,
      item_code: formData.get('item_code') as string,
      item_name: formData.get('item_name') as string,
      spec: formData.get('spec') as string,
      detail_spec: formData.get('detail_spec') as string,
      unit: formData.get('unit') as string,
      base_price: Number(formData.get('base_price')),
      discount_price: formData.get('discount_price') ? Number(formData.get('discount_price')) : undefined,
      standard_price: Number(formData.get('standard_price')),
      revision_date: formData.get('revision_date') as string,
      vat_type: VatType.TAXABLE, 
      is_active: formData.get('is_active') === 'on'
    };

    if (editingItem) {
      setItems(prev => prev.map(i => i.item_id === newItem.item_id ? newItem : i));
      addToast('품목 정보가 수정되었습니다.', 'success');
    } else {
      setItems(prev => [...prev, newItem]);
      addToast('신규 품목이 등록되었습니다.', 'success');
    }
    setItemModalOpen(false);
  };

  const handleDeleteItem = (itemId: string) => {
    if (!window.confirm("이 품목을 삭제하시겠습니까?")) return;
    setItems(prev => prev.filter(i => i.item_id !== itemId));
    addToast('품목이 삭제되었습니다.', 'info');
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h3 className="font-bold text-lg text-gray-800">품목 및 단가 관리</h3>
        <button 
           onClick={() => { setEditingItem(null); setItemModalOpen(true); }}
           className="flex items-center px-3 py-2 bg-dck-orange text-white rounded text-sm hover:bg-orange-600 transition-colors shadow-sm"
        >
          <Plus size={16} className="mr-2" /> 품목 추가
        </button>
      </div>
      
      <div className="mb-4 max-w-sm relative">
        <input 
          type="text" 
          placeholder="DCK코드, 품목코드, 품목명 검색..." 
          className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded text-sm focus:border-dck-orange focus:ring-1 focus:ring-dck-orange"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        <Search size={14} className="absolute left-3 top-2.5 text-gray-400" />
      </div>

      <div className="overflow-x-auto border border-gray-200 rounded-lg shadow-sm">
        <table className="min-w-full divide-y divide-gray-200 w-full table-fixed">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">구분</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-28">DCK코드</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-24">품목코드</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-40">품목명</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">규격</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">단가</th>
              <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-24">일반단가</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-20">개정일</th>
              <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-16">관리</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredItems.length > 0 ? filteredItems.map(item => (
              <tr key={item.item_id} className="hover:bg-gray-50 group">
                <td className="px-4 py-3 text-sm text-gray-600 truncate">{item.item_type}</td>
                <td className="px-4 py-3 text-sm font-mono text-gray-600 truncate" title={item.dck_code}>{item.dck_code}</td>
                <td className="px-4 py-3 text-sm text-gray-500 truncate">{item.item_code}</td>
                <td className="px-4 py-3 text-sm font-bold text-gray-800 truncate" title={item.item_name}>{item.item_name}</td>
                <td className="px-4 py-3 text-sm text-gray-500 truncate" title={item.spec}>{item.spec}</td>
                <td className="px-4 py-3 text-sm text-right font-medium text-gray-900">{item.base_price.toLocaleString()}</td>
                <td className="px-4 py-3 text-sm text-right text-gray-500">{item.standard_price.toLocaleString()}</td>
                <td className="px-4 py-3 text-sm text-center text-gray-500">{item.revision_date}</td>
                <td className="px-4 py-3 text-center text-sm font-medium flex justify-center space-x-2">
                  <button onClick={() => { setEditingItem(item); setItemModalOpen(true); }} className="text-gray-400 hover:text-blue-600"><Edit size={16} /></button>
                  <button onClick={() => handleDeleteItem(item.item_id)} className="text-gray-400 hover:text-red-600"><Trash2 size={16} /></button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan={9} className="px-6 py-12 text-center text-gray-500">검색 결과가 없습니다.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal 
        isOpen={isItemModalOpen} 
        onClose={() => setItemModalOpen(false)} 
        title={editingItem ? '품목 정보 수정' : '신규 품목 등록'}
        size="lg"
        footer={
          <>
            <button onClick={() => setItemModalOpen(false)} className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded text-sm hover:bg-gray-50">취소</button>
            <button form="itemForm" className="px-4 py-2 bg-slate-900 text-white rounded text-sm font-medium hover:bg-slate-800">저장</button>
          </>
        }
      >
        <form id="itemForm" onSubmit={handleSaveItem} className="space-y-6">
          <div className="grid grid-cols-3 gap-6 pb-4 border-b border-gray-100">
             <div>
                 <label className="block text-xs font-bold text-gray-700 mb-1">DCK 품목코드 <span className="text-red-500">*</span></label>
                 <input name="dck_code" defaultValue={editingItem?.dck_code} required className="w-full border border-gray-300 rounded text-sm px-3 py-2 font-mono bg-gray-50 focus:bg-white" placeholder="D-SEM-001" />
             </div>
             <div>
                 <label className="block text-xs font-medium text-gray-500 mb-1">품목코드 (내부)</label>
                 <input name="item_code" defaultValue={editingItem?.item_code} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="A001" />
             </div>
             <div>
                 <label className="block text-xs font-medium text-gray-500 mb-1">개정일</label>
                 <input type="date" name="revision_date" defaultValue={editingItem?.revision_date || new Date().toISOString().split('T')[0]} className="w-full border border-gray-300 rounded text-sm px-3 py-2 text-gray-600" />
             </div>
          </div>

          <div className="grid grid-cols-4 gap-6">
             <div className="col-span-3">
                 <label className="block text-xs font-bold text-gray-800 mb-1">품목명 <span className="text-red-500">*</span></label>
                 <input name="item_name" defaultValue={editingItem?.item_name} required className="w-full border border-gray-300 rounded text-sm px-3 py-2 text-lg font-bold" placeholder="예: SEM 분석" />
             </div>
             <div className="col-span-1">
                 <SelectWithAdd
                   label="품목구분"
                   name="item_type"
                   options={optionsMap.itemTypes}
                   defaultValue={editingItem?.item_type || ItemType.MAIN}
                   onAddOption={(val) => handleAddOption('itemTypes', val)}
                 />
             </div>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
             <div className="flex items-center mb-3">
               <Briefcase size={14} className="text-gray-500 mr-2"/>
               <h4 className="text-xs font-bold text-gray-600 uppercase">작업 정보</h4>
             </div>
             <div className="grid grid-cols-2 gap-6">
                 <div>
                    <SelectWithAdd
                      label="작업위치"
                      name="work_location"
                      options={optionsMap.locations}
                      defaultValue={editingItem?.work_location}
                      placeholder="위치 선택"
                      onAddOption={(val) => handleAddOption('locations', val)}
                    />
                 </div>
                 <div>
                    <SelectWithAdd
                      label="Work 구분"
                      name="work_type"
                      options={optionsMap.workTypes}
                      defaultValue={editingItem?.work_type}
                      placeholder="구분 선택"
                      onAddOption={(val) => handleAddOption('workTypes', val)}
                    />
                 </div>
             </div>
          </div>

          <div className="space-y-3">
              <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1 flex items-center">
                    <Ruler size={12} className="mr-1"/> 규격 (Spec)
                  </label>
                  <input name="spec" defaultValue={editingItem?.spec} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="e.g. 100k mag" />
              </div>
              <div>
                  <label className="block text-xs font-medium text-gray-500 mb-1">상세규격</label>
                  <textarea name="detail_spec" rows={3} defaultValue={editingItem?.detail_spec} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="장비명, 조건 등 상세 기재" />
              </div>
          </div>

          <div className="bg-orange-50/50 p-5 rounded-lg border border-orange-100">
             <div className="flex items-center mb-4">
                <DollarSign size={14} className="text-orange-500 mr-2"/>
                <h4 className="text-xs font-bold text-orange-700 uppercase">단가 및 비용 정보</h4>
             </div>
             
             <div className="grid grid-cols-12 gap-4 items-end">
                <div className="col-span-3">
                   <SelectWithAdd
                      label="단위"
                      name="unit"
                      options={optionsMap.units}
                      defaultValue={editingItem?.unit || UnitType.EA}
                      onAddOption={(val) => handleAddOption('units', val)}
                   />
                </div>

                <div className="col-span-3">
                   <label className="block text-xs font-bold text-gray-800 mb-1">단가 (공급가)</label>
                   <div className="relative">
                      <input 
                        type="number" 
                        name="base_price" 
                        value={tempBasePrice}
                        onChange={handleBasePriceChange}
                        className="w-full border border-gray-300 rounded text-sm pr-2 py-2 text-right font-bold text-gray-900 focus:ring-orange-500 focus:border-orange-500" 
                      />
                   </div>
                </div>

                <div className="col-span-3">
                   <label className="block text-xs font-medium text-gray-500 mb-1">할인단가</label>
                   <input type="number" name="discount_price" defaultValue={editingItem?.discount_price} className="w-full border border-gray-300 rounded text-sm pr-2 py-2 text-right text-gray-600" placeholder="0" />
                </div>

                <div className="col-span-3">
                   <label className="block text-xs font-bold text-gray-500 mb-1">일반단가 (VAT포함)</label>
                   <div className="relative">
                       <input 
                         type="number" 
                         name="standard_price" 
                         value={tempStandardPrice}
                         readOnly 
                         className="w-full bg-gray-100 border border-gray-300 rounded text-sm pr-2 py-2 text-right font-bold text-slate-700" 
                       />
                   </div>
                </div>
             </div>
             <p className="text-[10px] text-orange-400 mt-2 text-right">* 단가 입력 시 자동 계산됩니다 (VAT 10%). * 단위/구분 등은 + 버튼을 눌러 추가할 수 있습니다.</p>
          </div>

          <div className="flex justify-end pt-2">
             <div className="flex items-center bg-gray-50 px-3 py-2 rounded border border-gray-200">
                <input type="checkbox" name="is_active" id="isActiveItem" defaultChecked={editingItem ? editingItem.is_active : true} className="rounded text-dck-orange focus:ring-dck-orange h-4 w-4"/>
                <label htmlFor="isActiveItem" className="ml-2 text-sm text-gray-700 font-medium">사용 여부 (Active)</label>
             </div>
          </div>

        </form>
      </Modal>
    </div>
  );
};

export default ItemManagement;
