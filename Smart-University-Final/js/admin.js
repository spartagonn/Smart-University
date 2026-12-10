(() => {
  const $ = (id) => document.getElementById(id);
  const esc = (value) => window.SU.escapeHTML(value);
  let currentAdmin = null;
  let programs = [];
  let groups = [];
  let users = [];
  let schedules = [];

  function showMessage(text, type = "success") {
    $("adminMessage").innerHTML = `<div class="alert alert-${type} mb-0">${esc(text)}</div>`;
  }

  function fillSelect(element, rows, valueKey, labelFn, placeholder) {
    element.innerHTML = `<option value="">${esc(placeholder)}</option>` + rows.map((row) =>
      `<option value="${esc(row[valueKey])}">${esc(labelFn(row))}</option>`
    ).join("");
  }

  async function loadBaseData() {
    const results = await Promise.all([
      window.sb.from("programs").select("id,name").order("name"),
      window.sb.from("student_groups").select("id,name,program_id").order("name"),
      window.sb.from("profiles").select("id,full_name,email,role,group_id").order("full_name"),
      window.sb.from("schedule").select("id,group_id,teacher_id,subject,day,lesson_time,room,lesson_type").order("day")
    ]);
    for (const result of results) if (result.error) throw result.error;
    [programs, groups, users, schedules] = results.map((result) => result.data || []);
    renderSelectors();
    renderUsers();
    renderSchedules();
  }

  function renderSelectors() {
    fillSelect($("groupProgram"), programs, "id", (row) => row.name, "Выберите направление");
    fillSelect($("scheduleGroup"), groups, "id", (row) => row.name, "Выберите группу");
    const teachers = users.filter((user) => user.role === "teacher");
    fillSelect($("scheduleTeacher"), teachers, "id", (row) => `${row.full_name} (${row.email})`, "Выберите преподавателя");
  }

  function renderUsers() {
    const groupOptions = (selectedId) => `<option value="">Без группы</option>` + groups.map((group) =>
      `<option value="${group.id}" ${String(group.id) === String(selectedId ?? "") ? "selected" : ""}>${esc(group.name)}</option>`
    ).join("");
    $("usersTable").innerHTML = users.map((user) => `
      <tr data-user-row="${esc(user.id)}">
        <td><strong>${esc(user.full_name)}</strong><br><small class="muted">${esc(user.email)}</small></td>
        <td><select class="form-select form-select-sm" data-user-role>
          <option value="student" ${user.role === "student" ? "selected" : ""}>Студент</option>
          <option value="teacher" ${user.role === "teacher" ? "selected" : ""}>Преподаватель</option>
          <option value="admin" ${user.role === "admin" ? "selected" : ""}>Администратор</option>
        </select></td>
        <td><select class="form-select form-select-sm" data-user-group>${groupOptions(user.group_id)}</select></td>
        <td><button class="btn btn-sm btn-primary" data-save-user>Сохранить</button></td>
      </tr>`).join("") || '<tr><td colspan="4">Пользователей пока нет.</td></tr>';
  }

  function renderSchedules() {
    const groupMap = new Map(groups.map((group) => [String(group.id), group.name]));
    const userMap = new Map(users.map((user) => [String(user.id), user.full_name]));
    $("adminScheduleTable").innerHTML = schedules.map((row) => `
      <tr>
        <td>${esc(row.day)}</td><td>${esc(row.lesson_time)}</td><td>${esc(groupMap.get(String(row.group_id)) || "—")}</td>
        <td>${esc(row.subject)}<br><small class="muted">${esc(row.lesson_type)} · ауд. ${esc(row.room)}</small></td>
        <td>${esc(userMap.get(String(row.teacher_id)) || "—")}</td>
        <td class="text-nowrap"><button class="btn btn-sm btn-outline-primary" data-edit-schedule="${row.id}">Изменить</button>
        <button class="btn btn-sm btn-outline-danger" data-delete-schedule="${row.id}">Удалить</button></td>
      </tr>`).join("") || '<tr><td colspan="6">Занятий пока нет.</td></tr>';
  }

  function resetScheduleForm() {
    $("scheduleForm").reset();
    $("scheduleId").value = "";
    $("saveScheduleBtn").textContent = "Сохранить занятие";
  }

  async function handleGroupSubmit(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const payload = { name: $("groupName").value.trim(), program_id: Number($("groupProgram").value) };
    const { error } = await window.sb.from("student_groups").insert(payload);
    if (error) return showMessage(error.message, "danger");
    event.currentTarget.reset();
    showMessage("Группа создана.");
    await loadBaseData();
  }

  async function handleScheduleSubmit(event) {
    event.preventDefault();
    if (!event.currentTarget.reportValidity()) return;
    const payload = {
      group_id: Number($("scheduleGroup").value),
      teacher_id: $("scheduleTeacher").value,
      subject: $("scheduleSubject").value.trim(),
      day: $("scheduleDay").value,
      lesson_time: $("scheduleTime").value.trim(),
      room: $("scheduleRoom").value.trim(),
      lesson_type: $("scheduleType").value
    };
    const id = $("scheduleId").value;
    const query = id
      ? window.sb.from("schedule").update(payload).eq("id", Number(id))
      : window.sb.from("schedule").insert(payload);
    const { error } = await query;
    if (error) return showMessage(error.message, "danger");
    resetScheduleForm();
    showMessage(id ? "Занятие обновлено." : "Занятие добавлено.");
    await loadBaseData();
  }

  async function handleUsersClick(event) {
    const button = event.target.closest("[data-save-user]");
    if (!button) return;
    const row = button.closest("[data-user-row]");
    const userId = row.dataset.userRow;
    const role = row.querySelector("[data-user-role]").value;
    const groupValue = row.querySelector("[data-user-group]").value;
    if (userId === currentAdmin.user.id && role !== "admin") {
      if (!window.confirm("Вы меняете собственную роль администратора. После этого доступ к панели может исчезнуть. Продолжить?")) return;
    }
    const { error } = await window.sb.from("profiles").update({
      role,
      group_id: role === "student" && groupValue ? Number(groupValue) : null
    }).eq("id", userId);
    if (error) return showMessage(error.message, "danger");
    showMessage("Профиль пользователя обновлён.");
    await loadBaseData();
  }

  async function handleScheduleTableClick(event) {
    const edit = event.target.closest("[data-edit-schedule]");
    const del = event.target.closest("[data-delete-schedule]");
    if (edit) {
      const item = schedules.find((row) => row.id === Number(edit.dataset.editSchedule));
      if (!item) return;
      $("scheduleId").value = item.id;
      $("scheduleGroup").value = String(item.group_id);
      $("scheduleTeacher").value = item.teacher_id;
      $("scheduleSubject").value = item.subject;
      $("scheduleDay").value = item.day;
      $("scheduleTime").value = item.lesson_time;
      $("scheduleRoom").value = item.room;
      $("scheduleType").value = item.lesson_type || "Лекция";
      $("saveScheduleBtn").textContent = "Сохранить изменения";
      window.scrollTo({ top: $("scheduleForm").offsetTop - 100, behavior: "smooth" });
    }
    if (del) {
      if (!window.confirm("Удалить занятие из расписания?")) return;
      const { error } = await window.sb.from("schedule").delete().eq("id", Number(del.dataset.deleteSchedule));
      if (error) return showMessage(error.message, "danger");
      showMessage("Занятие удалено.");
      await loadBaseData();
    }
  }

  document.addEventListener("DOMContentLoaded", async () => {
    $("logoutBtn")?.addEventListener("click", async () => {
      const { error } = await window.sb.auth.signOut();
      if (error) alert(error.message); else window.location.replace("login.html");
    });
    try {
      currentAdmin = await window.SU.requireRole(["admin"]);
      if (!currentAdmin) return;
      $("adminWelcome").textContent = `Администратор: ${currentAdmin.profile.full_name}`;
      $("groupForm").addEventListener("submit", (event) => handleGroupSubmit(event).catch((error) => showMessage(error.message, "danger")));
      $("scheduleForm").addEventListener("submit", (event) => handleScheduleSubmit(event).catch((error) => showMessage(error.message, "danger")));
      $("cancelScheduleEdit").addEventListener("click", resetScheduleForm);
      $("usersTable").addEventListener("click", (event) => handleUsersClick(event).catch((error) => showMessage(error.message, "danger")));
      $("adminScheduleTable").addEventListener("click", (event) => handleScheduleTableClick(event).catch((error) => showMessage(error.message, "danger")));
      $("reloadAdmin").addEventListener("click", () => loadBaseData().catch((error) => showMessage(error.message, "danger")));
      await loadBaseData();
    } catch (error) {
      console.error("Admin page error:", error);
      showMessage(`Не удалось загрузить панель: ${error.message}`, "danger");
    }
  });
})();
