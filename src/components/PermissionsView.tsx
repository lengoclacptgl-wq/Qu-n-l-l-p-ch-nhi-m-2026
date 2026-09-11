import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { 
  ShieldCheck, 
  ShieldAlert, 
  KeyRound, 
  Users, 
  UserCheck, 
  Check, 
  X, 
  Search, 
  Filter, 
  Edit3, 
  Sparkles, 
  Printer, 
  FileSpreadsheet, 
  Lock, 
  Unlock, 
  Eye, 
  EyeOff, 
  RefreshCw, 
  Award, 
  CalendarCheck, 
  ClipboardList, 
  FileText, 
  Settings, 
  HelpCircle,
  ChevronRight,
  Info
} from 'lucide-react';
import { Student, StudentPermissionConfig, PermissionKey } from '../types';
import { ALL_PERMISSIONS, ROLE_PRESETS, RolePreset } from '../permissionsUtil';

interface PermissionsViewProps {
  students: Student[];
  studentPermissions: Record<string, StudentPermissionConfig>;
  onUpdatePermission: (config: StudentPermissionConfig) => void;
  onBatchUpdatePermissions: (configs: Record<string, StudentPermissionConfig>) => void;
  currentActiveMa: string; // 'teacher' or a student's maHocSinh
  onSwitchActiveUser: (ma: string) => void;
  onOpenPrint: () => void;
  studentAccessCode?: string;
  onOpenStudentLogin?: () => void;
}

