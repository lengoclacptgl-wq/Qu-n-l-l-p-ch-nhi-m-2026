import React, { useState, useMemo } from 'react';
import * as XLSX from 'xlsx';
import { 
  BarChart3, 
  TrendingUp, 
  Calendar, 
  Award, 
  Users, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Printer, 
  Download, 
  Copy, 
  FileSpreadsheet, 
  Sparkles, 
  Check, 
  Building, 
  Percent, 
  ListChecks, 
  MessageSquare,
  ShieldCheck,
  TrendingDown
} from 'lucide-react';
import { ClassroomData, Student, EmulationLog } from '../types';

interface ReportsViewProps {
  data: ClassroomData;
  onOpenPrint: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({ data, onOpenPrint }) => {
  const { students, attendance, emulationLogs, remarks, meetings, tasks, settings } = data;

  // Filter timeframe state
  const [timeframe, setTimeframe] = useState<'all' | 'week' | 'month'>('all');
  const [selectedTo, setSelectedTo] = useState<string>('all');
  const [copiedZalo, setCopiedZalo] = useState<boolean>(false);

  // Available attendance dates sorted descending
  const attendanceDates = useMemo(() => {
    return Object.keys(attendance).sort().reverse();
  }, [attendance]);

  // Filter dates based on timeframe
  const filteredDates = useMemo(() => {
    if (timeframe === 'all') return attendanceDates;
    if (timeframe === 'week') return attendanceDates.slice(0, 7);
    if (timeframe === 'month') return attendanceDates.slice(0, 30);
    return attendanceDates;
  }, [attendanceDates, timeframe]);

  // Filter students based on selected Tổ
  const filteredStudents = useMemo(() => {
    if (selectedTo === 'all') return students;
    return students.filter(s => s.to === selectedTo);
  }, [students, selectedTo]);

  // Filter emulation logs by timeframe & Tổ
  const filteredLogs = useMemo(() => {
    return emulationLogs.filter(log => {
      if (selectedTo !== 'all' && log.to !== selectedTo) return false;
      if (timeframe === 'all') return true;
      if (filteredDates.length === 0) return true;
      const minDate = filteredDates[filteredDates.length - 1];
      const maxDate = filteredDates[0];
      return log.date >= minDate && log.date <= maxDate;
    });
  }, [emulationLogs, timeframe, selectedTo, filteredDates]);

  // 1. STATS: Demographic breakdown
  const maleCount = students.filter(s => s.gioiTinh === 'Nam').length;
  const femaleCount = students.filter(s => s.gioiTinh === 'Nữ').length;
  const ethnicMinorityCount = students.filter(s => s.danToc.toLowerCase() !== 'kinh').length;
  const cadreCount = students.filter(s => 
    s.chucVu.toLowerCase().includes('trưởng') || 
    s.chucVu.toLowerCase().includes('phó') || 
    s.chucVu.toLowerCase().includes('thư') || 
    s.chucVu.toLowerCase().includes('cờ đỏ')
  ).length;

  // 2. STATS: Attendance Metrics across filtered dates
  const attendanceStats = useMemo(() => {
    let totalSlots = 0;
    let presentSlots = 0;
    let absentExcusedSlots = 0;
    let absentUnexcusedSlots = 0;
    let lateSlots = 0;

    // By student attendance tracking
    const studentAbsenceMap: Record<string, { excused: number; unexcused: number; late: number }> = {};
    students.forEach(s => {
      studentAbsenceMap[s.maHocSinh] = { excused: 0, unexcused: 0, late: 0 };
    });

    // By Tổ attendance tracking
    const groupAttendanceMap: Record<string, { present: number; total: number }> = {
      'Tổ 1': { present: 0, total: 0 },
      'Tổ 2': { present: 0, total: 0 },
      'Tổ 3': { present: 0, total: 0 },
      'Tổ 4': { present: 0, total: 0 },
    };

    filteredDates.forEach(date => {
      const dayRecord = attendance[date] || {};
      filteredStudents.forEach(s => {
        totalSlots++;
        const item = dayRecord[s.maHocSinh];
        const status = item ? item.status : 'present';

        if (groupAttendanceMap[s.to]) {
          groupAttendanceMap[s.to].total++;
        }

        if (status === 'present') {
          presentSlots++;
          if (groupAttendanceMap[s.to]) groupAttendanceMap[s.to].present++;
        } else if (status === 'absent_excused') {
          absentExcusedSlots++;
          if (studentAbsenceMap[s.maHocSinh]) studentAbsenceMap[s.maHocSinh].excused++;
        } else if (status === 'absent_unexcused') {
          absentUnexcusedSlots++;
          if (studentAbsenceMap[s.maHocSinh]) studentAbsenceMap[s.maHocSinh].unexcused++;
        } else if (status === 'late') {
          lateSlots++;
          presentSlots++; // Counted in attendance but recorded as late
          if (groupAttendanceMap[s.to]) groupAttendanceMap[s.to].present++;
          if (studentAbsenceMap[s.maHocSinh]) studentAbsenceMap[s.maHocSinh].late++;
        }
      });
    });

    const rate = totalSlots > 0 ? Math.round((presentSlots / totalSlots) * 100) : 100;

    // Students with most absences
    const studentsNeedingReminder = students
      .map(s => ({
        ...s,
        absentCount: (studentAbsenceMap[s.maHocSinh]?.excused || 0) + (studentAbsenceMap[s.maHocSinh]?.unexcused || 0),
        excused: studentAbsenceMap[s.maHocSinh]?.excused || 0,
        unexcused: studentAbsenceMap[s.maHocSinh]?.unexcused || 0,
        late: studentAbsenceMap[s.maHocSinh]?.late || 0,
      }))
      .filter(s => s.absentCount > 0 || s.late > 0)
      .sort((a, b) => (b.unexcused * 2 + b.excused + b.late) - (a.unexcused * 2 + a.excused + a.late));

    return {
      totalSlots,
      presentSlots,
      absentExcusedSlots,
      absentUnexcusedSlots,
      lateSlots,
      rate,
      groupAttendanceMap,
      studentsNeedingReminder,
    };
  }, [filteredDates, filteredStudents, attendance, students]);

  // 3. STATS: Emulation and Discipline across 4 Tổ
  const emulationStats = useMemo(() => {
    const groupScores: Record<string, { plus: number; minus: number; total: number }> = {
      'Tổ 1': { plus: 0, minus: 0, total: 100 },
      'Tổ 2': { plus: 0, minus: 0, total: 100 },
      'Tổ 3': { plus: 0, minus: 0, total: 100 },
      'Tổ 4': { plus: 0, minus: 0, total: 100 },
    };

    const criteriaCountMap: Record<string, { name: string; count: number; points: number; type: 'plus' | 'minus' }> = {};
    const studentEmulationMap: Record<string, { plus: number; minus: number; total: number; name: string; to: string }> = {};

    filteredLogs.forEach(log => {
      // Group scores
      if (groupScores[log.to]) {
        if (log.type === 'plus') {
          groupScores[log.to].plus += log.points;
          groupScores[log.to].total += log.points;
        } else {
          groupScores[log.to].minus += log.points;
          groupScores[log.to].total -= log.points;
        }
      }

      // Criteria frequency
      if (!criteriaCountMap[log.criteriaName]) {
        criteriaCountMap[log.criteriaName] = { name: log.criteriaName, count: 0, points: 0, type: log.type };
      }
      criteriaCountMap[log.criteriaName].count++;
      criteriaCountMap[log.criteriaName].points += log.points;

      // Student points
      if (!studentEmulationMap[log.studentMa]) {
        studentEmulationMap[log.studentMa] = { plus: 0, minus: 0, total: 0, name: log.studentName, to: log.to };
      }
      if (log.type === 'plus') {
        studentEmulationMap[log.studentMa].plus += log.points;
        studentEmulationMap[log.studentMa].total += log.points;
      } else {
        studentEmulationMap[log.studentMa].minus += log.points;
        studentEmulationMap[log.studentMa].total -= log.points;
      }
    });

    // Group ranking
    const groupRanking = Object.entries(groupScores)
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.total - a.total);

    // Top violations
    const topViolations = Object.values(criteriaCountMap)
      .filter(c => c.type === 'minus')
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Top merits
    const topMerits = Object.values(criteriaCountMap)
      .filter(c => c.type === 'plus')
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Top students
    const studentRankList = Object.entries(studentEmulationMap).map(([ma, v]) => ({
      ma,
      ...v,
    }));
    const topHonoredStudents = [...studentRankList].filter(s => s.plus > 0).sort((a, b) => b.plus - a.plus).slice(0, 5);
    const studentsNeedingImprovement = [...studentRankList].filter(s => s.minus > 0).sort((a, b) => b.minus - a.minus).slice(0, 5);

    return {
      groupScores,
      groupRanking,
      topViolations,
      topMerits,
      topHonoredStudents,
      studentsNeedingImprovement,
      totalPlusPoints: Object.values(groupScores).reduce((acc, g) => acc + g.plus, 0),
      totalMinusPoints: Object.values(groupScores).reduce((acc, g) => acc + g.minus, 0),
    };
  }, [filteredLogs]);

