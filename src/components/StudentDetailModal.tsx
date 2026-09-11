import React, { useState } from 'react';
import { 
  X, 
  Phone, 
  MessageSquare, 
  Calendar, 
  User, 
  Award, 
  Clock, 
  CheckCircle2, 
  AlertCircle,
  PlusCircle,
  ShieldAlert,
  Edit3,
  Check
} from 'lucide-react';
import { Student, AttendanceMap, EmulationLog, Remark } from '../types';

interface StudentDetailModalProps {
  student: Student | null;
  onClose: () => void;
  attendance: AttendanceMap;
  emulationLogs: EmulationLog[];
  remarks: Remark[];
  onOpenAddPoint: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onUpdateRemark?: (remark: Remark) => void;
}

export const StudentDetailModal: React.FC<StudentDetailModalProps> = ({
  student,
  onClose,
  attendance,
  emulationLogs,
  remarks,
  onOpenAddPoint,
  onEditStudent,
  onUpdateRemark,
}) => {
  if (!student) return null;

  const [activeTab, setActiveTab] = useState<'attendance' | 'emulation' | 'remarks'>('emulation');
  const [editingRemarkId, setEditingRemarkId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');
  const [editingRating, setEditingRating] = useState<'Tốt' | 'Khá' | 'Đạt' | 'Cần cố gắng'>('Tốt');

  // Student specific emulation logs
  const studentLogs = emulationLogs.filter(l => l.studentMa === student.maHocSinh);
  const totalPoints = studentLogs.reduce((acc, cur) => acc + (cur.type === 'plus' ? cur.points : -cur.points), 0);

  // Student remarks
  const studentRemarks = remarks.filter(r => r.studentMa === student.maHocSinh);

  // Student attendance history
  const attendanceHistory = Object.entries(attendance).map(([date, daily]) => {
    const item = daily[student.maHocSinh];
    return {
      date,
      status: item?.status || 'present',
      note: item?.note || '',
    };
  }).sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto border border-stone-200">
        {/* Modal Header */}
        <div className="bg-emerald-900 text-white p-5 sm:p-6 relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-stone-950 font-black text-xl flex items-center justify-center shadow-sm shrink-0">
              {student.hoTen.split(' ').slice(-1)[0]?.charAt(0) || 'H'}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-800 text-emerald-200">
                  STT #{student.stt}
                </span>
                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-700 text-white">
                  {student.to}
                </span>
                {student.chucVu !== 'Học sinh' && (
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-400 text-stone-900">
                    ★ {student.chucVu}
                  </span>
                )}
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1 truncate">
                {student.hoTen}
              </h2>
              <p className="text-xs text-emerald-200 font-mono mt-0.5">Mã HS: {student.maHocSinh}</p>
            </div>
          </div>

          {/* Quick info row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-4 mt-4 border-t border-emerald-800/80 text-xs text-emerald-100">
            <div>
              <span className="text-emerald-400 block text-[11px]">Ngày sinh:</span>
              <strong className="text-white">{student.ngaySinh}</strong>
            </div>
            <div>
              <span className="text-emerald-400 block text-[11px]">Giới tính / Dân tộc:</span>
              <strong className="text-white">{student.gioiTinh} • {student.danToc}</strong>
            </div>
            <div>
              <span className="text-emerald-400 block text-[11px]">Điểm thi đua:</span>
              <strong className={`text-sm ${totalPoints >= 0 ? 'text-amber-300' : 'text-rose-300'}`}>
                {totalPoints > 0 ? `+${totalPoints}` : totalPoints} điểm
              </strong>
            </div>
            <div>
              <span className="text-emerald-400 block text-[11px]">Số điện thoại:</span>
              <strong className="text-white font-mono">{student.sdt}</strong>
            </div>
          </div>
        </div>

        {/* Quick Contact & Action Buttons */}
        <div className="p-3 bg-stone-50 border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <a
              href={`tel:${student.sdt}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 font-semibold transition-colors"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Gọi phụ huynh</span>
            </a>
            <a
              href={`https://zalo.me/${student.sdt}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-blue-600 text-white hover:bg-blue-700 font-bold transition-colors"
            >
              <span>Nhắn Zalo</span>
            </a>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onOpenAddPoint(student);
              }}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>Chấm điểm thi đua</span>
            </button>
            <button
              onClick={() => {
                onClose();
                onEditStudent(student);
              }}
              className="px-3 py-1.5 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-medium transition-colors cursor-pointer"
            >
              Chỉnh sửa
            </button>
          </div>
        </div>

        {/* Tabs inside modal */}
        <div className="flex border-b border-stone-200 px-5 pt-2 bg-white">
          <button
            onClick={() => setActiveTab('emulation')}
            className={`py-2 px-4 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
              activeTab === 'emulation'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            Lịch Sử Thi Đua ({studentLogs.length})
          </button>
          <button
            onClick={() => setActiveTab('attendance')}
            className={`py-2 px-4 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
              activeTab === 'attendance'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            Chuyên Cần Điểm Danh ({attendanceHistory.length})
          </button>
          <button
            onClick={() => setActiveTab('remarks')}
            className={`py-2 px-4 text-xs font-bold border-b-2 cursor-pointer transition-colors ${
              activeTab === 'remarks'
                ? 'border-emerald-700 text-emerald-800'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            Nhận Xét Của GVCN ({studentRemarks.length})
          </button>
        </div>

        {/* Tab Content */}
        <div className="p-5 max-h-72 overflow-y-auto">
          {activeTab === 'emulation' && (
            <div className="space-y-2">
              {studentLogs.length === 0 ? (
                <p className="text-center text-xs text-stone-400 py-6">
                  Em chưa có lượt cộng/trừ điểm thi đua nào.
                </p>
              ) : (
                studentLogs.map((log) => (
                  <div key={log.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-stone-900 block">{log.criteriaName}</span>
                      <span className="text-[11px] text-stone-500">Ngày: {log.date}</span>
                      {log.note && <span className="block text-[11px] text-stone-600 italic mt-0.5">"{log.note}"</span>}
                    </div>
                    <span className={`font-black px-2 py-0.5 rounded text-xs shrink-0 ${
                      log.type === 'plus' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {log.type === 'plus' ? `+${log.points}` : `-${log.points}`} đ
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-2">
              {attendanceHistory.length === 0 ? (
                <p className="text-center text-xs text-stone-400 py-6">Chưa có dữ liệu điểm danh.</p>
              ) : (
                attendanceHistory.map((item) => (
                  <div key={item.date} className="p-2.5 rounded-xl bg-stone-50 border border-stone-200 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-bold text-stone-900">{item.date}</span>
                      {item.note && <span className="block text-[11px] text-stone-500 italic">{item.note}</span>}
                    </div>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                      item.status === 'present' ? 'bg-emerald-100 text-emerald-800' :
                      item.status === 'absent_excused' ? 'bg-amber-100 text-amber-800' :
                      item.status === 'absent_unexcused' ? 'bg-rose-100 text-rose-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {item.status === 'present' ? 'Có mặt' :
                       item.status === 'absent_excused' ? 'Có phép (P)' :
                       item.status === 'absent_unexcused' ? 'Không phép (KP)' : 'Đi muộn (M)'}
                    </span>
                  </div>
                ))
              )}
            </div>
          )}

          {activeTab === 'remarks' && (
            <div className="space-y-2">
              {studentRemarks.length === 0 ? (
                <p className="text-center text-xs text-stone-400 py-6">Chưa có nhận xét nào về em.</p>
              ) : (
                studentRemarks.map((rem) => {
                  const isEditing = editingRemarkId === rem.id;

                  return (
                    <div key={rem.id} className="p-3 rounded-xl bg-stone-50 border border-stone-200 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900">{rem.period} ({rem.date})</span>
                        <div className="flex items-center gap-1.5">
                          {!isEditing ? (
                            <>
                              <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-100 text-amber-900">
                                {rem.rating}
                              </span>
                              {onUpdateRemark && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingRemarkId(rem.id);
                                    setEditingContent(rem.content);
                                    setEditingRating(rem.rating);
                                  }}
                                  className="p-1 rounded text-stone-400 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                                  title="Sửa nội dung nhận xét"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </>
                          ) : (
                            <select
                              value={editingRating}
                              onChange={(e) => setEditingRating(e.target.value as any)}
                              className="text-xs font-bold py-0.5 px-1.5 rounded border border-emerald-300 bg-white"
                            >
                              <option value="Tốt">Tốt</option>
                              <option value="Khá">Khá</option>
                              <option value="Đạt">Đạt</option>
                              <option value="Cần cố gắng">Cần cố gắng</option>
                            </select>
                          )}
                        </div>
                      </div>

                      {isEditing ? (
                        <div className="space-y-2 pt-1">
                          <textarea
                            value={editingContent}
                            onChange={(e) => setEditingContent(e.target.value)}
                            rows={3}
                            className="w-full p-2 text-xs rounded-lg border border-emerald-400 bg-white focus:ring-1 focus:ring-emerald-600 resize-none font-normal"
                            placeholder="Nhập nội dung nhận xét..."
                          />
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingRemarkId(null)}
                              className="px-2.5 py-1 text-[11px] rounded font-semibold text-stone-600 hover:bg-stone-200 cursor-pointer"
                            >
                              Hủy
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!editingContent.trim()) return;
                                onUpdateRemark?.({
                                  ...rem,
                                  content: editingContent.trim(),
                                  rating: editingRating,
                                });
                                setEditingRemarkId(null);
                              }}
                              className="px-3 py-1 text-[11px] rounded font-bold bg-emerald-700 hover:bg-emerald-800 text-white cursor-pointer"
                            >
                              Lưu sửa
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-stone-700 italic">"{rem.content}"</p>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-stone-100 border-t border-stone-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold bg-stone-800 text-white hover:bg-stone-900 transition-colors cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
};
