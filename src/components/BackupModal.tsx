import React, { useState } from 'react';
import { 
  X, 
  Download, 
  Upload, 
  RotateCcw, 
  Copy, 
  Check, 
  FileJson, 
  AlertTriangle 
} from 'lucide-react';
import { ClassroomData } from '../types';
import { exportToJsonFile } from '../storage';

interface BackupModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ClassroomData;
  onImportData: (data: ClassroomData) => void;
  onResetData: () => void;
}

export const BackupModal: React.FC<BackupModalProps> = ({
  isOpen,
  onClose,
  data,
  onImportData,
  onResetData,
}) => {
  if (!isOpen) return null;

  const [copied, setCopied] = useState(false);
  const [pasteText, setPasteText] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const jsonString = JSON.stringify(data, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg('');
    setSuccessMsg('');
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const text = evt.target?.result as string;
        const parsed = JSON.parse(text);
        if (!parsed.students || !Array.isArray(parsed.students)) {
          throw new Error('Tệp JSON không đúng định dạng (thiếu mảng students).');
        }
        onImportData(parsed);
        setSuccessMsg(`Nhập thành công dữ liệu với ${parsed.students.length} học sinh!`);
        setTimeout(() => onClose(), 1500);
      } catch (err: any) {
        setErrorMsg('Lỗi đọc tệp JSON: ' + (err.message || 'Dữ liệu không hợp lệ'));
      }
    };
    reader.readAsText(file);
  };

  const handleImportText = () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!pasteText.trim()) {
      setErrorMsg('Vui lòng dán nội dung JSON vào ô bên dưới.');
      return;
    }

    try {
      const parsed = JSON.parse(pasteText.trim());
      if (!parsed.students || !Array.isArray(parsed.students)) {
        throw new Error('Dữ liệu JSON thiếu danh sách học sinh (students).');
      }
      onImportData(parsed);
      setSuccessMsg(`Đã phục hồi thành công dữ liệu với ${parsed.students.length} học sinh!`);
      setTimeout(() => onClose(), 1500);
    } catch (err: any) {
      setErrorMsg('Dữ liệu JSON không hợp lệ: ' + (err.message || 'Cú pháp sai'));
    }
  };

  return (
    <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto border border-stone-200">
        {/* Header */}
        <div className="bg-emerald-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileJson className="w-5 h-5 text-emerald-300" />
            <h3 className="font-bold text-base">Sao Lưu, Phục Hồi & Quản Lý Dữ Liệu JSON</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-emerald-300 hover:text-white hover:bg-emerald-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5 text-xs sm:text-sm">
          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 font-semibold">
              <Check className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Action 1: Export */}
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-stone-900 text-sm">Xuất Tệp Dữ Liệu (.json)</h4>
                <p className="text-xs text-stone-500">Tải xuống toàn bộ hồ sơ 38 học sinh, điểm danh, nề nếp và kế hoạch.</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-200 hover:bg-stone-300 text-stone-800 text-xs font-semibold cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Đã sao chép' : 'Copy JSON'}</span>
                </button>
                <button
                  onClick={() => exportToJsonFile(data)}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải Về Máy</span>
                </button>
              </div>
            </div>
          </div>

          {/* Action 2: Import File */}
          <div className="p-4 rounded-xl bg-stone-50 border border-stone-200 space-y-2">
            <h4 className="font-bold text-stone-900 text-sm">Nhập Tệp Sao Lưu (.json)</h4>
            <p className="text-xs text-stone-500">Chọn tệp JSON đã sao lưu từ máy tính để phục hồi dữ liệu vào hệ thống:</p>
            <input
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="w-full text-xs text-stone-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-700 file:text-white hover:file:bg-emerald-800 cursor-pointer"
            />
          </div>

          {/* Action 3: Paste JSON text */}
          <div className="space-y-2">
            <h4 className="font-bold text-stone-900 text-sm">Hoặc Dán Nội Dung JSON</h4>
            <textarea
              placeholder="Dán toàn bộ mã JSON vào đây..."
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              rows={3}
              className="w-full p-2.5 rounded-xl border border-stone-300 text-xs font-mono bg-stone-50 focus:ring-2 focus:ring-emerald-600 resize-none"
            />
            <button
              onClick={handleImportText}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-stone-800 hover:bg-stone-900 text-white cursor-pointer"
            >
              Phục Hồi Từ Nội Dung Dán
            </button>
          </div>

          {/* Action 4: Reset Default */}
          <div className="pt-3 border-t border-stone-200 flex items-center justify-between">
            <div>
              <p className="font-bold text-rose-700 text-xs">Khôi phục dữ liệu ban đầu</p>
              <p className="text-[11px] text-stone-500">Đặt lại danh sách 38 học sinh và thiết lập gốc từ hệ thống.</p>
            </div>
            <button
              onClick={() => {
                if (window.confirm('Bạn có chắc muốn khôi phục về dữ liệu lớp 11A13 mặc định ban đầu?')) {
                  onResetData();
                  onClose();
                }
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Khôi Phục Gốc</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
