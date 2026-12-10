// Typed domain models for Smart University (week 12).
export type UserRole = "student" | "teacher" | "admin";

export interface Program {
  id: number;
  name: string;
  faculty: string;
  price: number;
  description: string;
}

export interface Student {
  id: string;
  fullName: string;
  email: string;
  groupId: number | null;
  isActive: boolean;
}

export interface Teacher {
  id: string;
  fullName: string;
  email: string;
  subjects: string[];
  isActive: boolean;
}

export interface ScheduleItem {
  id: number;
  groupId: number;
  teacherId: string;
  subject: string;
  day: string;
  lessonTime: string;
  room: string;
  lessonType: string;
}

export interface Grade {
  id: number;
  studentId: string;
  teacherId: string;
  scheduleId: number | null;
  subject: string;
  score: number;
  comment: string;
}

export class UniversityProgram implements Program {
  constructor(
    public id: number,
    public name: string,
    public faculty: string,
    public price: number,
    public description: string
  ) {}

  getAnnualPrice(): number {
    return this.price;
  }

  getSummary(): string {
    return `${this.name} — ${this.faculty}`;
  }
}

export function formatPrice(price: number, currency = "₸"): string {
  return `${price.toLocaleString("ru-RU")} ${currency}/год`;
}

export function findProgram(programs: Program[], id: number): Program | undefined {
  return programs.find((program: Program): boolean => program.id === id);
}

export function isStudentActive(student: Student): boolean {
  return student.isActive;
}

export function isValidGrade(score: number): boolean {
  return Number.isFinite(score) && score >= 0 && score <= 100;
}

export function calculateAverage(grades: Grade[]): number {
  if (grades.length === 0) return 0;
  return grades.reduce((sum: number, item: Grade) => sum + item.score, 0) / grades.length;
}

export function isRole(value: string): value is UserRole {
  return value === "student" || value === "teacher" || value === "admin";
}

export const demoPrograms: Program[] = [
  { id: 1, name: "Информационные системы и технологии", faculty: "IT и инженерия", price: 850000, description: "Разработка цифровых систем" },
  { id: 2, name: "Программная инженерия", faculty: "IT и инженерия", price: 950000, description: "Разработка программного обеспечения" }
];
