import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { 
  Upload, 
  FileSpreadsheet, 
  FileText, 
  Download, 
  AlertTriangle, 
  CheckCircle2, 
  X, 
  ArrowRight, 
  RefreshCw, 
  Users, 
  HelpCircle,
  Sparkles
} from 'lucide-react';
import { Student } from '../types';

interface ImportStudentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportStudents: (students: Student[], mode: 'replace' | 'merge' | 'append') => void;
  currentStudentCount: number;
}

export const ImportStudentsModal: React.FC<ImportStudentsModalProps> = ({
  isOpen,
  onClose,
  onImportStudents,
  currentStudentCount,
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'paste'>('upload');
  const [importMode, setImportMode] = useState<'replace' | 'merge' | 'append'>('replace');
  const [dragActive, setDragActive] = useState<boolean>(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [pastedText, setPastedText] = useState<string>('');
  
  const [parsedStudents, setParsedStudents] = useState<Student[]>([]);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [step, setStep] = useState<'input' | 'preview'>('input');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  // Helper to format date strings
  const parseDateString = (val: any): string => {
    if (!val) return '01/01/2009';
    
    // If it's a JS Date
    if (val instanceof Date) {
      const d = val.getDate().toString().padStart(2, '0');
      const m = (val.getMonth() + 1).toString().padStart(2, '0');
      const y = val.getFullYear();
      return `${d}/${m}/${y}`;
    }

    // If it's an Excel serial date number
    if (typeof val === 'number') {
      try {
        const dateObj = XLSX.SSF.parse_date_code(val);
        if (dateObj) {
          const d = dateObj.d.toString().padStart(2, '0');
          const m = dateObj.m.toString().padStart(2, '0');
          const y = dateObj.y;
          return `${d}/${m}/${y}`;
        }
      } catch {
        // fallback
      }
    }

    const str = String(val).trim();
    // Check if ISO YYYY-MM-DD
    if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(str)) {
      const [y, m, d] = str.split('-');
      return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`;
    }

    return str;
  };

  // Process raw rows (array of objects or array of arrays)
  const processRawRows = (rows: any[][]): { students: Student[]; errors: string[] } => {
    const errors: string[] = [];
    if (!rows || rows.length < 2) {
      return { students: [], errors: ['Tệp không chứa dữ liệu hoặc thiếu dòng tiêu đề cột.'] };
    }

    // Find header row (usually row 0 or row 1-3 if there are title rows)
    let headerRowIdx = -1;
    let colMap: Record<string, number> = {};

    for (let i = 0; i < Math.min(rows.length, 6); i++) {
      const row = rows[i];
      if (!Array.isArray(row)) continue;

      const rowStr = row.map(c => String(c || '').toLowerCase().trim());
      const hasName = rowStr.some(c => 
        c.includes('họ và tên') || c.includes('họ tên') || c.includes('tên học sinh') || c === 'tên' || c.includes('họ tên đệm')
      );

      if (hasName) {
        headerRowIdx = i;
        // Build colMap
        rowStr.forEach((cell, colIdx) => {
          if (cell.includes('stt') || cell.includes('số thứ tự')) colMap['stt'] = colIdx;
          else if (cell.includes('họ và tên') || cell.includes('họ tên') || cell.includes('tên học sinh') || cell === 'họ và tên hs') colMap['hoTen'] = colIdx;
          else if (cell.includes('họ đệm') || cell.includes('họ và chữ lót')) colMap['hoDem'] = colIdx;
          else if (cell === 'tên' || cell.includes('tên gọi')) colMap['ten'] = colIdx;
          else if (cell.includes('mã hs') || cell.includes('mã học sinh') || cell.includes('mã định danh') || cell.includes('sbd') || cell === 'mã') colMap['maHocSinh'] = colIdx;
          else if (cell.includes('ngày sinh') || cell.includes('năm sinh') || cell.includes('ngày sinh/năm sinh') || cell.includes('ngaysinh')) colMap['ngaySinh'] = colIdx;
          else if (cell.includes('giới tính') || cell.includes('nam/nữ') || cell === 'phái' || cell === 'nữ') colMap['gioiTinh'] = colIdx;
          else if (cell.includes('dân tộc')) colMap['danToc'] = colIdx;
          else if (cell.includes('tổ')) colMap['to'] = colIdx;
          else if (cell.includes('chức vụ') || cell.includes('chức danh')) colMap['chucVu'] = colIdx;
          else if (cell.includes('sđt ph') || cell.includes('phụ huynh') || cell.includes('sđt bố') || cell.includes('sđt mẹ') || cell.includes('liên hệ')) colMap['sdtPhuHuynh'] = colIdx;
          else if (cell.includes('sđt') || cell.includes('điện thoại') || cell.includes('phone') || cell.includes('số đt')) colMap['sdt'] = colIdx;
          else if (cell.includes('địa chỉ') || cell.includes('thường trú') || cell.includes('nơi ở')) colMap['diaChi'] = colIdx;
          else if (cell.includes('ghi chú')) colMap['ghiChu'] = colIdx;
        });
        break;
      }
    }

    if (headerRowIdx === -1) {
      // Fallback: Assume standard column order
      // 0: STT, 1: Họ tên, 2: Mã HS, 3: Ngày sinh, 4: Giới tính, 5: Dân tộc, 6: Tổ, 7: Chức vụ, 8: SĐT, 9: SĐT PH
      headerRowIdx = 0;
      colMap = {
        stt: 0,
        hoTen: 1,
        maHocSinh: 2,
        ngaySinh: 3,
        gioiTinh: 4,
        danToc: 5,
        to: 6,
        chucVu: 7,
        sdt: 8,
        sdtPhuHuynh: 9,
      };
    }

    const students: Student[] = [];

    for (let r = headerRowIdx + 1; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.length === 0) continue;

      // Extract Ho Ten
      let hoTen = '';
      if (colMap['hoTen'] !== undefined && row[colMap['hoTen']] !== undefined) {
        hoTen = String(row[colMap['hoTen']]).trim();
      }

      // If separate hoDem and ten
      if (!hoTen && colMap['ten'] !== undefined && row[colMap['ten']] !== undefined) {
        const hoDem = colMap['hoDem'] !== undefined && row[colMap['hoDem']] !== undefined ? String(row[colMap['hoDem']]).trim() : '';
        const ten = String(row[colMap['ten']]).trim();
        hoTen = `${hoDem} ${ten}`.trim();
      } else if (colMap['hoDem'] !== undefined && colMap['ten'] !== undefined && row[colMap['hoDem']] && row[colMap['ten']]) {
        // If both present and hoTen was empty or only had last name
        const hoDem = String(row[colMap['hoDem']]).trim();
        const ten = String(row[colMap['ten']]).trim();
        if (!hoTen.includes(' ')) {
          hoTen = `${hoDem} ${ten}`.trim();
        }
      }

      // Skip empty row
      if (!hoTen || hoTen.length < 2 || hoTen.toLowerCase().includes('tổng cộng') || hoTen.toLowerCase().includes('người lập biểu')) {
        continue;
      }

      const sttNum = students.length + 1;
      
      // Ma HS
      let maHocSinh = '';
      if (colMap['maHocSinh'] !== undefined && row[colMap['maHocSinh']] !== undefined) {
        maHocSinh = String(row[colMap['maHocSinh']]).trim();
      }
      if (!maHocSinh) {
        maHocSinh = `11A13-${sttNum.toString().padStart(2, '0')}`;
      }

      // Ngay sinh
      let ngaySinh = '01/01/2009';
      if (colMap['ngaySinh'] !== undefined && row[colMap['ngaySinh']] !== undefined) {
        ngaySinh = parseDateString(row[colMap['ngaySinh']]);
      }

      // Gioi tinh
      let gioiTinh: 'Nam' | 'Nữ' = 'Nam';
      if (colMap['gioiTinh'] !== undefined && row[colMap['gioiTinh']] !== undefined) {
        const gtRaw = String(row[colMap['gioiTinh']]).toLowerCase().trim();
        if (gtRaw.includes('nữ') || gtRaw.includes('nu') || gtRaw === 'x' || gtRaw === '1') {
          gioiTinh = 'Nữ';
        } else {
          gioiTinh = 'Nam';
        }
      }

      // Dan toc
      let danToc = 'Kinh';
      if (colMap['danToc'] !== undefined && row[colMap['danToc']] !== undefined) {
        danToc = String(row[colMap['danToc']]).trim() || 'Kinh';
      }

      // To
      let to = `Tổ ${((sttNum - 1) % 4) + 1}`;
      if (colMap['to'] !== undefined && row[colMap['to']] !== undefined) {
        const toRaw = String(row[colMap['to']]).trim();
        if (toRaw.includes('1') || toRaw.toLowerCase() === 'tổ 1') to = 'Tổ 1';
        else if (toRaw.includes('2') || toRaw.toLowerCase() === 'tổ 2') to = 'Tổ 2';
        else if (toRaw.includes('3') || toRaw.toLowerCase() === 'tổ 3') to = 'Tổ 3';
        else if (toRaw.includes('4') || toRaw.toLowerCase() === 'tổ 4') to = 'Tổ 4';
        else if (toRaw) to = toRaw;
      }

      // Chuc vu
      let chucVu = 'Học sinh';
      if (colMap['chucVu'] !== undefined && row[colMap['chucVu']] !== undefined) {
        const cvRaw = String(row[colMap['chucVu']]).trim();
        if (cvRaw) chucVu = cvRaw;
      }

      // SDT
      let sdt = '0905-xxx-xxx';
      if (colMap['sdt'] !== undefined && row[colMap['sdt']] !== undefined) {
        const sdtRaw = String(row[colMap['sdt']]).trim();
        if (sdtRaw) sdt = sdtRaw;
      }

      // SDT Phu huynh
      let sdtPhuHuynh = '';
      if (colMap['sdtPhuHuynh'] !== undefined && row[colMap['sdtPhuHuynh']] !== undefined) {
        sdtPhuHuynh = String(row[colMap['sdtPhuHuynh']]).trim();
      }

      // Dia chi
      let diaChi = '';
      if (colMap['diaChi'] !== undefined && row[colMap['diaChi']] !== undefined) {
        diaChi = String(row[colMap['diaChi']]).trim();
      }

      // Ghi chu
      let ghiChu = '';
      if (colMap['ghiChu'] !== undefined && row[colMap['ghiChu']] !== undefined) {
        ghiChu = String(row[colMap['ghiChu']]).trim();
      }

      students.push({
        stt: sttNum,
        hoTen,
        maHocSinh,
        ngaySinh,
        gioiTinh,
        danToc,
        to,
        chucVu,
        sdt,
        sdtPhuHuynh: sdtPhuHuynh || undefined,
        diaChi: diaChi || undefined,
        ghiChu: ghiChu || '',
      });
    }

    if (students.length === 0) {
      errors.push('Không trích xuất được học sinh nào hợp lệ từ tệp. Vui lòng kiểm tra lại cấu trúc cột họ tên.');
    }

    return { students, errors };
  };

  // Handle uploaded file
  const handleFile = (file: File) => {
    setIsProcessing(true);
    setFileName(file.name);
    setParseErrors([]);

    const reader = new FileReader();

    // Check if CSV/Text or Excel binary
    if (file.name.endsWith('.csv') || file.name.endsWith('.txt')) {
      reader.onload = (e) => {
        try {
          const text = e.target?.result as string;
          parseDelimitedText(text);
        } catch (err: any) {
          setParseErrors([`Lỗi khi đọc file văn bản: ${err.message}`]);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsText(file, 'UTF-8');
    } else {
      // Excel (.xlsx, .xls)
      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array', cellDates: true });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonRows = XLSX.utils.sheet_to_json(worksheet, { header: 1, raw: false, dateNF: 'dd/mm/yyyy' }) as any[][];
          
          const result = processRawRows(jsonRows);
          setParsedStudents(result.students);
          setParseErrors(result.errors);
          if (result.students.length > 0) {
            setStep('preview');
          }
        } catch (err: any) {
          setParseErrors([`Lỗi khi đọc file Excel: ${err.message}. Vui lòng thử lưu file định dạng .xlsx chuẩn.`]);
        } finally {
          setIsProcessing(false);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  // Parse text (CSV / Tab separated / Copy-pasted)
  const parseDelimitedText = (text: string) => {
    const lines = text.split(/\r?\n/).filter(line => line.trim().length > 0);
    if (lines.length === 0) {
      setParseErrors(['Nội dung dán vào đang trống.']);
      return;
    }

    // Determine delimiter: tab or comma or semicolon
    const firstLine = lines[0];
    let delimiter = '\t';
    if (firstLine.includes('\t')) delimiter = '\t';
    else if (firstLine.includes(';') && (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length) delimiter = ';';
    else if (firstLine.includes(',')) delimiter = ',';

    const rows = lines.map(line => {
      // Basic CSV parse handling quotes
      const cells: string[] = [];
      let inQuote = false;
      let cell = '';
      for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"' || char === "'") {
          inQuote = !inQuote;
        } else if (char === delimiter && !inQuote) {
          cells.push(cell.trim());
          cell = '';
        } else {
          cell += char;
        }
      }
      cells.push(cell.trim());
      return cells;
    });

    const result = processRawRows(rows);
    setParsedStudents(result.students);
    setParseErrors(result.errors);
    if (result.students.length > 0) {
      setStep('preview');
    }
  };

  const handlePasteSubmit = () => {
    if (!pastedText.trim()) {
      setParseErrors(['Vui lòng dán các dòng dữ liệu học sinh từ Excel vào ô văn bản.']);
      return;
    }
    setIsProcessing(true);
    setFileName('Dữ liệu dán trực tiếp');
    parseDelimitedText(pastedText);
    setIsProcessing(false);
  };

  // Download Sample Excel Template
  const handleDownloadTemplate = () => {
    const sampleData = [
      {
        "STT": 1,
        "Họ và Tên": "Nguyễn Hoàng An",
        "Mã Học Sinh": "11A13-01",
        "Ngày Sinh": "12/03/2009",
        "Giới Tính": "Nam",
        "Dân Tộc": "Kinh",
        "Tổ": "Tổ 1",
        "Chức Vụ": "Lớp trưởng",
        "Số Điện Thoại": "0912-345-678",
        "SĐT Phụ Huynh": "0988-123-456",
        "Địa Chỉ": "Phường Thắng Lợi, TP. Pleiku, Gia Lai",
        "Ghi Chú": "Học lực giỏi, phụ trách chung"
      },
      {
        "STT": 2,
        "Họ và Tên": "Trần Thị Mai Anh",
        "Mã Học Sinh": "11A13-02",
        "Ngày Sinh": "25/08/2009",
        "Giới Tính": "Nữ",
        "Dân Tộc": "Kinh",
        "Tổ": "Tổ 1",
        "Chức Vụ": "Lớp phó học tập",
        "Số Điện Thoại": "0905-112-233",
        "SĐT Phụ Huynh": "0977-223-344",
        "Địa Chỉ": "Phường Hoa Lư, TP. Pleiku, Gia Lai",
        "Ghi Chú": "Phụ trách đôn đốc bài tập"
      },
      {
        "STT": 3,
        "Họ và Tên": "Ksor H'Lâm",
        "Mã Học Sinh": "11A13-03",
        "Ngày Sinh": "14/11/2009",
        "Giới Tính": "Nữ",
        "Dân Tộc": "Gia Rai",
        "Tổ": "Tổ 2",
        "Chức Vụ": "Tổ trưởng",
        "Số Điện Thoại": "0934-567-890",
        "SĐT Phụ Huynh": "0966-334-455",
        "Địa Chỉ": "Xã Chư Á, TP. Pleiku, Gia Lai",
        "Ghi Chú": "Tổ trưởng Tổ 2"
      },
      {
        "STT": 4,
        "Họ và Tên": "Lê Quang Bảo",
        "Mã Học Sinh": "11A13-04",
        "Ngày Sinh": "05/06/2009",
        "Giới Tính": "Nam",
        "Dân Tộc": "Kinh",
        "Tổ": "Tổ 3",
        "Chức Vụ": "Bí thư chi đoàn",
        "Số Điện Thoại": "0982-678-901",
        "SĐT Phụ Huynh": "0911-556-677",
        "Địa Chỉ": "Phường Hội Phú, TP. Pleiku, Gia Lai",
        "Ghi Chú": "Nhiệt tình phong trào đoàn"
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(sampleData);
    // Set column widths
    worksheet['!cols'] = [
      { wch: 6 },  // STT
      { wch: 24 }, // HoTen
      { wch: 14 }, // MaHS
      { wch: 14 }, // NgaySinh
      { wch: 10 }, // GioiTinh
      { wch: 12 }, // DanToc
      { wch: 10 }, // To
      { wch: 18 }, // ChucVu
      { wch: 16 }, // SDT
      { wch: 16 }, // SDT PH
      { wch: 32 }, // DiaChi
      { wch: 28 }, // GhiChu
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "DanhSach_11A13");
    XLSX.writeFile(workbook, "Mau_Danh_Sach_Hoc_Sinh_11A13.xlsx");
  };

  // Confirm import
  const handleConfirmImport = () => {
    if (parsedStudents.length === 0) return;
    onImportStudents(parsedStudents, importMode);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-stone-200 max-w-4xl w-full my-6 flex flex-col max-h-[90vh] overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-emerald-900 text-white flex items-center justify-between border-b border-emerald-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-400 text-stone-950 flex items-center justify-center font-black shadow-xs">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
                <span>Nhập Danh Sách Học Sinh Từ File</span>
                <span className="text-xs bg-emerald-800 text-emerald-100 px-2 py-0.5 rounded-full font-mono">
                  Excel • CSV • vnEdu • SMAS
                </span>
              </h3>
              <p className="text-xs text-emerald-200/90 mt-0.5">
                Đọc tự động danh sách trích ngang, họ tên, mã HS, ngày sinh, giới tính, tổ, SĐT
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {step === 'input' ? (
            <>
              {/* Tabs: Upload File vs Paste Text */}
              <div className="flex items-center justify-between border-b border-stone-200 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setActiveTab('upload')}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'upload'
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Tải Lên File (Excel / CSV)</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('paste')}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === 'paste'
                        ? 'bg-emerald-800 text-white shadow-xs'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Dán Bảng Từ Excel (Ctrl+V)</span>
                  </button>
                </div>

                {/* Download Sample File */}
                <button
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors cursor-pointer"
                  title="Tải tệp Excel chuẩn mẫu để điền thông tin"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-700" />
                  <span className="hidden sm:inline">Tải file Excel mẫu (.xlsx)</span>
                  <span className="sm:hidden">File mẫu</span>
                </button>
              </div>

              {/* Tab 1: File Upload Box */}
              {activeTab === 'upload' ? (
                <div className="space-y-4">
                  <div
                    onDragEnter={() => setDragActive(true)}
                    onDragLeave={() => setDragActive(false)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragActive(false);
                      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                        handleFile(e.dataTransfer.files[0]);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                      dragActive
                        ? 'border-emerald-600 bg-emerald-50 scale-[1.01]'
                        : 'border-stone-300 hover:border-emerald-600 hover:bg-stone-50/80 bg-white'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls,.csv,.tsv,.txt"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          handleFile(e.target.files[0]);
                        }
                      }}
                    />

                    <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-3 shadow-inner">
                      <FileSpreadsheet className="w-7 h-7" />
                    </div>

                    <h4 className="text-sm sm:text-base font-bold text-stone-900">
                      Nhấp để chọn tệp hoặc kéo thả file Excel vào đây
                    </h4>
                    <p className="text-xs text-stone-500 mt-1 max-w-md mx-auto">
                      Hỗ trợ định dạng <strong>.xlsx</strong>, <strong>.xls</strong> (Microsoft Excel), <strong>.csv</strong>, hoặc bảng kết xuất từ hệ thống vnEdu, SMAS, CSDL ngành.
                    </p>

                    <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-stone-100 text-stone-700 text-xs font-semibold">
                      <Upload className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Chọn file từ máy tính</span>
                    </div>
                  </div>

                  {/* Format Notice */}
                  <div className="bg-amber-50 rounded-xl p-3.5 border border-amber-200 text-xs text-amber-900 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-bold">Hệ thống thông minh tự nhận diện cột:</strong> Bạn chỉ cần đảm bảo trong bảng có cột chứa <em>"Họ và tên"</em> (hoặc <em>"Họ đệm" + "Tên"</em>). Các cột khác như Ngày sinh, Giới tính, Dân tộc, Tổ, Chức vụ, SĐT sẽ được tự động ánh xạ và chuẩn hóa.
                    </div>
                  </div>
                </div>
              ) : (
                /* Tab 2: Paste Raw Data */
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-stone-700">
                      Dán các hàng sao chép từ Excel / Google Sheets vào đây:
                    </label>
                    <span className="text-[11px] text-stone-400">
                      Bao gồm cả dòng tiêu đề nếu có
                    </span>
                  </div>
                  <textarea
                    rows={8}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder={`Ví dụ sao chép từ Excel dán vào:\nSTT\tHọ và Tên\tNgày Sinh\tGiới Tính\tTổ\tChức Vụ\tSĐT\n1\tNguyễn Hoàng An\t12/03/2009\tNam\tTổ 1\tLớp trưởng\t0912-345-678\n2\tTrần Thị Mai Anh\t25/08/2009\tNữ\tTổ 1\tLớp phó\t0905-112-233`}
                    className="w-full p-3 font-mono text-xs rounded-xl border border-stone-300 focus:outline-hidden focus:ring-2 focus:ring-emerald-600 bg-stone-50"
                  />
                  <div className="flex justify-end">
                    <button
                      onClick={handlePasteSubmit}
                      disabled={!pastedText.trim() || isProcessing}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white shadow-xs transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                      <span>Xử lý & Xem trước danh sách</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Errors Display */}
              {parseErrors.length > 0 && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs space-y-1">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    <span>Thông báo xử lý file:</span>
                  </div>
                  <ul className="list-disc list-inside space-y-0.5 pl-1">
                    {parseErrors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            /* Step 2: Preview Parsed List */
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div>
                    <span className="text-xs sm:text-sm font-bold text-emerald-950">
                      Đã phân tích thành công <strong>{parsedStudents.length} học sinh</strong> từ tệp <em>{fileName}</em>
                    </span>
                    <p className="text-[11px] text-emerald-800">
                      Vui lòng kiểm tra lại bảng xem trước bên dưới trước khi lưu vào sổ lớp.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setStep('input')}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-stone-700 bg-white hover:bg-stone-100 border border-stone-300 transition-colors self-start sm:self-auto cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-stone-500" />
                  <span>Chọn tệp khác</span>
                </button>
              </div>

              {/* Choose Import Mode */}
              <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 space-y-2">
                <label className="text-xs font-bold text-stone-800 block">
                  Chọn chế độ nhập vào lớp 11A13 (Hiện đang có {currentStudentCount} học sinh):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                  <label 
                    onClick={() => setImportMode('replace')}
                    className={`p-2.5 rounded-xl border cursor-pointer flex flex-col gap-1 transition-all ${
                      importMode === 'replace'
                        ? 'border-emerald-700 bg-emerald-50/80 text-emerald-950 ring-1 ring-emerald-700'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold">
                      <input 
                        type="radio" 
                        name="importMode" 
                        checked={importMode === 'replace'} 
                        onChange={() => setImportMode('replace')} 
                        className="accent-emerald-700"
                      />
                      <span>Thay thế toàn bộ</span>
                    </div>
                    <span className="text-[11px] text-stone-500 pl-5">
                      Xóa danh sách cũ, tạo danh sách mới chuẩn theo file này ({parsedStudents.length} HS).
                    </span>
                  </label>

                  <label 
                    onClick={() => setImportMode('merge')}
                    className={`p-2.5 rounded-xl border cursor-pointer flex flex-col gap-1 transition-all ${
                      importMode === 'merge'
                        ? 'border-emerald-700 bg-emerald-50/80 text-emerald-950 ring-1 ring-emerald-700'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold">
                      <input 
                        type="radio" 
                        name="importMode" 
                        checked={importMode === 'merge'} 
                        onChange={() => setImportMode('merge')} 
                        className="accent-emerald-700"
                      />
                      <span>Cập nhật & Thêm mới</span>
                    </div>
                    <span className="text-[11px] text-stone-500 pl-5">
                      Trùng Mã HS hoặc Họ tên thì cập nhật thông tin, chưa có thì thêm mới.
                    </span>
                  </label>

                  <label 
                    onClick={() => setImportMode('append')}
                    className={`p-2.5 rounded-xl border cursor-pointer flex flex-col gap-1 transition-all ${
                      importMode === 'append'
                        ? 'border-emerald-700 bg-emerald-50/80 text-emerald-950 ring-1 ring-emerald-700'
                        : 'border-stone-200 bg-white text-stone-700 hover:border-stone-300'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold">
                      <input 
                        type="radio" 
                        name="importMode" 
                        checked={importMode === 'append'} 
                        onChange={() => setImportMode('append')} 
                        className="accent-emerald-700"
                      />
                      <span>Thêm tiếp vào cuối</span>
                    </div>
                    <span className="text-[11px] text-stone-500 pl-5">
                      Giữ nguyên {currentStudentCount} học sinh hiện tại, nối tiếp thêm {parsedStudents.length} học sinh.
                    </span>
                  </label>
                </div>
              </div>

              {/* Preview Table */}
              <div className="border border-stone-200 rounded-xl overflow-hidden">
                <div className="bg-stone-100 px-3 py-2 text-xs font-bold text-stone-700 flex justify-between items-center border-b border-stone-200">
                  <span>Bảng Xem Trước Dữ Liệu ({parsedStudents.length} học sinh)</span>
                  <span className="text-[11px] text-stone-500 font-normal">Cuộn để xem hết các cột</span>
                </div>
                <div className="overflow-x-auto max-h-72">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-stone-50 text-stone-600 font-semibold border-b border-stone-200 sticky top-0">
                      <tr>
                        <th className="p-2 w-10 text-center">STT</th>
                        <th className="p-2 min-w-[160px]">Họ và Tên</th>
                        <th className="p-2 min-w-[90px]">Mã HS</th>
                        <th className="p-2 min-w-[90px]">Ngày Sinh</th>
                        <th className="p-2 w-20">Giới Tính</th>
                        <th className="p-2 w-20">Dân Tộc</th>
                        <th className="p-2 w-20">Tổ</th>
                        <th className="p-2 min-w-[110px]">Chức Vụ</th>
                        <th className="p-2 min-w-[110px]">Số ĐT</th>
                        <th className="p-2 min-w-[140px]">Địa Chỉ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-200">
                      {parsedStudents.map((st, idx) => (
                        <tr key={idx} className="hover:bg-stone-50">
                          <td className="p-2 text-center text-stone-500 font-mono">{st.stt}</td>
                          <td className="p-2 font-bold text-stone-900">{st.hoTen}</td>
                          <td className="p-2 font-mono text-emerald-800">{st.maHocSinh}</td>
                          <td className="p-2 text-stone-600">{st.ngaySinh}</td>
                          <td className="p-2">
                            <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                              st.gioiTinh === 'Nữ' ? 'bg-rose-50 text-rose-700' : 'bg-blue-50 text-blue-700'
                            }`}>
                              {st.gioiTinh}
                            </span>
                          </td>
                          <td className="p-2 text-stone-600">{st.danToc}</td>
                          <td className="p-2 font-semibold text-stone-800">{st.to}</td>
                          <td className="p-2 text-stone-600">{st.chucVu}</td>
                          <td className="p-2 font-mono text-stone-600">{st.sdt}</td>
                          <td className="p-2 text-stone-500 truncate max-w-[160px]" title={st.diaChi || ''}>
                            {st.diaChi || '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-stone-50 border-t border-stone-200 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:text-stone-900 hover:bg-stone-200 transition-colors cursor-pointer"
          >
            Hủy Bỏ
          </button>

          {step === 'preview' ? (
            <button
              onClick={handleConfirmImport}
              disabled={parsedStudents.length === 0}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-800 hover:bg-emerald-900 text-white shadow-md hover:shadow-lg transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-amber-400" />
              <span>Xác Nhận Nhập ({parsedStudents.length} Học Sinh)</span>
            </button>
          ) : (
            <div className="text-xs text-stone-500">
              Chọn tệp để tiếp tục bước xem trước
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
