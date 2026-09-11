import React from 'react';
import { 
  LayoutDashboard, 
  Users, 
  CalendarCheck, 
  Award, 
  ClipboardList, 
  FileText, 
  MessageSquare, 
  Download, 
  Upload, 
  Printer, 
  Settings as SettingsIcon, 
  School, 
  Sparkles, 
  X, 
  ChevronRight,
  ShieldAlert,
  ShieldCheck,
  FileSpreadsheet,
  BarChart3
} from 'lucide-react';
import { ClassSettings } from '../types';

interface SidebarProps {
  settings: ClassSettings;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onOpenBackup: () => void;
  onOpenPrint: () => void;
  onOpenSettings: () => void;
  onQuickExport: () => void;
  onOpenImportStudents: () => void;
  totalStudents: number;
  totalTasks: number;
  totalMeetings: number;
}

export const Sidebar: React.FC<SidebarProps> = ({
  settings,
  activeTab,
  setActiveTab,
  isOpenMobile,
  onCloseMobile,
  onOpenBackup,
  onOpenPrint,
  onOpenSettings,
  onQuickExport,
  onOpenImportStudents,
  totalStudents,
  totalTasks,
  totalMeetings,
}) => {
  const menuItems = [
    {
      id: 'dashboard',
      label: 'Tổng Quan',
      icon: LayoutDashboard,
      badge: null,
      desc: 'Báo cáo & số liệu',
    },
    {
      id: 'students',
      label: 'Danh Sách Học Sinh',
      icon: Users,
      badge: `${totalStudents} em`,
      badgeColor: 'bg-emerald-100 text-emerald-800',
      desc: 'Hồ sơ 4 Tổ',
    },
    {
      id: 'attendance',
      label: 'Sổ Điểm Danh',
      icon: CalendarCheck,
      badge: 'Chuyên cần',
      badgeColor: 'bg-blue-100 text-blue-800',
      desc: 'Hàng ngày & tháng',
    },
    {
      id: 'emulation',
      label: 'Thi Đua & Nề Nếp',
      icon: Award,
      badge: '4 Tổ',
      badgeColor: 'bg-amber-100 text-amber-800',
      desc: 'Điểm thưởng & vi phạm',
    },
    {
      id: 'tasks',
      label: 'Kế Hoạch & Nhiệm Vụ',
      icon: ClipboardList,
      badge: `${totalTasks} việc`,
      badgeColor: 'bg-purple-100 text-purple-800',
      desc: 'Công tác GVCN',
    },
    {
      id: 'meetings',
      label: 'Biên Bản Sinh Hoạt',
      icon: FileText,
      badge: `${totalMeetings}`,
      badgeColor: 'bg-stone-200 text-stone-700',
      desc: 'Họp lớp & PHHS',
    },
    {
      id: 'remarks',
      label: 'Sổ Nhận Xét',
      icon: MessageSquare,
      badge: null,
      desc: 'Đánh giá học sinh',
    },
    {
      id: 'reports',
      label: 'Báo Cáo Thống Kê',
      icon: BarChart3,
      badge: null,
      desc: 'Biểu đồ & Xuất Excel',
    },
    {
      id: 'permissions',
      label: 'Phân Quyền Học Sinh',
      icon: ShieldCheck,
      badge: 'Ban cán sự',
      badgeColor: 'bg-emerald-100 text-emerald-800',
      desc: 'Cấp quyền & mã PIN',
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpenMobile && (
        <div 
          onClick={onCloseMobile}
          className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-stone-200 flex flex-col transition-transform duration-200 ease-in-out lg:translate-x-0 lg:sticky lg:top-9 lg:h-[calc(100vh-2.25rem)] lg:shrink-0 ${
          isOpenMobile ? 'translate-x-0 shadow-2xl' : '-translate-x-full lg:shadow-none'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-4 sm:p-5 border-b border-stone-200 bg-emerald-900 text-white relative">
          {/* Close button on mobile */}
          <button
            onClick={onCloseMobile}
            className="lg:hidden absolute top-4 right-4 p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-[11px] font-semibold tracking-wider text-emerald-200 uppercase font-mono">
            <School className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{settings.schoolName}</span>
          </div>

          <div className="flex items-center gap-3 mt-3">
            <div className="w-12 h-12 rounded-xl bg-amber-400 text-stone-950 font-black text-xl flex items-center justify-center shadow-md shrink-0">
              {settings.className}
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="text-base font-black text-white tracking-tight leading-tight truncate">
                Sổ Chủ Nhiệm {settings.className}
              </h1>
              <p className="text-xs text-emerald-100 font-medium truncate mt-0.5">
                {settings.teacherName}
              </p>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-300 mt-0.5">
                <span>Năm học: {settings.schoolYear}</span>
                <span>•</span>
                <span className="font-semibold text-white">{totalStudents}/{settings.studentCount} HS</span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Menu (Menu Dọc) */}
        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Danh Mục Quản Lý
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer group ${
                  isActive
                    ? 'bg-emerald-800 text-white font-bold shadow-xs'
                    : 'text-stone-700 hover:bg-stone-100 hover:text-stone-950'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? 'bg-emerald-700 text-amber-300'
                        : 'bg-stone-100 text-stone-600 group-hover:bg-emerald-100 group-hover:text-emerald-800'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>

                  <div className="text-left min-w-0">
                    <p className="truncate text-xs leading-tight">{item.label}</p>
                    <span
                      className={`text-[10px] block leading-tight ${
                        isActive ? 'text-emerald-200' : 'text-stone-400'
                      }`}
                    >
                      {item.desc}
                    </span>
                  </div>
                </div>

                {item.badge && (
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                      isActive
                        ? 'bg-emerald-950/40 text-emerald-100 border border-emerald-600'
                        : item.badgeColor
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom Utility Tools in Sidebar */}
        <div className="p-3 border-t border-stone-200 bg-stone-50 space-y-1.5">
          <div className="px-2 pb-1 text-[11px] font-bold uppercase tracking-wider text-stone-400">
            Công Cụ & Tiện Ích
          </div>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              onClick={() => {
                onOpenImportStudents();
                onCloseMobile();
              }}
              title="Nhập danh sách học sinh từ file Excel (.xlsx, .xls) hoặc CSV"
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold text-amber-900 bg-amber-100/70 hover:bg-amber-200/80 border border-amber-300 transition-colors cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="truncate">Nhập Excel</span>
            </button>

            <button
              onClick={() => {
                onOpenPrint();
                onCloseMobile();
              }}
              title="In ấn sổ sách và danh sách chuẩn A4"
              className="flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-xs font-bold text-emerald-800 bg-emerald-100/70 hover:bg-emerald-200/80 border border-emerald-200 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span className="truncate">In ấn (A4)</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1">
            <button
              onClick={() => {
                onQuickExport();
                onCloseMobile();
              }}
              title="Xuất tệp dữ liệu JSON"
              className="flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg text-[11px] font-semibold text-stone-700 hover:text-emerald-900 bg-white hover:bg-emerald-50 border border-stone-200 transition-colors cursor-pointer"
            >
              <Download className="w-3 h-3 text-emerald-700 shrink-0" />
              <span className="truncate">JSON</span>
            </button>

            <button
              onClick={() => {
                onOpenBackup();
                onCloseMobile();
              }}
              title="Sao lưu & Phục hồi dữ liệu"
              className="flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg text-[11px] font-semibold text-stone-700 hover:text-emerald-900 bg-white hover:bg-emerald-50 border border-stone-200 transition-colors cursor-pointer"
            >
              <Upload className="w-3 h-3 text-blue-600 shrink-0" />
              <span className="truncate">Sao lưu</span>
            </button>

            <button
              onClick={() => {
                onOpenSettings();
                onCloseMobile();
              }}
              title="Cài đặt thông tin lớp học"
              className="flex items-center justify-center gap-1 px-1.5 py-1.5 rounded-lg text-[11px] font-semibold text-stone-700 hover:text-stone-900 bg-white hover:bg-stone-100 border border-stone-200 transition-colors cursor-pointer"
            >
              <SettingsIcon className="w-3 h-3 text-stone-600 shrink-0" />
              <span className="truncate">Cài đặt</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
