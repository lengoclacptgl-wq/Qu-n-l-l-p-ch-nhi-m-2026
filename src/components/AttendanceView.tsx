import React, { useState } from 'react';
import { 
  CalendarCheck, 
  Check, 
  X, 
  Clock, 
  AlertCircle, 
  Phone, 
  MessageSquare, 
  ChevronLeft, 
  ChevronRight, 
  Calendar, 
  CheckCircle2,
  Printer,
  Download
} from 'lucide-react';
import { Student, AttendanceMap, AttendanceStatus } from '../types';

interface AttendanceViewProps {
  students: Student[];
  attendance: AttendanceMap;
  onUpdateAttendance: (date: string, studentMa: string, status: AttendanceStatus, note?: string) => void;
  onBatchSetAttendance: (date: string, status: AttendanceStatus) => void;
  onOpenPrint: () => void;
}

export const AttendanceView: React.FC<AttendanceViewProps> = ({
  students,
  attendance,
  onUpdateAttendance,
  onBatchSetAttendance,
  onOpenPrint,
}) => {
  // Default date
  const [selectedDate, setSelectedDate] = useState<string>('2026-09-07');
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const currentDayAttendance = attendance[selectedDate] || {};

  // Status counters
  let present = 0;
  let excused = 0;
  let unexcused = 0;
  let late = 0;

  students.forEach((s) => {
    const record = currentDayAttendance[s.maHocSinh];
    const status = record?.status || 'present';
    if (status === 'present') present++;
    else if (status === 'absent_excused') excused++;
    else if (status === 'absent_unexcused') unexcused++;
    else if (status === 'late') late++;
  });

  const attendanceRate = students.length > 0 
    ? Math.round(((present + late) / students.length) * 100) 
    : 100;

  // Change date helpers
  const handleDateShift = (deltaDays: number) => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + deltaDays);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const filteredStudents = students.filter(s => {
    if (filterGroup !== 'all' && s.to !== filterGroup) return false;
    const status = currentDayAttendance[s.maHocSinh]?.status || 'present';
    if (filterStatus !== 'all' && status !== filterStatus) return false;
    return true;
  });

  return (
    <div className="space-y-5 pb-12">
      {/* Top Bar: Date Selector & Quick Actions */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-5 h-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-stone-900">Sổ Điểm Danh & Chuyên Cần Hàng Ngày</h2>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Quản lý sĩ số theo ngày, ghi nhận nghỉ học có phép, không phép và đi học muộn.
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            {/* Date Navigation */}
            <div className="flex items-center bg-stone-100 rounded-xl p-1 border border-stone-200">
              <button
                onClick={() => handleDateShift(-1)}
                className="p-1.5 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-200/60 cursor-pointer"
                title="Ngày trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-transparent text-xs sm:text-sm font-bold text-stone-800 px-2 py-1 outline-hidden cursor-pointer"
              />

              <button
                onClick={() => handleDateShift(1)}
                className="p-1.5 text-stone-600 hover:text-stone-900 rounded-lg hover:bg-stone-200/60 cursor-pointer"
                title="Ngày sau"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => setSelectedDate(new Date().toISOString().split('T')[0])}
              className="px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 transition-colors cursor-pointer"
            >
              Hôm nay
            </button>

            <button
              onClick={() => onBatchSetAttendance(selectedDate, 'present')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Tất cả có mặt</span>
            </button>

            <button
              onClick={onOpenPrint}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In sổ điểm danh</span>
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 pt-3 border-t border-stone-100">
          <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-center">
            <span className="text-[11px] text-stone-500 block">Sĩ số lớp</span>
            <span className="text-xl font-black text-stone-900">{students.length}</span>
          </div>

          <div 
            onClick={() => setFilterStatus(filterStatus === 'present' ? 'all' : 'present')}
            className={`p-2.5 rounded-xl border text-center cursor-pointer transition-all ${
              filterStatus === 'present' ? 'bg-emerald-100 border-emerald-400' : 'bg-emerald-50/70 border-emerald-200'
            }`}
          >
            <span className="text-[11px] text-emerald-800 font-semibold block">Có mặt</span>
            <span className="text-xl font-black text-emerald-700">{present}</span>
          </div>

          <div 
            onClick={() => setFilterStatus(filterStatus === 'absent_excused' ? 'all' : 'absent_excused')}
            className={`p-2.5 rounded-xl border text-center cursor-pointer transition-all ${
              filterStatus === 'absent_excused' ? 'bg-amber-100 border-amber-400' : 'bg-amber-50/70 border-amber-200'
            }`}
          >
            <span className="text-[11px] text-amber-800 font-semibold block">Có phép (P)</span>
            <span className="text-xl font-black text-amber-700">{excused}</span>
          </div>

          <div 
            onClick={() => setFilterStatus(filterStatus === 'absent_unexcused' ? 'all' : 'absent_unexcused')}
            className={`p-2.5 rounded-xl border text-center cursor-pointer transition-all ${
              filterStatus === 'absent_unexcused' ? 'bg-rose-100 border-rose-400' : 'bg-rose-50/70 border-rose-200'
            }`}
          >
            <span className="text-[11px] text-rose-800 font-semibold block">Không phép (KP)</span>
            <span className="text-xl font-black text-rose-700">{unexcused}</span>
          </div>

          <div 
            onClick={() => setFilterStatus(filterStatus === 'late' ? 'all' : 'late')}
            className={`p-2.5 rounded-xl border text-center cursor-pointer transition-all ${
              filterStatus === 'late' ? 'bg-purple-100 border-purple-400' : 'bg-purple-50/70 border-purple-200'
            }`}
          >
            <span className="text-[11px] text-purple-800 font-semibold block">Đi muộn (M)</span>
            <span className="text-xl font-black text-purple-700">{late}</span>
          </div>
        </div>

        {/* Filter by Group */}
        <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
          <span className="text-xs text-stone-500 font-medium">Lọc theo Tổ:</span>
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {['all', 'Tổ 1', 'Tổ 2', 'Tổ 3', 'Tổ 4'].map((grp) => (
              <button
                key={grp}
                onClick={() => setFilterGroup(grp)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                  filterGroup === grp
                    ? 'bg-emerald-700 text-white'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {grp === 'all' ? 'Tất cả 4 Tổ' : grp}
              </button>
            ))}
          </div>

          {filterStatus !== 'all' && (
            <button
              onClick={() => setFilterStatus('all')}
              className="ml-auto text-xs text-rose-600 font-semibold hover:underline cursor-pointer"
            >
              Hiện tất cả trạng thái
            </button>
          )}
        </div>
      </div>

      {/* Attendance List */}
      <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold text-xs uppercase tracking-wider">
              <tr>
                <th className="py-3 px-3 text-center w-12">STT</th>
                <th className="py-3 px-4">Họ và Tên</th>
                <th className="py-3 px-3">Tổ</th>
                <th className="py-3 px-4 text-center">Trạng Thái Điểm Danh ({selectedDate})</th>
                <th className="py-3 px-4">Ghi Chú Vắng / Muộn</th>
                <th className="py-3 px-3 text-right">Liên Hệ PH</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-stone-400">
                    Không có học sinh trong mục lọc này.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => {
                  const record = currentDayAttendance[student.maHocSinh];
                  const currentStatus: AttendanceStatus = record?.status || 'present';
                  const note = record?.note || '';
                  const isAbsent = currentStatus === 'absent_excused' || currentStatus === 'absent_unexcused';

                  return (
                    <tr 
                      key={student.maHocSinh}
                      className={`hover:bg-stone-50/70 transition-colors ${
                        currentStatus === 'absent_unexcused' ? 'bg-rose-50/30' :
                        currentStatus === 'absent_excused' ? 'bg-amber-50/30' :
                        currentStatus === 'late' ? 'bg-purple-50/30' : ''
                      }`}
                    >
                      <td className="py-3 px-3 text-center font-bold text-stone-500">
                        {student.stt}
                      </td>
                      <td className="py-3 px-4">
                        <div>
                          <span className="font-bold text-stone-900 block">{student.hoTen}</span>
                          <span className="text-[11px] text-stone-400 font-mono">{student.maHocSinh}</span>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-stone-100 text-stone-700">
                          {student.to}
                        </span>
                      </td>

                      {/* 4 Status Toggle Buttons */}
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center p-1 bg-stone-100 rounded-xl border border-stone-200 gap-1">
                          <button
                            onClick={() => onUpdateAttendance(selectedDate, student.maHocSinh, 'present', note)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentStatus === 'present'
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'text-stone-600 hover:text-emerald-700'
                            }`}
                          >
                            Có mặt
                          </button>
                          <button
                            onClick={() => onUpdateAttendance(selectedDate, student.maHocSinh, 'absent_excused', note)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentStatus === 'absent_excused'
                                ? 'bg-amber-500 text-white shadow-xs'
                                : 'text-stone-600 hover:text-amber-700'
                            }`}
                          >
                            Có phép
                          </button>
                          <button
                            onClick={() => onUpdateAttendance(selectedDate, student.maHocSinh, 'absent_unexcused', note)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentStatus === 'absent_unexcused'
                                ? 'bg-rose-600 text-white shadow-xs'
                                : 'text-stone-600 hover:text-rose-700'
                            }`}
                          >
                            Không phép
                          </button>
                          <button
                            onClick={() => onUpdateAttendance(selectedDate, student.maHocSinh, 'late', note)}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              currentStatus === 'late'
                                ? 'bg-purple-600 text-white shadow-xs'
                                : 'text-stone-600 hover:text-purple-700'
                            }`}
                          >
                            Muộn
                          </button>
                        </div>
                      </td>

                      {/* Note Input */}
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          placeholder={isAbsent ? "Lý do vắng..." : "Ghi chú thêm..."}
                          value={note}
                          onChange={(e) => onUpdateAttendance(selectedDate, student.maHocSinh, currentStatus, e.target.value)}
                          className={`w-full px-2.5 py-1 text-xs rounded-lg border focus:outline-hidden focus:ring-2 transition-all ${
                            isAbsent 
                              ? 'border-amber-300 bg-amber-50/50 focus:ring-amber-500' 
                              : 'border-stone-200 bg-white focus:ring-emerald-500'
                          }`}
                        />
                      </td>

                      {/* Direct Call / Zalo */}
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <a
                            href={`tel:${student.sdt}`}
                            title={`Gọi điện PH em ${student.hoTen}`}
                            className={`p-1.5 rounded-lg border text-xs font-medium inline-flex items-center gap-1 ${
                              isAbsent 
                                ? 'bg-rose-600 text-white border-rose-600 hover:bg-rose-700 animate-pulse' 
                                : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                            }`}
                          >
                            <Phone className="w-3 h-3" />
                            <span className="hidden sm:inline">Gọi</span>
                          </a>
                          <a
                            href={`https://zalo.me/${student.sdt}`}
                            target="_blank"
                            rel="noreferrer"
                            title="Nhắn Zalo cho phụ huynh"
                            className="w-7 h-7 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white flex items-center justify-center text-xs font-black transition-colors"
                          >
                            Z
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
