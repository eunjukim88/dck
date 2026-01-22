
import React from 'react';
import { Document, ProviderConfig, Contact } from '../types';

export interface QuotationLineItem {
  no: number;
  itemName: string;
  spec?: string;
  unit: string;
  qty: number;
  price: number;
  amount: number;
  note?: string;
}

interface QuotationTemplateProps {
  doc: Document;
  lines: QuotationLineItem[];
  provider: ProviderConfig;
  contact?: Contact;
}

const QuotationTemplate: React.FC<QuotationTemplateProps> = ({ doc, lines, provider, contact }) => {
  return (
    <div className="bg-white shadow-2xl mx-auto max-w-[210mm] min-h-[297mm] p-10 text-slate-900 relative print:shadow-none print:w-full print:m-0 flex flex-col">
      
      {/* 1. Header Area - Clean & Modern */}
      <div className="border-t-[3px] border-slate-900 pt-8 mb-8 flex justify-between items-start">
          {/* Logo / Company Name Left */}
          <div className="pt-2">
              <h1 className="text-xl font-extrabold tracking-tight text-slate-900 uppercase">
                DG CONCEPT KOREA
              </h1>
          </div>

          {/* Provider Info Right - Larger & Sophisticated */}
          <div className="text-right">
            <h2 className="text-3xl font-extrabold mb-3 text-slate-900 tracking-tight">{provider.name}</h2>
            <div className="text-sm font-medium text-slate-600 leading-relaxed space-y-1 relative">
              <div className="flex justify-end items-center relative">
                  <span className="mr-2">사업자등록번호 : {provider.reg_no}</span>
                  <span className="mr-2">대표 : {provider.ceo_name}</span>
                  <span className="inline-block relative">
                    (인)
                    {/* Stamp Overlay - Realistic Size (w-24/h-24 approx 96px) & Positioned over (인) */}
                    {provider.stamp_image && (
                        <img 
                          src={provider.stamp_image} 
                          alt="Stamp" 
                          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 max-w-none opacity-80 mix-blend-multiply object-contain z-10" 
                          style={{ pointerEvents: 'none' }}
                        />
                    )}
                  </span>
              </div>
              <p>{provider.address}</p>
              <p className="font-semibold">{provider.contact_info}</p>
            </div>
          </div>
      </div>

      {/* 2. Title & Document Info Grid */}
      <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-blue-800 border-b-2 border-blue-800 inline-block pb-1 mb-10">
            견적서 (QUOTATION)
          </h1>

          <div className="flex gap-10 items-start text-xs">
              {/* Left: Recipient Info */}
              <div className="flex-1 space-y-3">
                  <div className="flex border-b border-dotted border-gray-300 pb-1.5 items-end">
                      <span className="w-24 font-bold text-slate-700 text-sm">수 신 :</span>
                      <span className="text-base font-medium text-slate-900">{doc.company_name} {contact?.dept_name || ''}</span>
                  </div>
                  <div className="flex border-b border-dotted border-gray-300 pb-1.5 items-end">
                      <span className="w-24 font-bold text-slate-700">담 당 자 :</span>
                      <span className="text-sm text-slate-800">{doc.contact_name} 귀하</span>
                  </div>
                  <div className="flex border-b border-dotted border-gray-300 pb-1.5 items-end">
                      <span className="w-24 font-bold text-slate-700">사 업 부 / 팀 :</span>
                      <span className="text-sm text-slate-800">{contact?.dept_name || ''} {contact?.team_name || ''}</span>
                  </div>
                  <div className="flex border-b border-dotted border-gray-300 pb-1.5 items-end">
                      <span className="w-24 font-bold text-slate-700">T E L :</span>
                      <span className="text-sm text-slate-800 tracking-wide">{contact?.phone || ''}</span>
                  </div>
                  <div className="flex border-b border-dotted border-gray-300 pb-1.5 items-end">
                      <span className="w-24 font-bold text-slate-700">F A X :</span>
                      <span className="text-sm text-slate-800 tracking-wide">{contact?.fax || ''}</span>
                  </div>
                  <div className="flex border-b border-dotted border-gray-300 pb-1.5 items-end">
                      <span className="w-24 font-bold text-slate-700">E - mail :</span>
                      <span className="text-sm text-blue-600 underline">{contact?.email || ''}</span>
                  </div>
              </div>

              {/* Right: Doc Info - Box Style */}
              <div className="flex-1 bg-slate-50 p-4 rounded-sm border border-slate-200">
                  <div className="space-y-2">
                      <div className="flex justify-between items-center pb-2 border-b border-slate-200">
                          <span className="font-bold text-slate-600">견 적 번 호</span>
                          <span className="font-mono font-bold text-lg text-slate-900">{doc.doc_no}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                          <span className="font-bold text-slate-600">견 적 일 자</span>
                          <span className="font-medium text-slate-800">{doc.issue_date}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                          <span className="font-bold text-slate-600">유 효 기 간</span>
                          <span className="font-medium text-slate-800">발행 후 15일까지</span>
                      </div>
                      <div className="flex justify-between items-center py-1 pt-3 border-t border-slate-200">
                          <span className="font-bold text-slate-600">발 신</span>
                          <span className="font-medium text-slate-800">{provider.sender_name}</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                          <span className="font-bold text-slate-600">연 락 처</span>
                          <span className="font-medium text-slate-800 tracking-wide">{provider.phone}</span>
                      </div>
                      <div className="flex justify-end pt-1">
                          <span className="text-xs text-blue-600 underline">{provider.email}</span>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* Body Text */}
      <div className="mb-4">
          <p className="font-bold text-sm border-b-2 border-slate-900 pb-2">下記와 같이 見積합니다. (Estimated as below)</p>
      </div>

      {/* 3. Modern Table */}
      <div className="flex-1 mb-6">
          <table className="w-full border-collapse text-xs">
              <thead>
                  <tr className="bg-[#eef2f7] border-b border-slate-300 text-slate-700">
                      <th className="py-2.5 px-2 border-r border-slate-200 w-10 text-center font-bold">No</th>
                      <th className="py-2.5 px-4 border-r border-slate-200 text-left font-bold">품명 (Item)</th>
                      <th className="py-2.5 px-4 border-r border-slate-200 w-1/3 text-center font-bold">규격 (Spec)</th>
                      <th className="py-2.5 px-2 border-r border-slate-200 w-12 text-center font-bold">단위</th>
                      <th className="py-2.5 px-4 border-r border-slate-200 w-24 text-right font-bold">단가</th>
                      <th className="py-2.5 px-2 border-r border-slate-200 w-12 text-center font-bold">수량</th>
                      <th className="py-2.5 px-4 w-28 text-right font-bold">공급가액</th>
                  </tr>
              </thead>
              <tbody className="text-slate-800">
                  {lines.map((line, idx) => (
                      <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50">
                          <td className="py-3 px-2 border-r border-slate-100 text-center text-slate-500">{idx + 1}</td>
                          <td className="py-3 px-4 border-r border-slate-100 font-medium">{line.itemName}</td>
                          <td className="py-3 px-4 border-r border-slate-100 text-center text-slate-600">{line.spec}</td>
                          <td className="py-3 px-2 border-r border-slate-100 text-center text-slate-500">{line.unit}</td>
                          <td className="py-3 px-4 border-r border-slate-100 text-right tracking-wide">₩ {line.price.toLocaleString()}</td>
                          <td className="py-3 px-2 border-r border-slate-100 text-center font-medium">{line.qty}</td>
                          <td className="py-3 px-4 text-right font-bold tracking-wide">₩ {line.amount.toLocaleString()}</td>
                      </tr>
                  ))}
                  {/* Empty Space Filler with "Blank" text */}
                  <tr className="border-b border-slate-200 h-10">
                      <td className="border-r border-slate-100"></td>
                      <td colSpan={6} className="text-center text-slate-400 italic text-[10px] py-2">*** 이 하 여 백 ***</td>
                  </tr>
                  {/* Visual Filler Rows */}
                  {Array.from({ length: Math.max(0, 8 - lines.length) }).map((_, i) => (
                      <tr key={`fill-${i}`} className="border-b border-slate-100 h-10">
                          <td className="border-r border-slate-100"></td>
                          <td className="border-r border-slate-100"></td>
                          <td className="border-r border-slate-100"></td>
                          <td className="border-r border-slate-100"></td>
                          <td className="border-r border-slate-100"></td>
                          <td className="border-r border-slate-100"></td>
                          <td></td>
                      </tr>
                  ))}
              </tbody>
          </table>
      </div>
      
      {/* 3.5 Totals Section - Clean & Right Aligned */}
      <div className="flex justify-end mb-10">
          <div className="w-80 bg-slate-50 p-4 rounded border border-slate-200">
              <div className="flex justify-between items-center mb-2 text-sm text-slate-600">
                  <span className="font-bold">공급가 합계</span>
                  <span className="font-mono">₩ {doc.total_supply_amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center mb-3 text-sm text-slate-600 border-b border-slate-200 pb-3">
                  <span className="font-bold">부 가 세 (VAT)</span>
                  <span className="font-mono">₩ {doc.vat_amount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center text-lg text-slate-900">
                  <span className="font-extrabold">합 계 금 액</span>
                  <span className="font-mono font-extrabold text-blue-800">₩ {doc.total_amount.toLocaleString()}</span>
              </div>
          </div>
      </div>

      {/* 4. Footer Notes - Clean List */}
      <div className="mt-auto">
          <div className="text-xs space-y-2 mb-8 text-slate-700">
              <div className="flex">
                  <span className="font-bold w-32 shrink-0">▶ 주 문 요 청 :</span>
                  <span className="text-red-600 font-medium">담당자 주소 및 e-mail, 연락처(H.P)로 발주서 송부 요망</span>
              </div>
              <div className="flex">
                  <span className="font-bold w-32 shrink-0">▶ 납 기 및 장 소 :</span>
                  <span>귀사 지정 장소, 발주 후 10일 이내 (Working day 기준)</span>
              </div>
              <div className="flex">
                  <span className="font-bold w-32 shrink-0">▶ 유 효 기 간 :</span>
                  <span>견적 제출일로부터 15일</span>
              </div>
              <div className="flex">
                  <span className="font-bold w-32 shrink-0">▶ 특 이 사 항 :</span>
                  <span>상기 견적 내용은 작업 난이도에 따라 변동될 수 있습니다.</span>
              </div>
          </div>

          {/* 5. Bottom Bank Info Bar */}
          <div className="border-t-2 border-slate-900 pt-3">
              <div className="bg-[#eef2f7] py-3 px-4 text-center rounded-sm">
                  <p className="text-[10px] text-slate-500 mb-1">
                      반도체 패키지 디캡 장비(레이저, 플라즈마) 및 분석 서비스, MEMS 공정용 케미컬, SEM 시편준비tool(Cleavage), 실험실 소모품
                  </p>
                  <p className="text-sm font-bold text-slate-800">
                      입금계좌 : 우리은행 1002-746-349805 (예금주 : 디지콘셉코리아)
                  </p>
              </div>
          </div>
      </div>

    </div>
  );
};

export default QuotationTemplate;
