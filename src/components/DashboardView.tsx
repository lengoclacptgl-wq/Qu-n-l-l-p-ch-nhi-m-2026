import React from 'react';
import { 
  Users, 
  Award, 
  CheckCircle2, 
  CalendarCheck, 
  Clock, 
  ChevronRight, 
  ShieldAlert,
  Flame,
  UserCheck,
  Building,
  GraduationCap,
  BarChart3,
  ShieldCheck
} from 'lucide-react';
import { ClassroomData, Student, Task, EmulationLog } from '../types';

interface DashboardViewProps {
  data: ClassroomData;
  onNavigate: (tab: string) => void;
  onSelectStudent: (student: Student) => void;
  onToggleTask: (taskId: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  data,
  onNavigate,
  onSelectStudent,
  onToggleTask,
}) => {
  const { students, settings, tasks, emulationLogs, attendance } = data;

  // Gender count
  const maleCount = students.filter(s => s.gioiTinh === 'Nam').length;
  const femaleCount = students.filter(s => s.gioiTinh === 'Nữ').length;

  // Ethnicity distribution
  const ethnicityMap: Record<string, number> = {};
  students.forEach(s => {
    ethnicityMap[s.danToc] = (ethnicityMap[s.danToc] || 0) + 1;
  });

  // Group distribution
  const groupMap: Record<string, Student[]> = {
    'Tổ 1': [],
    'Tổ 2': [],
    'Tổ 3': [],
    'Tổ 4': [],
  };
  students.forEach(s => {
    if (groupMap[s.to]) {
      groupMap[s.to].push(s);
    }
  });

  // Today attendance (or latest date available)
  const attendanceDates = Object.keys(attendance).sort().reverse();
  const latestDate = attendanceDates[0] || '2026-09-06';
  const latestAttendance = attendance[latestDate] || {};
  let presentCount = 0;
  let absentExcusedCount = 0;
  let absentUnexcusedCount = 0;
  let lateCount = 0;

  students.forEach(s => {
    const status = latestAttendance[s.maHocSinh]?.status || 'present';
    if (status === 'present') presentCount++;
    else if (status === 'absent_excused') absentExcusedCount++;
    else if (status === 'absent_unexcused') absentUnexcusedCount++;
    else if (status === 'late') lateCount++;
  });

  const attendanceRate = students.length > 0 
    ? Math.round(((presentCount + lateCount) / students.length) * 100) 
    : 100;

  // Emulation points by group
  const groupScores: Record<string, number> = { 'Tổ 1': 0, 'Tổ 2': 0, 'Tổ 3': 0, 'Tổ 4': 0 };
  emulationLogs.forEach(log => {
    const pts = log.type === 'plus' ? log.points : -log.points;
    if (groupScores[log.to] !== undefined) {
      groupScores[log.to] += pts;
    }
  });

  // Cadres (Ban cán sự lớp)
  const classLeader = students.find(s => s.chucVu.toLowerCase().includes('lớp trưởng'));
  const viceLeader = students.find(s => s.chucVu.toLowerCase().includes('lớp phó'));
  const groupLeaders = students.filter(s => s.chucVu.toLowerCase().includes('tổ trưởng'));

  // Pending tasks
  const pendingTasks = tasks.filter(t => t.status !== 'completed');
  const highPriorityTasks = pendingTasks.filter(t => t.priority === 'high');

  return (
    <div className="space-y-6 pb-12">
      {/* Slogan Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white p-5 sm:p-7 shadow-sm relative overflow-hidden">
        <div className="absolute -right-10 -bottom-10 opacity-10 pointer-events-none">
          <Building className="w-64 h-64" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-700/80 text-emerald-200 text-xs font-semibold mb-3 border border-emerald-600/60">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>Thông Điệp Năm Học {settings.schoolYear}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-amber-300 tracking-tight mb-2">
            {settings.slogan}
          </h2>
          <p className="text-emerald-100 text-xs sm:text-sm leading-relaxed">
            Chào mừng Thầy <strong>{settings.teacherName}</strong> đến với Hệ thống Quản lý Sổ Chủ nhiệm điện tử Lớp <strong>{settings.className}</strong> – {settings.schoolName}. Toàn bộ thông tin học sinh, chuyên cần, nề nếp thi đua và công tác chủ nhiệm được cập nhật trực quan và đồng bộ tức thời.
          </p>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              onClick={() => onNavigate('attendance')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-stone-900 font-bold text-xs sm:text-sm shadow-sm transition-all cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              Điểm danh hôm nay ({latestDate})
            </button>
            <button
              onClick={() => onNavigate('emulation')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-700/80 hover:bg-emerald-600/90 text-white font-semibold text-xs sm:text-sm border border-emerald-500/50 transition-all cursor-pointer"
            >
              <Flame className="w-4 h-4 text-amber-400" />
              Chấm điểm thi đua
            </button>
            <button
              onClick={() => onNavigate('tasks')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-950/60 hover:bg-emerald-950 text-emerald-200 font-medium text-xs sm:text-sm border border-emerald-800 transition-all cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              Nhiệm vụ cần làm ({pendingTasks.length})
            </button>
            <button
              onClick={() => onNavigate('reports')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-800/80 hover:bg-teal-700 text-teal-100 font-medium text-xs sm:text-sm border border-teal-600/50 transition-all cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-amber-300" />
              Báo cáo & Thống kê
            </button>
            <button
              onClick={() => onNavigate('permissions')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 font-medium text-xs sm:text-sm border border-emerald-600/50 transition-all cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-300" />
              Phân quyền cán sự
            </button>
          </div>
        </div>
      </div>

      {/* 4 Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Sĩ số */}
        <div 
          onClick={() => onNavigate('students')}
          className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-600">Sĩ số học sinh</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-stone-900">{students.length}</span>
            <span className="text-xs text-stone-500">/ {settings.studentCount} chỉ tiêu</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>Nam: <strong className="text-stone-800">{maleCount}</strong> em ({Math.round(maleCount/students.length*100)}%)</span>
            <span className="text-stone-300">•</span>
            <span>Nữ: <strong className="text-stone-800">{femaleCount}</strong> em ({Math.round(femaleCount/students.length*100)}%)</span>
          </div>
        </div>

        {/* Card 2: Chuyên cần */}
        <div 
          onClick={() => onNavigate('attendance')}
          className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-600">Chuyên cần ({latestDate})</span>
            <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center group-hover:bg-teal-600 group-hover:text-white transition-colors">
              <CalendarCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-700">{attendanceRate}%</span>
            <span className="text-xs text-stone-500">tỷ lệ có mặt</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>Có mặt: <strong className="text-emerald-700">{presentCount}</strong></span>
            <span>Vắng: <strong className={absentExcusedCount + absentUnexcusedCount > 0 ? "text-rose-600" : "text-stone-600"}>{absentExcusedCount + absentUnexcusedCount}</strong></span>
            <span>Muộn: <strong className={lateCount > 0 ? "text-amber-600" : "text-stone-600"}>{lateCount}</strong></span>
          </div>
        </div>

        {/* Card 3: Thi đua & Điểm thưởng */}
        <div 
          onClick={() => onNavigate('emulation')}
          className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs hover:border-amber-300 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-600">Nề nếp & Thi đua</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center group-hover:bg-amber-500 group-hover:text-white transition-colors">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-stone-900">{emulationLogs.length}</span>
            <span className="text-xs text-stone-500">lượt ghi nhận</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>Tổ 1: <strong>{groupScores['Tổ 1']}đ</strong></span>
            <span>Tổ 2: <strong>{groupScores['Tổ 2']}đ</strong></span>
            <span>Tổ 3: <strong>{groupScores['Tổ 3']}đ</strong></span>
            <span>Tổ 4: <strong>{groupScores['Tổ 4']}đ</strong></span>
          </div>
        </div>

        {/* Card 4: Nhiệm vụ GVCN */}
        <div 
          onClick={() => onNavigate('tasks')}
          className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs hover:border-blue-300 hover:shadow-sm transition-all cursor-pointer group"
        >
          <div className="flex items-center justify-between text-stone-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-600">Kế hoạch GVCN</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-black text-stone-900">{pendingTasks.length}</span>
            <span className="text-xs text-stone-500">việc cần xử lý</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
            <span className="text-rose-600 font-medium">Ưu tiên cao: {highPriorityTasks.length}</span>
            <span className="text-stone-500">Đã xong: {tasks.filter(t => t.status === 'completed').length}/{tasks.length}</span>
          </div>
        </div>
      </div>

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col (2 cols wide): Ban Cán Sự Lớp & Cơ Cấu Tổ */}
        <div className="lg:col-span-2 space-y-6">
          {/* Ban Cán Sự Lớp 11A13 */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-xs p-5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-700" />
                <h3 className="font-bold text-stone-900 text-base">Ban Cán Sự Lớp 11A13 & Ban Cán Sự 4 Tổ</h3>
              </div>
              <button 
                onClick={() => onNavigate('students')}
                className="text-xs text-emerald-700 hover:text-emerald-800 font-semibold inline-flex items-center gap-1 cursor-pointer"
              >
                Xem chi tiết <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Lớp trưởng */}
              {classLeader && (
                <div 
                  onClick={() => onSelectStudent(classLeader)}
                  className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200/80 hover:bg-amber-100/70 transition-all cursor-pointer flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-amber-500 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                    LT
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold uppercase text-amber-900 bg-amber-200/80 px-1.5 py-0.5 rounded">
                        Lớp Trưởng
                      </span>
                      <span className="text-xs text-stone-500">{classLeader.to}</span>
                    </div>
                    <p className="font-bold text-stone-900 truncate mt-0.5 text-sm">{classLeader.hoTen}</p>
                    <p className="text-xs text-stone-600">SĐT: {classLeader.sdt}</p>
                  </div>
                </div>
              )}

              {/* Lớp phó */}
              {viceLeader && (
                <div 
                  onClick={() => onSelectStudent(viceLeader)}
                  className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200/80 hover:bg-teal-100/70 transition-all cursor-pointer flex items-center gap-3"
                >
                  <div className="w-10 h-10 rounded-full bg-teal-600 text-white font-bold flex items-center justify-center text-sm shadow-xs shrink-0">
                    LP
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold uppercase text-teal-900 bg-teal-200/80 px-1.5 py-0.5 rounded">
                        Lớp Phó Lao Động
                      </span>
                      <span className="text-xs text-stone-500">{viceLeader.to}</span>
                    </div>
                    <p className="font-bold text-stone-900 truncate mt-0.5 text-sm">{viceLeader.hoTen}</p>
                    <p className="text-xs text-stone-600">SĐT: {viceLeader.sdt}</p>
                  </div>
                </div>
              )}

              {/* 4 Tổ trưởng */}
              {groupLeaders.map((leader) => (
                <div 
                  key={leader.maHocSinh}
                  onClick={() => onSelectStudent(leader)}
                  className="p-3 rounded-xl bg-stone-50 border border-stone-200 hover:bg-emerald-50/60 hover:border-emerald-200 transition-all cursor-pointer flex items-center gap-3"
                >
                  <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-xs shrink-0">
                    {leader.to.replace('Tổ ', 'T')}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-emerald-800">{leader.chucVu}</span>
                      <span className="text-xs text-stone-400">STT #{leader.stt}</span>
                    </div>
                    <p className="font-semibold text-stone-900 truncate text-sm">{leader.hoTen}</p>
                    <p className="text-xs text-stone-500">{leader.danToc} • SĐT: {leader.sdt}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cơ cấu 4 Tổ học sinh */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-xs p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-stone-900 text-base">Phân Bổ 4 Tổ Sinh Hoạt & Học Tập</h3>
              <span className="text-xs text-stone-500">Mỗi tổ 9–10 học sinh</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {(['Tổ 1', 'Tổ 2', 'Tổ 3', 'Tổ 4'] as const).map(groupName => {
                const members = groupMap[groupName] || [];
                const males = members.filter(m => m.gioiTinh === 'Nam').length;
                const females = members.filter(m => m.gioiTinh === 'Nữ').length;
                const leader = members.find(m => m.chucVu.includes('Tổ trưởng'));
                const score = groupScores[groupName] || 0;

                return (
                  <div 
                    key={groupName}
                    className="p-4 rounded-xl border border-stone-200 bg-stone-50/50 hover:bg-stone-50 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-stone-900 text-sm">{groupName}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800">
                          {score > 0 ? `+${score}` : `${score}`} đ
                        </span>
                      </div>
                      <div className="text-2xl font-black text-emerald-800 mb-1">
                        {members.length} <span className="text-xs font-normal text-stone-500">học sinh</span>
                      </div>
                      <p className="text-xs text-stone-600 mb-2">
                        {males} Nam • {females} Nữ
                      </p>
                    </div>

                    <div className="pt-2 border-t border-stone-200/80 text-xs">
                      <span className="text-stone-400 block text-[11px]">Tổ trưởng:</span>
                      <span className="font-medium text-stone-800 truncate block">
                        {leader ? leader.hoTen : 'Chưa chỉ định'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Col: Kế hoạch GVCN & Cơ cấu Dân tộc */}
        <div className="space-y-6">
          {/* Nhiệm vụ GVCN cần hoàn thành */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-700" />
                <h3 className="font-bold text-stone-900 text-sm">Công Tác Chủ Nhiệm Tuần Này</h3>
              </div>
              <button
                onClick={() => onNavigate('tasks')}
                className="text-xs text-emerald-700 font-semibold hover:underline cursor-pointer"
              >
                Xem tất cả
              </button>
            </div>

            <div className="space-y-2.5">
              {tasks.slice(0, 4).map((task: Task) => (
                <div
                  key={task.id}
                  className={`p-3 rounded-lg border text-xs transition-all ${
                    task.status === 'completed'
                      ? 'bg-stone-50 border-stone-200 opacity-60'
                      : task.priority === 'high'
                      ? 'bg-rose-50/50 border-rose-200'
                      : 'bg-white border-stone-200'
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <button
                      onClick={() => onToggleTask(task.id)}
                      className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 cursor-pointer ${
                        task.status === 'completed'
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-stone-400 bg-white hover:border-emerald-600'
                      }`}
                    >
                      {task.status === 'completed' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold ${task.status === 'completed' ? 'line-through text-stone-500' : 'text-stone-900'}`}>
                        {task.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-stone-500">
                        <span>Hạn: {task.dueDate}</span>
                        {task.priority === 'high' && (
                          <span className="text-rose-700 font-bold bg-rose-100 px-1.5 rounded">Gấp</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cơ cấu Dân tộc */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-xs p-5">
            <h3 className="font-bold text-stone-900 text-sm mb-3">Thống Kê Thành Phần Dân Tộc</h3>
            <div className="space-y-3">
              {Object.entries(ethnicityMap)
                .sort((a, b) => b[1] - a[1])
                .map(([ethnicity, count]) => {
                  const percentage = Math.round((count / students.length) * 100);
                  return (
                    <div key={ethnicity}>
                      <div className="flex justify-between text-xs font-medium text-stone-700 mb-1">
                        <span>{ethnicity}</span>
                        <span className="font-bold text-stone-900">{count} em ({percentage}%)</span>
                      </div>
                      <div className="w-full h-2 bg-stone-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-emerald-600 rounded-full transition-all duration-500" 
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
            <div className="mt-4 pt-3 border-t border-stone-100 text-[11px] text-stone-500">
              * THPT Trần Quốc Tuấn có tỷ lệ học sinh đồng bào thiểu số (Gia-rai, Ê-đê, Tày) cao, GVCN cần chú trọng công tác nắm bắt tâm lý và liên hệ phụ huynh.
            </div>
          </div>

          {/* Hoạt động thi đua mới ghi nhận */}
          <div className="bg-white rounded-xl border border-stone-200 shadow-xs p-5">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-stone-900 text-sm">Nhật Ký Thi Đua Gần Nhất</h3>
              <button
                onClick={() => onNavigate('emulation')}
                className="text-xs text-emerald-700 font-semibold hover:underline cursor-pointer"
              >
                Ghi điểm
              </button>
            </div>

            {emulationLogs.length === 0 ? (
              <p className="text-xs text-stone-400 py-4 text-center">Chưa có lượt ghi nhận nào trong tuần.</p>
            ) : (
              <div className="space-y-2">
                {emulationLogs.slice(0, 3).map((log: EmulationLog) => (
                  <div key={log.id} className="p-2.5 rounded-lg bg-stone-50 border border-stone-200/70 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-stone-900">{log.studentName}</span>
                      <span className={`font-bold px-1.5 py-0.5 rounded text-[11px] ${
                        log.type === 'plus' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {log.type === 'plus' ? `+${log.points}` : `-${log.points}`}
                      </span>
                    </div>
                    <p className="text-stone-600 mt-1 text-[11px]">{log.criteriaName}</p>
                    {log.note && <p className="text-stone-500 italic text-[11px] mt-0.5">"{log.note}"</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
