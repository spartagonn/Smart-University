(() => {
  const $ = (id) => document.getElementById(id);
  const roleNames = window.SU?.roleLabels || { student: "Студент", teacher: "Преподаватель", admin: "Администратор" };

  async function loadDashboard() {
    const welcome = $("welcome");
    const userEmail = $("userEmail");
    const userRole = $("userRole");
    const roleContent = $("roleContent");
    try {
      const result = await window.SU.requireRole();
      if (!result) return;
      const { user, profile } = result;
      welcome.textContent = `Здравствуйте, ${profile.full_name || "пользователь"}!`;
      userEmail.textContent = profile.email || user.email || "";
      userRole.textContent = roleNames[profile.role] || "Неизвестная роль";

      const links = {
        student: `<a href="grades.html" class="btn btn-primary">Мои оценки</a>`,
        teacher: `<a href="teacher.html" class="btn btn-primary">Кабинет преподавателя</a>`,
        admin: `<a href="admin.html" class="btn btn-primary">Панель администратора</a>`
      };
      const descriptions = {
        student: "Расписание своей группы, оценки и персональная информация.",
        teacher: "Свои занятия, студенческие группы и выставление оценок.",
        admin: "Управление пользователями, учебными группами и расписанием."
      };
      roleContent.innerHTML = `
        <p>${window.SU.escapeHTML(descriptions[profile.role] || "Доступные функции кабинета.")}</p>
        <div class="d-flex flex-wrap gap-2">${links[profile.role] || ""}
        <a href="schedule.html" class="btn btn-outline-primary">Расписание</a>
        <a href="profile.html" class="btn btn-outline-secondary">Профиль</a></div>`;
    } catch (error) {
      console.error("Dashboard error:", error);
      welcome.textContent = "Не удалось загрузить профиль";
      userEmail.textContent = error.message;
      userRole.textContent = "Ошибка";
      roleContent.textContent = "Проверь соединение с Supabase и SQL-политики. Сессия при этом может оставаться активной.";
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("logoutBtn")?.addEventListener("click", async () => {
      const { error } = await window.sb.auth.signOut();
      if (error) alert(`Ошибка выхода: ${error.message}`);
      else window.location.replace("login.html");
    });
    loadDashboard();
  });
})();
