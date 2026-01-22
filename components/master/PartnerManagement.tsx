
import React, { useState, useEffect } from 'react';
import { 
  Building2, Plus, Edit, Trash2, Search, Users, Phone, Mail, Clock 
} from 'lucide-react';
import { Company, Contact } from '../../types';
import { MOCK_COMPANIES, MOCK_CONTACTS } from '../../store/mockData';
import Pagination from '../Pagination';
import { useToast } from '../ToastProvider';
import Modal from '../Modal';

const STORAGE_KEYS = {
  COMPANIES: 'dck_companies',
  CONTACTS: 'dck_contacts',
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

const PartnerManagement = () => {
  const { addToast } = useToast();
  
  // Data State with Persistence
  const [companies, setCompanies] = useState<Company[]>(() => 
    loadFromStorage(STORAGE_KEYS.COMPANIES, MOCK_COMPANIES)
  );
  const [contacts, setContacts] = useState<Contact[]>(() => 
    loadFromStorage(STORAGE_KEYS.CONTACTS, MOCK_CONTACTS)
  );

  useEffect(() => { saveToStorage(STORAGE_KEYS.COMPANIES, companies); }, [companies]);
  useEffect(() => { saveToStorage(STORAGE_KEYS.CONTACTS, contacts); }, [contacts]);
  
  // UI State
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [contactSearchTerm, setContactSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  
  const [isCompanyModalOpen, setCompanyModalOpen] = useState(false);
  const [isContactModalOpen, setContactModalOpen] = useState(false);
  
  const [editingCompany, setEditingCompany] = useState<Company | null>(null);
  const [editingContact, setEditingContact] = useState<Contact | null>(null);

  const filteredCompanies = companies.filter(c => 
    c.company_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.company_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const itemsPerPage = 8;
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentCompanies = filteredCompanies.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredCompanies.length / itemsPerPage);

  const selectedCompany = companies.find(c => c.company_id === selectedCompanyId);
  const companyContacts = contacts.filter(c => c.company_id === selectedCompanyId);
  
  const filteredContacts = companyContacts.filter(c => 
    c.name.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
    c.email.toLowerCase().includes(contactSearchTerm.toLowerCase()) ||
    c.phone.includes(contactSearchTerm)
  );

  const handleSaveCompany = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const now = new Date().toISOString().split('T')[0];
    
    const newCompany: Company = {
      company_id: editingCompany ? editingCompany.company_id : `c_${Date.now()}`,
      company_name: formData.get('company_name') as string,
      company_code: formData.get('company_code') as string,
      business_number: formData.get('business_number') as string,
      phone: formData.get('phone') as string,
      address: formData.get('address') as string,
      settlement_manager: formData.get('settlement_manager') as string,
      updated_at: now,
      is_active: formData.get('is_active') === 'on',
    };

    if (editingCompany) {
      setCompanies(prev => prev.map(c => c.company_id === newCompany.company_id ? newCompany : c));
      addToast('거래처 정보가 수정되었습니다.', 'success');
    } else {
      setCompanies(prev => [newCompany, ...prev]);
      addToast('새로운 거래처가 등록되었습니다.', 'success');
    }
    setCompanyModalOpen(false);
  };

  const handleDeleteCompany = () => {
    if (!selectedCompanyId) return;
    if (!window.confirm("정말 삭제하시겠습니까?\n해당 거래처의 담당자 정보도 함께 삭제됩니다.")) return;
    
    setCompanies(prev => prev.filter(c => c.company_id !== selectedCompanyId));
    setContacts(prev => prev.filter(c => c.company_id !== selectedCompanyId));
    setSelectedCompanyId(null);
    addToast('거래처가 삭제되었습니다.', 'info');
  };

  const handleSaveContact = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedCompanyId) return;
    const formData = new FormData(e.currentTarget);
    const now = new Date().toISOString().split('T')[0];
    
    const newContact: Contact = {
      contact_id: editingContact ? editingContact.contact_id : `ct_${Date.now()}`,
      company_id: selectedCompanyId,
      dept_name: formData.get('dept_name') as string,
      team_name: formData.get('team_name') as string,
      name: formData.get('name') as string,
      job_title: formData.get('job_title') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      updated_at: now,
      is_active: true
    };

    if (editingContact) {
      setContacts(prev => prev.map(c => c.contact_id === newContact.contact_id ? newContact : c));
      addToast('담당자 정보가 수정되었습니다.', 'success');
    } else {
      setContacts(prev => [...prev, newContact]);
      addToast('담당자가 추가되었습니다.', 'success');
    }
    setContactModalOpen(false);
  };

  const handleDeleteContact = (contactId: string) => {
    if (!window.confirm("해당 담당자를 삭제하시겠습니까?")) return;
    setContacts(prev => prev.filter(c => c.contact_id !== contactId));
    addToast('담당자가 삭제되었습니다.', 'info');
  };

  return (
    <div className="flex h-full gap-6">
      {/* Left Pane: Company List */}
      <div className="w-[280px] shrink-0 border-r border-gray-200 pr-4 flex flex-col min-h-[500px]">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-bold text-lg text-gray-800">거래처 목록</h3>
          <button 
            onClick={() => { setEditingCompany(null); setCompanyModalOpen(true); }}
            className="p-1.5 rounded bg-dck-orange text-white hover:bg-orange-600 transition-colors shadow-sm"
            title="거래처 추가"
          >
            <Plus size={16} />
          </button>
        </div>
        
        <div className="relative mb-4">
          <input 
            type="text" 
            placeholder="업체명, 코드 검색" 
            className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded text-sm focus:border-dck-orange focus:ring-1 focus:ring-dck-orange"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
          />
          <Search size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
        </div>

        <div className="space-y-2 flex-1 overflow-y-auto mb-4 custom-scrollbar pr-1">
          {currentCompanies.length > 0 ? currentCompanies.map(comp => (
             <div 
              key={comp.company_id}
              onClick={() => {
                setSelectedCompanyId(comp.company_id);
                setContactSearchTerm('');
              }}
              className={`p-3 rounded border cursor-pointer hover:bg-orange-50 transition-colors group
                ${selectedCompanyId === comp.company_id ? 'border-dck-orange bg-orange-50 ring-1 ring-dck-orange' : 'border-gray-200 bg-white'}
              `}
             >
               <div className="flex justify-between items-start">
                  <div>
                    <div className="font-bold text-sm text-gray-800">{comp.company_name}</div>
                    <div className="text-xs text-gray-500 mt-0.5">Code: {comp.company_code}</div>
                  </div>
                  {comp.is_active ? (
                    <span className="w-2 h-2 rounded-full bg-green-500 mt-1.5" title="Active"></span>
                  ) : (
                    <span className="w-2 h-2 rounded-full bg-gray-300 mt-1.5" title="Inactive"></span>
                  )}
               </div>
             </div>
          )) : (
             <div className="text-center py-8 text-gray-400 text-sm">검색 결과가 없습니다.</div>
          )}
        </div>
        <Pagination 
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          className="border-t-0 p-0"
        />
      </div>

      {/* Right Pane: Details */}
      <div className="flex-1 overflow-y-auto custom-scrollbar pl-2">
        {selectedCompanyId && selectedCompany ? (
          <div className="space-y-6 animate-in fade-in duration-300">
             <div className="bg-gray-50 p-5 rounded-lg border border-gray-200 relative">
                <div className="flex justify-between items-start mb-4">
                   <div className="flex items-center">
                     <div className="p-2 bg-white rounded-lg border border-gray-200 mr-3 text-dck-orange">
                       <Building2 size={24} />
                     </div>
                     <div>
                       <h3 className="font-bold text-xl text-gray-900">{selectedCompany.company_name}</h3>
                       <div className="flex items-center text-xs text-gray-500 mt-1">
                         <span className="mr-3">Code: <span className="font-mono text-gray-700">{selectedCompany.company_code}</span></span>
                         <span className="flex items-center"><Clock size={12} className="mr-1"/> 수정일: {selectedCompany.updated_at || '-'}</span>
                       </div>
                     </div>
                   </div>
                   <div className="flex space-x-2">
                      <button 
                        onClick={() => { setEditingCompany(selectedCompany); setCompanyModalOpen(true); }}
                        className="flex items-center px-3 py-1.5 bg-white border border-gray-300 rounded text-xs font-medium text-gray-700 hover:bg-gray-100"
                      >
                        <Edit size={14} className="mr-1.5" /> 수정
                      </button>
                      <button 
                        onClick={handleDeleteCompany}
                        className="flex items-center px-3 py-1.5 bg-white border border-red-200 rounded text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={14} className="mr-1.5" /> 삭제
                      </button>
                   </div>
                </div>
                <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm bg-white p-4 rounded border border-gray-100">
                   <div>
                     <span className="text-gray-400 block text-xs mb-0.5">사업자번호</span> 
                     <span className="font-medium text-gray-800">{selectedCompany.business_number || '-'}</span>
                   </div>
                   <div>
                     <span className="text-gray-400 block text-xs mb-0.5">정산담당자</span> 
                     <span className="font-medium text-gray-800">{selectedCompany.settlement_manager || '-'}</span>
                   </div>
                   <div>
                     <span className="text-gray-400 block text-xs mb-0.5">대표 연락처</span> 
                     <span className="font-medium text-gray-800">{selectedCompany.phone || '-'}</span>
                   </div>
                   <div>
                     <span className="text-gray-400 block text-xs mb-0.5">주소</span> 
                     <span className="font-medium text-gray-800 truncate" title={selectedCompany.address}>{selectedCompany.address || '-'}</span>
                   </div>
                </div>
             </div>
             
             <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm flex flex-col h-full min-h-[400px]">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3 border-b border-gray-100 pb-3">
                    <h4 className="font-bold text-gray-700 text-sm flex items-center">
                    <Users size={16} className="mr-2 text-green-500"/> 담당자 목록
                    </h4>
                    <div className="flex items-center space-x-2 w-full sm:w-auto">
                        <div className="relative flex-1 sm:w-64">
                            <Search size={14} className="absolute left-2.5 top-2.5 text-gray-400" />
                            <input 
                                type="text" 
                                placeholder="이름, 이메일, 연락처 검색" 
                                className="w-full pl-8 pr-3 py-1.5 border border-gray-300 rounded text-xs focus:ring-1 focus:ring-dck-orange focus:border-dck-orange"
                                value={contactSearchTerm}
                                onChange={(e) => setContactSearchTerm(e.target.value)}
                            />
                        </div>
                        <button onClick={() => { setEditingContact(null); setContactModalOpen(true); }} className="px-3 py-1.5 bg-green-50 text-green-700 text-xs font-medium rounded hover:bg-green-100 border border-green-200 flex items-center shrink-0">
                            <Plus size={12} className="mr-1"/> 담당자 추가
                        </button>
                    </div>
                </div>
                
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-32">이름/직급</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">부서/팀</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">이메일</th>
                                <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">연락처</th>
                                <th className="px-4 py-2 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-24">수정일</th>
                                <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-20">관리</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {filteredContacts.length > 0 ? filteredContacts.map(c => (
                                <tr key={c.contact_id} className="hover:bg-gray-50 group">
                                    <td className="px-4 py-3 whitespace-nowrap">
                                        <div className="text-sm font-bold text-gray-900">{c.name}</div>
                                        <div className="text-xs text-gray-500">{c.job_title}</div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-600">
                                        {c.dept_name} {c.team_name ? `/ ${c.team_name}` : ''}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                                        <div className="flex items-center"><Mail size={12} className="mr-1.5 opacity-50"/> {c.email}</div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                                        <div className="flex items-center"><Phone size={12} className="mr-1.5 opacity-50"/> {c.phone}</div>
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-center text-xs text-gray-400">
                                        {c.updated_at || '-'}
                                    </td>
                                    <td className="px-4 py-3 whitespace-nowrap text-right">
                                        <div className="flex justify-end space-x-2">
                                            <button onClick={() => { setEditingContact(c); setContactModalOpen(true); }} className="text-gray-400 hover:text-green-600"><Edit size={14}/></button>
                                            <button onClick={() => handleDeleteContact(c.contact_id)} className="text-gray-400 hover:text-red-600"><Trash2 size={14}/></button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="px-4 py-12 text-center text-gray-400 text-xs">
                                        {contactSearchTerm ? '검색 결과가 없습니다.' : '등록된 담당자가 없습니다.'}
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
          </div>
        ) : (
           <div className="flex flex-col items-center justify-center h-full text-gray-400 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200 m-2">
             <Building2 size={48} className="mb-4 opacity-20" />
             <p className="font-medium">좌측 목록에서 거래처를 선택하세요.</p>
             <p className="text-xs mt-1">거래처 선택 시 상세 정보 및 담당자 관리가 가능합니다.</p>
           </div>
        )}
      </div>

      <Modal 
        isOpen={isCompanyModalOpen} 
        onClose={() => setCompanyModalOpen(false)} 
        title={editingCompany ? '거래처 정보 수정' : '신규 거래처 등록'}
        footer={
          <>
            <button onClick={() => setCompanyModalOpen(false)} className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded text-sm hover:bg-gray-50">취소</button>
            <button form="companyForm" className="px-4 py-2 bg-slate-900 text-white rounded text-sm font-medium hover:bg-slate-800">저장</button>
          </>
        }
      >
        <form id="companyForm" onSubmit={handleSaveCompany} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">거래처명 *</label>
              <input name="company_name" defaultValue={editingCompany?.company_name} required className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="예: 삼성전자" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">업체코드 *</label>
              <input name="company_code" defaultValue={editingCompany?.company_code} required className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="예: SE" />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">사업자번호</label>
            <input name="business_number" defaultValue={editingCompany?.business_number} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="000-00-00000" />
          </div>
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">대표 연락처</label>
                <input name="phone" defaultValue={editingCompany?.phone} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="02-000-0000" />
             </div>
             <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">정산 담당자</label>
                <input name="settlement_manager" defaultValue={editingCompany?.settlement_manager} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="성명 입력" />
             </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">주소</label>
            <input name="address" defaultValue={editingCompany?.address} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="주소 입력" />
          </div>
          <div className="flex items-center">
            <input type="checkbox" name="is_active" id="isActive" defaultChecked={editingCompany ? editingCompany.is_active : true} className="rounded text-dck-orange focus:ring-dck-orange"/>
            <label htmlFor="isActive" className="ml-2 text-sm text-gray-700">사용 여부 (Active)</label>
          </div>
        </form>
      </Modal>

      <Modal 
        isOpen={isContactModalOpen} 
        onClose={() => setContactModalOpen(false)} 
        title={editingContact ? '담당자 정보 수정' : '신규 담당자 등록'}
        footer={
          <>
            <button onClick={() => setContactModalOpen(false)} className="px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded text-sm hover:bg-gray-50">취소</button>
            <button form="contactForm" className="px-4 py-2 bg-slate-900 text-white rounded text-sm font-medium hover:bg-slate-800">저장</button>
          </>
        }
      >
        <form id="contactForm" onSubmit={handleSaveContact} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">이름 *</label>
              <input name="name" defaultValue={editingContact?.name} required className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="예: 홍길동" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">직급</label>
              <input name="job_title" defaultValue={editingContact?.job_title} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="예: 수석연구원" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">부서명 (Department)</label>
              <input name="dept_name" defaultValue={editingContact?.dept_name} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="직접 입력" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">팀명 (Team)</label>
              <input name="team_name" defaultValue={editingContact?.team_name} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="직접 입력" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">이메일</label>
              <input type="email" name="email" defaultValue={editingContact?.email} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="example@email.com" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">휴대전화</label>
              <input name="phone" defaultValue={editingContact?.phone} className="w-full border border-gray-300 rounded text-sm px-3 py-2" placeholder="010-0000-0000" />
            </div>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PartnerManagement;
