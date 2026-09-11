import React from 'react';
import { 
  Menu, 
  School, 
  User, 
  Download, 
  Upload, 
  Printer, 
  Settings as SettingsIcon,
  Calendar,
  Users,
  Sparkles,
  Music,
  Lock,
  Unlock,
  UserCheck
} from 'lucide-react';
import { ClassSettings } from '../types';
import { MusicPlayer } from './MusicPlayer';

interface HeaderProps {
  settings: ClassSettings;
  activeTab: string;
  onToggleMobileMenu: () => void;
  onOpenBackup: () => void;
  onOpenPrint: () => void;
  onOpenSettings: () => void;
  onQuickExport: () => void;
  totalStudents: number;
  currentActiveMa?: string;
  activeStudentName?: string;
  onOpenStudentLogin?: () => void;
  onSwitchToTeacher?: () => void;
}

const TAB_TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Tổng Quan Lớp Học',
    subtitle: 'Bảng điều khiển & thống kê số liệu toàn diện',
  },
  students: {
    title: 'Danh Sách Học Sinh',
    subtitle: 'Hồ sơ lý lịch, thông tin phụ huynh và phân tổ 11A13',
  },
  attendance: {
    title: 'Sổ Điểm Danh Chuyên Cần',
    subtitle: 'Theo dõi sĩ số, có phép, không phép và đi muộn',
  },
  emulation: {
    title: 'Thi Đua & Nề Nếp 4 Tổ',
    subtitle: 'Bảng xếp hạng thi đua, điểm cộng thưởng và vi phạm',
  },
  tasks: {
    title: 'Kế Hoạch & Nhiệm Vụ GVCN',
    subtitle: 'Theo dõi tiến độ các công tác chủ nhiệm',
  },
  meetings: {
    title: 'Sổ Biên Bản Sinh Hoạt Lớp',
    subtitle: 'Biên bản họp thứ Bảy, họp Ban cán sự và họp PHHS',
  },
  remarks: {
    title: 'Sổ Nhận Xét Học Sinh',
    subtitle: 'Ghi chú đánh giá phẩm chất và năng lực của từng em',
  },
  reports: {
    title: 'Báo Cáo & Thống Kê Số Liệu',
    subtitle: 'Tổng hợp phân tích chuyên cần, xếp hạng thi đua 4 tổ và xuất biểu mẫu',
  },
  permissions: {
    title: 'Phân Quyền Cho Học Sinh',
    subtitle: 'Quản lý quyền hạn truy cập, phân công nhiệm vụ và cấp mã PIN cho Ban cán sự lớp',
  },
};

export const Header: React.FC<HeaderProps> = ({
  settings,
  activeTab,
  onToggleMobileMenu,
  onOpenBackup,
  onOpenPrint,
  onOpenSettings,
  onQuickExport,
  totalStudents,
  currentActiveMa = 'teacher',
  activeStudentName,
  onOpenStudentLogin,
  onSwitchToTeacher,
}) => {
  const currentTabInfo = TAB_TITLES[activeTab] || {
    title: 'Sổ Chủ Nhiệm 11A13',
    subtitle: settings.schoolName,
  };

  return (
    <header className="bg-white border-b border-stone-200 sticky top-9 z-30 shadow-2xs">
      {/* Top micro bar */}
      <div className="bg-emerald-950 text-emerald-100 px-4 py-1.5 sm:px-6 flex items-center justify-between text-[11px] sm:text-xs">
        <div className="flex items-center gap-2 font-medium">
          <span className="font-semibold text-white uppercase">{settings.schoolName}</span>
          <span className="text-emerald-400">•</span>
          <span>Năm học: <strong className="text-amber-300">{settings.schoolYear}</strong></span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline-block text-emerald-300">
            {settings.teacherName}
          </span>
          <span className="bg-emerald-900 px-2 py-0.5 rounded-md font-bold text-white">
            Sĩ số: {totalStudents}/{settings.studentCount}
          </span>
        </div>
      </div>

      {/* Main Bar with Hamburger & Current Title */}
      <div className="px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Mobile hamburger button */}
          <button
            onClick={onToggleMobileMenu}
            className="lg:hidden p-2 rounded-xl text-stone-700 hover:text-stone-950 hover:bg-stone-100 border border-stone-200 transition-colors cursor-pointer"
            title="Mở menu điều hướng"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div>
            <h1 className="text-base sm:text-lg font-black text-stone-900 tracking-tight flex items-center gap-2">
              <span>{currentTabInfo.title}</span>
              <span className="hidden sm:inline-flex px-2 py-0.5 text-[11px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                {settings.className}
              </span>
            </h1>
            <p className="text-xs text-stone-500 hidden sm:block">
              {currentTabInfo.subtitle}
            </p>
          </div>
        </div>

        {/* Quick Actions in top bar */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Background Music Player */}
          <MusicPlayer />

          {/* Student Login Lock Button / Active Role Status */}
          {currentActiveMa !== 'teacher' ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300 text-xs shadow-2xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="font-bold text-stone-900 max-w-[100px] sm:max-w-[150px] truncate">
                {activeStudentName || 'Học sinh'}
              </span>
              {onSwitchToTeacher && (
                <button
                  onClick={onSwitchToTeacher}
                  className="text-[11px] font-bold text-emerald-800 hover:text-emerald-950 underline ml-1 cursor-pointer"
                  title="Quay lại quyền Giáo viên chủ nhiệm"
                >
                  Về GVCN
                </button>
              )}
            </div>
          ) : (
            onOpenStudentLogin && (
              <button
                onClick={onOpenStudentLogin}
                title="Khóa đăng nhập học sinh - Mã mở khóa: Abc@123"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-100/90 hover:bg-amber-200 border border-amber-300 transition-colors cursor-pointer shadow-2xs"
              >
                <Lock className="w-3.5 h-3.5 text-amber-700" />
                <span className="hidden md:inline">Khóa HS:</span>
                <span className="font-mono bg-white px-1.5 py-0.5 rounded text-[11px] text-amber-950 border border-amber-300">
                  {settings.studentAccessCode || 'Abc@123'}
                </span>
              </button>
            )
          )}

          <button
            onClick={onQuickExport}
            title="Tải tệp sao lưu JSON"
            className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-stone-700 bg-stone-100 hover:bg-stone-200 transition-colors border border-stone-200 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 text-stone-600" />
            <span>Xuất JSON</span>
          </button>

          <button
            onClick={onOpenPrint}
            title="In ấn danh sách & báo cáo chuẩn A4"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 transition-colors border border-emerald-200 cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-700" />
            <span className="hidden sm:inline">In Ấn</span>
          </button>

          <button
            onClick={onOpenBackup}
            title="Nhập/Xuất & Khôi phục dữ liệu"
            className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium text-stone-700 bg-stone-100 hover:bg-stone-200 transition-colors border border-stone-200 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-stone-600" />
            <span className="hidden md:inline">Sao lưu</span>
          </button>

          <button
            onClick={onOpenSettings}
            title="Cấu hình lớp học & mã khóa học sinh"
            className="p-1.5 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors border border-stone-200 cursor-pointer"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
