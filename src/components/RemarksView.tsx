import React, { useState } from 'react';
import { 
  MessageSquare, 
  Plus, 
  Search, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Calendar, 
  Filter, 
  Sparkles, 
  Star, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Clock,
  User,
  Quote
} from 'lucide-react';
import { Student, Remark } from '../types';

interface RemarksViewProps {
  students: Student[];
  remarks: Remark[];
  onAddRemark: (remark: Omit<Remark, 'id'>) => void;
  onUpdateRemark: (remark: Remark) => void;
  onDeleteRemark: (id: string) => void;
}

const SAMPLE_REMARKS_SUGGESTIONS = [
  'Ý thức học tập tự giác, chăm chú nghe giảng',
  'Tích cực phát biểu xây dựng bài và làm bài tập tốt',
  'Có nhiều tiến bộ vượt bậc so với tuần trước',
  'Tác phong nề nếp tốt, gương mẫu trong các hoạt động của lớp',
  'Cần tập trung hơn trong giờ học, hạn chế nói chuyện riêng',
  'Cần chuẩn bị bài kỹ và hoàn thành đủ bài tập về nhà',
  'Nhắc nhở nề nếp tác phong và đồng phục đúng quy định',
  'Nhiệt tình tham gia trực nhật vệ sinh lớp học chu đáo',
];

const PERIOD_PRESETS = [
  'Tuần 1',
  'Tuần 2',
  'Tuần 3',
  'Tuần 4',
  'Tháng 9',
  'Tháng 10',
  'Giữa HK1',
  'Cuối HK1',
];

