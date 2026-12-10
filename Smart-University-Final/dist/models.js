export class UniversityProgram {
    constructor(id, name, faculty, price, description) {
        this.id = id;
        this.name = name;
        this.faculty = faculty;
        this.price = price;
        this.description = description;
    }
    getAnnualPrice() {
        return this.price;
    }
    getSummary() {
        return `${this.name} — ${this.faculty}`;
    }
}
export function formatPrice(price, currency = "₸") {
    return `${price.toLocaleString("ru-RU")} ${currency}/год`;
}
export function findProgram(programs, id) {
    return programs.find((program) => program.id === id);
}
export function isStudentActive(student) {
    return student.isActive;
}
export function isValidGrade(score) {
    return Number.isFinite(score) && score >= 0 && score <= 100;
}
export function calculateAverage(grades) {
    if (grades.length === 0)
        return 0;
    return grades.reduce((sum, item) => sum + item.score, 0) / grades.length;
}
export function isRole(value) {
    return value === "student" || value === "teacher" || value === "admin";
}
export const demoPrograms = [
    { id: 1, name: "Информационные системы и технологии", faculty: "IT и инженерия", price: 850000, description: "Разработка цифровых систем" },
    { id: 2, name: "Программная инженерия", faculty: "IT и инженерия", price: 950000, description: "Разработка программного обеспечения" }
];
