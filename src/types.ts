export type Gender = 'Nam' | 'Nữ';
export type AttendanceStatus = 'present' | 'absent_excused' | 'absent_unexcused' | 'late';
export type TaskPriority = 'high' | 'medium' | 'low';
export type TaskStatus = 'pending' | 'in_progress' | 'completed';
export type CriteriaType = 'plus' | 'minus';

export interface Student {
  stt: number;
  hoTen: string;
  maHocSinh: string;
  ngaySinh: string;
  gioiTinh: Gender;
  danToc: string;
  to: string;
  chucVu: string;
  sdt: string;
  sdtPhuHuynh?: string;
  diaChi?: string;
  ghiChu: string;
  avatarColor?: string;
}

export interface ClassSettings {
  teacherName: string;
  className: string;
  schoolName: string;
  schoolYear: string;
  studentCount: number;
  slogan: string;
  studentAccessCode?: string; // Mặc định "Abc@123"
}

export interface AttendanceItem {
  status: AttendanceStatus;
  note: string;
}

export type DailyAttendance = Record<string, AttendanceItem>; // key is maHocSinh or studentId
export type AttendanceMap = Record<string, DailyAttendance>; // key is YYYY-MM-DD

export interface Criteria {
  id: string;
  name: string;
  type: CriteriaType;
  points: number;
}

export interface EmulationLog {
  id: string;
  studentMa: string;
  studentName: string;
  to: string;
  criteriaId: string;
  criteriaName: string;
  points: number;
  type: CriteriaType;
  date: string;
  note?: string;
}

export interface Remark {
  id: string;
  studentMa: string;
  studentName: string;
  period: string; // e.g., "Tuần 1", "Tháng 9"
  date: string;
  content: string;
  rating: 'Tốt' | 'Khá' | 'Đạt' | 'Cần cố gắng';
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  type: 'weekly' | 'parents' | 'cadre';
  attendeeCount: number;
  absenteeNote?: string;
  content: string;
  conclusions: string;
  createdBy: string;
  secretary?: string;
}

export interface Task {
  id: string;
  title: string;
  dueDate: string;
  priority: TaskPriority;
  status: TaskStatus;
  notes: string;
}

export type PermissionKey =
  | 'attendance_all'
  | 'attendance_group'
  | 'emulation_all'
  | 'emulation_group'
  | 'tasks_manage'
  | 'meetings_write'
  | 'remarks_write'
  | 'reports_view'
  | 'students_view_contact'
  | 'students_edit'
  | 'system_manage';

export interface PermissionDefinition {
  key: PermissionKey;
  label: string;
  category: 'attendance' | 'emulation' | 'tasks' | 'records' | 'admin';
  description: string;
}

export interface StudentPermissionConfig {
  maHocSinh: string;
  roleTitle: string;
  permissions: PermissionKey[];
  pinCode?: string;
  isActive: boolean;
  notes?: string;
  updatedAt?: string;
}

export interface ClassroomData {
  version: string;
  exportDate: string;
  settings: ClassSettings;
  students: Student[];
  attendance: AttendanceMap;
  emulationLogs: EmulationLog[];
  criteria: Criteria[];
  remarks: Remark[];
  meetings: Record<string, Meeting>;
  tasks: Task[];
  studentPermissions?: Record<string, StudentPermissionConfig>;
}
