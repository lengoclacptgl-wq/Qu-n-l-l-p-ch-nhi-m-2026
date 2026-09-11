import { Student, PermissionDefinition, PermissionKey, StudentPermissionConfig } from './types';

export const ALL_PERMISSIONS: PermissionDefinition[] = [
  // Chuyên cần
  {
    key: 'attendance_all',
    label: 'Điểm danh toàn lớp',
    category: 'attendance',
    description: 'Có quyền điểm danh sĩ số và ghi nhận lý do vắng cho tất cả 39 học sinh.',
  },
  {
    key: 'attendance_group',
    label: 'Điểm danh Tổ viên',
    category: 'attendance',
    description: 'Chỉ có quyền điểm danh học sinh thuộc Tổ của mình phụ trách.',
  },
  // Thi đua nề nếp
  {
    key: 'emulation_all',
    label: 'Chấm thi đua toàn lớp',
    category: 'emulation',
    description: 'Có quyền cộng/trừ điểm thi đua, nề nếp cho tất cả 4 Tổ.',
  },
  {
    key: 'emulation_group',
    label: 'Chấm thi đua trong Tổ',
    category: 'emulation',
    description: 'Được phép ghi nhận điểm cộng/trừ cho học sinh trong Tổ của mình.',
  },
  // Nhiệm vụ & Kế hoạch
  {
    key: 'tasks_manage',
    label: 'Giao & quản lý nhiệm vụ',
    category: 'tasks',
    description: 'Tạo công việc mới, phân công trực nhật và đánh dấu hoàn thành nhiệm vụ.',
  },
  // Biên bản & Nhận xét
  {
    key: 'meetings_write',
    label: 'Ghi biên bản sinh hoạt',
    category: 'records',
    description: 'Soạn thảo và lưu biên bản họp thứ Bảy, họp ban cán sự hoặc sinh hoạt lớp.',
  },
  {
    key: 'remarks_write',
    label: 'Ghi nhận xét rèn luyện',
    category: 'records',
    description: 'Đóng góp ý kiến nhận xét và xếp loại rèn luyện tổ viên định kỳ.',
  },
  // Báo cáo & Hồ sơ
  {
    key: 'reports_view',
    label: 'Xem & xuất báo cáo thống kê',
    category: 'admin',
    description: 'Truy cập trung tâm báo cáo, xem biểu đồ và xuất tệp Excel thống kê lớp.',
  },
  {
    key: 'students_view_contact',
    label: 'Xem thông tin liên hệ PHHS',
    category: 'admin',
    description: 'Xem số điện thoại phụ huynh, địa chỉ cư trú để liên lạc khi cần thiết.',
  },
  {
    key: 'students_edit',
    label: 'Chỉnh sửa hồ sơ học sinh',
    category: 'admin',
    description: 'Chỉnh sửa họ tên, ngày sinh, phân tổ và thông tin học sinh.',
  },
  {
    key: 'system_manage',
    label: 'Quản trị hệ thống & Cài đặt',
    category: 'admin',
    description: 'Sao lưu dữ liệu, khôi phục, đổi slogan và phân quyền truy cập.',
  },
];

export interface RolePreset {
  id: string;
  name: string;
  badgeColor: string;
  description: string;
  permissions: PermissionKey[];
}

