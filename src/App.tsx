/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ClassroomData, 
  Student, 
  AttendanceStatus, 
  EmulationLog, 
  Criteria, 
  Task, 
  Meeting, 
  Remark,
  ClassSettings,
  StudentPermissionConfig 
} from './types';
import { 
  loadClassroomData, 
  saveClassroomData, 
  resetClassroomData, 
  exportToJsonFile 
} from './storage';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { TopSloganBanner } from './components/TopSloganBanner';
import { DashboardView } from './components/DashboardView';
import { StudentsView } from './components/StudentsView';
import { AttendanceView } from './components/AttendanceView';
import { EmulationView } from './components/EmulationView';
import { TasksView } from './components/TasksView';
import { MeetingsView } from './components/MeetingsView';
import { RemarksView } from './components/RemarksView';
import { ReportsView } from './components/ReportsView';
import { PermissionsView } from './components/PermissionsView';
import { StudentDetailModal } from './components/StudentDetailModal';
import { StudentEditModal } from './components/StudentEditModal';
import { BackupModal } from './components/BackupModal';
import { PrintModal } from './components/PrintModal';
import { SettingsModal } from './components/SettingsModal';
import { ImportStudentsModal } from './components/ImportStudentsModal';
import { StudentLoginModal } from './components/StudentLoginModal';

