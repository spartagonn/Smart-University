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
export declare class UniversityProgram implements Program {
    id: number;
    name: string;
    faculty: string;
    price: number;
    description: string;
    constructor(id: number, name: string, faculty: string, price: number, description: string);
    getAnnualPrice(): number;
    getSummary(): string;
}
export declare function formatPrice(price: number, currency?: string): string;
export declare function findProgram(programs: Program[], id: number): Program | undefined;
export declare function isStudentActive(student: Student): boolean;
export declare function isValidGrade(score: number): boolean;
export declare function calculateAverage(grades: Grade[]): number;
export declare function isRole(value: string): value is UserRole;
export declare const demoPrograms: Program[];
