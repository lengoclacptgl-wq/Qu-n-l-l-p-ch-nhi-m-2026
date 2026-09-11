import { ClassroomData } from './types';
import { INITIAL_DATA } from './initialData';
import { generateDefaultStudentPermissions } from './permissionsUtil';

const STORAGE_KEY = 'QL_LOP_11A13_DATA';

export function loadClassroomData(): ClassroomData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...INITIAL_DATA,
        studentPermissions: generateDefaultStudentPermissions(INITIAL_DATA.students),
      };
    }
    const parsed = JSON.parse(raw);
    if (parsed && parsed.students && parsed.settings) {
      const studentsList = parsed.students.length ? parsed.students : INITIAL_DATA.students;
      return {
        ...INITIAL_DATA,
        ...parsed,
        students: studentsList,
        settings: { 
          ...INITIAL_DATA.settings, 
          ...(parsed.settings || {}),
          studentAccessCode: parsed.settings?.studentAccessCode || INITIAL_DATA.settings.studentAccessCode || 'Abc@123',
        },
        criteria: parsed.criteria?.length ? parsed.criteria : INITIAL_DATA.criteria,
        tasks: parsed.tasks?.length ? parsed.tasks : INITIAL_DATA.tasks,
        attendance: parsed.attendance || {},
        emulationLogs: parsed.emulationLogs || [],
        remarks: parsed.remarks || [],
        meetings: parsed.meetings || {},
        studentPermissions: parsed.studentPermissions || generateDefaultStudentPermissions(studentsList),
      };
    }
    return {
      ...INITIAL_DATA,
      studentPermissions: generateDefaultStudentPermissions(INITIAL_DATA.students),
    };
  } catch (err) {
    console.error('Error loading data from localStorage:', err);
    return {
      ...INITIAL_DATA,
      studentPermissions: generateDefaultStudentPermissions(INITIAL_DATA.students),
    };
  }
}

export function saveClassroomData(data: ClassroomData): void {
  try {
    const dataWithUpdatedExport = {
      ...data,
      exportDate: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataWithUpdatedExport));
  } catch (err) {
    console.error('Error saving data to localStorage:', err);
  }
}

export function resetClassroomData(): ClassroomData {
  localStorage.removeItem(STORAGE_KEY);
  return INITIAL_DATA;
}

export function exportToJsonFile(data: ClassroomData): void {
  const exportPayload = {
    ...data,
    exportDate: new Date().toISOString(),
  };
  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(exportPayload, null, 2)
  )}`;
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', jsonString);
  const dateStr = new Date().toISOString().split('T')[0];
  downloadAnchor.setAttribute(
    'download',
    `So_Chu_Nhiem_11A13_${data.settings.schoolYear.replace(/\s+/g, '')}_${dateStr}.json`
  );
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}
