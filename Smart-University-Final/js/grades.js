(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (value) => window.SU.escapeHTML(value);

  async function loadGrades() {
    try {
      const result = await window.SU.requireRole(["student"]);
      if (!result) return;
      $("gradesWelcome").textContent = `Студент: ${result.profile.full_name}`;
      const { data, error } = await window.sb.from("grades")
        .select("id,subject,grade,comment,teacher_id,created_at")
        .eq("student_id", result.user.id).order("created_at", { ascending: false });
      if (error) throw error;
      const rows = data || [];
      const values = rows.map((row) => Number(row.grade)).filter(Number.isFinite);
      $("gradeCount").textContent = String(rows.length);
      $("gradeAverage").textContent = values.length ? (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1) : "—";
      $("gradeMax").textContent = values.length ? String(Math.max(...values)) : "—";
      $("gradesTable").innerHTML = rows.map((row) => `
        <tr><td>${esc(row.subject)}</td><td><strong>${esc(row.grade)} / 100</strong></td>
        <td>${esc(row.comment || "—")}</td><td><small>${esc(row.teacher_id)}</small></td>
        <td>${new Date(row.created_at).toLocaleDateString("ru-RU")}</td></tr>`).join("") || '<tr><td colspan="5">Оценок пока нет.</td></tr>';
    } catch (error) {
      console.error("Grades page error:", error);
      $("gradesMessage").innerHTML = `<div class="alert alert-danger">${esc(error.message)}</div>`;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    $("logoutBtn").addEventListener("click", async () => {
      const { error } = await window.sb.auth.signOut();
      if (error) alert(error.message); else window.location.replace("login.html");
    });
    loadGrades();
  });
})();