  // 4. STATS: Tasks & Meetings
  const completedTasks = tasks.filter(t => t.status === 'completed').length;
  const pendingTasks = tasks.length - completedTasks;
  const taskCompletionRate = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 100;
  const totalMeetingsCount = Object.keys(meetings).length;

  // 5. STATS: Remarks Rating breakdown
  const remarkRatings = useMemo(() => {
    let tot = 0, kha = 0, dat = 0, canCoGang = 0;
    remarks.forEach(r => {
      if (r.rating === 'Tốt') tot++;
      else if (r.rating === 'Khá') kha++;
      else if (r.rating === 'Đạt') dat++;
      else if (r.rating === 'Cần cố gắng') canCoGang++;
    });
    return { tot, kha, dat, canCoGang, total: remarks.length };
  }, [remarks]);

  // EXCEL EXPORT
  const handleExportExcelReport = () => {
    const wb = XLSX.utils.book_new();

    // Sheet 1: General Summary
    const summaryData = [
      ['BÁO CÁO THỐNG KÊ CÔNG TÁC CHỦ NHIỆM LỚP 11A13'],
      [`Trường: ${settings.schoolName}`, `Niên khóa: ${settings.academicYear}`],
      [`Giáo viên chủ nhiệm: ${settings.homeroomTeacher}`, `Ngày lập báo cáo: ${new Date().toLocaleDateString('vi-VN')}`],
      [],
      ['I. THỐNG KÊ CƠ CẤU HỌC SINH'],
      ['Tổng số học sinh', students.length],
      ['Học sinh Nam', maleCount, `${Math.round((maleCount / students.length) * 100)}%`],
      ['Học sinh Nữ', femaleCount, `${Math.round((femaleCount / students.length) * 100)}%`],
      ['Học sinh Dân tộc thiểu số', ethnicMinorityCount, `${Math.round((ethnicMinorityCount / students.length) * 100)}%`],
      ['Học sinh trong Ban cán sự', cadreCount],
      [],
      ['II. THỐNG KÊ CHUYÊN CẦN'],
      ['Số ngày thống kê', filteredDates.length],
      ['Tỷ lệ chuyên cần chung', `${attendanceStats.rate}%`],
      ['Tổng lượt có phép', attendanceStats.absentExcusedSlots],
      ['Tổng lượt không phép', attendanceStats.absentUnexcusedSlots],
      ['Tổng lượt đi muộn', attendanceStats.lateSlots],
      [],
      ['III. XẾP HẠNG THI ĐUA 4 TỔ'],
      ['Hạng', 'Tên Tổ', 'Điểm ban đầu', 'Điểm cộng (+)', 'Điểm trừ (-)', 'Tổng kết'],
      ...emulationStats.groupRanking.map((g, idx) => [
        `Hạng ${idx + 1}`,
        g.name,
        100,
        g.plus,
        g.minus,
        g.total
      ]),
      [],
      ['IV. CÔNG TÁC KẾ HOẠCH & BIÊN BẢN'],
      ['Tổng nhiệm vụ GVCN', tasks.length],
      ['Nhiệm vụ đã hoàn thành', completedTasks, `${taskCompletionRate}%`],
      ['Số lượng biên bản sinh hoạt/họp', totalMeetingsCount],
      ['Số lượng nhận xét học sinh', remarks.length],
    ];
    const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
    XLSX.utils.book_append_sheet(wb, wsSummary, 'TongHopBaoCao');

    // Sheet 2: Attendance details
    const absenceData = [
      ['STT', 'Mã HS', 'Họ và Tên', 'Tổ', 'Có phép', 'Không phép', 'Đi muộn', 'Tổng lượt nghỉ'],
      ...attendanceStats.studentsNeedingReminder.map((s, idx) => [
        idx + 1,
        s.maHocSinh,
        s.hoTen,
        s.to,
        s.excused,
        s.unexcused,
        s.late,
        s.absentCount,
      ])
    ];
    const wsAbsence = XLSX.utils.aoa_to_sheet(absenceData);
    XLSX.utils.book_append_sheet(wb, wsAbsence, 'ThongKeChuyenCan');

    // Sheet 3: Emulation logs
    const emulationData = [
      ['STT', 'Ngày', 'Học Sinh', 'Mã HS', 'Tổ', 'Nội Dung Tiêu Chí', 'Loại', 'Điểm', 'Ghi Chú'],
      ...filteredLogs.map((log, idx) => [
        idx + 1,
        log.date,
        log.studentName,
        log.studentMa,
        log.to,
        log.criteriaName,
        log.type === 'plus' ? 'Cộng điểm' : 'Trừ điểm',
        log.points,
        log.note || '',
      ])
    ];
    const wsEmulation = XLSX.utils.aoa_to_sheet(emulationData);
    XLSX.utils.book_append_sheet(wb, wsEmulation, 'NhatKyThiDua');

    XLSX.writeFile(wb, `Bao_Cao_Thong_Ke_11A13_${timeframe}.xlsx`);
  };

