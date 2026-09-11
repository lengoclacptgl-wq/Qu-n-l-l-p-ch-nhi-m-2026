import React, { useState, useMemo } from 'react';
import { 
  Award, 
  Plus, 
  Minus, 
  Flame, 
  Trophy, 
  Medal, 
  Trash2, 
  Calendar, 
  Filter, 
  User, 
  Users, 
  Sparkles,
  Search,
  PlusCircle,
  AlertTriangle
} from 'lucide-react';
import { Student, Criteria, EmulationLog } from '../types';

interface EmulationViewProps {
  students: Student[];
  criteria: Criteria[];
  emulationLogs: EmulationLog[];
  onAddEmulationLog: (log: Omit<EmulationLog, 'id'>) => void;
  onDeleteEmulationLog: (id: string) => void;
  onAddCriteria: (criterion: Omit<Criteria, 'id'>) => void;
}

export const EmulationView: React.FC<EmulationViewProps> = ({
  students,
  criteria,
  emulationLogs,
  onAddEmulationLog,
  onDeleteEmulationLog,
  onAddCriteria,
}) => {
  // Quick Award State
  const [selectedStudentMa, setSelectedStudentMa] = useState<string>(students[0]?.maHocSinh || '');
  const [selectedCriteriaId, setSelectedCriteriaId] = useState<string>(criteria[0]?.id || '');
  const [awardDate, setAwardDate] = useState<string>('2026-09-07');
  const [customNote, setCustomNote] = useState<string>('');
  const [targetType, setTargetType] = useState<'individual' | 'group'>('individual');
  const [selectedGroup, setSelectedGroup] = useState<string>('Tổ 1');

  // Filter state for history
  const [filterGroup, setFilterGroup] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [showCriteriaModal, setShowCriteriaModal] = useState<boolean>(false);

  // New criteria modal state
  const [newCritName, setNewCritName] = useState('');
  const [newCritType, setNewCritType] = useState<'plus' | 'minus'>('plus');
  const [newCritPoints, setNewCritPoints] = useState(2);

  // Group calculations
  const groupStats = useMemo(() => {
    const map: Record<string, { total: number; plusCount: number; minusCount: number; members: number }> = {
      'Tổ 1': { total: 0, plusCount: 0, minusCount: 0, members: 0 },
      'Tổ 2': { total: 0, plusCount: 0, minusCount: 0, members: 0 },
      'Tổ 3': { total: 0, plusCount: 0, minusCount: 0, members: 0 },
      'Tổ 4': { total: 0, plusCount: 0, minusCount: 0, members: 0 },
    };

    students.forEach(s => {
      if (map[s.to]) map[s.to].members++;
    });

    emulationLogs.forEach(log => {
      const pts = log.type === 'plus' ? log.points : -log.points;
      if (map[log.to]) {
        map[log.to].total += pts;
        if (log.type === 'plus') map[log.to].plusCount++;
        else map[log.to].minusCount++;
      }
    });

    return Object.entries(map).map(([name, stat]) => ({
      name,
      ...stat,
      avg: stat.members > 0 ? (stat.total / stat.members).toFixed(1) : '0',
    })).sort((a, b) => b.total - a.total);
  }, [students, emulationLogs]);

  // Individual student scores
  const studentScores = useMemo(() => {
    const map: Record<string, number> = {};
    students.forEach(s => { map[s.maHocSinh] = 0; });
    emulationLogs.forEach(log => {
      const pts = log.type === 'plus' ? log.points : -log.points;
      if (map[log.studentMa] !== undefined) {
        map[log.studentMa] += pts;
      }
    });

    return students.map(s => ({
      student: s,
      points: map[s.maHocSinh] || 0,
    })).sort((a, b) => b.points - a.points);
  }, [students, emulationLogs]);

  // Handle submit point
  const handleAward = (e: React.FormEvent) => {
    e.preventDefault();
    const criterion = criteria.find(c => c.id === selectedCriteriaId);
    if (!criterion) return;

    if (targetType === 'individual') {
      const student = students.find(s => s.maHocSinh === selectedStudentMa);
      if (!student) return;

      onAddEmulationLog({
        studentMa: student.maHocSinh,
        studentName: student.hoTen,
        to: student.to,
        criteriaId: criterion.id,
        criteriaName: criterion.name,
        points: criterion.points,
        type: criterion.type,
        date: awardDate,
        note: customNote.trim() || undefined,
      });
    } else {
      // Award for all students in group
      const groupStudents = students.filter(s => s.to === selectedGroup);
      groupStudents.forEach(st => {
        onAddEmulationLog({
          studentMa: st.maHocSinh,
          studentName: st.hoTen,
          to: st.to,
          criteriaId: criterion.id,
          criteriaName: `${criterion.name} (${selectedGroup})`,
          points: criterion.points,
          type: criterion.type,
          date: awardDate,
          note: customNote.trim() || `Tuyên dương/nhắc nhở ${selectedGroup}`,
        });
      });
    }

    setCustomNote('');
  };

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    return emulationLogs.filter(log => {
      const groupMatch = filterGroup === 'all' || log.to === filterGroup;
      const searchMatch = 
        log.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.criteriaName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (log.note && log.note.toLowerCase().includes(searchTerm.toLowerCase()));
      return groupMatch && searchMatch;
    });
  }, [emulationLogs, filterGroup, searchTerm]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & 4-Group Race */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500" />
              <h2 className="text-lg font-bold text-stone-900">Bảng Xếp Hạng Thi Đua 4 Tổ Tuần Này</h2>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Tổng hợp điểm cộng nề nếp, học tập, chuyên cần và trừ lỗi vi phạm nội quy.
            </p>
          </div>

          <button
            onClick={() => setShowCriteriaModal(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Xem 11 Tiêu Chí ({criteria.length})</span>
          </button>
        </div>

        {/* 4 Group Podium Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {groupStats.map((grp, index) => {
            const rank = index + 1;
            const rankColors = 
              rank === 1 ? 'border-amber-400 bg-amber-50/50 shadow-xs' :
              rank === 2 ? 'border-slate-300 bg-slate-50/50' :
              rank === 3 ? 'border-orange-300 bg-orange-50/30' :
              'border-stone-200 bg-stone-50/30';

            const badgeBg =
              rank === 1 ? 'bg-amber-500 text-white' :
              rank === 2 ? 'bg-slate-500 text-white' :
              rank === 3 ? 'bg-orange-500 text-white' :
              'bg-stone-400 text-white';

            return (
              <div key={grp.name} className={`p-4 rounded-xl border-2 transition-all ${rankColors}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-stone-900 text-sm">{grp.name}</span>
                  <span className={`w-6 h-6 rounded-full font-black text-xs flex items-center justify-center ${badgeBg}`}>
                    #{rank}
                  </span>
                </div>

                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-3xl font-black text-stone-900">{grp.total > 0 ? `+${grp.total}` : grp.total}</span>
                  <span className="text-xs font-semibold text-stone-500">điểm</span>
                </div>

                <div className="space-y-1 text-xs text-stone-600 pt-2 border-t border-stone-200/60">
                  <div className="flex justify-between">
                    <span>Số thành viên:</span>
                    <strong>{grp.members} em</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Điểm TB/em:</span>
                    <strong>{grp.avg} đ</strong>
                  </div>
                  <div className="flex justify-between text-[11px]">
                    <span className="text-emerald-700">+{grp.plusCount} lượt cộng</span>
                    <span className="text-rose-700">-{grp.minusCount} lượt trừ</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Action Grid: Quick Award Form + Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col (1 col): Ghi Nhận Điểm Nhanh */}
        <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-700" />
            <h3 className="font-bold text-stone-900 text-sm sm:text-base">Ghi Điểm Thi Đua / Nề Nếp</h3>
          </div>

          <form onSubmit={handleAward} className="space-y-3.5">
            {/* Target type: Individual or Group */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Đối tượng ghi nhận</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTargetType('individual')}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    targetType === 'individual'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  Cá nhân học sinh
                </button>
                <button
                  type="button"
                  onClick={() => setTargetType('group')}
                  className={`py-1.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    targetType === 'group'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  Cả Tổ (Tập thể)
                </button>
              </div>
            </div>

            {/* Select Student or Group */}
            {targetType === 'individual' ? (
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Chọn học sinh</label>
                <select
                  value={selectedStudentMa}
                  onChange={(e) => setSelectedStudentMa(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  {students.map((s) => (
                    <option key={s.maHocSinh} value={s.maHocSinh}>
                      #{s.stt} - {s.hoTen} ({s.to})
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Chọn Tổ khen/phạt</label>
                <select
                  value={selectedGroup}
                  onChange={(e) => setSelectedGroup(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  <option value="Tổ 1">Tổ 1 (Tổ trưởng: Đặng Lan Anh)</option>
                  <option value="Tổ 2">Tổ 2 (Tổ trưởng: Niê H' Thư Hằng)</option>
                  <option value="Tổ 3">Tổ 3 (Tổ trưởng: Nay H' Pai)</option>
                  <option value="Tổ 4">Tổ 4 (Tổ trưởng: Ksor H' Sâm)</option>
                </select>
              </div>
            )}

            {/* Select Criteria */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Nội dung / Tiêu chí</label>
              <select
                value={selectedCriteriaId}
                onChange={(e) => setSelectedCriteriaId(e.target.value)}
                className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
              >
                {criteria.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.type === 'plus' ? `[+${c.points}đ]` : `[-${c.points}đ]`} {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Ngày ghi nhận</label>
              <input
                type="date"
                value={awardDate}
                onChange={(e) => setAwardDate(e.target.value)}
                className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
              />
            </div>

            {/* Note */}
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Chi tiết / Lý do (tùy chọn)</label>
              <textarea
                placeholder="VD: Phát biểu tốt môn Toán, Trực nhật lớp sạch sẽ..."
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                rows={2}
                className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Award className="w-4 h-4" />
              <span>Ghi Nhận Vào Sổ Thi Đua</span>
            </button>
          </form>
        </div>

        {/* Right Col (2 cols): Bảng Xếp Hạng Cá Nhân & Lịch Sử Ghi Nhận */}
        <div className="lg:col-span-2 space-y-6">
          {/* Top Cá Nhân Xuất Sắc & Cần Rèn Luyện */}
          <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-stone-900 text-sm sm:text-base flex items-center gap-1.5">
                <Medal className="w-4 h-4 text-amber-500" />
                <span>Top Học Sinh Tiêu Biểu & Điểm Thi Đua Cá Nhân</span>
              </h3>
              <span className="text-xs text-stone-500">Cập nhật theo tuần</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-56 overflow-y-auto pr-1">
              {studentScores.slice(0, 8).map((item, idx) => (
                <div 
                  key={item.student.maHocSinh}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-stone-50 border border-stone-200/80 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                      idx === 0 ? 'bg-amber-400 text-stone-900' :
                      idx === 1 ? 'bg-slate-300 text-stone-800' :
                      idx === 2 ? 'bg-orange-300 text-stone-900' :
                      'bg-stone-200 text-stone-600'
                    }`}>
                      {idx + 1}
                    </span>
                    <div className="truncate">
                      <p className="font-bold text-stone-900 truncate">{item.student.hoTen}</p>
                      <span className="text-[11px] text-stone-500">{item.student.to} • {item.student.chucVu}</span>
                    </div>
                  </div>

                  <span className={`font-bold px-2 py-0.5 rounded-md text-xs shrink-0 ${
                    item.points > 0 ? 'bg-emerald-100 text-emerald-800' :
                    item.points < 0 ? 'bg-rose-100 text-rose-800' : 'bg-stone-100 text-stone-600'
                  }`}>
                    {item.points > 0 ? `+${item.points}` : item.points} đ
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Lịch Sử Nhật Ký Điểm Thi Đua */}
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
            <div className="p-4 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="font-bold text-stone-900 text-sm">Nhật Ký Thi Đua Toàn Lớp ({filteredLogs.length})</h3>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Tìm học sinh, nội dung..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="px-2.5 py-1 text-xs rounded-lg border border-stone-300 focus:ring-1 focus:ring-emerald-600 bg-stone-50"
                />

                <select
                  value={filterGroup}
                  onChange={(e) => setFilterGroup(e.target.value)}
                  className="py-1 px-2 rounded-lg border border-stone-300 text-xs bg-white"
                >
                  <option value="all">Tất cả Tổ</option>
                  <option value="Tổ 1">Tổ 1</option>
                  <option value="Tổ 2">Tổ 2</option>
                  <option value="Tổ 3">Tổ 3</option>
                  <option value="Tổ 4">Tổ 4</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto max-h-72">
              <table className="w-full text-left text-xs">
                <thead className="bg-stone-50 border-b border-stone-200 text-stone-500 font-semibold sticky top-0">
                  <tr>
                    <th className="py-2.5 px-3">Ngày</th>
                    <th className="py-2.5 px-3">Học Sinh</th>
                    <th className="py-2.5 px-2">Tổ</th>
                    <th className="py-2.5 px-3">Nội Dung Tiêu Chí</th>
                    <th className="py-2.5 px-3 text-center">Điểm</th>
                    <th className="py-2.5 px-3 text-right">Xóa</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-stone-400">
                        Chưa có nhật ký ghi nhận nào.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-stone-50">
                        <td className="py-2 px-3 text-stone-500 whitespace-nowrap">{log.date}</td>
                        <td className="py-2 px-3 font-bold text-stone-900 whitespace-nowrap">{log.studentName}</td>
                        <td className="py-2 px-2 text-stone-600">{log.to}</td>
                        <td className="py-2 px-3 text-stone-700">
                          <span>{log.criteriaName}</span>
                          {log.note && <span className="block text-[11px] text-stone-500 italic">"{log.note}"</span>}
                        </td>
                        <td className="py-2 px-3 text-center">
                          <span className={`inline-block font-black px-1.5 py-0.5 rounded text-[11px] ${
                            log.type === 'plus' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                          }`}>
                            {log.type === 'plus' ? `+${log.points}` : `-${log.points}`}
                          </span>
                        </td>
                        <td className="py-2 px-3 text-right">
                          <button
                            onClick={() => onDeleteEmulationLog(log.id)}
                            title="Xóa lượt ghi này"
                            className="p-1 text-stone-400 hover:text-rose-600 rounded transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Xem & Thêm Tiêu Chí */}
      {showCriteriaModal && (
        <div className="fixed inset-0 bg-stone-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-xl max-h-[90vh] overflow-y-auto space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Quy Định & 11 Tiêu Chí Thi Đua Lớp 11A13</span>
              </h3>
              <button
                onClick={() => setShowCriteriaModal(false)}
                className="p-1 text-stone-400 hover:text-stone-700 rounded-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2">
              {criteria.map((c) => (
                <div 
                  key={c.id} 
                  className={`p-2.5 rounded-xl border flex items-center justify-between text-xs ${
                    c.type === 'plus' ? 'bg-emerald-50/50 border-emerald-200' : 'bg-rose-50/50 border-rose-200'
                  }`}
                >
                  <span className="font-medium text-stone-800">{c.name}</span>
                  <span className={`font-black px-2 py-0.5 rounded text-xs shrink-0 ${
                    c.type === 'plus' ? 'bg-emerald-200 text-emerald-900' : 'bg-rose-200 text-rose-900'
                  }`}>
                    {c.type === 'plus' ? `+${c.points} điểm` : `-${c.points} điểm`}
                  </span>
                </div>
              ))}
            </div>

            {/* Form thêm tiêu chí mới */}
            <div className="pt-3 border-t border-stone-200 space-y-3">
              <h4 className="font-bold text-stone-900 text-xs">Thêm tiêu chí thi đua bổ sung</h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  placeholder="Tên tiêu chí..."
                  value={newCritName}
                  onChange={(e) => setNewCritName(e.target.value)}
                  className="sm:col-span-2 px-3 py-1.5 border border-stone-300 rounded-xl text-xs"
                />
                <div className="flex gap-1">
                  <select
                    value={newCritType}
                    onChange={(e) => setNewCritType(e.target.value as 'plus' | 'minus')}
                    className="px-2 py-1.5 border border-stone-300 rounded-xl text-xs bg-white"
                  >
                    <option value="plus">Cộng (+)</option>
                    <option value="minus">Trừ (-)</option>
                  </select>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={newCritPoints}
                    onChange={(e) => setNewCritPoints(parseInt(e.target.value) || 1)}
                    className="w-14 px-2 py-1.5 border border-stone-300 rounded-xl text-xs text-center"
                  />
                </div>
              </div>
              <button
                onClick={() => {
                  if (!newCritName.trim()) return;
                  onAddCriteria({
                    name: newCritName.trim(),
                    type: newCritType,
                    points: newCritPoints,
                  });
                  setNewCritName('');
                }}
                className="w-full py-2 bg-stone-900 hover:bg-stone-800 text-white rounded-xl text-xs font-bold transition-colors cursor-pointer"
              >
                + Thêm Vào Bộ Tiêu Chí
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
