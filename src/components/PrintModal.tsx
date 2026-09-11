import React, { useState } from 'react';
import { X, Printer, Check, School, Users, FileText } from 'lucide-react';
import { ClassroomData } from '../types';

interface PrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: ClassroomData;
}

export const PrintModal: React.FC<PrintModalProps> = ({
  isOpen,
  onClose,
  data,
}) => {
  if (!isOpen) return null;

  const [docType, setDocType] = useState<'students' | 'attendance' | 'emulation' | 'statistics' | 'permissions'>('students');
  const { students, settings, attendance, emulationLogs, criteria, tasks, remarks, studentPermissions } = data;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static print:inset-auto">
      <div className="bg-white rounded-2xl max-w-4xl w-full shadow-2xl overflow-hidden my-auto border border-stone-200 print:border-none print:shadow-none print:max-w-none print:w-full">
        {/* Modal Controls (Hidden when printing) */}
        <div className="bg-emerald-900 text-white p-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-emerald-300" />
            <h3 className="font-bold text-sm sm:text-base">Xem Trước & In Báo Cáo Chuẩn (A4)</h3>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-emerald-800 rounded-lg p-0.5 text-xs font-semibold">
              <button
                onClick={() => setDocType('students')}
                className={`px-3 py-1 rounded-md cursor-pointer ${docType === 'students' ? 'bg-white text-emerald-900' : 'text-emerald-200'}`}
              >
                Danh Sách Lớp
              </button>
              <button
                onClick={() => setDocType('attendance')}
                className={`px-3 py-1 rounded-md cursor-pointer ${docType === 'attendance' ? 'bg-white text-emerald-900' : 'text-emerald-200'}`}
              >
                Điểm Danh
              </button>
              <button
                onClick={() => setDocType('emulation')}
                className={`px-3 py-1 rounded-md cursor-pointer ${docType === 'emulation' ? 'bg-white text-emerald-900' : 'text-emerald-200'}`}
              >
                Bảng Thi Đua
              </button>
              <button
                onClick={() => setDocType('statistics')}
                className={`px-3 py-1 rounded-md cursor-pointer ${docType === 'statistics' ? 'bg-white text-emerald-900' : 'text-emerald-200'}`}
              >
                Báo Cáo Thống Kê
              </button>
              <button
                onClick={() => setDocType('permissions')}
                className={`px-3 py-1 rounded-md cursor-pointer ${docType === 'permissions' ? 'bg-white text-emerald-900' : 'text-emerald-200'}`}
              >
                Phân Quyền Cán Sự
              </button>
            </div>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-stone-900 font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>In Ngay</span>
            </button>

            <button
              onClick={onClose}
              className="p-1 rounded-full text-emerald-300 hover:text-white hover:bg-emerald-800 cursor-pointer ml-2"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable Document Area */}
        <div className="p-6 sm:p-10 max-h-[80vh] overflow-y-auto print:max-h-none print:overflow-visible print:p-4 text-stone-900 bg-white">
          {/* Official Vietnamese School Header */}
          <div className="flex justify-between items-start text-xs border-b-2 border-stone-800 pb-3 mb-6">
            <div className="text-center font-serif">
              <p className="font-semibold text-stone-700">SỞ GD&ĐT GIA LAI</p>
              <p className="font-bold text-stone-900 uppercase">{settings.schoolName}</p>
              <p className="font-semibold text-emerald-800 mt-0.5">LỚP: {settings.className}</p>
            </div>

            <div className="text-center font-serif">
              <p className="font-bold uppercase">CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</p>
              <p className="font-semibold text-stone-800">Độc lập - Tự do - Hạnh phúc</p>
              <p className="text-[11px] text-stone-500 italic mt-1">Gia Lai, ngày 07 tháng 09 năm 2026</p>
            </div>
          </div>

          {/* Title based on DocType */}
          <div className="text-center mb-6">
            <h2 className="text-lg sm:text-xl font-black uppercase tracking-tight text-stone-950">
              {docType === 'students' && `DANH SÁCH TRÍCH NGANG HỌC SINH LỚP ${settings.className}`}
              {docType === 'attendance' && `BẢNG THEO DÕI CHUYÊN CẦN & ĐIỂM DANH LỚP ${settings.className}`}
              {docType === 'emulation' && `BẢNG TỔNG HỢP THI ĐUA NỀ NẾP LỚP ${settings.className}`}
              {docType === 'statistics' && `BÁO CÁO THỐNG KÊ CÔNG TÁC CHỦ NHIỆM LỚP ${settings.className}`}
              {docType === 'permissions' && `DANH SÁCH PHÂN CÔNG & PHÂN QUYỀN BAN CÁN SỰ LỚP ${settings.className}`}
            </h2>
            <p className="text-xs text-stone-600 mt-1">
              Năm học: <strong>{settings.schoolYear}</strong> • {settings.teacherName} • Sĩ số: <strong>{students.length}</strong> học sinh
            </p>
          </div>

          {/* Table 1: Students registry */}
          {docType === 'students' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse border border-stone-800">
                <thead>
                  <tr className="bg-stone-100 text-stone-900 border-b border-stone-800 font-bold text-center">
                    <th className="border border-stone-800 py-2 px-1.5 w-8">STT</th>
                    <th className="border border-stone-800 py-2 px-3 text-left">Họ và Tên</th>
                    <th className="border border-stone-800 py-2 px-2">Mã Học Sinh</th>
                    <th className="border border-stone-800 py-2 px-2">Ngày Sinh</th>
                    <th className="border border-stone-800 py-2 px-1.5 w-12">Nữ</th>
                    <th className="border border-stone-800 py-2 px-2">Dân Tộc</th>
                    <th className="border border-stone-800 py-2 px-1.5">Tổ</th>
                    <th className="border border-stone-800 py-2 px-2">Chức Vụ</th>
                    <th className="border border-stone-800 py-2 px-2">SĐT Liên Hệ</th>
                    <th className="border border-stone-800 py-2 px-2">Ghi Chú</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.maHocSinh} className="border-b border-stone-300">
                      <td className="border border-stone-800 py-1.5 px-1 text-center font-semibold">{s.stt}</td>
                      <td className="border border-stone-800 py-1.5 px-3 font-bold">{s.hoTen}</td>
                      <td className="border border-stone-800 py-1.5 px-2 font-mono text-[11px] text-center">{s.maHocSinh}</td>
                      <td className="border border-stone-800 py-1.5 px-2 text-center">{s.ngaySinh}</td>
                      <td className="border border-stone-800 py-1.5 px-1 text-center">{s.gioiTinh === 'Nữ' ? 'X' : ''}</td>
                      <td className="border border-stone-800 py-1.5 px-2 text-center">{s.danToc}</td>
                      <td className="border border-stone-800 py-1.5 px-1.5 text-center font-semibold">{s.to}</td>
                      <td className="border border-stone-800 py-1.5 px-2">{s.chucVu}</td>
                      <td className="border border-stone-800 py-1.5 px-2 font-mono text-[11px]">{s.sdt}</td>
                      <td className="border border-stone-800 py-1.5 px-2">{s.ghiChu}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Table 2: Attendance Table */}
          {docType === 'attendance' && (
            <div className="overflow-x-auto space-y-4">
              <table className="w-full text-left text-xs border-collapse border border-stone-800">
                <thead>
                  <tr className="bg-stone-100 text-stone-900 border-b border-stone-800 font-bold text-center">
                    <th className="border border-stone-800 py-2 px-1 w-8">STT</th>
                    <th className="border border-stone-800 py-2 px-3 text-left">Họ và Tên</th>
                    <th className="border border-stone-800 py-2 px-2">Tổ</th>
                    <th className="border border-stone-800 py-2 px-3">Trạng Thái (06/09)</th>
                    <th className="border border-stone-800 py-2 px-3">Trạng Thái (07/09)</th>
                    <th className="border border-stone-800 py-2 px-4">Ghi Chú Vắng / Muộn</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => {
                    const status06 = attendance['2026-09-06']?.[s.maHocSinh]?.status || 'present';
                    const status07 = attendance['2026-09-07']?.[s.maHocSinh]?.status || 'present';
                    const note = attendance['2026-09-07']?.[s.maHocSinh]?.note || '';

                    return (
                      <tr key={s.maHocSinh}>
                        <td className="border border-stone-800 py-1.5 px-1 text-center font-semibold">{s.stt}</td>
                        <td className="border border-stone-800 py-1.5 px-3 font-bold">{s.hoTen}</td>
                        <td className="border border-stone-800 py-1.5 px-2 text-center">{s.to}</td>
                        <td className="border border-stone-800 py-1.5 px-3 text-center">
                          {status06 === 'present' ? 'Có mặt' : status06 === 'absent_excused' ? 'P' : status06 === 'late' ? 'Muộn' : 'KP'}
                        </td>
                        <td className="border border-stone-800 py-1.5 px-3 text-center">
                          {status07 === 'present' ? 'Có mặt' : status07 === 'absent_excused' ? 'P' : status07 === 'late' ? 'Muộn' : 'KP'}
                        </td>
                        <td className="border border-stone-800 py-1.5 px-4">{note}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table 3: Emulation Table */}
          {docType === 'emulation' && (
            <div className="overflow-x-auto space-y-4">
              <table className="w-full text-left text-xs border-collapse border border-stone-800">
                <thead>
                  <tr className="bg-stone-100 text-stone-900 border-b border-stone-800 font-bold text-center">
                    <th className="border border-stone-800 py-2 px-1 w-8">STT</th>
                    <th className="border border-stone-800 py-2 px-3 text-left">Họ và Tên</th>
                    <th className="border border-stone-800 py-2 px-2">Tổ</th>
                    <th className="border border-stone-800 py-2 px-2">Chức Vụ</th>
                    <th className="border border-stone-800 py-2 px-3">Tổng Điểm Thi Đua</th>
                    <th className="border border-stone-800 py-2 px-4">Đánh Giá Nề Nếp</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => {
                    const logs = emulationLogs.filter(l => l.studentMa === s.maHocSinh);
                    const pts = logs.reduce((acc, cur) => acc + (cur.type === 'plus' ? cur.points : -cur.points), 0);

                    return (
                      <tr key={s.maHocSinh}>
                        <td className="border border-stone-800 py-1.5 px-1 text-center font-semibold">{s.stt}</td>
                        <td className="border border-stone-800 py-1.5 px-3 font-bold">{s.hoTen}</td>
                        <td className="border border-stone-800 py-1.5 px-2 text-center">{s.to}</td>
                        <td className="border border-stone-800 py-1.5 px-2">{s.chucVu}</td>
                        <td className="border border-stone-800 py-1.5 px-3 text-center font-bold">
                          {pts > 0 ? `+${pts}` : pts} điểm
                        </td>
                        <td className="border border-stone-800 py-1.5 px-4">
                          {pts >= 5 ? 'Tuyên dương' : pts < 0 ? 'Cần nhắc nhở' : 'Tốt'}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Table 4: Statistics Summary */}
          {docType === 'statistics' && (
            <div className="space-y-6 text-xs">
              {/* Part 1: Cơ cấu lớp */}
              <div>
                <h4 className="font-bold text-stone-900 uppercase border-b border-stone-400 pb-1 mb-2">
                  I. THỐNG KÊ SĨ SỐ & CƠ CẤU HỌC SINH
                </h4>
                <div className="grid grid-cols-4 gap-2 text-center">
                  <div className="border border-stone-800 p-2">
                    <p className="font-semibold text-stone-600">Tổng Sĩ Số</p>
                    <p className="text-base font-bold text-stone-900">{students.length} học sinh</p>
                  </div>
                  <div className="border border-stone-800 p-2">
                    <p className="font-semibold text-stone-600">Nam / Nữ</p>
                    <p className="text-base font-bold text-stone-900">
                      {students.filter(s => s.gioiTinh === 'Nam').length} Nam / {students.filter(s => s.gioiTinh === 'Nữ').length} Nữ
                    </p>
                  </div>
                  <div className="border border-stone-800 p-2">
                    <p className="font-semibold text-stone-600">Dân Tộc Thiểu Số</p>
                    <p className="text-base font-bold text-stone-900">
                      {students.filter(s => s.danToc.toLowerCase() !== 'kinh').length} em
                    </p>
                  </div>
                  <div className="border border-stone-800 p-2">
                    <p className="font-semibold text-stone-600">Ban Cán Sự</p>
                    <p className="text-base font-bold text-stone-900">
                      {students.filter(s => s.chucVu !== 'Học sinh').length} cán bộ
                    </p>
                  </div>
                </div>
              </div>

              {/* Part 2: Thi đua 4 Tổ */}
              <div>
                <h4 className="font-bold text-stone-900 uppercase border-b border-stone-400 pb-1 mb-2">
                  II. BẢNG XẾP HẠNG THI ĐUA NỀ NẾP 4 TỔ
                </h4>
                <table className="w-full text-left text-xs border-collapse border border-stone-800">
                  <thead>
                    <tr className="bg-stone-100 font-bold text-center">
                      <th className="border border-stone-800 p-1.5 w-16">Thứ Hạng</th>
                      <th className="border border-stone-800 p-1.5 text-left">Tổ</th>
                      <th className="border border-stone-800 p-1.5">Sĩ Số</th>
                      <th className="border border-stone-800 p-1.5">Điểm Ban Đầu</th>
                      <th className="border border-stone-800 p-1.5">Điểm Cộng (+)</th>
                      <th className="border border-stone-800 p-1.5">Điểm Trừ (-)</th>
                      <th className="border border-stone-800 p-1.5 font-black">Tổng Điểm</th>
                      <th className="border border-stone-800 p-1.5">Xếp Loại</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const groupScores: Record<string, { plus: number; minus: number; total: number }> = {
                        'Tổ 1': { plus: 0, minus: 0, total: 100 },
                        'Tổ 2': { plus: 0, minus: 0, total: 100 },
                        'Tổ 3': { plus: 0, minus: 0, total: 100 },
                        'Tổ 4': { plus: 0, minus: 0, total: 100 },
                      };
                      emulationLogs.forEach(log => {
                        if (groupScores[log.to]) {
                          if (log.type === 'plus') {
                            groupScores[log.to].plus += log.points;
                            groupScores[log.to].total += log.points;
                          } else {
                            groupScores[log.to].minus += log.points;
                            groupScores[log.to].total -= log.points;
                          }
                        }
                      });
                      const ranking = Object.entries(groupScores)
                        .map(([name, v]) => ({ name, ...v }))
                        .sort((a, b) => b.total - a.total);

                      return ranking.map((g, idx) => (
                        <tr key={g.name} className="text-center">
                          <td className="border border-stone-800 p-1.5 font-bold">Hạng {idx + 1}</td>
                          <td className="border border-stone-800 p-1.5 text-left font-bold">{g.name}</td>
                          <td className="border border-stone-800 p-1.5">{students.filter(s => s.to === g.name).length}</td>
                          <td className="border border-stone-800 p-1.5">100</td>
                          <td className="border border-stone-800 p-1.5 text-emerald-800 font-bold">+{g.plus}</td>
                          <td className="border border-stone-800 p-1.5 text-rose-800 font-bold">-{g.minus}</td>
                          <td className="border border-stone-800 p-1.5 font-black text-sm">{g.total}</td>
                          <td className="border border-stone-800 p-1.5 font-semibold">
                            {idx === 0 ? 'Xuất sắc' : idx === 1 ? 'Tốt' : 'Khá'}
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>

              {/* Part 3: Tổng hợp chuyên cần & Kế hoạch */}
              <div>
                <h4 className="font-bold text-stone-900 uppercase border-b border-stone-400 pb-1 mb-2">
                  III. TỔNG HỢP CHUYÊN CẦN & CÔNG TÁC CHỦ NHIỆM
                </h4>
                <div className="grid grid-cols-3 gap-3">
                  <div className="border border-stone-800 p-2.5 space-y-1">
                    <p className="font-bold text-stone-800">1. Chuyên Cần</p>
                    <p>• Số ngày điểm danh: <strong>{Object.keys(attendance).length}</strong> ngày</p>
                    <p>• Nề nếp chung: Ổn định, đi học đúng giờ</p>
                  </div>
                  <div className="border border-stone-800 p-2.5 space-y-1">
                    <p className="font-bold text-stone-800">2. Kế Hoạch GVCN</p>
                    <p>• Tổng nhiệm vụ: <strong>{tasks.length}</strong> công việc</p>
                    <p>• Hoàn thành: <strong>{tasks.filter(t => t.status === 'completed').length}</strong> việc</p>
                  </div>
                  <div className="border border-stone-800 p-2.5 space-y-1">
                    <p className="font-bold text-stone-800">3. Hồ Sơ Đánh Giá</p>
                    <p>• Số bản nhận xét: <strong>{remarks.length}</strong></p>
                    <p>• Xếp loại Tốt: <strong>{remarks.filter(r => r.rating === 'Tốt').length}</strong> em</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Table 5: Permissions & Cadres */}
          {docType === 'permissions' && (
            <div className="space-y-4 text-xs">
              <div className="bg-stone-50 p-3 border border-stone-300 rounded-sm">
                <p className="font-semibold text-stone-800">
                  Căn cứ quy chế hoạt động và phân cấp công tác chủ nhiệm năm học <strong>{settings.schoolYear}</strong>, 
                  Giáo viên chủ nhiệm phân công nhiệm vụ và quyền hạn điều hành cho Ban cán sự lớp <strong>{settings.className}</strong> như sau:
                </p>
              </div>

              <table className="w-full text-left text-xs border-collapse border border-stone-800">
                <thead>
                  <tr className="bg-stone-100 text-stone-900 border-b border-stone-800 font-bold text-center">
                    <th className="border border-stone-800 py-2 px-1.5 w-10">STT</th>
                    <th className="border border-stone-800 py-2 px-3 text-left">Họ và Tên</th>
                    <th className="border border-stone-800 py-2 px-2 text-center">Tổ</th>
                    <th className="border border-stone-800 py-2 px-2">Chức Vụ Lớp</th>
                    <th className="border border-stone-800 py-2 px-2">Vai Trò Hệ Thống</th>
                    <th className="border border-stone-800 py-2 px-3 text-left">Phạm Vi Quyền Hạn Được Giao</th>
                    <th className="border border-stone-800 py-2 px-2 text-center w-24">Trạng Thái</th>
                  </tr>
                </thead>
                <tbody>
                  {students
                    .filter(s => s.chucVu !== 'Học sinh' || (studentPermissions && studentPermissions[s.maHocSinh]?.permissions?.length > 0))
                    .map((s, idx) => {
                      const cfg = studentPermissions ? studentPermissions[s.maHocSinh] : null;
                      const roleTitle = cfg?.roleTitle || s.chucVu;
                      const permCount = cfg?.permissions?.length || 0;
                      return (
                        <tr key={s.maHocSinh}>
                          <td className="border border-stone-800 py-1.5 px-1 text-center font-semibold">{idx + 1}</td>
                          <td className="border border-stone-800 py-1.5 px-3 font-bold">{s.hoTen}</td>
                          <td className="border border-stone-800 py-1.5 px-2 text-center">{s.to}</td>
                          <td className="border border-stone-800 py-1.5 px-2 font-semibold text-emerald-900">{s.chucVu}</td>
                          <td className="border border-stone-800 py-1.5 px-2">{roleTitle}</td>
                          <td className="border border-stone-800 py-1.5 px-3 text-stone-700">
                            {cfg?.permissions?.length ? (
                              <span>
                                Được cấp <strong>{permCount}</strong> quyền ({cfg.permissions.slice(0, 3).join(', ')}
                                {permCount > 3 ? '...' : ''})
                              </span>
                            ) : (
                              <span className="italic text-stone-400">Theo dõi nề nếp chung</span>
                            )}
                          </td>
                          <td className="border border-stone-800 py-1.5 px-2 text-center font-semibold">
                            {cfg?.isActive !== false ? 'Đang thực hiện' : 'Tạm khóa'}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>

              <div className="text-[11px] text-stone-600 italic">
                * Ghi chú: Các cán sự lớp có trách nhiệm bảo mật mã PIN truy cập và thực hiện đúng nhiệm vụ được giao. Mọi số liệu điểm danh và thi đua được lưu trữ vào Sổ Chủ Nhiệm Điện Tử của lớp.
              </div>
            </div>
          )}

          {/* Signature Block */}
          <div className="grid grid-cols-2 text-center pt-10 text-xs font-serif break-inside-avoid">
            <div>
              <p className="font-bold uppercase text-stone-800">HIỆU TRƯỞNG PHÊ DUYỆT</p>
              <p className="text-stone-400 text-[11px] italic mt-0.5">(Ký và đóng dấu)</p>
            </div>
            <div>
              <p className="font-bold uppercase text-stone-800">GIÁO VIÊN CHỦ NHIỆM</p>
              <p className="text-stone-400 text-[11px] italic mt-0.5">(Ký và ghi rõ họ tên)</p>
              <p className="mt-14 font-bold text-stone-900">{settings.teacherName.replace('GVCN: ', '')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