export const ROLE_PRESETS: RolePreset[] = [
  {
    id: 'gvcn',
    name: 'Giáo viên chủ nhiệm',
    badgeColor: 'bg-emerald-800 text-white',
    description: 'Toàn quyền quản trị, phê duyệt, sao lưu và điều hành toàn bộ lớp 11A13.',
    permissions: [
      'attendance_all',
      'attendance_group',
      'emulation_all',
      'emulation_group',
      'tasks_manage',
      'meetings_write',
      'remarks_write',
      'reports_view',
      'students_view_contact',
      'students_edit',
      'system_manage',
    ],
  },
  {
    id: 'class_leader',
    name: 'Lớp trưởng',
    badgeColor: 'bg-blue-700 text-white',
    description: 'Điều hành nề nếp chung, điểm danh toàn lớp, phân công việc và ghi biên bản sinh hoạt.',
    permissions: [
      'attendance_all',
      'attendance_group',
      'emulation_all',
      'emulation_group',
      'tasks_manage',
      'meetings_write',
      'remarks_write',
      'reports_view',
      'students_view_contact',
    ],
  },
  {
    id: 'vice_academic',
    name: 'Lớp phó học tập',
    badgeColor: 'bg-indigo-600 text-white',
    description: 'Theo dõi tình hình học tập, chấm điểm thi đua giờ học tốt, truy bài đầu giờ.',
    permissions: [
      'attendance_all',
      'emulation_all',
      'tasks_manage',
      'remarks_write',
      'reports_view',
    ],
  },
  {
    id: 'vice_labor',
    name: 'Lớp phó lao động & đời sống',
    badgeColor: 'bg-teal-700 text-white',
    description: 'Phân công trực nhật, vệ sinh phòng học, theo dõi nề nếp lao động cơ sở vật chất.',
    permissions: [
      'emulation_all',
      'tasks_manage',
      'reports_view',
    ],
  },
  {
    id: 'group_leader',
    name: 'Tổ trưởng (Tổ 1, 2, 3, 4)',
    badgeColor: 'bg-amber-600 text-white',
    description: 'Quản lý tổ viên, điểm danh tổ, theo dõi chấm điểm thi đua và nhận xét tổ viên.',
    permissions: [
      'attendance_group',
      'emulation_group',
      'remarks_write',
    ],
  },
  {
    id: 'red_flag',
    name: 'Đội cờ đỏ / Sao đỏ',
    badgeColor: 'bg-rose-600 text-white',
    description: 'Kiểm tra nề nếp, tác phong, đồng phục và ghi nhận lỗi vi phạm giữa các tổ.',
    permissions: [
      'emulation_all',
    ],
  },
  {
    id: 'student',
    name: 'Học sinh',
    badgeColor: 'bg-stone-500 text-white',
    description: 'Chỉ xem thông tin cá nhân, kết quả thi đua tổ và thông báo nhiệm vụ của lớp.',
    permissions: [],
  },
];

// Helper to auto-generate initial permissions mapping for all students based on chucVu
export function generateDefaultStudentPermissions(
  students: Student[],
  existing?: Record<string, StudentPermissionConfig>
): Record<string, StudentPermissionConfig> {
  const result: Record<string, StudentPermissionConfig> = { ...(existing || {}) };

  students.forEach((s) => {
    if (result[s.maHocSinh]) {
      return; // Already configured
    }

    const titleLower = (s.chucVu || '').toLowerCase();
    let matchedPreset = ROLE_PRESETS.find((p) => p.id === 'student')!;
    let roleTitle = 'Học sinh';

    if (titleLower.includes('lớp trưởng')) {
      matchedPreset = ROLE_PRESETS.find((p) => p.id === 'class_leader')!;
      roleTitle = 'Lớp trưởng';
    } else if (titleLower.includes('học tập')) {
      matchedPreset = ROLE_PRESETS.find((p) => p.id === 'vice_academic')!;
      roleTitle = 'Lớp phó học tập';
    } else if (titleLower.includes('lao động') || titleLower.includes('đời sống')) {
      matchedPreset = ROLE_PRESETS.find((p) => p.id === 'vice_labor')!;
      roleTitle = 'Lớp phó lao động';
    } else if (titleLower.includes('tổ trưởng')) {
      matchedPreset = ROLE_PRESETS.find((p) => p.id === 'group_leader')!;
      roleTitle = s.chucVu;
    } else if (titleLower.includes('cờ đỏ') || titleLower.includes('sao đỏ')) {
      matchedPreset = ROLE_PRESETS.find((p) => p.id === 'red_flag')!;
      roleTitle = 'Đội cờ đỏ';
    }

    // Default PIN is 4 digits from student ID or last 4 digits
    const cleanIdDigits = s.maHocSinh.replace(/\D/g, '');
    const defaultPin = cleanIdDigits.length >= 4 ? cleanIdDigits.slice(-4) : '1234';

    result[s.maHocSinh] = {
      maHocSinh: s.maHocSinh,
      roleTitle,
      permissions: [...matchedPreset.permissions],
      pinCode: defaultPin,
      isActive: true,
      updatedAt: new Date().toISOString(),
    };
  });

  return result;
}
