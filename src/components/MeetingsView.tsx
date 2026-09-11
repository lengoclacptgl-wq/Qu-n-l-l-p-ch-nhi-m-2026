import React, { useState } from 'react';
import { 
  FileText, 
  Plus, 
  Printer, 
  Calendar, 
  Users, 
  Trash2, 
  CheckCircle2,
  Share2,
  Edit3,
  Check,
  X,
  UserCheck,
  PenTool,
  RotateCcw
} from 'lucide-react';
import { Meeting, Student } from '../types';

interface MeetingsViewProps {
  meetings: Record<string, Meeting>;
  students?: Student[];
  onAddMeeting: (meeting: Omit<Meeting, 'id'>) => void;
  onUpdateMeeting: (meeting: Meeting) => void;
  onDeleteMeeting: (id: string) => void;
  onOpenPrint: () => void;
}

export const MeetingsView: React.FC<MeetingsViewProps> = ({
  meetings,
  students = [],
  onAddMeeting,
  onUpdateMeeting,
  onDeleteMeeting,
  onOpenPrint,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [selectedMeetingId, setSelectedMeetingId] = useState<string>(Object.keys(meetings)[0] || '');

  // Form State for Add Meeting
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-09-12');
  const [type, setType] = useState<'weekly' | 'parents' | 'cadre'>('weekly');
  const [attendeeCount, setAttendeeCount] = useState(38);
  const [absenteeNote, setAbsenteeNote] = useState('Đủ 38/38 học sinh có mặt');
  const [secretary, setSecretary] = useState("Rmah H' Min (Lớp trưởng)");
  const [content, setContent] = useState('');
  const [conclusions, setConclusions] = useState('');

  // Inline Secretary Editing State
  const [isEditingSecretary, setIsEditingSecretary] = useState(false);
  const [quickSecretaryInput, setQuickSecretaryInput] = useState('');

  // Full Edit Modal State
  const [isEditingFull, setIsEditingFull] = useState(false);
  const [editMeetingForm, setEditMeetingForm] = useState<Meeting | null>(null);

  const meetingList: Meeting[] = (Object.values(meetings) as Meeting[]).sort((a, b) => b.date.localeCompare(a.date));
  const activeMeeting = meetings[selectedMeetingId] || meetingList[0];

  // Auto-suggest default secretary when changing meeting type in Add Form
  const handleTypeChange = (newType: 'weekly' | 'parents' | 'cadre') => {
    setType(newType);
    if (newType === 'parents') {
      setSecretary('Trưởng ban Đại diện Cha mẹ học sinh');
      setAbsenteeNote('Đủ đại diện PHHS 38 học sinh');
    } else if (newType === 'cadre') {
      setSecretary("Rmah H' Min (Lớp trưởng)");
      setAbsenteeNote('Đủ 7 cán sự lớp & 4 tổ trưởng');
      setAttendeeCount(11);
    } else {
      setSecretary("Rmah H' Min (Lớp trưởng)");
      setAbsenteeNote('Đủ 38/38 học sinh có mặt');
      setAttendeeCount(38);
    }
  };

  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onAddMeeting({
      title: title.trim(),
      date,
      type,
      attendeeCount,
      absenteeNote: absenteeNote.trim() || undefined,
      secretary: secretary.trim() || (type === 'parents' ? 'Đại diện PHHS' : "Rmah H' Min (Lớp trưởng)"),
      content: content.trim(),
      conclusions: conclusions.trim(),
      createdBy: 'GVCN: Lê Ngọc Lạc',
    });

    setTitle('');
    setContent('');
    setConclusions('');
    setIsAdding(false);
  };

  // Quick Inline Secretary Save
  const handleSaveQuickSecretary = () => {
    if (!activeMeeting) return;
    const finalSec = quickSecretaryInput.trim() || (activeMeeting.type === 'parents' ? 'Đại diện PHHS' : "Rmah H' Min (Lớp trưởng)");
    onUpdateMeeting({
      ...activeMeeting,
      secretary: finalSec,
    });
    setIsEditingSecretary(false);
  };

  // Open Full Edit Modal
  const handleOpenFullEdit = () => {
    if (!activeMeeting) return;
    setEditMeetingForm({
      ...activeMeeting,
      secretary: activeMeeting.secretary || (activeMeeting.type === 'parents' ? 'Trưởng ban Đại diện Cha mẹ học sinh' : "Rmah H' Min (Lớp trưởng)"),
    });
    setIsEditingFull(true);
  };

  // Save Full Edit Modal
  const handleSaveFullEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editMeetingForm) return;

    onUpdateMeeting({
      ...editMeetingForm,
      title: editMeetingForm.title.trim(),
      secretary: editMeetingForm.secretary?.trim() || (editMeetingForm.type === 'parents' ? 'Đại diện PHHS' : "Rmah H' Min (Lớp trưởng)"),
      content: editMeetingForm.content.trim(),
      conclusions: editMeetingForm.conclusions.trim(),
    });
    setIsEditingFull(false);
    setEditMeetingForm(null);
  };

  const handlePrintCurrent = () => {
    window.print();
  };

  // Preset Secretary Suggestions based on type
  const getSecretaryPresets = (currentType: 'weekly' | 'parents' | 'cadre') => {
    if (currentType === 'parents') {
      return [
        'Trưởng ban Đại diện Cha mẹ học sinh',
        'Phó ban Đại diện Cha mẹ học sinh',
        'Đại diện Phụ huynh học sinh',
        'Bà Ksor H\' Mới (Trưởng ban ĐD CMHS)',
        'Ông Nguyễn Văn Thắng (Phó ban ĐD CMHS)',
        'GVCN kiêm Thư ký'
      ];
    }
    // For weekly or cadre meetings
    const cadres = students.filter(s => s.chucVu && s.chucVu !== 'Học sinh').slice(0, 6);
    if (cadres.length > 0) {
      return cadres.map(c => `${c.hoTen} (${c.chucVu})`);
    }
    return [
      "Rmah H' Min (Lớp trưởng)",
      "Nguyễn Dương Bảo Châu (Lớp phó Lao động)",
      "Đặng Lan Anh (Tổ trưởng Tổ 1)",
      "Nay H' Ngũ Châu (Thư ký chi đoàn)"
    ];
  };

  const currentSecretaryDisplay = activeMeeting?.secretary || (activeMeeting?.type === 'parents' ? 'Trưởng ban Đại diện Cha mẹ học sinh' : "Rmah H' Min (Lớp trưởng)");

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4 print:hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-emerald-700" />
              <h2 className="text-lg font-bold text-stone-900">Sổ Biên Bản Sinh Hoạt Lớp & Họp Phụ Huynh</h2>
            </div>
            <p className="text-xs text-stone-500 mt-0.5">
              Lưu trữ biên bản sinh hoạt lớp thứ Bảy hàng tuần, sinh hoạt chuyên đề và các kỳ họp PHHS. Cho phép linh hoạt thay đổi và chỉ định Thư ký cuộc họp.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isAdding ? 'Đóng Biểu Mẫu' : 'Tạo Biên Bản Mới'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Add New Meeting Form */}
      {isAdding && (
        <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-emerald-400 shadow-sm print:hidden">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-200">
            <h3 className="font-bold text-stone-900 text-base flex items-center gap-2">
              <PenTool className="w-4 h-4 text-emerald-700" />
              Lập Biên Bản Sinh Hoạt Lớp / Họp Phụ Huynh
            </h3>
            <button
              onClick={() => setIsAdding(false)}
              className="text-stone-400 hover:text-stone-600 p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmitAdd} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-stone-700 mb-1">Tiêu đề biên bản *</label>
                <input
                  type="text"
                  placeholder="VD: Sinh hoạt lớp Tuần 2 - Tuyên dương phong trào thi đua..."
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-stone-50"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Loại hình cuộc họp</label>
                <select
                  value={type}
                  onChange={(e) => handleTypeChange(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  <option value="weekly">Sinh hoạt lớp hàng tuần</option>
                  <option value="parents">Họp Phụ Huynh học sinh</option>
                  <option value="cadre">Họp Ban cán sự lớp</option>
                </select>
              </div>
            </div>

            {/* Date, Attendees, Absentee Note */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Ngày diễn ra</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Số lượng tham dự</label>
                <input
                  type="number"
                  value={attendeeCount}
                  onChange={(e) => setAttendeeCount(parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Ghi chú vắng mặt</label>
                <input
                  type="text"
                  placeholder="VD: Vắng 0, Đủ 38/38..."
                  value={absenteeNote}
                  onChange={(e) => setAbsenteeNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                />
              </div>
            </div>

            {/* Secretary Field with Quick Presets */}
            <div className="bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-200 space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-700" />
                  Họ và tên Thư ký ghi biên bản *
                </label>
                <span className="text-[11px] text-emerald-700">
                  {type === 'parents' ? 'Cán sự lớp hoặc Đại diện PHHS' : 'Ban cán sự lớp hoặc Học sinh được cử'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  value={secretary}
                  onChange={(e) => setSecretary(e.target.value)}
                  placeholder={type === 'parents' ? 'VD: Nguyễn Văn Thắng (Trưởng ban ĐD CMHS)' : "VD: Rmah H' Min (Lớp trưởng)"}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs sm:text-sm bg-white font-medium focus:ring-2 focus:ring-emerald-600"
                />

                {students.length > 0 && type !== 'parents' && (
                  <select
                    onChange={(e) => {
                      if (e.target.value) setSecretary(e.target.value);
                    }}
                    value=""
                    className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs bg-white text-stone-700"
                  >
                    <option value="">-- Chọn nhanh từ danh sách lớp --</option>
                    {students.map((s) => (
                      <option key={s.maHocSinh} value={`${s.hoTen} (${s.chucVu || s.to})`}>
                        {s.stt}. {s.hoTen} - {s.chucVu} ({s.to})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Quick suggestion chips */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                <span className="text-[10px] font-semibold text-stone-500">Gợi ý nhanh:</span>
                {getSecretaryPresets(type).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSecretary(preset)}
                    className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Nội dung chi tiết cuộc họp *</label>
              <textarea
                placeholder="1. Đánh giá tình hình trong tuần (Học tập, nề nếp, vệ sinh, chuyên cần)...&#10;2. Tuyên dương cá nhân và tổ xuất sắc...&#10;3. Phương hướng tuần tới..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={5}
                required
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Kết luận & Thống nhất chung</label>
              <textarea
                placeholder="100% học sinh thống nhất thực hiện nghiêm túc nội quy..."
                value={conclusions}
                onChange={(e) => setConclusions(e.target.value)}
                rows={2}
                className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs cursor-pointer"
              >
                Lưu Biên Bản
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Main Split: Meeting List on left, Full Document Preview on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Meeting List Sidebar */}
        <div className="space-y-3 print:hidden">
          <h3 className="font-bold text-stone-900 text-sm">Các Biên Bản Đã Lưu ({meetingList.length})</h3>
          {meetingList.length === 0 ? (
            <p className="text-xs text-stone-400 bg-white p-6 rounded-xl border text-center">
              Chưa có biên bản nào.
            </p>
          ) : (
            meetingList.map((m) => {
              const isSelected = activeMeeting?.id === m.id;
              const secName = m.secretary || (m.type === 'parents' ? 'Đại diện PHHS' : "Rmah H' Min (Lớp trưởng)");
              return (
                <div
                  key={m.id}
                  onClick={() => {
                    setSelectedMeetingId(m.id);
                    setIsEditingSecretary(false);
                  }}
                  className={`p-4 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-50/80 border-emerald-400 shadow-xs ring-1 ring-emerald-300'
                      : 'bg-white border-stone-200 hover:border-emerald-200'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                    <span className="font-mono">{m.date}</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-stone-100 text-stone-700">
                      {m.type === 'weekly' ? 'Sinh hoạt tuần' : m.type === 'parents' ? 'Họp PHHS' : 'Ban cán sự'}
                    </span>
                  </div>
                  <h4 className="font-bold text-stone-900 text-sm line-clamp-2">{m.title}</h4>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-stone-100 text-[11px] text-stone-500">
                    <span className="truncate max-w-[140px]">Thư ký: <strong className="text-stone-700">{secName}</strong></span>
                    <span>{m.attendeeCount} tham dự</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Meeting Document Preview (Printable View) */}
        <div className="lg:col-span-2">
          {activeMeeting ? (
            <div className="bg-white p-6 sm:p-8 rounded-2xl border border-stone-200 shadow-xs space-y-6 print:p-0 print:border-none print:shadow-none">
              {/* Document Actions (Hidden on Print) */}
              <div className="flex flex-wrap items-center justify-between border-b pb-4 gap-2 print:hidden">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-stone-500 font-mono">Biên bản: {activeMeeting.id}</span>
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800">
                    {activeMeeting.type === 'weekly' ? 'Sinh hoạt lớp hàng tuần' : activeMeeting.type === 'parents' ? 'Họp Phụ Huynh' : 'Họp Ban cán sự'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setQuickSecretaryInput(currentSecretaryDisplay);
                      setIsEditingSecretary(!isEditingSecretary);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-300 transition-colors cursor-pointer"
                    title="Đổi thư ký cuộc họp"
                  >
                    <Edit3 className="w-3.5 h-3.5 text-amber-700" />
                    <span>Đổi Thư Ký</span>
                  </button>

                  <button
                    onClick={handleOpenFullEdit}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-stone-100 text-stone-800 hover:bg-stone-200 border border-stone-300 transition-colors cursor-pointer"
                    title="Chỉnh sửa toàn bộ biên bản"
                  >
                    <PenTool className="w-3.5 h-3.5 text-stone-600" />
                    <span>Sửa Biên Bản</span>
                  </button>

                  <button
                    onClick={handlePrintCurrent}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-700 text-white hover:bg-emerald-800 transition-colors shadow-xs cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>In Biên Bản</span>
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm('Xác nhận xóa biên bản này?')) {
                        onDeleteMeeting(activeMeeting.id);
                      }
                    }}
                    className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg cursor-pointer"
                    title="Xóa biên bản"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Quick Inline Secretary Editor (Shown when user clicks "Đổi Thư Ký") */}
              {isEditingSecretary && (
                <div className="bg-amber-50 p-4 rounded-xl border border-amber-300 space-y-3 print:hidden">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <UserCheck className="w-4 h-4 text-amber-800" />
                      <h4 className="font-bold text-xs text-amber-950">Thay Đổi Tên Thư Ký Cuộc Họp</h4>
                    </div>
                    <button
                      onClick={() => setIsEditingSecretary(false)}
                      className="text-stone-400 hover:text-stone-600 p-0.5 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2">
                      <input
                        type="text"
                        value={quickSecretaryInput}
                        onChange={(e) => setQuickSecretaryInput(e.target.value)}
                        placeholder="Nhập tên thư ký mới..."
                        className="w-full px-3 py-2 rounded-lg border border-amber-400 text-xs sm:text-sm bg-white font-semibold text-stone-900 focus:ring-2 focus:ring-amber-500"
                        autoFocus
                      />
                    </div>

                    {students.length > 0 && activeMeeting.type !== 'parents' && (
                      <div>
                        <select
                          onChange={(e) => {
                            if (e.target.value) setQuickSecretaryInput(e.target.value);
                          }}
                          value=""
                          className="w-full px-3 py-2 rounded-lg border border-amber-300 text-xs bg-white text-stone-700"
                        >
                          <option value="">-- Chọn cán sự/học sinh --</option>
                          {students.map((s) => (
                            <option key={s.maHocSinh} value={`${s.hoTen} (${s.chucVu || s.to})`}>
                              {s.hoTen} - {s.chucVu}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Preset quick options */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] font-semibold text-stone-600">Chọn nhanh:</span>
                    {getSecretaryPresets(activeMeeting.type).map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setQuickSecretaryInput(preset)}
                        className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white hover:bg-amber-100 text-amber-900 border border-amber-300 transition-colors cursor-pointer"
                      >
                        {preset}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1 border-t border-amber-200">
                    <button
                      type="button"
                      onClick={() => setIsEditingSecretary(false)}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold text-stone-600 hover:bg-amber-100 cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveQuickSecretary}
                      className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white shadow-xs cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Lưu Thư Ký</span>
                    </button>
                  </div>
                </div>
              )}

              {/* National Header */}
              <div className="text-center space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-stone-800">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
                <p className="text-xs font-semibold text-stone-700">Độc lập - Tự do - Hạnh phúc</p>
                <div className="w-24 h-0.5 bg-stone-400 mx-auto my-1" />
                <p className="text-xs text-stone-500 pt-1">Trường THPT Trần Quốc Tuấn • Lớp 11A13</p>
              </div>

              {/* Title */}
              <div className="text-center pt-2">
                <h3 className="text-lg font-black uppercase text-stone-900 tracking-tight">
                  {activeMeeting.title}
                </h3>
                <p className="text-xs text-stone-500 mt-1">
                  Thời gian: ngày <strong>{activeMeeting.date}</strong> | Địa điểm: Phòng học Lớp 11A13
                </p>
              </div>

              {/* Attendees Box with Interactive Secretary Details */}
              <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200 text-xs space-y-2">
                <p><strong>Chủ trì:</strong> {activeMeeting.createdBy}</p>

                <div className="flex flex-wrap items-center justify-between gap-2 bg-white p-2 rounded-lg border border-stone-200">
                  <div className="flex items-center gap-2">
                    <strong>Thư ký cuộc họp:</strong>
                    <span className="font-bold text-emerald-900 bg-emerald-50 px-2.5 py-0.5 rounded-md border border-emerald-200 text-xs">
                      {currentSecretaryDisplay}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      setQuickSecretaryInput(currentSecretaryDisplay);
                      setIsEditingSecretary(true);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 hover:underline cursor-pointer print:hidden"
                    title="Bấm để thay đổi tên thư ký"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Đổi tên thư ký</span>
                  </button>
                </div>

                <p><strong>Sĩ số có mặt:</strong> {activeMeeting.attendeeCount} người ({activeMeeting.absenteeNote})</p>
              </div>

              {/* Content */}
              <div className="space-y-3 text-xs sm:text-sm text-stone-800 leading-relaxed">
                <h4 className="font-bold text-stone-900 uppercase text-xs tracking-wider">I. NỘI DUNG CUỘC HỌP / SINH HOẠT</h4>
                <div className="whitespace-pre-line pl-3 border-l-2 border-emerald-600 py-1 font-sans">
                  {activeMeeting.content}
                </div>

                {activeMeeting.conclusions && (
                  <>
                    <h4 className="font-bold text-stone-900 uppercase text-xs tracking-wider pt-3">II. KẾT LUẬN & THỐNG NHẤT</h4>
                    <div className="whitespace-pre-line pl-3 border-l-2 border-amber-500 py-2 bg-amber-50/40 p-3 rounded-r-xl font-sans">
                      {activeMeeting.conclusions}
                    </div>
                  </>
                )}
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 text-center pt-8 text-xs break-inside-avoid">
                <div>
                  <p className="font-bold uppercase text-stone-700">
                    {activeMeeting.type === 'parents' ? 'Thư ký cuộc họp' : 'Thư ký biên bản'}
                  </p>
                  <p className="text-stone-400 text-[11px] italic mt-0.5">(Ký và ghi rõ họ tên)</p>
                  <p className="mt-14 font-bold text-stone-900 text-sm">
                    {currentSecretaryDisplay}
                  </p>
                </div>
                <div>
                  <p className="font-bold uppercase text-stone-700">Giáo viên chủ nhiệm</p>
                  <p className="text-stone-400 text-[11px] italic mt-0.5">(Ký và ghi rõ họ tên)</p>
                  <p className="mt-14 font-bold text-stone-900 text-sm">{activeMeeting.createdBy}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-stone-200 text-center text-stone-400">
              Vui lòng chọn một biên bản từ danh sách bên trái hoặc bấm "Tạo Biên Bản Mới".
            </div>
          )}
        </div>
      </div>

      {/* Full Edit Meeting Modal */}
      {isEditingFull && editMeetingForm && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-3 overflow-y-auto print:hidden">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden my-auto border border-stone-200">
            <div className="bg-emerald-900 text-white p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <PenTool className="w-5 h-5 text-emerald-300" />
                <h3 className="font-bold text-sm sm:text-base">Chỉnh Sửa Biên Bản Cuộc Họp</h3>
              </div>
              <button
                onClick={() => setIsEditingFull(false)}
                className="text-emerald-200 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFullEdit} className="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Tiêu đề biên bản *</label>
                  <input
                    type="text"
                    value={editMeetingForm.title}
                    onChange={(e) => setEditMeetingForm({ ...editMeetingForm, title: e.target.value })}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-stone-50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Loại hình</label>
                  <select
                    value={editMeetingForm.type}
                    onChange={(e) => setEditMeetingForm({ ...editMeetingForm, type: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                  >
                    <option value="weekly">Sinh hoạt lớp hàng tuần</option>
                    <option value="parents">Họp Phụ Huynh học sinh</option>
                    <option value="cadre">Họp Ban cán sự lớp</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Ngày diễn ra</label>
                  <input
                    type="date"
                    value={editMeetingForm.date}
                    onChange={(e) => setEditMeetingForm({ ...editMeetingForm, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Số lượng tham dự</label>
                  <input
                    type="number"
                    value={editMeetingForm.attendeeCount}
                    onChange={(e) => setEditMeetingForm({ ...editMeetingForm, attendeeCount: parseInt(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-700 mb-1">Ghi chú vắng mặt</label>
                  <input
                    type="text"
                    value={editMeetingForm.absenteeNote || ''}
                    onChange={(e) => setEditMeetingForm({ ...editMeetingForm, absenteeNote: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                  />
                </div>
              </div>

              {/* Secretary in Edit Modal */}
              <div className="bg-emerald-50/50 p-3.5 rounded-xl border border-emerald-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-emerald-700" />
                    Họ và tên Thư ký ghi biên bản *
                  </label>
                  <span className="text-[11px] text-emerald-700">
                    {editMeetingForm.type === 'parents' ? 'Đại diện PHHS hoặc Cán sự' : 'Ban cán sự hoặc Học sinh cử'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={editMeetingForm.secretary || ''}
                    onChange={(e) => setEditMeetingForm({ ...editMeetingForm, secretary: e.target.value })}
                    placeholder="Nhập tên thư ký..."
                    required
                    className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs sm:text-sm bg-white font-medium focus:ring-2 focus:ring-emerald-600"
                  />

                  {students.length > 0 && editMeetingForm.type !== 'parents' && (
                    <select
                      onChange={(e) => {
                        if (e.target.value) setEditMeetingForm({ ...editMeetingForm, secretary: e.target.value });
                      }}
                      value=""
                      className="w-full px-3 py-2 rounded-xl border border-emerald-300 text-xs bg-white text-stone-700"
                    >
                      <option value="">-- Chọn nhanh từ danh sách lớp --</option>
                      {students.map((s) => (
                        <option key={s.maHocSinh} value={`${s.hoTen} (${s.chucVu || s.to})`}>
                          {s.hoTen} - {s.chucVu}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="text-[10px] font-semibold text-stone-500">Gợi ý nhanh:</span>
                  {getSecretaryPresets(editMeetingForm.type).map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setEditMeetingForm({ ...editMeetingForm, secretary: preset })}
                      className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors cursor-pointer"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Nội dung chi tiết *</label>
                <textarea
                  value={editMeetingForm.content}
                  onChange={(e) => setEditMeetingForm({ ...editMeetingForm, content: e.target.value })}
                  rows={6}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Kết luận & Thống nhất chung</label>
                <textarea
                  value={editMeetingForm.conclusions}
                  onChange={(e) => setEditMeetingForm({ ...editMeetingForm, conclusions: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setIsEditingFull(false)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs cursor-pointer"
                >
                  Lưu Thay Đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
