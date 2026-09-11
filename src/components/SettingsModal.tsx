import React, { useState } from 'react';
import { X, Settings as SettingsIcon, Save, KeyRound, Lock } from 'lucide-react';
import { ClassSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ClassSettings;
  onSave: (settings: ClassSettings) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  settings,
  onSave,
}) => {
  if (!isOpen) return null;

  const [teacherName, setTeacherName] = useState(settings.teacherName);
  const [className, setClassName] = useState(settings.className);
  const [schoolName, setSchoolName] = useState(settings.schoolName);
  const [schoolYear, setSchoolYear] = useState(settings.schoolYear);
  const [studentCount, setStudentCount] = useState(settings.studentCount);
  const [slogan, setSlogan] = useState(settings.slogan);
  const [studentAccessCode, setStudentAccessCode] = useState(settings.studentAccessCode || 'Abc@123');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      teacherName: teacherName.trim(),
      className: className.trim(),
      schoolName: schoolName.trim(),
      schoolYear: schoolYear.trim(),
      studentCount,
      slogan: slogan.trim(),
      studentAccessCode: studentAccessCode.trim() || 'Abc@123',
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden my-auto border border-stone-200">
        <div className="bg-emerald-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-emerald-300" />
            <h3 className="font-bold text-base">Cấu Hình Thông Tin Lớp Học & GVCN</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-emerald-300 hover:text-white hover:bg-emerald-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs sm:text-sm">
          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Tên Giáo Viên Chủ Nhiệm</label>
            <input
              type="text"
              value={teacherName}
              onChange={(e) => setTeacherName(e.target.value)}
              required
              className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Tên Lớp</label>
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Sĩ Số Chỉ Tiêu</label>
              <input
                type="number"
                value={studentCount}
                onChange={(e) => setStudentCount(parseInt(e.target.value) || 39)}
                required
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Tên Trường</label>
              <input
                type="text"
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                required
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Năm Học</label>
              <input
                type="text"
                value={schoolYear}
                onChange={(e) => setSchoolYear(e.target.value)}
                required
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Khẩu Hiệu / Slogan Lớp Học</label>
            <textarea
              value={slogan}
              onChange={(e) => setSlogan(e.target.value)}
              rows={2}
              required
              className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white resize-none"
            />
          </div>

          <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-200 space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-amber-950 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-700" />
                Mã Khóa Đăng Nhập Học Sinh & Cán Sự
              </label>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-200/80 text-amber-950 font-bold">
                Mặc định: Abc@123
              </span>
            </div>
            <input
              type="text"
              value={studentAccessCode}
              onChange={(e) => setStudentAccessCode(e.target.value)}
              placeholder="VD: Abc@123"
              required
              className="w-full px-3 py-2 border border-amber-300 rounded-xl bg-white font-mono font-bold text-stone-900 focus:ring-2 focus:ring-amber-500"
            />
            <p className="text-[11px] text-amber-800 leading-tight">
              Mã bảo mật chung dùng để học sinh mở khóa cổng đăng nhập điểm danh, ghi nhận nề nếp và tra cứu thông tin cá nhân.
            </p>
          </div>

          <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Cập Nhật Cấu Hình</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
