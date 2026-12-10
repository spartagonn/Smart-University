(() => {
  const container = document.getElementById("profileContent");
  if (!container) return;

  async function loadProfilePage() {
    try {
      const result = await window.SU.getCurrentProfile();
      if (!result) {
        container.innerHTML = `
          <h4 class="mb-2">Вы не авторизованы</h4>
          <p class="muted">Войдите в систему, чтобы открыть профиль.</p>
          <a href="login.html" class="btn btn-primary">Перейти ко входу</a>`;
        return;
      }
      const { user, profile } = result;
      if (!profile) throw new Error("Профиль не найден. Запусти SQL из supabase/SETUP.sql.");
      const esc = window.SU.escapeHTML;
      const role = window.SU.roleLabels[profile.role] || "Неизвестная роль";
      container.innerHTML = `
        <h4 class="mb-3">Данные профиля</h4>
        <div class="row g-3">
          <div class="col-md-6"><div class="stat-card"><span class="muted">ФИО</span><br><strong>${esc(profile.full_name)}</strong></div></div>
          <div class="col-md-6"><div class="stat-card"><span class="muted">Email</span><br><strong>${esc(profile.email || user.email)}</strong></div></div>
          <div class="col-md-6"><div class="stat-card"><span class="muted">Роль</span><br><strong>${esc(role)}</strong></div></div>
          <div class="col-md-6"><div class="stat-card"><span class="muted">ID группы</span><br><strong>${profile.group_id ?? "Не назначена"}</strong></div></div>
        </div>
        <div class="d-flex flex-wrap gap-2 mt-4">
          <a href="dashboard.html" class="btn btn-primary">В кабинет</a>
          <button id="profileLogoutBtn" class="btn btn-outline-danger">Выйти</button>
        </div>`;
      document.getElementById("profileLogoutBtn").addEventListener("click", async () => {
        const { error } = await window.sb.auth.signOut();
        if (error) alert(error.message);
        else window.location.replace("login.html");
      });
    } catch (error) {
      console.error("Profile error:", error);
      container.innerHTML = `<div class="alert alert-danger mb-0">Ошибка загрузки профиля: ${window.SU.escapeHTML(error.message)}</div>`;
    }
  }

  document.addEventListener("DOMContentLoaded", loadProfilePage);
})();
