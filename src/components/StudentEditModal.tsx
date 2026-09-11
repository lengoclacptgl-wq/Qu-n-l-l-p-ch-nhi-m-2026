import React, { useState, useEffect } from 'react';
import { X, User, Save } from 'lucide-react';
import { Student, Gender } from '../types';

interface StudentEditModalProps {
  student: Student | null; // null means creating new
  isOpen: boolean;
  onClose: () => void;
  onSave: (student: Student) => void;
  nextStt: number;
}

export const StudentEditModal: React.FC<StudentEditModalProps> = ({
  student,
  isOpen,
  onClose,
  onSave,
  nextStt,
}) => {
  if (!isOpen) return null;

  const [stt, setStt] = useState<number>(student ? student.stt : nextStt);
  const [hoTen, setHoTen] = useState<string>(student ? student.hoTen : '');
  const [maHocSinh, setMaHocSinh] = useState<string>(student ? student.maHocSinh : `64000738-00-${5260 + nextStt}`);
  const [ngaySinh, setNgaySinh] = useState<string>(student ? student.ngaySinh : '15/08/2010');
  const [gioiTinh, setGioiTinh] = useState<Gender>(student ? student.gioiTinh : 'Nữ');
  const [danToc, setDanToc] = useState<string>(student ? student.danToc : 'Gia-rai');
  const [to, setTo] = useState<string>(student ? student.to : 'Tổ 1');
  const [chucVu, setChucVu] = useState<string>(student ? student.chucVu : 'Học sinh');
  const [sdt, setSdt] = useState<string>(student ? student.sdt : '');
  const [ghiChu, setGhiChu] = useState<string>(student ? student.ghiChu : '');

  useEffect(() => {
    if (student) {
      setStt(student.stt);
      setHoTen(student.hoTen);
      setMaHocSinh(student.maHocSinh);
      setNgaySinh(student.ngaySinh);
      setGioiTinh(student.gioiTinh);
      setDanToc(student.danToc);
      setTo(student.to);
      setChucVu(student.chucVu);
      setSdt(student.sdt);
      setGhiChu(student.ghiChu || '');
    } else {
      setStt(nextStt);
      setHoTen('');
      setMaHocSinh(`64000738-00-${5260 + nextStt}`);
      setNgaySinh('15/08/2010');
      setGioiTinh('Nữ');
      setDanToc('Gia-rai');
      setTo('Tổ 1');
      setChucVu('Học sinh');
      setSdt('');
      setGhiChu('');
    }
  }, [student, nextStt]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hoTen.trim()) return;

    onSave({
      stt,
      hoTen: hoTen.trim().toUpperCase(),
      maHocSinh: maHocSinh.trim(),
      ngaySinh: ngaySinh.trim(),
      gioiTinh,
      danToc: danToc.trim(),
      to,
      chucVu: chucVu.trim(),
      sdt: sdt.trim() || '0987654321',
      ghiChu: ghiChu.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden my-auto border border-stone-200">
        <div className="bg-emerald-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-300" />
            <h3 className="font-bold text-base">
              {student ? 'Chỉnh Sửa Thông Tin Học Sinh' : 'Thêm Học Sinh Mới Vào Lớp 11A13'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-emerald-300 hover:text-white hover:bg-emerald-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5 text-xs sm:text-sm">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">STT</label>
              <input
                type="number"
                value={stt}
                onChange={(e) => setStt(parseInt(e.target.value) || 1)}
                required
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-semibold text-stone-700 mb-1">Mã Học Sinh</label>
              <input
                type="text"
                value={maHocSinh}
                onChange={(e) => setMaHocSinh(e.target.value)}
                required
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-stone-50 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Họ và Tên (VIẾT HOA)</label>
            <input
              type="text"
              placeholder="VD: NGUYỄN VĂN A"
              value={hoTen}
              onChange={(e) => setHoTen(e.target.value)}
              required
              className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white uppercase font-bold"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Ngày Sinh (DD/MM/YYYY)</label>
              <input
                type="text"
                placeholder="27/05/2010"
                value={ngaySinh}
                onChange={(e) => setNgaySinh(e.target.value)}
                required
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Giới Tính</label>
              <select
                value={gioiTinh}
                onChange={(e) => setGioiTinh(e.target.value as Gender)}
                className="w-full py-2 px-3 border border-stone-300 rounded-xl bg-white"
              >
                <option value="Nam">Nam</option>
                <option value="Nữ">Nữ</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Dân Tộc</label>
              <input
                type="text"
                value={danToc}
                onChange={(e) => setDanToc(e.target.value)}
                required
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Phân Tổ</label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="w-full py-2 px-3 border border-stone-300 rounded-xl bg-white"
              >
                <option value="Tổ 1">Tổ 1</option>
                <option value="Tổ 2">Tổ 2</option>
                <option value="Tổ 3">Tổ 3</option>
                <option value="Tổ 4">Tổ 4</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Chức Vụ</label>
              <input
                type="text"
                placeholder="Học sinh / Lớp trưởng / Tổ trưởng..."
                value={chucVu}
                onChange={(e) => setChucVu(e.target.value)}
                required
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1">Số Điện Thoại Phụ Huynh</label>
              <input
                type="text"
                placeholder="0912345678"
                value={sdt}
                onChange={(e) => setSdt(e.target.value)}
                className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700 mb-1">Ghi Chú Hoàn Cảnh / Nơi Ở</label>
            <input
              type="text"
              placeholder="VD: Ở nội trú, hoàn cảnh khó khăn..."
              value={ghiChu}
              onChange={(e) => setGhiChu(e.target.value)}
              className="w-full px-3 py-2 border border-stone-300 rounded-xl bg-white"
            />
          </div>

          <div className="pt-3 border-t border-stone-200 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-stone-600 hover:bg-stone-100 cursor-pointer"
            >
              Hủy Bỏ
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Lưu Thông Tin</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