  // COPY ZALO SUMMARY
  const handleCopyZaloSummary = () => {
    const text = `📊 BÁO CÁO NHANH LỚP ${settings.className} (${settings.schoolName})
👨‍🏫 GVCN: ${settings.homeroomTeacher} | Niên khóa: ${settings.academicYear}
⏱ Kỳ báo cáo: ${timeframe === 'all' ? 'Toàn bộ năm học' : timeframe === 'week' ? 'Tuần gần nhất' : 'Tháng gần nhất'}
------------------------------------
1️⃣ SĨ SỐ & CƠ CẤU:
- Tổng số: ${students.length} học sinh (Nam: ${maleCount}, Nữ: ${femaleCount})
- Dân tộc thiểu số: ${ethnicMinorityCount} em

2️⃣ CHUYÊN CẦN:
- Tỷ lệ chuyên cần đạt: ${attendanceStats.rate}%
- Nghỉ có phép: ${attendanceStats.absentExcusedSlots} lượt
- Nghỉ không phép: ${attendanceStats.absentUnexcusedSlots} lượt
- Đi muộn: ${attendanceStats.lateSlots} lượt

3️⃣ THI ĐUA NỀ NẾP 4 TỔ:
${emulationStats.groupRanking.map((g, i) => `🏆 Hạng ${i + 1}: ${g.name} (${g.total} điểm | +${g.plus}/-${g.minus})`).join('\n')}

4️⃣ CÔNG TÁC KẾ HOẠCH:
- Hoàn thành nhiệm vụ: ${completedTasks}/${tasks.length} (${taskCompletionRate}%)
- Đã lập ${totalMeetingsCount} biên bản sinh hoạt lớp & họp PHHS.
------------------------------------
Trân trọng báo cáo!`;

    navigator.clipboard.writeText(text);
    setCopiedZalo(true);
    setTimeout(() => setCopiedZalo(false), 2500);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-800">
            <BarChart3 className="w-4 h-4 text-emerald-700" />
            <span>Trung Tâm Báo Cáo & Thống Kê Số Liệu</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
            Báo Cáo Toàn Diện Lớp {settings.className}
          </h2>
          <p className="text-xs text-stone-500 mt-0.5">
            Dữ liệu tổng hợp chuyên cần, thi đua 4 tổ, đánh giá rèn luyện và tiến độ công tác GVCN
          </p>
        </div>

        {/* Action Buttons & Filters */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Timeframe Select */}
          <div className="flex items-center bg-stone-100 rounded-xl p-1 border border-stone-200 text-xs font-semibold">
            <button
              onClick={() => setTimeframe('all')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                timeframe === 'all'
                  ? 'bg-emerald-800 text-white shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Tất Cả
            </button>
            <button
              onClick={() => setTimeframe('month')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                timeframe === 'month'
                  ? 'bg-emerald-800 text-white shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Tháng Này
            </button>
            <button
              onClick={() => setTimeframe('week')}
              className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                timeframe === 'week'
                  ? 'bg-emerald-800 text-white shadow-xs font-bold'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              Tuần Này
            </button>
          </div>

          {/* Group Filter */}
          <select
            value={selectedTo}
            onChange={(e) => setSelectedTo(e.target.value)}
            className="px-3 py-2 bg-stone-100 border border-stone-200 rounded-xl text-xs font-semibold text-stone-800 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-emerald-700"
          >
            <option value="all">Tất cả 4 Tổ</option>
            <option value="Tổ 1">Tổ 1</option>
            <option value="Tổ 2">Tổ 2</option>
            <option value="Tổ 3">Tổ 3</option>
            <option value="Tổ 4">Tổ 4</option>
          </select>

          {/* Export Excel Button */}
          <button
            onClick={handleExportExcelReport}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-800 hover:bg-emerald-900 text-white transition-colors shadow-xs cursor-pointer"
            title="Xuất tệp báo cáo tổng hợp dạng Excel (.xlsx)"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-amber-300" />
            <span>Xuất Excel</span>
          </button>

          {/* Copy Zalo Summary */}
          <button
            onClick={handleCopyZaloSummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white transition-colors shadow-xs cursor-pointer"
            title="Sao chép bản tóm tắt gửi vào Zalo phụ huynh hoặc ban giám hiệu"
          >
            {copiedZalo ? (
              <>
                <Check className="w-3.5 h-3.5 text-green-300" />
                <span>Đã Chép Zalo!</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Chép Gửi Zalo</span>
              </>
            )}
          </button>

          {/* Print A4 */}
          <button
            onClick={onOpenPrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-stone-100 hover:bg-stone-200 text-stone-800 border border-stone-300 transition-colors cursor-pointer"
            title="In ấn biểu mẫu chuẩn A4"
          >
            <Printer className="w-3.5 h-3.5 text-emerald-800" />
            <span>In A4</span>
          </button>
        </div>
      </div>

      {/* 4 Primary KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Chuyên cần */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-emerald-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Tỷ Lệ Chuyên Cần</span>
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-black ${
              attendanceStats.rate >= 95 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
            }`}>
              <Percent className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-stone-900">{attendanceStats.rate}%</span>
            <span className="text-xs text-stone-500">trung bình</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>Có phép: <strong className="text-emerald-800 font-bold">{attendanceStats.absentExcusedSlots}</strong></span>
            <span>K.phép: <strong className="text-rose-700 font-bold">{attendanceStats.absentUnexcusedSlots}</strong></span>
            <span>Muộn: <strong className="text-amber-700 font-bold">{attendanceStats.lateSlots}</strong></span>
          </div>
        </div>

        {/* Card 2: Thi đua nề nếp */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-amber-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Thi Đua & Nề Nếp</span>
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center font-black">
              <Award className="w-5 h-5 text-amber-700" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-emerald-800">+{emulationStats.totalPlusPoints}</span>
            <span className="text-xs text-rose-700 font-bold">-{emulationStats.totalMinusPoints}</span>
            <span className="text-xs text-stone-400">điểm</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>Dẫn đầu: <strong className="text-amber-800 font-black">{emulationStats.groupRanking[0]?.name || 'Tổ 1'}</strong></span>
            <span className="text-stone-400 font-mono">({emulationStats.groupRanking[0]?.total || 100} đ)</span>
          </div>
        </div>

        {/* Card 3: Nhiệm vụ kế hoạch */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-blue-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Tiến Độ Kế Hoạch</span>
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center font-black">
              <ListChecks className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-stone-900">{taskCompletionRate}%</span>
            <span className="text-xs text-stone-500">hoàn tất</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>Đã xong: <strong className="text-blue-800 font-bold">{completedTasks}</strong>/{tasks.length}</span>
            <span>Còn lại: <strong className="text-stone-700 font-bold">{pendingTasks}</strong></span>
          </div>
        </div>

        {/* Card 4: Sĩ số & Cơ cấu */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs hover:border-purple-300 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider">Sĩ Số Học Sinh</span>
            <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-black">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-black text-stone-900">{filteredStudents.length}</span>
            <span className="text-xs text-stone-500">học sinh</span>
          </div>
          <div className="mt-3 pt-3 border-t border-stone-100 flex items-center justify-between text-xs text-stone-600">
            <span>Nam: <strong className="text-stone-900 font-bold">{maleCount}</strong></span>
            <span>Nữ: <strong className="text-stone-900 font-bold">{femaleCount}</strong></span>
            <span>DTTS: <strong className="text-purple-800 font-bold">{ethnicMinorityCount}</strong></span>
          </div>
        </div>
      </div>

      {/* SECTION 2: Bảng Xếp Hạng Thi Đua & Biểu Đồ Điểm 4 Tổ */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Group Standings Table */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center">
                <Award className="w-4 h-4 text-amber-700" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                  Bảng Xếp Hạng Thi Đua 4 Tổ ({timeframe === 'all' ? 'Toàn bộ' : timeframe === 'week' ? 'Tuần này' : 'Tháng này'})
                </h3>
                <p className="text-xs text-stone-500">Điểm khởi đầu mỗi tổ là 100 điểm</p>
              </div>
            </div>
            <span className="text-xs font-mono font-bold text-amber-800 bg-amber-50 px-2.5 py-1 rounded-full border border-amber-200">
              4 Tổ Lớp 11A13
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-stone-50 text-stone-600 font-semibold border-b border-stone-200">
                <tr>
                  <th className="p-3 w-16 text-center">Thứ Hạng</th>
                  <th className="p-3 min-w-[120px]">Tổ Thi Đua</th>
                  <th className="p-3 text-center">Khởi Điểm</th>
                  <th className="p-3 text-center text-emerald-800">Cộng (+)</th>
                  <th className="p-3 text-center text-rose-700">Trừ (-)</th>
                  <th className="p-3 text-right">Tổng Điểm</th>
                  <th className="p-3 text-center w-28">Đánh Giá</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {emulationStats.groupRanking.map((group, idx) => {
                  const medalColors = [
                    'bg-amber-400 text-stone-950 font-black ring-2 ring-amber-300', // Gold
                    'bg-stone-300 text-stone-800 font-bold', // Silver
                    'bg-amber-600/80 text-white font-bold', // Bronze
                    'bg-stone-100 text-stone-600',
                  ];

                  return (
                    <tr key={group.name} className="hover:bg-stone-50/80 transition-colors">
                      <td className="p-3 text-center">
                        <span className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs ${medalColors[idx]}`}>
                          {idx + 1}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="font-bold text-stone-900 text-sm">{group.name}</div>
                        <div className="text-[11px] text-stone-400">
                          {students.filter(s => s.to === group.name).length} học sinh
                        </div>
                      </td>
                      <td className="p-3 text-center font-mono text-stone-500">100</td>
                      <td className="p-3 text-center font-mono font-bold text-emerald-700">
                        +{group.plus}
                      </td>
                      <td className="p-3 text-center font-mono font-bold text-rose-600">
                        -{group.minus}
                      </td>
                      <td className="p-3 text-right font-mono font-black text-stone-900 text-base">
                        {group.total}
                      </td>
                      <td className="p-3 text-center">
                        {idx === 0 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                            Xuất sắc ★
                          </span>
                        ) : idx === 1 ? (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-300">
                            Tiến bộ
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 text-stone-700">
                            Cần nỗ lực
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Visual Bar Comparison */}
          <div className="pt-2 space-y-2.5">
            <span className="text-xs font-bold text-stone-700 block">Tỷ lệ tương quan điểm số thi đua 4 Tổ:</span>
            <div className="space-y-2">
              {emulationStats.groupRanking.map((g) => {
                const maxScore = Math.max(...emulationStats.groupRanking.map(x => x.total), 110);
                const percent = Math.max(10, Math.min(100, Math.round((g.total / maxScore) * 100)));

                return (
                  <div key={g.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-stone-700">
                      <span>{g.name}</span>
                      <span className="font-mono text-stone-900 font-bold">{g.total} điểm</span>
                    </div>
                    <div className="h-3 w-full bg-stone-100 rounded-full overflow-hidden flex">
                      <div 
                        className="bg-emerald-700 h-full rounded-full transition-all duration-500"
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Top Violations & Top Merits */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 border-b border-stone-100 pb-3">
              <div className="w-8 h-8 rounded-lg bg-rose-100 text-rose-900 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-sm">Các Lỗi Vi Phạm Phổ Biến</h3>
                <p className="text-[11px] text-stone-500">Cần uốn nắn và nhắc nhở trong giờ sinh hoạt</p>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {emulationStats.topViolations.length > 0 ? (
                emulationStats.topViolations.map((v, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-rose-50/50 border border-rose-100 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-rose-200 text-rose-900 flex items-center justify-center font-bold text-[10px] shrink-0">
                        {i + 1}
                      </span>
                      <span className="font-semibold text-stone-800 truncate" title={v.name}>{v.name}</span>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      <span className="font-black text-rose-700 font-mono">{v.count} lần</span>
                      <span className="text-[10px] text-stone-400 ml-1">(-{v.points}đ)</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-4 text-center text-xs text-stone-400 bg-stone-50 rounded-xl">
                  Chưa ghi nhận vi phạm nào trong khoảng thời gian này.
                </div>
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-stone-100">
            <div className="flex items-center gap-2 mb-2.5">
              <Sparkles className="w-4 h-4 text-amber-600" />
              <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider">Việc Tốt Được Biểu Dương</h4>
            </div>
            <div className="space-y-1.5">
              {emulationStats.topMerits.slice(0, 3).map((m, i) => (
                <div key={i} className="flex items-center justify-between text-xs text-stone-700 bg-emerald-50/60 px-2.5 py-1.5 rounded-lg">
                  <span className="truncate" title={m.name}>★ {m.name}</span>
                  <span className="font-bold font-mono text-emerald-800 shrink-0 ml-1">+{m.points}đ</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 3: Thống Kê Chuyên Cần & Danh Sách Học Sinh Cần Lưu Ý */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Tỷ lệ chuyên cần theo từng Tổ */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-900 flex items-center justify-center">
                <Clock className="w-4 h-4 text-blue-700" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                  Chuyên Cần Theo Từng Tổ
                </h3>
                <p className="text-xs text-stone-500">Thống kê trên {filteredDates.length} buổi học đã ghi nhận</p>
              </div>
            </div>
            <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full">
              TB: {attendanceStats.rate}%
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {(Object.entries(attendanceStats.groupAttendanceMap) as [string, { present: number; total: number }][]).map(([toName, val]) => {
              const toRate = val.total > 0 ? Math.round((val.present / val.total) * 100) : 100;
              return (
                <div key={toName} className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-center space-y-1">
                  <span className="text-xs font-bold text-stone-700 block">{toName}</span>
                  <span className={`text-xl font-black ${
                    toRate >= 95 ? 'text-emerald-800' : toRate >= 90 ? 'text-blue-700' : 'text-amber-700'
                  }`}>
                    {toRate}%
                  </span>
                  <div className="text-[10px] text-stone-400">
                    {val.present}/{val.total} lượt
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-emerald-50/70 p-3.5 rounded-xl border border-emerald-200 text-xs text-emerald-950 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <div>
              <strong>Ghi chú chuyên cần 11A13:</strong> Học sinh nghỉ học không phép vượt quá 3 buổi cần có sự can thiệp và giấy báo gửi về cho phụ huynh theo đúng quy định điều lệ trường THPT.
            </div>
          </div>
        </div>

        {/* Right: Danh sách học sinh có lượt vắng / đi muộn */}
        <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center">
                <Users className="w-4 h-4 text-amber-700" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                  Học Sinh Cần Lưu Ý Chuyên Cần
                </h3>
                <p className="text-xs text-stone-500">Danh sách có lượt nghỉ hoặc đi muộn</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-stone-500">
              {attendanceStats.studentsNeedingReminder.length} em
            </span>
          </div>

          <div className="overflow-y-auto max-h-56 divide-y divide-stone-100">
            {attendanceStats.studentsNeedingReminder.length > 0 ? (
              attendanceStats.studentsNeedingReminder.slice(0, 6).map((s) => (
                <div key={s.maHocSinh} className="py-2.5 flex items-center justify-between text-xs hover:bg-stone-50 px-1 rounded-lg">
                  <div>
                    <div className="font-bold text-stone-900 flex items-center gap-1.5">
                      <span>{s.hoTen}</span>
                      <span className="text-[10px] font-normal text-stone-400 font-mono">({s.maHocSinh})</span>
                    </div>
                    <div className="text-[11px] text-stone-500">
                      {s.to} • SĐT PH: <span className="font-mono text-stone-700">{s.sdtPhuHuynh || s.sdt}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-right">
                    {s.unexcused > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                        {s.unexcused} k.phép
                      </span>
                    )}
                    {s.excused > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-800">
                        {s.excused} có phép
                      </span>
                    )}
                    {s.late > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800">
                        {s.late} muộn
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="p-6 text-center text-xs text-stone-400">
                Lớp học thực hiện chuyên cần xuất sắc, không có học sinh vi phạm.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* SECTION 4: Thống Kê Sổ Nhận Xét & Kế Hoạch */}
      <div className="bg-white rounded-2xl border border-stone-200 p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-900 flex items-center justify-center">
              <MessageSquare className="w-4 h-4 text-emerald-700" />
            </div>
            <div>
              <h3 className="font-bold text-stone-900 text-sm sm:text-base">
                Thống Kê Sổ Nhận Xét Rèn Luyện Học Sinh
              </h3>
              <p className="text-xs text-stone-500">Tổng cộng {remarks.length} bản ghi nhận xét và đánh giá phẩm chất năng lực</p>
            </div>
          </div>
          <span className="text-xs font-bold text-stone-700 font-mono">
            Học kỳ I (2026 - 2027)
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
            <span className="text-xs font-bold text-emerald-900 block">Xếp loại Tốt</span>
            <span className="text-2xl font-black text-emerald-800">{remarkRatings.tot}</span>
            <span className="text-[10px] text-emerald-600 block mt-0.5">
              {remarks.length > 0 ? Math.round((remarkRatings.tot / remarks.length) * 100) : 0}% tổng số
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-center">
            <span className="text-xs font-bold text-blue-900 block">Xếp loại Khá</span>
            <span className="text-2xl font-black text-blue-800">{remarkRatings.kha}</span>
            <span className="text-[10px] text-blue-600 block mt-0.5">
              {remarks.length > 0 ? Math.round((remarkRatings.kha / remarks.length) * 100) : 0}% tổng số
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-center">
            <span className="text-xs font-bold text-amber-900 block">Xếp loại Đạt</span>
            <span className="text-2xl font-black text-amber-800">{remarkRatings.dat}</span>
            <span className="text-[10px] text-amber-600 block mt-0.5">
              {remarks.length > 0 ? Math.round((remarkRatings.dat / remarks.length) * 100) : 0}% tổng số
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-stone-100 border border-stone-200 text-center">
            <span className="text-xs font-bold text-stone-700 block">Cần cố gắng</span>
            <span className="text-2xl font-black text-stone-800">{remarkRatings.canCoGang}</span>
            <span className="text-[10px] text-stone-500 block mt-0.5">
              {remarks.length > 0 ? Math.round((remarkRatings.canCoGang / remarks.length) * 100) : 0}% tổng số
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
