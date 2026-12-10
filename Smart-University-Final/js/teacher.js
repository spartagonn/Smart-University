(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (value) => window.SU.escapeHTML(value);
  let sessionData = null;
  let students = [];
  let scheduleRows = [];

  function message(text, type = "success") {
    $("teacherMessage").innerHTML = `<div class="alert alert-${type}">${esc(text)}</div>`;
  }

  async function loadTeacherData() {
    const scheduleResult = await window.sb.from("schedule")
      .select("id,group_id,teacher_id,subject,day,lesson_time,room,lesson_type")
      .eq("teacher_id", sessionData.user.id).order("day");
    if (scheduleResult.error) throw scheduleResult.error;
    scheduleRows = scheduleResult.data || [];
    const groupIds = [...new Set(scheduleRows.map((row) => row.group_id))];
    let groupRows = [];
    if (groupIds.length) {
      const groupResult = await window.sb.from("student_groups").select("id,name").in("id", groupIds);
      if (groupResult.error) throw groupResult.error;
      groupRows = groupResult.data || [];
      const studentResult = await window.sb.from("profiles")
        .select("id,full_name,email,group_id")
        .eq("role", "student").in("group_id", groupIds).order("full_name");
      if (studentResult.error) throw studentResult.error;
      students = studentResult.data || [];
    } else {
      students = [];
    }

    const groupMap = new Map(groupRows.map((group) => [String(group.id), group.name]));
    $("teacherSchedule").innerHTML = scheduleRows.map((row) => {
      const classStudents = students.filter((student) => String(student.group_id) === String(row.group_id));
      return `<article class="border rounded-3 p-3 mb-3">
        <div class="d-flex flex-wrap justify-content-between gap-2"><div><span class="tag">${esc(groupMap.get(String(row.group_id)) || "Группа")}</span>
          <h5 class="mt-2 mb-1">${esc(row.subject)}</h5><p class="muted mb-0">${esc(row.day)} · ${esc(row.lesson_time)} · ауд. ${esc(row.room)} · ${esc(row.lesson_type)}</p></div>
        </div>
        ${classStudents.length ? `<form class="row g-2 mt-2" data-grade-form data-schedule-id="${row.id}">
          <div class="col-md-4"><label class="form-label">Студент</label><select class="form-select" name="studentId" required>
            <option value="">Выберите студента</option>${classStudents.map((student) => `<option value="${esc(student.id)}">${esc(student.full_name)}</option>`).join("")}
          </select></div>
          <div class="col-md-2"><label class="form-label">Баллы</label><input class="form-control" name="grade" type="number" min="0" max="100" step="0.5" required></div>
          <div class="col-md-4"><label class="form-label">Комментарий</label><input class="form-control" name="comment" maxlength="300" placeholder="Необязательно"></div>
          <div class="col-md-2 d-flex align-items-end"><button class="btn btn-primary w-100">Выставить</button></div>
        </form>` : '<p class="text-warning small mt-3 mb-0">В этой группе пока нет зарегистрированных студентов или им не назначена группа.</p>'}
      </article>`;
    }).join("") || '<div class="alert alert-info">За вами пока не закреплены занятия. Обратитесь к администратору.</div>';

    const gradesResult = await window.sb.from("grades")
      .select("id,student_id,subject,grade,comment,created_at")
      .eq("teacher_id", sessionData.user.id).order("created_at", { ascending: false });
    if (gradesResult.error) throw gradesResult.error;
    const studentMap = new Map(students.map((student) => [String(student.id), student.full_name]));
    $("teacherGrades").innerHTML = (gradesResult.data || []).map((grade) => `
      <tr><td>${esc(studentMap.get(String(grade.student_id)) || "Студент")}</td><td>${esc(grade.subject)}</td>
      <td><strong>${esc(grade.grade)}</strong></td><td>${esc(grade.comment || "—")}</td>
      <td>${new Date(grade.created_at).toLocaleDateString("ru-RU")}</td></tr>`).join("") || '<tr><td colspan="5">Оценки ещё не выставлялись.</td></tr>';
  }

  async function handleGradeSubmit(event) {
    const form = event.target.closest("[data-grade-form]");
    if (!form) return;
    event.preventDefault();
    if (!form.reportValidity()) return;
    const formData = new FormData(form);
    const schedule = scheduleRows.find((row) => String(row.id) === form.dataset.scheduleId);
    if (!schedule) return message("Не удалось определить занятие.", "danger");
    const gradeValue = Number(formData.get("grade"));
    if (!Number.isFinite(gradeValue) || gradeValue < 0 || gradeValue > 100) return message("Оценка должна быть от 0 до 100.", "danger");
    const payload = {
      student_id: String(formData.get("studentId")),
      teacher_id: sessionData.user.id,
      schedule_id: schedule.id,
      subject: schedule.subject,
      grade: gradeValue,
      comment: String(formData.get("comment") || "").trim() || null
    };
    const { error } = await window.sb.from("grades").insert(payload);
    if (error) return message(error.message, "danger");
    message("Оценка успешно сохранена.");
    form.reset();
    await loadTeacherData();
  }

  document.addEventListener("DOMContentLoaded", async () => {
    $("logoutBtn").addEventListener("click", async () => {
      const { error } = await window.sb.auth.signOut();
      if (error) alert(error.message); else window.location.replace("login.html");
    });
    $("teacherSchedule").addEventListener("submit", (event) => handleGradeSubmit(event).catch((error) => message(error.message, "danger")));
    try {
      sessionData = await window.SU.requireRole(["teacher"]);
      if (!sessionData) return;
      $("teacherWelcome").textContent = `Преподаватель: ${sessionData.profile.full_name}`;
      await loadTeacherData();
    } catch (error) {
      console.error("Teacher page error:", error);
      message(`Ошибка загрузки кабинета: ${error.message}`, "danger");
    }
  });
})();