export const RemarksView: React.FC<RemarksViewProps> = ({
  students,
  remarks,
  onAddRemark,
  onUpdateRemark,
  onDeleteRemark,
}) => {
  // Add Form State
  const [isAdding, setIsAdding] = useState(false);
  const [selectedStudentMa, setSelectedStudentMa] = useState(students[0]?.maHocSinh || '');
  const [period, setPeriod] = useState('Tuần 1');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [content, setContent] = useState('');
  const [rating, setRating] = useState<'Tốt' | 'Khá' | 'Đạt' | 'Cần cố gắng'>('Tốt');

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [ratingFilter, setRatingFilter] = useState<string>('all');
  const [toFilter, setToFilter] = useState<string>('all');

  // Edit Modal State
  const [editingRemark, setEditingRemark] = useState<Remark | null>(null);
  const [editStudentMa, setEditStudentMa] = useState('');
  const [editPeriod, setEditPeriod] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editRating, setEditRating] = useState<'Tốt' | 'Khá' | 'Đạt' | 'Cần cố gắng'>('Tốt');
  const [editContent, setEditContent] = useState('');

  // Inline Quick Edit State (on card)
  const [inlineEditId, setInlineEditId] = useState<string | null>(null);
  const [inlineContent, setInlineContent] = useState('');
  const [inlineRating, setInlineRating] = useState<'Tốt' | 'Khá' | 'Đạt' | 'Cần cố gắng'>('Tốt');

  // Open Edit Modal
  const handleOpenEditModal = (remark: Remark) => {
    setEditingRemark(remark);
    setEditStudentMa(remark.studentMa);
    setEditPeriod(remark.period);
    setEditDate(remark.date);
    setEditRating(remark.rating);
    setEditContent(remark.content);
  };

  // Save Edit Modal
  const handleSaveEditModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRemark || !editContent.trim()) return;

    const student = students.find((s) => s.maHocSinh === editStudentMa);
    const updatedRemark: Remark = {
      ...editingRemark,
      studentMa: editStudentMa,
      studentName: student ? student.hoTen : editingRemark.studentName,
      period: editPeriod.trim() || editingRemark.period,
      date: editDate || editingRemark.date,
      rating: editRating,
      content: editContent.trim(),
    };

    onUpdateRemark(updatedRemark);
    setEditingRemark(null);
  };

  // Open Inline Edit
  const handleStartInlineEdit = (remark: Remark) => {
    setInlineEditId(remark.id);
    setInlineContent(remark.content);
    setInlineRating(remark.rating);
  };

  // Save Inline Edit
  const handleSaveInlineEdit = (remark: Remark) => {
    if (!inlineContent.trim()) return;
    onUpdateRemark({
      ...remark,
      content: inlineContent.trim(),
      rating: inlineRating,
    });
    setInlineEditId(null);
  };

  // Cancel Inline Edit
  const handleCancelInlineEdit = () => {
    setInlineEditId(null);
  };

  // Handle Add Submit
  const handleSubmitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;

    const student = students.find((s) => s.maHocSinh === selectedStudentMa);
    if (!student) return;

    onAddRemark({
      studentMa: student.maHocSinh,
      studentName: student.hoTen,
      period: period.trim() || 'Tuần 1',
      date,
      content: content.trim(),
      rating,
    });

    setContent('');
    setIsAdding(false);
  };

  // Filtered Remarks
  const filteredRemarks = remarks.filter((r) => {
    const student = students.find((s) => s.maHocSinh === r.studentMa);
    const studentTo = student?.to || '';

    const matchesSearch =
      r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.studentMa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.period.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRating = ratingFilter === 'all' || r.rating === ratingFilter;
    const matchesTo = toFilter === 'all' || studentTo === toFilter;

    return matchesSearch && matchesRating && matchesTo;
  });

  // Rating Statistics
  const totalCount = remarks.length;
  const goodCount = remarks.filter((r) => r.rating === 'Tốt').length;
  const fairCount = remarks.filter((r) => r.rating === 'Khá').length;
  const passCount = remarks.filter((r) => r.rating === 'Đạt').length;
  const effortCount = remarks.filter((r) => r.rating === 'Cần cố gắng').length;

  return (
    <div className="space-y-6 pb-12">
      {/* Header & KPI Summary */}
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-stone-900">Sổ Nhận Xét & Theo Dõi Học Sinh</h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Ghi chú nhận xét của GVCN Lê Ngọc Lạc về ý thức học tập, nề nếp và phẩm chất của học sinh 11A13.
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors cursor-pointer"
            >
              {isAdding ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{isAdding ? 'Đóng Biểu Mẫu' : 'Thêm Nhận Xét Mới'}</span>
            </button>
          </div>
        </div>

        {/* 4 Summary Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2 border-t border-stone-100">
          <button
            onClick={() => setRatingFilter(ratingFilter === 'Tốt' ? 'all' : 'Tốt')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              ratingFilter === 'Tốt'
                ? 'bg-emerald-50 border-emerald-400 ring-2 ring-emerald-500/20'
                : 'bg-stone-50/70 border-stone-200 hover:border-emerald-300'
            }`}
          >
            <div className="text-[11px] font-semibold text-emerald-800 flex items-center justify-between">
              <span>Tốt (Khen thưởng)</span>
              <Star className="w-3.5 h-3.5 fill-emerald-600 text-emerald-600" />
            </div>
            <div className="text-xl font-black text-emerald-950 mt-1">{goodCount}</div>
          </button>

          <button
            onClick={() => setRatingFilter(ratingFilter === 'Khá' ? 'all' : 'Khá')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              ratingFilter === 'Khá'
                ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-500/20'
                : 'bg-stone-50/70 border-stone-200 hover:border-amber-300'
            }`}
          >
            <div className="text-[11px] font-semibold text-amber-800 flex items-center justify-between">
              <span>Khá</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-600" />
            </div>
            <div className="text-xl font-black text-amber-950 mt-1">{fairCount}</div>
          </button>

          <button
            onClick={() => setRatingFilter(ratingFilter === 'Đạt' ? 'all' : 'Đạt')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              ratingFilter === 'Đạt'
                ? 'bg-blue-50 border-blue-400 ring-2 ring-blue-500/20'
                : 'bg-stone-50/70 border-stone-200 hover:border-blue-300'
            }`}
          >
            <div className="text-[11px] font-semibold text-blue-800 flex items-center justify-between">
              <span>Đạt</span>
              <Check className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <div className="text-xl font-black text-blue-950 mt-1">{passCount}</div>
          </button>

          <button
            onClick={() => setRatingFilter(ratingFilter === 'Cần cố gắng' ? 'all' : 'Cần cố gắng')}
            className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
              ratingFilter === 'Cần cố gắng'
                ? 'bg-rose-50 border-rose-400 ring-2 ring-rose-500/20'
                : 'bg-stone-50/70 border-stone-200 hover:border-rose-300'
            }`}
          >
            <div className="text-[11px] font-semibold text-rose-800 flex items-center justify-between">
              <span>Cần cố gắng (Nhắc nhở)</span>
              <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
            </div>
            <div className="text-xl font-black text-rose-950 mt-1">{effortCount}</div>
          </button>
        </div>

        {/* Search & Filters bar */}
        <div className="pt-2 border-t border-stone-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo tên học sinh, mã số, tuần, nội dung..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-stone-50/50"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={toFilter}
              onChange={(e) => setToFilter(e.target.value)}
              className="py-2 px-3 rounded-xl border border-stone-300 text-xs font-medium bg-white text-stone-700 cursor-pointer"
            >
              <option value="all">Tất cả các Tổ</option>
              <option value="Tổ 1">Tổ 1</option>
              <option value="Tổ 2">Tổ 2</option>
              <option value="Tổ 3">Tổ 3</option>
              <option value="Tổ 4">Tổ 4</option>
            </select>

            <select
              value={ratingFilter}
              onChange={(e) => setRatingFilter(e.target.value)}
              className="py-2 px-3 rounded-xl border border-stone-300 text-xs font-medium bg-white text-stone-700 cursor-pointer"
            >
              <option value="all">Tất cả xếp loại ({totalCount})</option>
              <option value="Tốt">Xếp loại: Tốt</option>
              <option value="Khá">Xếp loại: Khá</option>
              <option value="Đạt">Xếp loại: Đạt</option>
              <option value="Cần cố gắng">Xếp loại: Cần cố gắng</option>
            </select>

            {(searchTerm || ratingFilter !== 'all' || toFilter !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setRatingFilter('all');
                  setToFilter('all');
                }}
                className="px-2.5 py-2 rounded-xl text-xs font-semibold text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors"
                title="Xóa bộ lọc"
              >
                Đặt lại
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Add New Remark Form */}
      {isAdding && (
        <div className="bg-white p-5 sm:p-6 rounded-2xl border-2 border-emerald-400 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-stone-900 text-sm sm:text-base flex items-center gap-2">
              <Plus className="w-4 h-4 text-emerald-700" />
              <span>Ghi Nhận Xét Cho Học Sinh</span>
            </h3>
            <span className="text-xs text-stone-400 font-medium">GVCN: Lê Ngọc Lạc</span>
          </div>

          <form onSubmit={handleSubmitAdd} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Chọn học sinh</label>
                <select
                  value={selectedStudentMa}
                  onChange={(e) => setSelectedStudentMa(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white"
                >
                  {students.map((s) => (
                    <option key={s.maHocSinh} value={s.maHocSinh}>
                      #{s.stt} - {s.hoTen} ({s.to} - {s.chucVu || 'Học sinh'})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Thời gian / Giai đoạn</label>
                <input
                  type="text"
                  placeholder="VD: Tuần 1, Tháng 9, Đầu năm..."
                  value={period}
                  onChange={(e) => setPeriod(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {PERIOD_PRESETS.slice(0, 4).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPeriod(p)}
                      className={`text-[10px] px-2 py-0.5 rounded-md border cursor-pointer ${
                        period === p ? 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold' : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">Đánh giá chung</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(e.target.value as any)}
                  className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white font-medium"
                >
                  <option value="Tốt">Tốt (Khen thưởng)</option>
                  <option value="Khá">Khá</option>
                  <option value="Đạt">Đạt</option>
                  <option value="Cần cố gắng">Cần cố gắng (Nhắc nhở)</option>
                </select>
                <div className="mt-1.5">
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full py-1 px-2 text-[11px] rounded-lg border border-stone-200 text-stone-600 bg-stone-50"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-bold text-stone-700">Nội dung nhận xét của GVCN</label>
                <span className="text-[11px] text-stone-400">{content.length} ký tự</span>
              </div>
              <textarea
                placeholder="Nhận xét cụ thể về sự tiến bộ, tinh thần học tập, tác phong, hoặc điểm cần lưu ý..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                rows={3}
                required
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white resize-none"
              />

              {/* Sample phrases */}
              <div className="mt-2">
                <span className="text-[11px] text-stone-500 font-medium flex items-center gap-1 mb-1">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>Gợi ý mẫu câu nhanh (nhấn để chọn):</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_REMARKS_SUGGESTIONS.map((sug, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setContent(content ? `${content}. ${sug}` : sug)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-emerald-50 hover:text-emerald-800 hover:border-emerald-300 border border-stone-200 text-stone-600 transition-colors cursor-pointer text-left"
                    >
                      + {sug}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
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
                Lưu Nhận Xét
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Remarks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRemarks.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-2xl border border-stone-200 text-center text-stone-400 space-y-2">
            <MessageSquare className="w-8 h-8 mx-auto text-stone-300" />
            <p className="font-semibold text-stone-600">Không tìm thấy nhận xét nào phù hợp.</p>
            <p className="text-xs text-stone-400">Thử thay đổi từ khóa tìm kiếm hoặc bấm "Thêm Nhận Xét Mới".</p>
          </div>
        ) : (
          filteredRemarks.map((remark) => {
            const isGood = remark.rating === 'Tốt';
            const isNeedEffort = remark.rating === 'Cần cố gắng';
            const isFair = remark.rating === 'Khá';
            const isInlineEditing = inlineEditId === remark.id;
            const student = students.find((s) => s.maHocSinh === remark.studentMa);

            return (
              <div 
                key={remark.id}
                className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between space-y-3 transition-all ${
                  isInlineEditing 
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20' 
                    : 'border-stone-200 hover:border-emerald-300'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="font-bold text-stone-900 text-sm sm:text-base">{remark.studentName}</h4>
                        {student?.to && (
                          <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-stone-100 text-stone-700">
                            {student.to}
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] text-stone-400 font-mono">{remark.studentMa}</span>
                    </div>

                    {!isInlineEditing ? (
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold shrink-0 ${
                        isGood ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                        isNeedEffort ? 'bg-rose-100 text-rose-800 border border-rose-200' : 
                        isFair ? 'bg-amber-100 text-amber-800 border border-amber-200' :
                        'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {remark.rating}
                      </span>
                    ) : (
                      <select
                        value={inlineRating}
                        onChange={(e) => setInlineRating(e.target.value as any)}
                        className="text-xs font-bold py-1 px-2 rounded-lg border border-emerald-300 bg-white"
                      >
                        <option value="Tốt">Tốt</option>
                        <option value="Khá">Khá</option>
                        <option value="Đạt">Đạt</option>
                        <option value="Cần cố gắng">Cần cố gắng</option>
                      </select>
                    )}
                  </div>

                  {/* Content or Inline Edit Area */}
                  {isInlineEditing ? (
                    <div className="space-y-2 mt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-emerald-800">Sửa nội dung nhận xét:</span>
                        <span className="text-[10px] text-stone-400">{inlineContent.length} ký tự</span>
                      </div>
                      <textarea
                        value={inlineContent}
                        onChange={(e) => setInlineContent(e.target.value)}
                        rows={3}
                        autoFocus
                        className="w-full p-2.5 text-xs sm:text-sm rounded-xl border border-emerald-400 bg-emerald-50/20 focus:ring-2 focus:ring-emerald-600 resize-none font-medium text-stone-800"
                        placeholder="Nhập nội dung nhận xét..."
                      />
                      <div className="flex items-center justify-end gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={handleCancelInlineEdit}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg text-stone-600 hover:bg-stone-100 border border-stone-200 cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                          <span>Hủy</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSaveInlineEdit(remark)}
                          className="inline-flex items-center gap-1 px-3 py-1 text-xs font-bold rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white shadow-2xs cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Lưu sửa</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div 
                      onDoubleClick={() => handleStartInlineEdit(remark)}
                      className="group/text relative"
                      title="Bấm đúp để sửa nhanh nội dung nhận xét"
                    >
                      <p className="text-xs sm:text-sm text-stone-700 leading-relaxed bg-stone-50/80 p-3 rounded-xl border border-stone-150">
                        "{remark.content}"
                      </p>
                    </div>
                  )}
                </div>

                {/* Card Footer with Edit & Delete actions */}
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-xs text-stone-500">
                  <span className="font-medium text-[11px] text-stone-600">
                    {remark.period} • <span className="text-stone-400">{remark.date}</span>
                  </span>

                  <div className="flex items-center gap-1">
                    {/* Full Edit Modal Button */}
                    <button
                      onClick={() => handleOpenEditModal(remark)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors cursor-pointer border border-emerald-200"
                      title="Sửa chi tiết nhận xét"
                    >
                      <Edit3 className="w-3.5 h-3.5 text-emerald-700" />
                      <span>Sửa</span>
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => {
                        if (confirm(`Bạn có chắc muốn xóa nhận xét của học sinh "${remark.studentName}"?`)) {
                          onDeleteRemark(remark.id);
                        }
                      }}
                      className="p-1.5 text-stone-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Xóa nhận xét"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* FULL EDIT REMARK MODAL */}
      {editingRemark && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-xl border border-stone-200 animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="p-5 border-b border-stone-200 flex items-center justify-between bg-stone-50/50 sticky top-0 z-10">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800">
                  <Edit3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-stone-900 text-base">Sửa Nội Dung Nhận Xét</h3>
                  <p className="text-xs text-stone-500">
                    Cập nhật ý thức học tập, nề nếp hoặc xếp loại của học sinh
                  </p>
                </div>
              </div>

              <button
                onClick={() => setEditingRemark(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700 hover:bg-stone-200/50 rounded-xl transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveEditModal} className="p-5 sm:p-6 space-y-4">
              {/* Student selector */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Học sinh được nhận xét
                </label>
                <select
                  value={editStudentMa}
                  onChange={(e) => setEditStudentMa(e.target.value)}
                  className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white font-medium"
                >
                  {students.map((s) => (
                    <option key={s.maHocSinh} value={s.maHocSinh}>
                      #{s.stt} - {s.hoTen} ({s.to} - {s.chucVu || 'Học sinh'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Period */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Thời gian / Giai đoạn
                  </label>
                  <input
                    type="text"
                    value={editPeriod}
                    onChange={(e) => setEditPeriod(e.target.value)}
                    placeholder="VD: Tuần 1, Tuần 2, Tháng 9..."
                    required
                    className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {PERIOD_PRESETS.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setEditPeriod(p)}
                        className={`text-[10px] px-2 py-0.5 rounded-md border cursor-pointer ${
                          editPeriod === p
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300 font-bold'
                            : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date */}
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Ngày nhận xét
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      required
                      className="flex-1 py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setEditDate(new Date().toISOString().split('T')[0])}
                      className="px-2.5 py-2 text-xs font-semibold rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors"
                      title="Đặt ngày hôm nay"
                    >
                      Hôm nay
                    </button>
                  </div>
                </div>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Đánh giá / Xếp loại rèn luyện
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(
                    [
                      { val: 'Tốt', label: 'Tốt (Khen thưởng)', color: 'border-emerald-400 bg-emerald-50 text-emerald-900' },
                      { val: 'Khá', label: 'Khá', color: 'border-amber-400 bg-amber-50 text-amber-900' },
                      { val: 'Đạt', label: 'Đạt', color: 'border-blue-400 bg-blue-50 text-blue-900' },
                      { val: 'Cần cố gắng', label: 'Cần cố gắng', color: 'border-rose-400 bg-rose-50 text-rose-900' },
                    ] as const
                  ).map((item) => {
                    const isSelected = editRating === item.val;
                    return (
                      <button
                        key={item.val}
                        type="button"
                        onClick={() => setEditRating(item.val)}
                        className={`p-2.5 rounded-xl border text-xs font-bold text-center transition-all cursor-pointer ${
                          isSelected ? `${item.color} ring-2 ring-emerald-500/20 shadow-2xs` : 'border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Content textarea */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-stone-800">
                    Nội dung nhận xét cụ thể của GVCN
                  </label>
                  <span className="text-[11px] text-stone-400">{editContent.length} ký tự</span>
                </div>
                <textarea
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  rows={4}
                  required
                  placeholder="Nhập nội dung nhận xét chi tiết..."
                  className="w-full p-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:ring-2 focus:ring-emerald-600 bg-white font-normal leading-relaxed resize-none"
                />

                {/* Quick suggestions */}
                <div className="mt-2.5 space-y-1.5">
                  <span className="text-[11px] text-stone-500 font-semibold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    <span>Thêm nhanh gợi ý mẫu câu:</span>
                  </span>
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
                    {SAMPLE_REMARKS_SUGGESTIONS.map((sug, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setEditContent(editContent ? `${editContent}. ${sug}` : sug)}
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-emerald-50 hover:text-emerald-900 hover:border-emerald-300 border border-stone-200 text-stone-700 transition-colors cursor-pointer text-left"
                      >
                        + {sug}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Modal Footer Actions */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-stone-200">
                <button
                  type="button"
                  onClick={() => setEditingRemark(null)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 transition-colors cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Lưu Thay Đổi</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
