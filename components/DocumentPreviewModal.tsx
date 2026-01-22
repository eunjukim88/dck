
import React, { useMemo } from 'react';
import { 
  FileText, X, Download, Printer, CheckCircle
} from 'lucide-react';
import ExcelJS from 'exceljs';
import { 
  MOCK_COMPANIES, MOCK_CONTACTS, MOCK_PROVIDER_CONFIG
} from '../store/mockData';
import { 
  Document, DocType
} from '../types';
import { useToast } from './ToastProvider';
import QuotationTemplate, { QuotationLineItem } from './QuotationTemplate';

interface PreviewModalProps {
  doc: Document;
  lines: QuotationLineItem[];
  onClose: () => void;
  onConfirm?: () => void;
  readonly?: boolean;
}

const DocumentPreviewModal: React.FC<PreviewModalProps> = ({ doc, lines, onClose, onConfirm, readonly }) => {
  const { addToast } = useToast();
  // Fetch detailed contact info if available
  const contact = MOCK_CONTACTS.find(c => c.contact_id === doc.contact_id);
  
  // Load Provider Info from Storage
  const provider = useMemo(() => {
    try {
      const stored = localStorage.getItem('dck_provider_config');
      return stored ? JSON.parse(stored) : MOCK_PROVIDER_CONFIG;
    } catch {
      return MOCK_PROVIDER_CONFIG;
    }
  }, []);

  const handleDownloadExcel = async () => {
    try {
      const wb = new ExcelJS.Workbook();
      const sheetName = '견적서';
      const ws = wb.addWorksheet(sheetName, {
        views: [{ showGridLines: false }],
        pageSetup: { paperSize: 9, orientation: 'portrait', fitToPage: true, fitToWidth: 1, fitToHeight: 0 }
      });

      // --- Style Defines ---
      const fontNormal = { name: 'Malgun Gothic', size: 10 };
      const fontBold = { name: 'Malgun Gothic', size: 10, bold: true };
      const fontTitle = { name: 'Arial', size: 24, bold: true, color: { argb: 'FF0000FF' }, underline: true }; // Blue Title
      const fontProviderTitle = { name: 'Malgun Gothic', size: 18, bold: true };
      const fontProviderInfo = { name: 'Malgun Gothic', size: 11 };
      
      const borderAll: Partial<ExcelJS.Borders> = {
        top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' }
      };
      // const borderDotted: Partial<ExcelJS.Borders> = { // unused
      //   bottom: { style: 'dotted' }, left: { style: 'dotted' }, right: { style: 'dotted' }, top: { style: 'dotted' }
      // };
      const bgHeader = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFEEEEEE' } } as ExcelJS.Fill;
      const bgFooterGreen = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD4EDDA' } } as ExcelJS.Fill; // Light green

      // --- Column Setup (Approx to match image) ---
      // A: Label(L), B: Val(L), C: Val(L), D: Val(L), E: Unit, F: Price, G: Qty, H: Amount
      ws.columns = [
        { width: 8 },   // A
        { width: 30 },  // B (ItemName)
        { width: 30 },  // C (Spec)
        { width: 5 },   // D (Gap)
        { width: 8 },   // E (Unit)
        { width: 12 },  // F (Price)
        { width: 8 },   // G (Qty)
        { width: 15 },  // H (Amount)
      ];

      // --- 1. Top Logo & Provider Info ---
      ws.getCell('A1').value = "DG CONCEPT KOREA";
      ws.getCell('A1').font = { name: 'Arial', size: 12, bold: true };

      // Provider Block (Right Side)
      const pStartRow = 2;
      ws.getCell(`E${pStartRow}`).value = provider.name;
      ws.getCell(`E${pStartRow}`).font = fontProviderTitle;
      
      ws.getCell(`E${pStartRow+1}`).value = `사업자등록번호 : ${provider.reg_no} 대표 : ${provider.ceo_name} (인)`;
      ws.getCell(`E${pStartRow+1}`).font = fontProviderInfo;

      // Image embedding (Stamp) logic
      if (provider.stamp_image) {
        const imageId = wb.addImage({
           base64: provider.stamp_image,
           extension: 'png', 
        });
        // Position over " (인)" - Adjusted for "real stamp size" (approx 90-100px)
        ws.addImage(imageId, {
           tl: { col: 7.3, row: pStartRow + 0.3 }, // Moved right/down to overlap text end
           ext: { width: 90, height: 90 }, // Realistic size (~2.5cm)
           editAs: 'absolute'
        });
      }
      
      ws.getCell(`E${pStartRow+2}`).value = provider.address;
      ws.getCell(`E${pStartRow+2}`).font = fontProviderInfo;

      ws.getCell(`E${pStartRow+3}`).value = provider.contact_info;
      ws.getCell(`E${pStartRow+3}`).font = fontProviderInfo;

      // Title
      ws.mergeCells('A4:D4');
      const titleCell = ws.getCell('A4');
      titleCell.value = "견적서(QUOTATION)";
      titleCell.font = fontTitle;
      titleCell.alignment = { horizontal: 'center', vertical: 'middle' };

      // --- 2. Recipient & Doc Info (Row 7-12) ---
      const infoStart = 7;
      
      // Recipient (Left)
      // Row 7: Su Shin
      ws.getCell(`A${infoStart}`).value = "수        신 :";
      ws.getCell(`A${infoStart}`).font = fontBold;
      ws.mergeCells(`B${infoStart}:C${infoStart}`);
      ws.getCell(`B${infoStart}`).value = `${doc.company_name} ${contact?.dept_name || ''}`;
      ws.getCell(`B${infoStart}`).font = fontNormal;

      // Row 8: Dam Dang
      ws.getCell(`A${infoStart+1}`).value = "담  당  자 :";
      ws.getCell(`A${infoStart+1}`).font = fontBold;
      ws.mergeCells(`B${infoStart+1}:C${infoStart+1}`);
      ws.getCell(`B${infoStart+1}`).value = `${doc.contact_name} 귀하`;
      ws.getCell(`B${infoStart+1}`).font = fontNormal;

      // Row 9: Dept / Team
      ws.getCell(`A${infoStart+2}`).value = "사 업 부 / 팀 :";
      ws.getCell(`A${infoStart+2}`).font = fontBold;
      ws.mergeCells(`B${infoStart+2}:C${infoStart+2}`);
      ws.getCell(`B${infoStart+2}`).value = `${contact?.dept_name || ''} ${contact?.team_name || ''}`;
      ws.getCell(`B${infoStart+2}`).font = fontNormal;

      // Row 10: TEL
      ws.getCell(`A${infoStart+3}`).value = "T   E   L :";
      ws.getCell(`A${infoStart+3}`).font = fontBold;
      ws.getCell(`B${infoStart+3}`).value = contact?.phone || '';

      // Row 11: FAX
      ws.getCell(`A${infoStart+4}`).value = "F   A   X :";
      ws.getCell(`A${infoStart+4}`).font = fontBold;
      ws.getCell(`B${infoStart+4}`).value = contact?.fax || '';

      // Row 12: Email
      ws.getCell(`A${infoStart+5}`).value = "E - mail :";
      ws.getCell(`A${infoStart+5}`).font = fontBold;
      ws.mergeCells(`B${infoStart+5}:C${infoStart+5}`);
      ws.getCell(`B${infoStart+5}`).value = { text: contact?.email || '', hyperlink: `mailto:${contact?.email}` };
      ws.getCell(`B${infoStart+5}`).font = { ...fontNormal, color: { argb: 'FF0000FF' }, underline: true };

      // Doc Info (Right - Columns E-H)
      // Row 7: Doc No (Grey bg)
      ws.mergeCells(`E${infoStart}:F${infoStart}`);
      ws.getCell(`E${infoStart}`).value = "견   적   번   호 :";
      ws.getCell(`E${infoStart}`).font = fontBold;
      ws.getCell(`E${infoStart}`).fill = bgHeader; // Grey
      ws.mergeCells(`G${infoStart}:H${infoStart}`);
      ws.getCell(`G${infoStart}`).value = doc.doc_no;
      ws.getCell(`G${infoStart}`).font = fontBold;
      ws.getCell(`G${infoStart}`).fill = bgHeader; // Grey

      // Row 8: Date
      ws.mergeCells(`E${infoStart+1}:F${infoStart+1}`);
      ws.getCell(`E${infoStart+1}`).value = "견   적   일   자 :";
      ws.getCell(`E${infoStart+1}`).font = fontBold;
      ws.mergeCells(`G${infoStart+1}:H${infoStart+1}`);
      ws.getCell(`G${infoStart+1}`).value = doc.issue_date; // Format YYYY년 MM월 DD일 if needed

      // Row 9: Valid
      ws.mergeCells(`E${infoStart+2}:F${infoStart+2}`);
      ws.getCell(`E${infoStart+2}`).value = "견 적 유 효 기 간 :";
      ws.getCell(`E${infoStart+2}`).font = fontBold;
      ws.mergeCells(`G${infoStart+2}:H${infoStart+2}`);
      ws.getCell(`G${infoStart+2}`).value = "발행 후 15일까지";

      // Row 10: Sender
      ws.mergeCells(`E${infoStart+3}:F${infoStart+3}`);
      ws.getCell(`E${infoStart+3}`).value = "발            신 :";
      ws.getCell(`E${infoStart+3}`).font = fontBold;
      ws.mergeCells(`G${infoStart+3}:H${infoStart+3}`);
      ws.getCell(`G${infoStart+3}`).value = provider.sender_name;

      // Row 11: Contact
      ws.mergeCells(`E${infoStart+4}:F${infoStart+4}`);
      ws.getCell(`E${infoStart+4}`).value = "연     락     처 :";
      ws.getCell(`E${infoStart+4}`).font = fontBold;
      ws.mergeCells(`G${infoStart+4}:H${infoStart+4}`);
      ws.getCell(`G${infoStart+4}`).value = provider.phone;

      // Row 12: Email (Right)
      ws.mergeCells(`G${infoStart+5}:H${infoStart+5}`);
      ws.getCell(`G${infoStart+5}`).value = { text: provider.email, hyperlink: `mailto:${provider.email}` };
      ws.getCell(`G${infoStart+5}`).font = { ...fontNormal, color: { argb: 'FF0000FF' }, underline: true };
      ws.getCell(`G${infoStart+5}`).alignment = { horizontal: 'right' };

      // --- 3. Body Text ---
      const bodyRow = infoStart + 7;
      ws.mergeCells(`A${bodyRow}:H${bodyRow}`);
      ws.getCell(`A${bodyRow}`).value = "下記와 같이 見積합니다.";
      ws.getCell(`A${bodyRow}`).font = { ...fontBold, size: 11 };
      ws.getCell(`A${bodyRow}`).border = { bottom: { style: 'medium' } };

      // --- 4. Table Header ---
      const tableHeadRow = bodyRow + 1;
      const headers = [
        { c: 'A', t: 'No', w: 1 }, 
        { c: 'B', t: '품명', w: 1 }, 
        { c: 'C', t: '규격', w: 2 }, // Merged C:D ? No, use C
        { c: 'E', t: '단위', w: 1 }, 
        { c: 'F', t: '단가', w: 1 }, 
        { c: 'G', t: '수량', w: 1 }, 
        { c: 'H', t: '공급가액', w: 1 }
      ];
      
      // Header styling
      headers.forEach(h => {
        if(h.c === 'C') ws.mergeCells(`C${tableHeadRow}:D${tableHeadRow}`);
        const cell = ws.getCell(`${h.c}${tableHeadRow}`);
        cell.value = h.t;
        cell.font = fontBold;
        cell.alignment = { horizontal: 'center', vertical: 'middle' };
        cell.border = borderAll;
        cell.fill = bgHeader;
      });

      // --- 5. Data Rows ---
      let currentRow = tableHeadRow + 1;
      const minRows = 8; // Adjust for spacing
      const dataRows = Math.max(lines.length, minRows);

      for(let i=0; i<dataRows; i++) {
        const line = lines[i];
        const r = currentRow + i;

        if (i === lines.length) {
            // "이 하 여 백" row - merge B:H
            ws.mergeCells(`B${r}:H${r}`);
            ws.getCell(`B${r}`).value = "이 하 여 백";
            ws.getCell(`B${r}`).alignment = { horizontal: 'center' };
            
            // Borders for the blank row
            ws.getCell(`A${r}`).border = borderAll;
            ws.getCell(`B${r}`).border = borderAll; // Border applied to the merged cell B:H covers the box
        } else {
            // Data or Filler row -> merge C:D (Spec column)
            ws.mergeCells(`C${r}:D${r}`);
            
            // Borders for regular rows
            ['A','B','C','E','F','G','H'].forEach(c => {
                 ws.getCell(`${c}${r}`).border = borderAll;
            });
            
            if (line) {
                 // Fill data
                 ws.getCell(`A${r}`).value = i+1;
                 ws.getCell(`A${r}`).alignment = { horizontal: 'center' };

                 ws.getCell(`B${r}`).value = line.itemName;
                 
                 ws.getCell(`C${r}`).value = line.spec;
                 ws.getCell(`C${r}`).alignment = { horizontal: 'center' };

                 ws.getCell(`E${r}`).value = line.unit;
                 ws.getCell(`E${r}`).alignment = { horizontal: 'center' };

                 ws.getCell(`F${r}`).value = line.price;
                 ws.getCell(`F${r}`).numFmt = '₩ #,##0';
                 ws.getCell(`F${r}`).alignment = { horizontal: 'right' };

                 ws.getCell(`G${r}`).value = line.qty;
                 ws.getCell(`G${r}`).alignment = { horizontal: 'center' };

                 ws.getCell(`H${r}`).value = line.amount;
                 ws.getCell(`H${r}`).numFmt = '₩ #,##0';
                 ws.getCell(`H${r}`).alignment = { horizontal: 'right' };
            }
        }
      }
      currentRow += dataRows;

      // --- 6. Totals (Text Only, No Borders) ---
      // Supply Total
      ws.mergeCells(`F${currentRow}:G${currentRow}`);
      ws.getCell(`F${currentRow}`).value = "공급가합계 :";
      ws.getCell(`F${currentRow}`).alignment = { horizontal: 'right' };
      ws.getCell(`F${currentRow}`).font = fontBold;
      
      ws.getCell(`H${currentRow}`).value = doc.total_supply_amount;
      ws.getCell(`H${currentRow}`).numFmt = '₩ #,##0';
      ws.getCell(`H${currentRow}`).font = fontBold;
      ws.getCell(`H${currentRow}`).alignment = { horizontal: 'right' };
      currentRow++;

      // VAT
      ws.mergeCells(`F${currentRow}:G${currentRow}`);
      ws.getCell(`F${currentRow}`).value = "부가세 :";
      ws.getCell(`F${currentRow}`).alignment = { horizontal: 'right' };
      ws.getCell(`F${currentRow}`).font = fontBold;
      
      ws.getCell(`H${currentRow}`).value = doc.vat_amount;
      ws.getCell(`H${currentRow}`).numFmt = '₩ #,##0';
      ws.getCell(`H${currentRow}`).font = fontBold;
      ws.getCell(`H${currentRow}`).alignment = { horizontal: 'right' };
      currentRow++;

      // Grand Total
      ws.mergeCells(`F${currentRow}:G${currentRow}`);
      ws.getCell(`F${currentRow}`).value = "합계금액 :";
      ws.getCell(`F${currentRow}`).alignment = { horizontal: 'right' };
      ws.getCell(`F${currentRow}`).font = { ...fontBold, size: 11 };
      
      ws.getCell(`H${currentRow}`).value = doc.total_amount;
      ws.getCell(`H${currentRow}`).numFmt = '₩ #,##0';
      ws.getCell(`H${currentRow}`).font = { ...fontBold, size: 11 };
      ws.getCell(`H${currentRow}`).alignment = { horizontal: 'right' };
      
      currentRow += 2;

      // --- 7. Footer Notes ---
      const noteRows = [
        { label: "▶ 주 문 요 청 :", val: "담당자 주소 및 e-mail, 연락처(H.P)", color: 'FFFF0000' },
        { label: "▶ 납 기 및 납품장소 :", val: "귀사지정장소, 10일 이내(working day 기준)" },
        { label: "▶ 결 제 조 건 :", val: "" },
        { label: "▶ 특 이 사 항 :", val: "" },
      ];

      noteRows.forEach(n => {
         ws.mergeCells(`A${currentRow}:B${currentRow}`);
         ws.getCell(`A${currentRow}`).value = n.label;
         ws.getCell(`A${currentRow}`).font = fontBold;
         
         ws.mergeCells(`C${currentRow}:H${currentRow}`);
         ws.getCell(`C${currentRow}`).value = n.val;
         if (n.color) ws.getCell(`C${currentRow}`).font = { color: { argb: n.color } };
         
         currentRow++;
      });
      currentRow++;

      // --- 8. Bottom Green Footer ---
      ws.mergeCells(`A${currentRow}:H${currentRow}`);
      const footerCell = ws.getCell(`A${currentRow}`);
      footerCell.value = "반도체 패키지 디캡 장비(레이저, 플라즈마) 및 분석 서비스, MEMS 공정용 케미컬, SEM 시편준비tool(Cleavage), 실험실 소모품";
      footerCell.alignment = { horizontal: 'center', vertical: 'middle' };
      footerCell.fill = bgFooterGreen;
      footerCell.font = { size: 9 };
      currentRow++;

      ws.mergeCells(`A${currentRow}:H${currentRow}`);
      const bankCell = ws.getCell(`A${currentRow}`);
      bankCell.value = "우리은행 1002-746-349805, 예금주 : 디지콘셉코리아";
      bankCell.alignment = { horizontal: 'center', vertical: 'middle' };
      bankCell.fill = bgFooterGreen;
      bankCell.font = { size: 9, bold: true };


      // Generate
      const buffer = await wb.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${doc.doc_no}_${sheetName}.xlsx`;
      anchor.click();
      window.URL.revokeObjectURL(url);
      
      addToast("엑셀 파일이 생성되었습니다.", "success");
    } catch (err) {
      console.error(err);
      addToast("엑셀 생성 중 오류가 발생했습니다.", "error");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-[100] overflow-y-auto bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4">
       <div className="bg-white rounded-lg shadow-2xl w-full max-w-5xl max-h-[95vh] flex flex-col">
          {/* Header */}
          <div className="flex justify-between items-center p-4 border-b border-gray-200 bg-slate-50 rounded-t-lg">
             <h3 className="font-bold text-gray-800 flex items-center">
                <FileText className="mr-2" size={18}/> {readonly ? '문서 조회' : '견적서 미리보기'}
             </h3>
             <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
             </button>
          </div>

          {/* Document Content */}
          <div className="flex-1 overflow-y-auto bg-gray-100 p-8 custom-scrollbar">
             {/* Use the extracted QuotationTemplate component */}
             <QuotationTemplate 
               doc={doc} 
               lines={lines} 
               provider={provider} 
               contact={contact} 
             />
          </div>

          {/* Footer Actions */}
          <div className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-lg flex justify-between items-center">
             <div className="flex space-x-2">
                <button onClick={handleDownloadExcel} className="flex items-center px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-white transition-colors text-sm font-medium">
                   <Download size={16} className="mr-2"/> Excel 다운로드
                </button>
                <button onClick={handlePrint} className="flex items-center px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-white transition-colors text-sm font-medium">
                   <Printer size={16} className="mr-2"/> 인쇄
                </button>
             </div>
             <div className="flex space-x-2">
                <button onClick={onClose} className="px-5 py-2 text-gray-600 hover:bg-gray-200 rounded text-sm font-medium transition-colors">
                   닫기
                </button>
                {!readonly && onConfirm && (
                   <button onClick={onConfirm} className="px-6 py-2 bg-dck-orange text-white rounded text-sm font-bold hover:bg-orange-600 shadow-md transition-colors flex items-center">
                      <CheckCircle size={16} className="mr-2"/> 
                      {doc.doc_type === DocType.ESTIMATE ? '견적서 발행' : '문서 발행 확정'}
                   </button>
                )}
             </div>
          </div>
       </div>
    </div>
  );
};

export default DocumentPreviewModal;
