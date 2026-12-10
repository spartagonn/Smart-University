import { demoPrograms, UniversityProgram, formatPrice, isValidGrade } from "../dist/models.js";

const status = document.getElementById("typescriptStatus");
if (status) {
  const sample = new UniversityProgram(
    demoPrograms[0].id,
    demoPrograms[0].name,
    demoPrograms[0].faculty,
    demoPrograms[0].price,
    demoPrograms[0].description
  );
  status.textContent = `TypeScript загружен: ${sample.getSummary()}; стоимость ${formatPrice(sample.price)}; проверка оценки 85: ${isValidGrade(85) ? "успешна" : "ошибка"}.`;
}
