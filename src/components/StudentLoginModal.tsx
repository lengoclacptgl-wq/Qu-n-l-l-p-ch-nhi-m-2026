import React, { useState, useEffect } from 'react';
import { 
  X, 
  Lock, 
  Unlock, 
  KeyRound, 
  UserCheck, 
  ShieldAlert, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle,
  Eye,
  EyeOff,
  Search,
  Sparkles,
  ArrowRight,
  LogOut
} from 'lucide-react';
import { Student, StudentPermissionConfig } from '../types';

interface StudentLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  studentPermissions: Record<string, StudentPermissionConfig>;
  studentAccessCode?: string;
  currentActiveMa: string;
  onLoginSuccess: (maHocSinh: string) => void;
  onSwitchToTeacher: () => void;
}

export const StudentLoginModal: React.FC<StudentLoginModalProps> = ({
  isOpen,
  onClose,
  students,
  studentPermissions,
  studentAccessCode = 'Abc@123',
  currentActiveMa,
  onLoginSuccess,
  onSwitchToTeacher,
}) => {
  if (!isOpen) return null;

  const [selectedStudentMa, setSelectedStudentMa] = useState<string>('');
  const [accessCodeInput, setAccessCodeInput] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Initial selection
  useEffect(() => {
    if (currentActiveMa !== 'teacher') {
      setSelectedStudentMa(currentActiveMa);
    } else if (students.length > 0 && !selectedStudentMa) {
      // Default to class leader if available
      const leader = students.find(s => s.chucVu.toLowerCase().includes('lớp trưởng')) || students[0];
      setSelectedStudentMa(leader.maHocSinh);
    }
  }, [isOpen, currentActiveMa, students]);

  const activeStudentObj = students.find(s => s.maHocSinh === selectedStudentMa);
  const activeStudentPerm = selectedStudentMa ? studentPermissions[selectedStudentMa] : null;

  // Filter students
  const filteredStudents = students.filter(s => 
    s.hoTen.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.maHocSinh.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.chucVu.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.to.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!selectedStudentMa) {
      setErrorMessage('Vui lòng chọn tài khoản học sinh!');
      return;
    }

    const enteredCode = accessCodeInput.trim();
    if (!enteredCode) {
      setErrorMessage('Vui lòng nhập mã khóa đăng nhập học sinh (Abc@123)!');
      return;
    }

    // Check against class studentAccessCode (Abc@123) OR student's individual pinCode
    const masterCode = (studentAccessCode || 'Abc@123').trim();
    const individualPin = activeStudentPerm?.pinCode?.trim();

    const isMatchMaster = enteredCode === masterCode;
    const isMatchIndividual = individualPin && enteredCode === individualPin;

    if (isMatchMaster || isMatchIndividual) {
      setSuccessMessage(`Mở khóa thành công! Chào mừng ${activeStudentObj?.hoTen || 'bạn'}.`);
      setTimeout(() => {
        onLoginSuccess(selectedStudentMa);
        onClose();
        setAccessCodeInput('');
        setSuccessMessage('');
      }, 500);
    } else {
      setErrorMessage('Mã khóa đăng nhập không đúng! Vui lòng nhập đúng mã khóa học sinh (Abc@123) hoặc mã PIN cán sự.');
    }
  };

  const handleFillDefaultCode = () => {
    setAccessCodeInput(studentAccessCode || 'Abc@123');
    setErrorMessage('');
  };

  return (
    <div className="fixed inset-0 bg-stone-950/70 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl overflow-hidden my-auto border border-stone-200 animate-in fade-in zoom-in-95 duration-200">
        
        {/* Modal Top Banner */}
        <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white p-5 sm:p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-emerald-200 hover:text-white hover:bg-emerald-700/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center shadow-inner">
              <Lock className="w-6 h-6 text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base sm:text-lg text-white tracking-tight">
                  Khóa Đăng Nhập Học Sinh
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-stone-950">
                  Lớp 11A13
                </span>
              </div>
              <p className="text-xs text-emerald-200 mt-0.5">
                Xác thực quyền truy cập Ban cán sự & Học sinh
              </p>
            </div>
          </div>
        </div>

        {/* Current status banner if already logged in as a student */}
        {currentActiveMa !== 'teacher' && (
          <div className="bg-amber-50 border-b border-amber-200 p-3.5 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <span className="text-stone-600">Đang đăng nhập: </span>
                <strong className="text-stone-900">
                  {students.find(s => s.maHocSinh === currentActiveMa)?.hoTen}
                </strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                onSwitchToTeacher();
                onClose();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-700 text-white hover:bg-emerald-800 transition-colors cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Về quyền GVCN</span>
            </button>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="p-5 sm:p-6 space-y-4">
          
          {/* Step 1: Student Account Selection */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-stone-800 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-4 h-4 text-emerald-700" />
                1. Chọn Tài Khoản Học Sinh / Cán Sự
              </span>
              <span className="text-[11px] text-stone-400 font-normal">
                {students.length} học sinh
              </span>
            </label>

            {/* Quick Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm theo tên, chức vụ, hoặc tổ..."
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-stone-200 text-xs bg-stone-50 focus:bg-white focus:ring-2 focus:ring-emerald-600"
              />
            </div>

            {/* Dropdown Select */}
            <select
              value={selectedStudentMa}
              onChange={(e) => setSelectedStudentMa(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white font-medium text-stone-900 focus:ring-2 focus:ring-emerald-600 cursor-pointer shadow-2xs"
            >
              <optgroup label="Ban Cán Sự Lớp 11A13 (Được phân quyền)">
                {filteredStudents
                  .filter(s => s.chucVu !== 'Học sinh' && s.chucVu.trim() !== '')
                  .map(s => (
                    <option key={s.maHocSinh} value={s.maHocSinh}>
                      ⭐ {s.chucVu}: {s.hoTen} ({s.to})
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Tất Cả Học Sinh">
                {filteredStudents.map(s => (
                  <option key={s.maHocSinh} value={s.maHocSinh}>
                    {s.stt}. {s.hoTen} - {s.chucVu || 'Học sinh'} ({s.to})
                  </option>
                ))}
              </optgroup>
            </select>

            {/* Student Preview Card */}
            {activeStudentObj && (
              <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-950 text-sm">{activeStudentObj.hoTen}</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-200/80 text-emerald-900">
                    {activeStudentObj.chucVu || 'Học sinh'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-stone-500 text-[11px]">
                  <span>{activeStudentObj.to} • Mã: {activeStudentObj.maHocSinh}</span>
                  <span className="text-emerald-800 font-medium">
                    {activeStudentPerm?.permissions.length ? `${activeStudentPerm.permissions.length} quyền cấp` : 'Quyền cơ bản'}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Step 2: Access Password Code */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-stone-800 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-amber-700" />
                2. Nhập Mã Khóa Đăng Nhập
              </label>
              
              <button
                type="button"
                onClick={handleFillDefaultCode}
                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-900 hover:underline inline-flex items-center gap-1 cursor-pointer"
                title="Bấm để tự động điền mã khóa Abc@123"
              >
                <Sparkles className="w-3 h-3 text-amber-600" />
                Điền mẫu: <span className="font-mono underline">{studentAccessCode || 'Abc@123'}</span>
              </button>
            </div>

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={accessCodeInput}
                onChange={(e) => {
                  setAccessCodeInput(e.target.value);
                  setErrorMessage('');
                }}
                placeholder="Nhập mã Abc@123..."
                autoFocus
                className="w-full px-3.5 py-2.5 pr-10 rounded-xl border border-stone-300 text-sm font-mono tracking-wider bg-white focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 shadow-2xs"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-stone-400 hover:text-stone-600 cursor-pointer"
                title={showPassword ? 'Ẩn mã' : 'Hiện mã'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-[11px] text-stone-500">
              * Mã khóa đăng nhập chung của lớp 11A13 là: <strong className="font-mono text-emerald-800 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">Abc@123</strong>
            </p>
          </div>

          {/* Feedback messages */}
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="leading-snug">
                <p className="font-bold">Đăng nhập thất bại</p>
                <p>{errorMessage}</p>
              </div>
            </div>
          )}

          {successMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <p className="font-bold">{successMessage}</p>
            </div>
          )}

          {/* Buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-stone-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
            >
              Đóng
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Unlock className="w-4 h-4 text-amber-300" />
              <span>Mở Khóa Đăng Nhập</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
