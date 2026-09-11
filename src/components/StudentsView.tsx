import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  UserPlus, 
  Phone, 
  MessageSquare, 
  Eye, 
  Edit, 
  Trash2, 
  Download, 
  Users, 
  ShieldAlert,
  GraduationCap,
  LayoutGrid,
  Table as TableIcon,
  FileSpreadsheet
} from 'lucide-react';
import { Student } from '../types';

interface StudentsViewProps {
  students: Student[];
  onSelectStudent: (student: Student) => void;
  onEditStudent: (student: Student) => void;
  onDeleteStudent: (maHocSinh: string) => void;
  onAddNewStudent: () => void;
  onOpenPrint: () => void;
  onOpenImport: () => void;
}

export const StudentsView: React.FC<StudentsViewProps> = ({
  students,
  onSelectStudent,
  onEditStudent,
  onDeleteStudent,
  onAddNewStudent,
  onOpenPrint,
  onOpenImport,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState<string>('all');
  const [selectedGender, setSelectedGender] = useState<string>('all');
  const [selectedEthnicity, setSelectedEthnicity] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  // Available ethnicities
  const ethnicities = useMemo(() => {
    const set = new Set<string>();
    students.forEach(s => set.add(s.danToc));
    return Array.from(set);
  }, [students]);

  // Filtered students
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      // Search
      const searchMatch = 
        s.hoTen.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.maHocSinh.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.sdt.includes(searchTerm) ||
        s.chucVu.toLowerCase().includes(searchTerm.toLowerCase());

      // Group
      const groupMatch = selectedGroup === 'all' || s.to === selectedGroup;

      // Gender
      const genderMatch = selectedGender === 'all' || s.gioiTinh === selectedGender;

      // Ethnicity
      const ethnicityMatch = selectedEthnicity === 'all' || s.danToc === selectedEthnicity;

      return searchMatch && groupMatch && genderMatch && ethnicityMatch;
    });
  }, [students, searchTerm, selectedGroup, selectedGender, selectedEthnicity]);

  // Export to CSV
  const handleExportCSV = () => {
    const headers = ["STT", "Họ và Tên", "Mã Học Sinh", "Ngày Sinh", "Giới Tính", "Dân Tộc", "Tổ", "Chức Vụ", "Số Điện Thoại", "Ghi Chú"];
    const rows = filteredStudents.map(s => [
      s.stt,
      `"${s.hoTen}"`,
      `"${s.maHocSinh}"`,
      `"${s.ngaySinh}"`,
      s.gioiTinh,
      s.danToc,
      s.to,
      `"${s.chucVu}"`,
      `"${s.sdt}"`,
      `"${s.ghiChu || ''}"`
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Danh_sach_11A13_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Top Header & Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-stone-200 shadow-xs space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-stone-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-emerald-700" />
              <span>Danh Sách Trích Ngang Học Sinh Lớp 11A13</span>
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Hiển thị <strong>{filteredStudents.length}</strong> / {students.length} học sinh
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2">
            <button
              onClick={onOpenImport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition-colors shadow-2xs cursor-pointer"
              title="Nhập danh sách học sinh từ file Excel (.xlsx, .xls) hoặc CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-amber-700" />
              <span>Nhập Từ File (Excel/CSV)</span>
            </button>

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-700 border border-stone-300 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất CSV</span>
            </button>

            <button
              onClick={onOpenPrint}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors cursor-pointer"
            >
              <GraduationCap className="w-3.5 h-3.5 text-emerald-700" />
              <span>In Danh Sách</span>
            </button>

            <button
              onClick={onAddNewStudent}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-xs transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Thêm Học Sinh</span>
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-stone-100">
          {/* Search box */}
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm kiếm theo tên, mã HS, chức vụ, SĐT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-stone-300 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 focus:border-transparent bg-stone-50/50"
            />
          </div>

          {/* Group Filter */}
          <div>
            <select
              value={selectedGroup}
              onChange={(e) => setSelectedGroup(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 bg-white"
            >
              <option value="all">Tất cả các Tổ (4 Tổ)</option>
              <option value="Tổ 1">Tổ 1</option>
              <option value="Tổ 2">Tổ 2</option>
              <option value="Tổ 3">Tổ 3</option>
              <option value="Tổ 4">Tổ 4</option>
            </select>
          </div>

          {/* Gender Filter */}
          <div>
            <select
              value={selectedGender}
              onChange={(e) => setSelectedGender(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 bg-white"
            >
              <option value="all">Giới tính (Tất cả)</option>
              <option value="Nam">Nam</option>
              <option value="Nữ">Nữ</option>
            </select>
          </div>

          {/* Ethnicity Filter */}
          <div>
            <select
              value={selectedEthnicity}
              onChange={(e) => setSelectedEthnicity(e.target.value)}
              className="w-full py-2 px-3 rounded-xl border border-stone-300 text-xs sm:text-sm focus:outline-hidden focus:ring-2 focus:ring-emerald-600 bg-white"
            >
              <option value="all">Dân tộc (Tất cả)</option>
              {ethnicities.map(e => (
                <option key={e} value={e}>{e}</option>
              ))}
            </select>
          </div>
        </div>

        {/* View mode toggle & reset filter button */}
        <div className="flex items-center justify-between pt-2 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            {(searchTerm || selectedGroup !== 'all' || selectedGender !== 'all' || selectedEthnicity !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedGroup('all');
                  setSelectedGender('all');
                  setSelectedEthnicity('all');
                }}
                className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>

          <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-lg border border-stone-200">
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded text-xs font-medium cursor-pointer ${
                viewMode === 'table' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-800'
              }`}
              title="Dạng bảng chi tiết"
            >
              <TableIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`p-1.5 rounded text-xs font-medium cursor-pointer ${
                viewMode === 'cards' ? 'bg-white text-stone-900 shadow-xs' : 'text-stone-500 hover:text-stone-800'
              }`}
              title="Dạng thẻ học sinh"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content: Table View */}
      {viewMode === 'table' ? (
        <div className="bg-white rounded-2xl border border-stone-200 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-stone-50 border-b border-stone-200 text-stone-600 font-semibold text-xs uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-3 sm:px-4 text-center w-12">STT</th>
                  <th className="py-3 px-3 sm:px-4">Họ và Tên</th>
                  <th className="py-3 px-3 sm:px-4 hidden md:table-cell">Mã HS</th>
                  <th className="py-3 px-3 sm:px-4">Ngày Sinh</th>
                  <th className="py-3 px-2 sm:px-3 text-center">Giới Tính</th>
                  <th className="py-3 px-3 hidden sm:table-cell">Dân Tộc</th>
                  <th className="py-3 px-3">Tổ</th>
                  <th className="py-3 px-3">Chức Vụ</th>
                  <th className="py-3 px-3">Số Điện Thoại</th>
                  <th className="py-3 px-3 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-stone-400">
                      Không tìm thấy học sinh phù hợp với tiêu chí lọc.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((student) => {
                    const isLeader = student.chucVu.includes('Lớp trưởng') || student.chucVu.includes('Lớp phó');
                    const isGroupLeader = student.chucVu.includes('Tổ trưởng');

                    return (
                      <tr 
                        key={student.maHocSinh}
                        className="hover:bg-emerald-50/40 transition-colors group"
                      >
                        <td className="py-3 px-3 sm:px-4 text-center font-bold text-stone-500">
                          {student.stt}
                        </td>
                        <td className="py-3 px-3 sm:px-4">
                          <button
                            onClick={() => onSelectStudent(student)}
                            className="font-bold text-stone-900 hover:text-emerald-700 text-left transition-colors cursor-pointer block"
                          >
                            {student.hoTen}
                          </button>
                        </td>
                        <td className="py-3 px-3 sm:px-4 text-stone-500 font-mono text-xs hidden md:table-cell">
                          {student.maHocSinh}
                        </td>
                        <td className="py-3 px-3 sm:px-4 text-stone-600 whitespace-nowrap">
                          {student.ngaySinh}
                        </td>
                        <td className="py-3 px-2 sm:px-3 text-center">
                          <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-semibold ${
                            student.gioiTinh === 'Nam' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                          }`}>
                            {student.gioiTinh}
                          </span>
                        </td>
                        <td className="py-3 px-3 text-stone-600 hidden sm:table-cell">
                          {student.danToc}
                        </td>
                        <td className="py-3 px-3">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-stone-100 text-stone-800">
                            {student.to}
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          {isLeader ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-bold bg-amber-100 text-amber-900 border border-amber-200">
                              ★ {student.chucVu}
                            </span>
                          ) : isGroupLeader ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-semibold bg-teal-100 text-teal-900">
                              {student.chucVu}
                            </span>
                          ) : (
                            <span className="text-stone-500 text-xs">{student.chucVu}</span>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <a
                              href={`tel:${student.sdt}`}
                              title={`Gọi cho phụ huynh em ${student.hoTen}`}
                              className="text-stone-700 hover:text-emerald-700 font-medium font-mono text-xs inline-flex items-center gap-1"
                            >
                              <Phone className="w-3 h-3 text-emerald-600" />
                              {student.sdt}
                            </a>
                            <a
                              href={`https://zalo.me/${student.sdt}`}
                              target="_blank"
                              rel="noreferrer"
                              title="Nhắn tin Zalo"
                              className="w-5 h-5 rounded bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white flex items-center justify-center text-[10px] font-black transition-colors"
                            >
                              Z
                            </a>
                          </div>
                        </td>
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => onSelectStudent(student)}
                              title="Xem hồ sơ chi tiết"
                              className="p-1.5 text-stone-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-md transition-colors cursor-pointer"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onEditStudent(student)}
                              title="Chỉnh sửa thông tin"
                              className="p-1.5 text-stone-500 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`Xác nhận xóa học sinh: ${student.hoTen}?`)) {
                                  onDeleteStudent(student.maHocSinh);
                                }
                              }}
                              title="Xóa học sinh"
                              className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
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
      ) : (
        /* Content: Cards View */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStudents.map((student) => {
            const isLeader = student.chucVu.includes('Lớp trưởng') || student.chucVu.includes('Lớp phó');
            return (
              <div 
                key={student.maHocSinh}
                className="bg-white rounded-xl border border-stone-200 p-4 shadow-xs hover:border-emerald-300 hover:shadow-sm transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="w-7 h-7 rounded-full bg-stone-100 text-stone-600 font-bold text-xs flex items-center justify-center shrink-0">
                      #{student.stt}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                        student.gioiTinh === 'Nam' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                      }`}>
                        {student.gioiTinh}
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-stone-100 text-stone-700">
                        {student.to}
                      </span>
                    </div>
                  </div>

                  <h3 
                    onClick={() => onSelectStudent(student)}
                    className="font-bold text-stone-900 hover:text-emerald-700 text-base cursor-pointer transition-colors"
                  >
                    {student.hoTen}
                  </h3>

                  <div className="mt-2 space-y-1 text-xs text-stone-600">
                    <p>Mã HS: <span className="font-mono text-stone-500">{student.maHocSinh}</span></p>
                    <p>Ngày sinh: <strong>{student.ngaySinh}</strong> ({student.danToc})</p>
                    <p>Chức vụ: <span className={isLeader ? "font-bold text-amber-700" : ""}>{student.chucVu}</span></p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${student.sdt}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-semibold transition-colors"
                    >
                      <Phone className="w-3 h-3" />
                      {student.sdt}
                    </a>
                    <a
                      href={`https://zalo.me/${student.sdt}`}
                      target="_blank"
                      rel="noreferrer"
                      className="px-2 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-bold transition-colors"
                    >
                      Zalo
                    </a>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onSelectStudent(student)}
                      className="p-1 text-stone-400 hover:text-emerald-700 rounded transition-colors cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEditStudent(student)}
                      className="p-1 text-stone-400 hover:text-blue-700 rounded transition-colors cursor-pointer"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
