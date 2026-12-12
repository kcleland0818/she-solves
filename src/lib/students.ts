// Student profiles on this device. Each student's progress lives under keys
// scoped by studentKey(); the original "default" student keeps the unscoped
// keys so progress saved before profiles existed still belongs to someone.
export interface Student { id: string; name: string }
interface Store { students: Student[]; activeId: string }

const KEY = "shesolves:students";
export const DEFAULT_STUDENT: Student = { id: "default", name: "Student 1" };
export const MAX_NAME = 24;

const read = (): Store => {
  try {
    const raw = window.localStorage.getItem(KEY);
    const p = raw ? JSON.parse(raw) : null;
    const students = Array.isArray(p?.students)
      ? p.students.filter((s: Student) => typeof s?.id === "string" && typeof s?.name === "string")
      : [];
    if (students.length === 0) return { students: [DEFAULT_STUDENT], activeId: DEFAULT_STUDENT.id };
    const activeId = students.some((s: Student) => s.id === p.activeId) ? p.activeId : students[0].id;
    return { students, activeId };
  } catch {
    return { students: [DEFAULT_STUDENT], activeId: DEFAULT_STUDENT.id };
  }
};

const write = (s: Store) => {
  try { window.localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* ignore */ }
};

export const getStudents = (): Student[] => read().students;
export const getActiveStudent = (): Student => {
  const s = read();
  return s.students.find((x) => x.id === s.activeId) ?? s.students[0];
};
export const setActiveStudent = (id: string): void => {
  const s = read();
  if (s.students.some((x) => x.id === id)) write({ ...s, activeId: id });
};

/** Adds a student and makes them active. Returns null for a blank or duplicate name. */
export const addStudent = (rawName: string): Student | null => {
  const name = rawName.trim().slice(0, MAX_NAME);
  const s = read();
  if (!name || s.students.some((x) => x.name.toLowerCase() === name.toLowerCase())) return null;
  const student = { id: `s${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name };
  write({ students: [...s.students, student], activeId: student.id });
  return student;
};

export const renameStudent = (id: string, rawName: string): boolean => {
  const name = rawName.trim().slice(0, MAX_NAME);
  const s = read();
  if (!name || s.students.some((x) => x.id !== id && x.name.toLowerCase() === name.toLowerCase())) return false;
  write({ ...s, students: s.students.map((x) => (x.id === id ? { ...x, name } : x)) });
  return true;
};

/** Storage key for the active student's copy of a progress record. */
export const studentKey = (base: string, id: string = getActiveStudent().id): string =>
  id === DEFAULT_STUDENT.id ? base : `${base}:${id}`;