export const PermissionsView: React.FC<PermissionsViewProps> = ({
  students,
  studentPermissions,
  onUpdatePermission,
  onBatchUpdatePermissions,
  currentActiveMa,
  onSwitchActiveUser,
  onOpenPrint,
  studentAccessCode = 'Abc@123',
  onOpenStudentLogin,
}) => {
  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTo, setSelectedTo] = useState<string>('all');
  const [filterCadreOnly, setFilterCadreOnly] = useState(false);
  
  // Edit modal
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [tempRoleTitle, setTempRoleTitle] = useState('');
  const [tempPermissions, setTempPermissions] = useState<PermissionKey[]>([]);
  const [tempPinCode, setTempPinCode] = useState('');
  const [tempIsActive, setTempIsActive] = useState(true);
  const [tempNotes, setTempNotes] = useState('');

  // Matrix view toggle
  const [showMatrix, setShowMatrix] = useState(false);
  // Show PINs toggle
  const [showPins, setShowPins] = useState(false);

  // Active student config
  const activeStudentConfig = currentActiveMa !== 'teacher' ? studentPermissions[currentActiveMa] : null;
  const activeStudentObj = currentActiveMa !== 'teacher' ? students.find(s => s.maHocSinh === currentActiveMa) : null;

  // Filtered students list
  const filteredStudents = useMemo(() => {
    return students.filter((s) => {
      const matchSearch =
        s.hoTen.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.maHocSinh.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.chucVu.toLowerCase().includes(searchQuery.toLowerCase());
      const matchTo = selectedTo === 'all' || s.to === selectedTo;
      const isCadre = s.chucVu !== 'Học sinh' && s.chucVu.trim() !== '';
      const matchCadre = !filterCadreOnly || isCadre;
      return matchSearch && matchTo && matchCadre;
    });
  }, [students, searchQuery, selectedTo, filterCadreOnly]);

  // Statistics
  const totalCadres = students.filter(s => s.chucVu !== 'Học sinh' && s.chucVu.trim() !== '').length;
  const permissionConfigs = Object.values(studentPermissions) as StudentPermissionConfig[];
  const attendancePermCount = permissionConfigs.filter(p => 
    p.isActive && (p.permissions.includes('attendance_all') || p.permissions.includes('attendance_group'))
  ).length;
  const emulationPermCount = permissionConfigs.filter(p => 
    p.isActive && (p.permissions.includes('emulation_all') || p.permissions.includes('emulation_group'))
  ).length;
  const tasksPermCount = permissionConfigs.filter(p => 
    p.isActive && p.permissions.includes('tasks_manage')
  ).length;

  // Handle auto assign roles based on chucVu
  const handleAutoAssignRoles = () => {
    if (!window.confirm('Hệ thống sẽ tự động gán quyền chuẩn cho Ban cán sự lớp 11A13 theo chức vụ hiện tại. Bạn có muốn tiếp tục?')) {
      return;
    }

    const updated: Record<string, StudentPermissionConfig> = { ...studentPermissions };
    students.forEach((s) => {
      const titleLower = (s.chucVu || '').toLowerCase();
      let matchedPreset = ROLE_PRESETS.find(p => p.id === 'student')!;
      let roleTitle = 'Học sinh';

      if (titleLower.includes('lớp trưởng')) {
        matchedPreset = ROLE_PRESETS.find(p => p.id === 'class_leader')!;
        roleTitle = 'Lớp trưởng';
      } else if (titleLower.includes('học tập')) {
        matchedPreset = ROLE_PRESETS.find(p => p.id === 'vice_academic')!;
        roleTitle = 'Lớp phó học tập';
      } else if (titleLower.includes('lao động') || titleLower.includes('đời sống')) {
        matchedPreset = ROLE_PRESETS.find(p => p.id === 'vice_labor')!;
        roleTitle = 'Lớp phó lao động';
      } else if (titleLower.includes('tổ trưởng')) {
        matchedPreset = ROLE_PRESETS.find(p => p.id === 'group_leader')!;
        roleTitle = s.chucVu;
      } else if (titleLower.includes('cờ đỏ') || titleLower.includes('sao đỏ')) {
        matchedPreset = ROLE_PRESETS.find(p => p.id === 'red_flag')!;
        roleTitle = 'Đội cờ đỏ';
      }

      const cleanDigits = s.maHocSinh.replace(/\D/g, '');
      const defaultPin = cleanDigits.length >= 4 ? cleanDigits.slice(-4) : '1234';

      updated[s.maHocSinh] = {
        maHocSinh: s.maHocSinh,
        roleTitle,
        permissions: [...matchedPreset.permissions],
        pinCode: updated[s.maHocSinh]?.pinCode || defaultPin,
        isActive: true,
        updatedAt: new Date().toISOString(),
      };
    });

    onBatchUpdatePermissions(updated);
  };

  // Open edit modal
  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    const cfg = studentPermissions[student.maHocSinh];
    if (cfg) {
      setTempRoleTitle(cfg.roleTitle || student.chucVu);
      setTempPermissions([...cfg.permissions]);
      setTempPinCode(cfg.pinCode || '');
      setTempIsActive(cfg.isActive);
      setTempNotes(cfg.notes || '');
    } else {
      setTempRoleTitle(student.chucVu);
      setTempPermissions([]);
      setTempPinCode(student.maHocSinh.slice(-4) || '1234');
      setTempIsActive(true);
      setTempNotes('');
    }
  };

  // Apply preset to current editing student
  const handleApplyPreset = (preset: RolePreset) => {
    setTempRoleTitle(preset.name);
    setTempPermissions([...preset.permissions]);
  };

  // Toggle permission checkbox
  const handleTogglePermission = (key: PermissionKey) => {
    if (tempPermissions.includes(key)) {
      setTempPermissions(tempPermissions.filter(k => k !== key));
    } else {
      setTempPermissions([...tempPermissions, key]);
    }
  };

  // Save student permission
  const handleSaveModal = () => {
    if (!editingStudent) return;
    const updatedConfig: StudentPermissionConfig = {
      maHocSinh: editingStudent.maHocSinh,
      roleTitle: tempRoleTitle || editingStudent.chucVu,
      permissions: tempPermissions,
      pinCode: tempPinCode.trim() || '1234',
      isActive: tempIsActive,
      notes: tempNotes,
      updatedAt: new Date().toISOString(),
    };
    onUpdatePermission(updatedConfig);
    setEditingStudent(null);
  };

  // Export permissions to Excel
  const handleExportExcel = () => {
    const dataRows = students.map((s, idx) => {
      const cfg = studentPermissions[s.maHocSinh];
      const perms = cfg ? cfg.permissions : [];
      return {
        'STT': idx + 1,
        'Họ và Tên': s.hoTen,
        'Mã Học Sinh': s.maHocSinh,
        'Tổ': s.to,
        'Chức Vụ Trường': s.chucVu,
        'Vai Trò Hệ Thống': cfg?.roleTitle || 'Học sinh',
        'Số Lượng Quyền': perms.length,
        'Điểm Danh Toàn Lớp': perms.includes('attendance_all') ? 'Có' : 'Không',
        'Điểm Danh Tổ': perms.includes('attendance_group') ? 'Có' : 'Không',
        'Chấm Thi Đua Toàn Lớp': perms.includes('emulation_all') ? 'Có' : 'Không',
        'Chấm Thi Đua Tổ': perms.includes('emulation_group') ? 'Có' : 'Không',
        'Quản Lý Nhiệm Vụ': perms.includes('tasks_manage') ? 'Có' : 'Không',
        'Ghi Biên Bản': perms.includes('meetings_write') ? 'Có' : 'Không',
        'Ghi Nhận Xét': perms.includes('remarks_write') ? 'Có' : 'Không',
        'Xem Báo Cáo': perms.includes('reports_view') ? 'Có' : 'Không',
        'Mã PIN': cfg?.pinCode || '',
        'Trạng Thái': cfg?.isActive ? 'Hoạt động' : 'Tạm khóa',
      };
    });

    const ws = XLSX.utils.json_to_sheet(dataRows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'PhanQuyenBanCanSu');
    XLSX.writeFile(wb, 'Phan_Quyen_Hoc_Sinh_11A13.xlsx');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Role Switcher Banner */}
      <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-800">
              <ShieldCheck className="w-4 h-4 text-emerald-700" />
              <span>Quản Lý Phân Quyền & Ban Cán Sự Lớp</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
              Phân Quyền Cho Học Sinh Lớp 11A13
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Trao quyền điều hành nề nếp, điểm danh, chấm thi đua cho Ban cán sự lớp theo chuẩn phân cấp giáo dục THPT
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleAutoAssignRoles}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-stone-900 shadow-xs transition-colors cursor-pointer"
              title="Tự động gán quyền theo danh sách chức vụ hiện tại"
            >
              <Sparkles className="w-4 h-4 text-stone-900" />
              <span>Tự Động Phân Quyền</span>
            </button>

            <button
              onClick={() => setShowMatrix(!showMatrix)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                showMatrix
                  ? 'bg-emerald-800 text-white border-emerald-800'
                  : 'bg-stone-100 text-stone-800 border-stone-300 hover:bg-stone-200'
              }`}
            >
              <ClipboardList className="w-4 h-4" />
              <span>{showMatrix ? 'Ẩn Ma Trận' : 'Ma Trận Quyền Chuẩn'}</span>
            </button>

            <button
              onClick={handleExportExcel}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-800 hover:bg-emerald-900 text-white transition-colors shadow-xs cursor-pointer"
            >
              <FileSpreadsheet className="w-4 h-4 text-amber-300" />
              <span>Xuất Excel</span>
            </button>

            <button
              onClick={onOpenPrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 text-emerald-800" />
              <span>In A4</span>
            </button>
          </div>
        </div>

        {/* STUDENT ACCESS LOCK BANNER (Mã khóa đăng nhập học sinh Abc@123) */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 via-amber-400/10 to-emerald-500/15 border border-amber-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/60 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-black text-stone-900 text-sm">
                  Khóa Đăng Nhập Học Sinh & Ban Cán Sự
                </h4>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200 text-amber-950 border border-amber-300">
                  Mật khẩu chung
                </span>
              </div>
              <p className="text-xs text-stone-600 mt-0.5 flex items-center gap-1.5 flex-wrap">
                <span>Mã khóa đăng nhập:</span>
                <span className="font-mono font-black text-emerald-950 bg-white px-2 py-0.5 rounded-md border border-amber-300 text-xs shadow-2xs">
                  {studentAccessCode || 'Abc@123'}
                </span>
                <span className="text-[11px] text-stone-400">
                  (Học sinh & Cán sự cần nhập đúng mã này để mở khóa giao diện điểm danh và chấm thi đua)
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => {
                const code = studentAccessCode || 'Abc@123';
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(code);
                }
                alert(`Đã sao chép mã khóa học sinh: ${code}`);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-stone-50 text-stone-700 border border-stone-300 shadow-2xs transition-colors cursor-pointer"
              title="Sao chép mã Abc@123"
            >
              <KeyRound className="w-3.5 h-3.5 text-amber-600" />
              <span>Sao chép mã</span>
            </button>

            {onOpenStudentLogin && (
              <button
                onClick={onOpenStudentLogin}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white shadow-xs transition-colors cursor-pointer"
                title="Mở cổng khóa đăng nhập học sinh với mã Abc@123"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Mở Khóa Đăng Nhập</span>
              </button>
            )}
          </div>
        </div>

        {/* ACTIVE ROLE SIMULATOR (Mô phỏng vai trò đang đăng nhập) */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-stone-900 via-emerald-950 to-stone-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-emerald-800/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-600/30 border border-emerald-500/50 flex items-center justify-center shrink-0">
              {currentActiveMa === 'teacher' ? (
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              ) : (
                <UserCheck className="w-5 h-5 text-amber-400" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-stone-300 font-medium">Chế độ xem & quyền hạn hiện tại:</span>
                <span className="px-2 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-400 text-stone-950">
                  {currentActiveMa === 'teacher' ? 'GVCN: Lê Ngọc Lạc' : activeStudentObj?.hoTen}
                </span>
              </div>
              <p className="text-xs text-stone-400 mt-0.5">
                {currentActiveMa === 'teacher'
                  ? 'Toàn quyền quản trị hệ thống (Full Admin) – Không bị giới hạn thao tác.'
                  : `Đang đăng nhập vai trò: ${activeStudentConfig?.roleTitle || activeStudentObj?.chucVu} (${activeStudentObj?.to}) • Được cấp ${activeStudentConfig?.permissions.length || 0} quyền.`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {currentActiveMa !== 'teacher' && (
              <button
                onClick={() => onSwitchActiveUser('teacher')}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-700 hover:bg-emerald-600 text-white transition-colors cursor-pointer shadow-xs"
              >
                Trở lại quyền GVCN
              </button>
            )}

            <select
              value={currentActiveMa}
              onChange={(e) => onSwitchActiveUser(e.target.value)}
              className="px-3 py-1.5 bg-stone-800 border border-stone-700 text-stone-200 rounded-lg text-xs font-medium cursor-pointer focus:ring-1 focus:ring-emerald-500"
            >
              <option value="teacher">👑 Giáo viên chủ nhiệm (GVCN)</option>
              <optgroup label="Ban cán sự lớp 11A13">
                {students
                  .filter(s => s.chucVu !== 'Học sinh')
                  .map(s => (
                    <option key={s.maHocSinh} value={s.maHocSinh}>
                      {s.chucVu}: {s.hoTen} ({s.to})
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Tất cả học sinh">
                {students.map(s => (
                  <option key={s.maHocSinh} value={s.maHocSinh}>
                    {s.stt}. {s.hoTen} - {s.chucVu || 'Học sinh'}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>
      </div>

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Ban Cán Sự Lớp</span>
            <Users className="w-4 h-4 text-emerald-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-stone-900">{totalCadres}</span>
            <span className="text-xs text-stone-500">cán sự được phân công</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Lớp trưởng, các lớp phó & 4 tổ trưởng</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Quyền Điểm Danh</span>
            <CalendarCheck className="w-4 h-4 text-blue-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-blue-700">{attendancePermCount}</span>
            <span className="text-xs text-stone-500">học sinh được cấp</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Gồm Lớp trưởng & các Tổ trưởng</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Quyền Chấm Thi Đua</span>
            <Award className="w-4 h-4 text-amber-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-amber-700">{emulationPermCount}</span>
            <span className="text-xs text-stone-500">học sinh được cấp</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Ghi nhận điểm cộng / trừ nề nếp</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-stone-500">
            <span>Quyền Giao Việc</span>
            <ClipboardList className="w-4 h-4 text-purple-700" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-purple-700">{tasksPermCount}</span>
            <span className="text-xs text-stone-500">học sinh được cấp</span>
          </div>
          <p className="text-[11px] text-stone-400 mt-1">Điều phối phân công trực nhật</p>
        </div>
      </div>

      {/* OPTIONAL: PERMISSION MATRIX VIEW */}
      {showMatrix && (
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div>
              <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-emerald-700" />
                <span>Ma Trận Phân Quyền Theo Chức Danh Chuẩn THPT</span>
              </h3>
              <p className="text-xs text-stone-500">Bảng đối chiếu quyền hạn giữa các vai trò trong lớp</p>
            </div>
            <button
              onClick={() => setShowMatrix(false)}
              className="text-xs text-stone-500 hover:text-stone-800 p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-stone-700">
                  <th className="p-2.5 font-bold min-w-[160px]">Vai Trò / Nhóm Quyền</th>
                  <th className="p-2.5 text-center font-bold">Điểm danh toàn lớp</th>
                  <th className="p-2.5 text-center font-bold">Điểm danh Tổ</th>
                  <th className="p-2.5 text-center font-bold">Chấm thi đua cả lớp</th>
                  <th className="p-2.5 text-center font-bold">Chấm thi đua Tổ</th>
                  <th className="p-2.5 text-center font-bold">Quản lý nhiệm vụ</th>
                  <th className="p-2.5 text-center font-bold">Ghi biên bản</th>
                  <th className="p-2.5 text-center font-bold">Ghi nhận xét</th>
                  <th className="p-2.5 text-center font-bold">Xem báo cáo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {ROLE_PRESETS.map((role) => (
                  <tr key={role.id} className="hover:bg-stone-50/80">
                    <td className="p-2.5">
                      <div className="font-bold text-stone-900">{role.name}</div>
                      <div className="text-[10px] text-stone-400">{role.description}</div>
                    </td>
                    <td className="p-2.5 text-center">
                      {role.permissions.includes('attendance_all') ? (
                        <span className="inline-flex p-1 bg-emerald-100 text-emerald-800 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-stone-300">—</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {role.permissions.includes('attendance_group') ? (
                        <span className="inline-flex p-1 bg-emerald-100 text-emerald-800 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-stone-300">—</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {role.permissions.includes('emulation_all') ? (
                        <span className="inline-flex p-1 bg-amber-100 text-amber-800 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-stone-300">—</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {role.permissions.includes('emulation_group') ? (
                        <span className="inline-flex p-1 bg-amber-100 text-amber-800 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-stone-300">—</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {role.permissions.includes('tasks_manage') ? (
                        <span className="inline-flex p-1 bg-purple-100 text-purple-800 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-stone-300">—</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {role.permissions.includes('meetings_write') ? (
                        <span className="inline-flex p-1 bg-blue-100 text-blue-800 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-stone-300">—</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {role.permissions.includes('remarks_write') ? (
                        <span className="inline-flex p-1 bg-teal-100 text-teal-800 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-stone-300">—</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      {role.permissions.includes('reports_view') ? (
                        <span className="inline-flex p-1 bg-emerald-100 text-emerald-800 rounded-full">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      ) : (
                        <span className="text-stone-300">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm theo tên học sinh, mã HS, chức vụ..."
            className="w-full pl-9 pr-4 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-800 placeholder-stone-400 focus:outline-hidden focus:ring-2 focus:ring-emerald-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <select
            value={selectedTo}
            onChange={(e) => setSelectedTo(e.target.value)}
            className="px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 cursor-pointer focus:ring-2 focus:ring-emerald-700"
          >
            <option value="all">Tất cả 4 Tổ</option>
            <option value="Tổ 1">Tổ 1</option>
            <option value="Tổ 2">Tổ 2</option>
            <option value="Tổ 3">Tổ 3</option>
            <option value="Tổ 4">Tổ 4</option>
          </select>

          <button
            onClick={() => setFilterCadreOnly(!filterCadreOnly)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              filterCadreOnly
                ? 'bg-emerald-800 text-white border-emerald-800'
                : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
            }`}
          >
            {filterCadreOnly ? '✓ Chỉ cán sự' : 'Tất cả học sinh'}
          </button>

          <button
            onClick={() => setShowPins(!showPins)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-stone-50 hover:bg-stone-100 text-stone-700 border border-stone-200 transition-colors cursor-pointer"
            title="Ẩn/Hiện mã PIN truy cập nhanh"
          >
            {showPins ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{showPins ? 'Ẩn PIN' : 'Hiện PIN'}</span>
          </button>
        </div>
      </div>

      {/* STUDENT PERMISSION ROSTER TABLE */}
      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-stone-200 flex items-center justify-between bg-stone-50/50">
          <div className="flex items-center gap-2 text-xs font-bold text-stone-700">
            <Users className="w-4 h-4 text-emerald-800" />
            <span>Danh Sách Phân Quyền Học Sinh ({filteredStudents.length} em)</span>
          </div>
          <span className="text-[11px] text-stone-400">
            Nhấp &quot;Sửa Quyền&quot; để bật/tắt quyền hạn chi tiết cho từng em
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-stone-50 text-stone-600 font-semibold border-b border-stone-200">
              <tr>
                <th className="p-3 w-12 text-center">STT</th>
                <th className="p-3 min-w-[160px]">Họ và Tên</th>
                <th className="p-3 text-center">Tổ</th>
                <th className="p-3">Chức Vụ Trường</th>
                <th className="p-3">Vai Trò Phân Quyền</th>
                <th className="p-3 text-center">Số Quyền</th>
                <th className="p-3 text-center">Mã PIN</th>
                <th className="p-3 text-center">Trạng Thái</th>
                <th className="p-3 text-right">Thao Tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredStudents.map((student) => {
                const cfg = studentPermissions[student.maHocSinh];
                const permissionsList = cfg ? cfg.permissions : [];
                const roleTitle = cfg?.roleTitle || student.chucVu;
                const isCadre = student.chucVu !== 'Học sinh' && student.chucVu.trim() !== '';

                return (
                  <tr key={student.maHocSinh} className="hover:bg-stone-50/80 transition-colors">
                    <td className="p-3 text-center font-semibold text-stone-400">
                      {student.stt}
                    </td>
                    <td className="p-3">
                      <div className="font-bold text-stone-900">{student.hoTen}</div>
                      <div className="text-[10px] text-stone-400 font-mono">{student.maHocSinh}</div>
                    </td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-100 text-stone-700">
                        {student.to}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                        isCadre ? 'bg-amber-100 text-amber-900 font-bold' : 'text-stone-600'
                      }`}>
                        {student.chucVu}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded-lg text-xs font-bold ${
                          roleTitle.includes('Lớp trưởng')
                            ? 'bg-blue-100 text-blue-900 border border-blue-200'
                            : roleTitle.includes('Lớp phó')
                            ? 'bg-indigo-100 text-indigo-900 border border-indigo-200'
                            : roleTitle.includes('Tổ trưởng')
                            ? 'bg-amber-100 text-amber-900 border border-amber-200'
                            : roleTitle.includes('cờ đỏ')
                            ? 'bg-rose-100 text-rose-900 border border-rose-200'
                            : 'bg-stone-100 text-stone-700'
                        }`}>
                          {roleTitle}
                        </span>
                      </div>
                    </td>
                    <td className="p-3 text-center">
                      <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                        permissionsList.length > 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-stone-100 text-stone-500'
                      }`}>
                        {permissionsList.length} quyền
                      </span>
                    </td>
                    <td className="p-3 text-center font-mono">
                      {showPins ? (
                        <span className="font-bold text-stone-800 bg-stone-100 px-2 py-0.5 rounded-md">
                          {cfg?.pinCode || student.maHocSinh.slice(-4)}
                        </span>
                      ) : (
                        <span className="text-stone-400">••••</span>
                      )}
                    </td>
                    <td className="p-3 text-center">
                      {cfg?.isActive !== false ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                          <Check className="w-3 h-3" /> Hoạt động
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                          <Lock className="w-3 h-3" /> Đã khóa
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => onSwitchActiveUser(student.maHocSinh)}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors cursor-pointer"
                          title="Đăng nhập thử vai trò của học sinh này"
                        >
                          Giả lập
                        </button>
                        <button
                          onClick={() => openEditModal(student)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-800 hover:bg-emerald-900 text-white transition-colors cursor-pointer"
                        >
                          <Edit3 className="w-3 h-3" />
                          <span>Sửa Quyền</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* EDIT STUDENT PERMISSION MODAL */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-stone-200 my-auto animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="bg-emerald-900 text-white p-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-emerald-300 font-semibold uppercase tracking-wider block">
                  Thiết Lập Quyền Hạn Ban Cán Sự
                </span>
                <h3 className="text-lg font-black text-white mt-0.5">
                  {editingStudent.hoTen} ({editingStudent.to})
                </h3>
                <p className="text-xs text-emerald-200">
                  Mã HS: <span className="font-mono">{editingStudent.maHocSinh}</span> • Chức vụ: <strong>{editingStudent.chucVu}</strong>
                </p>
              </div>
              <button
                onClick={() => setEditingStudent(null)}
                className="p-1.5 rounded-lg text-emerald-300 hover:text-white hover:bg-emerald-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Preset Role Fast Selection */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-2">
                  Áp dụng mẫu quyền nhanh:
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {ROLE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleApplyPreset(preset)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
                        tempRoleTitle === preset.name
                          ? 'bg-emerald-800 text-white border-emerald-800 shadow-xs'
                          : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Role Title & PIN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-stone-100">
                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Tên Vai Trò Hệ Thống:
                  </label>
                  <input
                    type="text"
                    value={tempRoleTitle}
                    onChange={(e) => setTempRoleTitle(e.target.value)}
                    placeholder="Ví dụ: Lớp trưởng, Tổ trưởng Tổ 1..."
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-medium text-stone-800 focus:ring-2 focus:ring-emerald-700"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-stone-700 block mb-1">
                    Mã PIN Bảo Vệ (4 số):
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={tempPinCode}
                    onChange={(e) => setTempPinCode(e.target.value)}
                    placeholder="Ví dụ: 1234 hoặc 4 số cuối mã HS"
                    className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs font-mono font-bold text-stone-800 focus:ring-2 focus:ring-emerald-700"
                  />
                </div>
              </div>

              {/* Status Toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-stone-50 border border-stone-200">
                <div>
                  <span className="text-xs font-bold text-stone-800 block">Kích hoạt quyền truy cập:</span>
                  <span className="text-[11px] text-stone-500">Tạm khóa nếu học sinh chuyển chức vụ hoặc vi phạm kỷ luật</span>
                </div>
                <button
                  type="button"
                  onClick={() => setTempIsActive(!tempIsActive)}
                  className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-colors ${
                    tempIsActive ? 'bg-emerald-700 justify-end' : 'bg-stone-300 justify-start'
                  }`}
                >
                  <div className="w-4 h-4 rounded-full bg-white shadow-xs" />
                </button>
              </div>

              {/* Detailed Permission Checkboxes */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-stone-800 block">
                    Danh mục quyền hạn chi tiết ({tempPermissions.length}/{ALL_PERMISSIONS.length} quyền):
                  </label>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setTempPermissions(ALL_PERMISSIONS.map(p => p.key))}
                      className="text-[11px] text-emerald-800 hover:underline font-semibold cursor-pointer"
                    >
                      Chọn tất cả
                    </button>
                    <span className="text-stone-300">|</span>
                    <button
                      type="button"
                      onClick={() => setTempPermissions([])}
                      className="text-[11px] text-stone-500 hover:underline cursor-pointer"
                    >
                      Bỏ chọn
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ALL_PERMISSIONS.map((perm) => {
                    const isChecked = tempPermissions.includes(perm.key);
                    return (
                      <div
                        key={perm.key}
                        onClick={() => handleTogglePermission(perm.key)}
                        className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-all flex items-start gap-2.5 ${
                          isChecked
                            ? 'bg-emerald-50/70 border-emerald-300 text-emerald-950'
                            : 'bg-stone-50/50 border-stone-200 text-stone-600 hover:bg-stone-100/50'
                        }`}
                      >
                        <div className={`w-4 h-4 rounded-md border flex items-center justify-center mt-0.5 shrink-0 ${
                          isChecked ? 'bg-emerald-800 border-emerald-800 text-white' : 'border-stone-300 bg-white'
                        }`}>
                          {isChecked && <Check className="w-3 h-3" />}
                        </div>
                        <div>
                          <span className="font-bold block leading-tight">{perm.label}</span>
                          <span className="text-[10px] text-stone-500 leading-tight block mt-0.5">
                            {perm.description}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-xs font-bold text-stone-700 block mb-1">
                  Ghi chú phân công nhiệm vụ:
                </label>
                <textarea
                  rows={2}
                  value={tempNotes}
                  onChange={(e) => setTempNotes(e.target.value)}
                  placeholder="Ghi chú phân công cụ thể cho học sinh này..."
                  className="w-full px-3 py-2 bg-stone-50 border border-stone-200 rounded-xl text-xs text-stone-800 focus:ring-2 focus:ring-emerald-700"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-stone-50 border-t border-stone-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-700 hover:bg-stone-200 transition-colors cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleSaveModal}
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-800 hover:bg-emerald-900 text-white shadow-xs transition-colors cursor-pointer"
              >
                Lưu Phân Quyền
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