export default function App() {
  const [data, setData] = useState<ClassroomData>(() => loadClassroomData());
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Modals state
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [isStudentEditOpen, setIsStudentEditOpen] = useState<boolean>(false);
  const [isBackupOpen, setIsBackupOpen] = useState<boolean>(false);
  const [isPrintOpen, setIsPrintOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isImportStudentsOpen, setIsImportStudentsOpen] = useState<boolean>(false);
  const [isStudentLoginOpen, setIsStudentLoginOpen] = useState<boolean>(false);
  const [currentActiveMa, setCurrentActiveMa] = useState<string>('teacher');

  // Active student details for header indicator
  const activeStudentObj = currentActiveMa !== 'teacher' 
    ? data.students.find(s => s.maHocSinh === currentActiveMa) 
    : null;
  const activeStudentName = activeStudentObj 
    ? `${activeStudentObj.hoTen} (${activeStudentObj.chucVu || 'Học sinh'})` 
    : undefined;

  // Auto save whenever data changes
  useEffect(() => {
    saveClassroomData(data);
  }, [data]);

  // Batch import students from File (Excel / CSV)
  const handleImportStudents = (newStudents: Student[], mode: 'replace' | 'merge' | 'append') => {
    setData((prev) => {
      let updated: Student[] = [];

      if (mode === 'replace') {
        // Replace all with new students and index 1..N
        updated = newStudents.map((st, i) => ({ ...st, stt: i + 1 }));
      } else if (mode === 'append') {
        // Append after existing students with continuing STT
        const baseStt = prev.students.length;
        const appended = newStudents.map((st, i) => ({
          ...st,
          stt: baseStt + i + 1,
        }));
        updated = [...prev.students, ...appended];
      } else if (mode === 'merge') {
        // Merge by maHocSinh or hoTen
        const map = new Map<string, Student>();
        prev.students.forEach((s) => map.set(s.maHocSinh, s));

        newStudents.forEach((newSt) => {
          if (map.has(newSt.maHocSinh)) {
            const old = map.get(newSt.maHocSinh)!;
            map.set(newSt.maHocSinh, { ...old, ...newSt });
          } else {
            // Check by name
            const matchByName = Array.from(map.values()).find(
              (s) => s.hoTen.toLowerCase().trim() === newSt.hoTen.toLowerCase().trim()
            );
            if (matchByName) {
              map.set(matchByName.maHocSinh, { ...matchByName, ...newSt });
            } else {
              map.set(newSt.maHocSinh, newSt);
            }
          }
        });

        updated = Array.from(map.values()).map((st, i) => ({ ...st, stt: i + 1 }));
      }

      return {
        ...prev,
        students: updated,
        settings: {
          ...prev.settings,
          totalStudents: updated.length,
        },
      };
    });
  };

  // Student CRUD
  const handleSaveStudent = (student: Student) => {
    setData((prev) => {
      const existingIdx = prev.students.findIndex((s) => s.maHocSinh === student.maHocSinh);
      let updatedStudents: Student[];
      if (existingIdx >= 0) {
        updatedStudents = [...prev.students];
        updatedStudents[existingIdx] = student;
      } else {
        updatedStudents = [...prev.students, student];
      }
      return { ...prev, students: updatedStudents };
    });
    setEditingStudent(null);
    setIsStudentEditOpen(false);
  };

  const handleDeleteStudent = (maHocSinh: string) => {
    setData((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.maHocSinh !== maHocSinh),
    }));
    if (selectedStudent?.maHocSinh === maHocSinh) {
      setSelectedStudent(null);
    }
  };

  // Attendance Handlers
  const handleUpdateAttendance = (
    date: string,
    studentMa: string,
    status: AttendanceStatus,
    note?: string
  ) => {
    setData((prev) => {
      const currentDay = { ...(prev.attendance[date] || {}) };
      currentDay[studentMa] = {
        status,
        note: note !== undefined ? note : (currentDay[studentMa]?.note || ''),
      };
      return {
        ...prev,
        attendance: {
          ...prev.attendance,
          [date]: currentDay,
        },
      };
    });
  };

  const handleBatchSetAttendance = (date: string, status: AttendanceStatus) => {
    setData((prev) => {
      const currentDay = { ...(prev.attendance[date] || {}) };
      prev.students.forEach((s) => {
        currentDay[s.maHocSinh] = {
          status,
          note: currentDay[s.maHocSinh]?.note || '',
        };
      });
      return {
        ...prev,
        attendance: {
          ...prev.attendance,
          [date]: currentDay,
        },
      };
    });
  };

  // Emulation Handlers
  const handleAddEmulationLog = (logItem: Omit<EmulationLog, 'id'>) => {
    const newLog: EmulationLog = {
      ...logItem,
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4),
    };
    setData((prev) => ({
      ...prev,
      emulationLogs: [newLog, ...prev.emulationLogs],
    }));
  };

  const handleDeleteEmulationLog = (id: string) => {
    setData((prev) => ({
      ...prev,
      emulationLogs: prev.emulationLogs.filter((l) => l.id !== id),
    }));
  };

  const handleAddCriteria = (crit: Omit<Criteria, 'id'>) => {
    const newCriterion: Criteria = {
      ...crit,
      id: 'crit-' + Date.now(),
    };
    setData((prev) => ({
      ...prev,
      criteria: [...prev.criteria, newCriterion],
    }));
  };

  // Task Handlers
  const handleToggleTask = (taskId: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => {
        if (t.id === taskId) {
          const nextStatus = t.status === 'completed' ? 'pending' : 'completed';
          return { ...t, status: nextStatus };
        }
        return t;
      }),
    }));
  };

  const handleAddTask = (taskItem: Omit<Task, 'id'>) => {
    const newTask: Task = {
      ...taskItem,
      id: 't-' + Date.now(),
    };
    setData((prev) => ({
      ...prev,
      tasks: [newTask, ...prev.tasks],
    }));
  };

  const handleDeleteTask = (taskId: string) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== taskId),
    }));
  };

  const handleUpdateTask = (task: Task) => {
    setData((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === task.id ? task : t)),
    }));
  };

  // Meeting Handlers
  const handleAddMeeting = (meetingItem: Omit<Meeting, 'id'>) => {
    const newId = 'm-' + Date.now();
    const newMeeting: Meeting = {
      ...meetingItem,
      id: newId,
    };
    setData((prev) => ({
      ...prev,
      meetings: {
        ...prev.meetings,
        [newId]: newMeeting,
      },
    }));
  };

  const handleDeleteMeeting = (id: string) => {
    setData((prev) => {
      const nextMeetings = { ...prev.meetings };
      delete nextMeetings[id];
      return { ...prev, meetings: nextMeetings };
    });
  };

  const handleUpdateMeeting = (meeting: Meeting) => {
    setData((prev) => ({
      ...prev,
      meetings: {
        ...prev.meetings,
        [meeting.id]: meeting,
      },
    }));
  };

  // Remark Handlers
  const handleAddRemark = (remarkItem: Omit<Remark, 'id'>) => {
    const newRemark: Remark = {
      ...remarkItem,
      id: 'rem-' + Date.now(),
    };
    setData((prev) => ({
      ...prev,
      remarks: [newRemark, ...prev.remarks],
    }));
  };

  const handleDeleteRemark = (id: string) => {
    setData((prev) => ({
      ...prev,
      remarks: prev.remarks.filter((r) => r.id !== id),
    }));
  };

  const handleUpdateRemark = (updatedRemark: Remark) => {
    setData((prev) => ({
      ...prev,
      remarks: prev.remarks.map((r) => (r.id === updatedRemark.id ? updatedRemark : r)),
    }));
  };

  // Backup & Settings Handlers
  const handleImportData = (imported: ClassroomData) => {
    setData(imported);
  };

  const handleResetData = () => {
    const fresh = resetClassroomData();
    setData(fresh);
  };

  const handleSaveSettings = (settings: ClassSettings) => {
    setData((prev) => ({ ...prev, settings }));
  };

  // Student Permissions Handlers
  const handleUpdatePermission = (config: StudentPermissionConfig) => {
    setData((prev) => ({
      ...prev,
      studentPermissions: {
        ...(prev.studentPermissions || {}),
        [config.maHocSinh]: config,
      },
    }));
  };

  const handleBatchUpdatePermissions = (configs: Record<string, StudentPermissionConfig>) => {
    setData((prev) => ({
      ...prev,
      studentPermissions: configs,
    }));
  };

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900 flex flex-col font-sans antialiased selection:bg-emerald-200 selection:text-emerald-950">
      {/* BANNER KHẨU HIỆU NẰM Ở ĐẦU TRANG (FULL-WIDTH TOP BANNER) */}
      <TopSloganBanner 
        slogan={data.settings.slogan} 
        className={data.settings.className} 
      />

      <div className="flex-1 flex min-w-0">
        {/* Menu Dọc Bên Trái (Left Vertical Sidebar) */}
        <Sidebar
          settings={data.settings}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
          onOpenBackup={() => setIsBackupOpen(true)}
          onOpenPrint={() => setIsPrintOpen(true)}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onQuickExport={() => exportToJsonFile(data)}
          onOpenImportStudents={() => setIsImportStudentsOpen(true)}
          totalStudents={data.students.length}
          totalTasks={data.tasks.length}
          totalMeetings={Object.keys(data.meetings).length}
        />

        {/* Right Content Area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          {/* Top Header Bar */}
          <Header
            settings={data.settings}
            activeTab={activeTab}
            onToggleMobileMenu={() => setIsMobileSidebarOpen(!isMobileSidebarOpen)}
            onOpenBackup={() => setIsBackupOpen(true)}
            onOpenPrint={() => setIsPrintOpen(true)}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onQuickExport={() => exportToJsonFile(data)}
            totalStudents={data.students.length}
            currentActiveMa={currentActiveMa}
            activeStudentName={activeStudentName}
            onOpenStudentLogin={() => setIsStudentLoginOpen(true)}
            onSwitchToTeacher={() => setCurrentActiveMa('teacher')}
          />

        {/* Main Tab Views */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-6 pb-12">
        {activeTab === 'dashboard' && (
          <DashboardView
            data={data}
            onNavigate={(tab) => setActiveTab(tab)}
            onSelectStudent={(student) => setSelectedStudent(student)}
            onToggleTask={handleToggleTask}
          />
        )}

        {activeTab === 'students' && (
          <StudentsView
            students={data.students}
            onSelectStudent={(student) => setSelectedStudent(student)}
            onEditStudent={(student) => {
              setEditingStudent(student);
              setIsStudentEditOpen(true);
            }}
            onDeleteStudent={handleDeleteStudent}
            onAddNewStudent={() => {
              setEditingStudent(null);
              setIsStudentEditOpen(true);
            }}
            onOpenPrint={() => setIsPrintOpen(true)}
            onOpenImport={() => setIsImportStudentsOpen(true)}
          />
        )}

        {activeTab === 'attendance' && (
          <AttendanceView
            students={data.students}
            attendance={data.attendance}
            onUpdateAttendance={handleUpdateAttendance}
            onBatchSetAttendance={handleBatchSetAttendance}
            onOpenPrint={() => setIsPrintOpen(true)}
          />
        )}

        {activeTab === 'emulation' && (
          <EmulationView
            students={data.students}
            criteria={data.criteria}
            emulationLogs={data.emulationLogs}
            onAddEmulationLog={handleAddEmulationLog}
            onDeleteEmulationLog={handleDeleteEmulationLog}
            onAddCriteria={handleAddCriteria}
          />
        )}

        {activeTab === 'tasks' && (
          <TasksView
            tasks={data.tasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            onUpdateTask={handleUpdateTask}
          />
        )}

        {activeTab === 'meetings' && (
          <MeetingsView
            meetings={data.meetings}
            students={data.students}
            onAddMeeting={handleAddMeeting}
            onUpdateMeeting={handleUpdateMeeting}
            onDeleteMeeting={handleDeleteMeeting}
            onOpenPrint={() => setIsPrintOpen(true)}
          />
        )}

        {activeTab === 'remarks' && (
          <RemarksView
            students={data.students}
            remarks={data.remarks}
            onAddRemark={handleAddRemark}
            onUpdateRemark={handleUpdateRemark}
            onDeleteRemark={handleDeleteRemark}
          />
        )}

        {activeTab === 'reports' && (
          <ReportsView
            data={data}
            onOpenPrint={() => setIsPrintOpen(true)}
          />
        )}

        {activeTab === 'permissions' && (
          <PermissionsView
            students={data.students}
            studentPermissions={data.studentPermissions || {}}
            onUpdatePermission={handleUpdatePermission}
            onBatchUpdatePermissions={handleBatchUpdatePermissions}
            currentActiveMa={currentActiveMa}
            onSwitchActiveUser={(ma) => setCurrentActiveMa(ma)}
            onOpenPrint={() => setIsPrintOpen(true)}
            studentAccessCode={data.settings.studentAccessCode || 'Abc@123'}
            onOpenStudentLogin={() => setIsStudentLoginOpen(true)}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-stone-200 bg-white py-4 text-center text-xs text-stone-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p>
            <strong>{data.settings.schoolName}</strong> • Lớp <strong>{data.settings.className}</strong> ({data.settings.schoolYear})
          </p>
          <p>
            {data.settings.teacherName} • Sổ Chủ Nhiệm Điện Tử
          </p>
        </div>
      </footer>
      </div>
      </div>

      {/* Modals */}
      <StudentDetailModal
        student={selectedStudent}
        onClose={() => setSelectedStudent(null)}
        attendance={data.attendance}
        emulationLogs={data.emulationLogs}
        remarks={data.remarks}
        onOpenAddPoint={(st) => {
          setSelectedStudent(null);
          setActiveTab('emulation');
        }}
        onEditStudent={(st) => {
          setSelectedStudent(null);
          setEditingStudent(st);
          setIsStudentEditOpen(true);
        }}
        onUpdateRemark={handleUpdateRemark}
      />

      <StudentEditModal
        student={editingStudent}
        isOpen={isStudentEditOpen}
        onClose={() => {
          setEditingStudent(null);
          setIsStudentEditOpen(false);
        }}
        onSave={handleSaveStudent}
        nextStt={data.students.length + 1}
      />

      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
        data={data}
        onImportData={handleImportData}
        onResetData={handleResetData}
      />

      <PrintModal
        isOpen={isPrintOpen}
        onClose={() => setIsPrintOpen(false)}
        data={data}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={data.settings}
        onSave={handleSaveSettings}
      />

      <ImportStudentsModal
        isOpen={isImportStudentsOpen}
        onClose={() => setIsImportStudentsOpen(false)}
        onImportStudents={handleImportStudents}
        currentStudentCount={data.students.length}
      />

      <StudentLoginModal
        isOpen={isStudentLoginOpen}
        onClose={() => setIsStudentLoginOpen(false)}
        students={data.students}
        studentPermissions={data.studentPermissions || {}}
        studentAccessCode={data.settings.studentAccessCode || 'Abc@123'}
        currentActiveMa={currentActiveMa}
        onLoginSuccess={(ma) => setCurrentActiveMa(ma)}
        onSwitchToTeacher={() => setCurrentActiveMa('teacher')}
      />
    </div>
  );
}
