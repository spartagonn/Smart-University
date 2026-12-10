(() => {
  const programSelect = document.getElementById("scheduleProgram");
  const groupSelect = document.getElementById("scheduleGroup");
  const daysContainer = document.getElementById("scheduleDays");
  const resultContainer = document.getElementById("scheduleResult");
  if (!programSelect || !groupSelect || !daysContainer || !resultContainer) return;

  const days = ["Понедельник", "Вторник", "Среда", "Четверг", "Пятница"];
  const teachers = [
    { id: "demo-1", name: "Александр Садыков", subject: "Интернет-программирование", email: "a.sadykov@university.example", office: "305" },
    { id: "demo-2", name: "Мария Алиева", subject: "Базы данных", email: "m.alieva@university.example", office: "214" },
    { id: "demo-3", name: "Ерлан Нуртаев", subject: "Компьютерные сети", email: "e.nurtaev@university.example", office: "410" },
    { id: "demo-4", name: "Динара Касымова", subject: "Web-дизайн", email: "d.kassymova@university.example", office: "108" },
    { id: "demo-5", name: "Нурлан Беков", subject: "Экономика", email: "n.bekov@university.example", office: "201" },
    { id: "demo-6", name: "Айжан Толеуова", subject: "Правоведение", email: "a.toleuova@university.example", office: "220" },
    { id: "demo-7", name: "Лейла Омарова", subject: "Английский язык", email: "l.omarova@university.example", office: "202" },
    { id: "demo-8", name: "Руслан Иманов", subject: "Менеджмент", email: "r.imanov@university.example", office: "215" }
  ];
  const programNames = [
    "Информационные системы и технологии", "Программная инженерия", "Кибербезопасность",
    "Компьютерные сети", "Цифровая экономика", "Менеджмент", "Финансы и кредит",
    "Маркетинг", "Юриспруденция", "Международное право", "Педагогика и психология", "Иностранные языки"
  ];
  const subjects = [
    ["Интернет-программирование", "Базы данных", "Web-дизайн"],
    ["Программирование", "Алгоритмы", "Тестирование ПО"],
    ["Кибербезопасность", "Криптография", "Защита сетей"],
    ["Компьютерные сети", "Сетевые технологии", "Администрирование"],
    ["Цифровая экономика", "Экономика", "Анализ данных"],
    ["Менеджмент", "Управление проектами", "Маркетинг"],
    ["Финансы", "Банковское дело", "Бухгалтерский учет"],
    ["Маркетинг", "Реклама", "Исследование рынка"],
    ["Правоведение", "Гражданское право", "Теория государства"],
    ["Международное право", "Дипломатия", "Право"],
    ["Педагогика", "Психология", "Методика обучения"],
    ["Английский язык", "Лингвистика", "Практика перевода"]
  ];
  const teacherIndices = [
    [0, 1, 3], [0, 1, 2], [2, 1, 0], [2, 0, 1], [4, 7, 1], [7, 4, 3],
    [4, 7, 1], [7, 4, 6], [5, 4, 7], [5, 6, 4], [6, 7, 4], [6, 3, 0]
  ];

  let programs = [];
  let groups = [];
  let lessons = [];
  let selectedDay = "Понедельник";
  let dataMode = "demo";

  const esc = (value) => window.SU?.escapeHTML ? window.SU.escapeHTML(value) : String(value ?? "");

  function createDemoData() {
    programs = programNames.map((name, index) => ({ id: `demo-p-${index + 1}`, name }));
    groups = [];
    lessons = [];
    programNames.forEach((program, pIndex) => {
      for (let groupIndex = 1; groupIndex <= 2; groupIndex++) {
        const groupId = `demo-g-${pIndex + 1}-${groupIndex}`;
        const groupName = `SU-${String(pIndex + 1).padStart(2, "0")}-${groupIndex}`;
        groups.push({ id: groupId, name: groupName, program_id: programs[pIndex].id });
        subjects[pIndex].forEach((subject, lessonIndex) => {
          const teacher = teachers[teacherIndices[pIndex][lessonIndex]];
          lessons.push({
            id: `demo-${pIndex}-${groupIndex}-${lessonIndex}`,
            group_id: groupId,
            group: groupName,
            program_id: programs[pIndex].id,
            program,
            day: days[lessonIndex],
            lesson_time: ["09:00–10:30", "10:40–12:10", "12:20–13:50"][lessonIndex],
            subject,
            teacher_id: teacher.id,
            teacher: teacher.name,
            teacher_email: teacher.email,
            room: `${101 + pIndex * 3 + lessonIndex}`,
            lesson_type: lessonIndex === 1 ? "Практика" : "Лекция"
          });
        });
      }
    });
  }

  async function loadRemoteData() {
    const { data: sessionData, error: sessionError } = await window.sb.auth.getSession();
    if (sessionError) throw sessionError;
    if (!sessionData.session) return false;

    const [programResult, groupResult, scheduleResult] = await Promise.all([
      window.sb.from("programs").select("id,name").order("name"),
      window.sb.from("student_groups").select("id,name,program_id").order("name"),
      window.sb.from("schedule").select("id,group_id,teacher_id,subject,day,lesson_time,room,lesson_type").order("day")
    ]);
    for (const result of [programResult, groupResult, scheduleResult]) {
      if (result.error) throw result.error;
    }

    const teacherIds = [...new Set((scheduleResult.data || []).map((item) => item.teacher_id))];
    let teacherRows = [];
    if (teacherIds.length) {
      const teacherResult = await window.sb.from("profiles")
        .select("id,full_name,email")
        .in("id", teacherIds);
      if (teacherResult.error) throw teacherResult.error;
      teacherRows = teacherResult.data || [];
    }

    programs = programResult.data || [];
    groups = groupResult.data || [];
    const programMap = new Map(programs.map((item) => [String(item.id), item.name]));
    const groupMap = new Map(groups.map((item) => [String(item.id), item]));
    const teacherMap = new Map(teacherRows.map((item) => [String(item.id), item]));
    lessons = (scheduleResult.data || []).map((item) => {
      const group = groupMap.get(String(item.group_id));
      const teacher = teacherMap.get(String(item.teacher_id));
      return {
        ...item,
        group: group?.name || "Группа",
        program_id: group?.program_id,
        program: programMap.get(String(group?.program_id)) || "Направление не указано",
        teacher: teacher?.full_name || "Преподаватель",
        teacher_email: teacher?.email || ""
      };
    });
    dataMode = "remote";
    return true;
  }

  function renderProgramOptions() {
    const selected = programSelect.value;
    programSelect.innerHTML = '<option value="all">Все направления</option>' +
      programs.map((program) => `<option value="${esc(program.id)}">${esc(program.name)}</option>`).join("");
    if ([...programSelect.options].some((option) => option.value === selected)) programSelect.value = selected;
  }

  function updateGroups() {
    const selectedProgram = programSelect.value;
    const previousGroup = groupSelect.value;
    const filtered = selectedProgram === "all" ? groups : groups.filter((group) => String(group.program_id) === selectedProgram);
    groupSelect.innerHTML = '<option value="all">Все группы</option>' +
      filtered.map((group) => `<option value="${esc(group.id)}">${esc(group.name)}</option>`).join("");
    if (filtered.some((group) => String(group.id) === previousGroup)) groupSelect.value = previousGroup;
    renderSchedule();
  }

  function renderDays() {
    daysContainer.innerHTML = days.map((day) => `
      <button type="button" class="btn ${day === selectedDay ? "btn-primary" : "btn-outline-primary"}" data-day="${esc(day)}">
        ${esc(day)}
      </button>`).join("");
  }

  function renderSchedule() {
    const selectedProgram = programSelect.value;
    const selectedGroup = groupSelect.value;
    const filtered = lessons.filter((lesson) =>
      (selectedProgram === "all" || String(lesson.program_id) === selectedProgram) &&
      (selectedGroup === "all" || String(lesson.group_id) === selectedGroup) &&
      lesson.day === selectedDay
    );

    const banner = dataMode === "demo"
      ? '<div class="alert alert-warning py-2">Показаны демонстрационные занятия. Фактическое расписание появится после добавления пар администратором.</div>'
      : '<div class="alert alert-success py-2">Данные загружены из Supabase.</div>';

    if (!filtered.length) {
      resultContainer.innerHTML = `${banner}<div class="empty-state">На выбранный день занятий не найдено.</div>`;
      return;
    }

    resultContainer.innerHTML = `${banner}<div class="table-responsive"><table class="table align-middle">
      <thead><tr><th>Время</th><th>Дисциплина</th><th>Тип</th><th>Аудитория</th><th>Группа</th><th>Преподаватель</th></tr></thead>
      <tbody>${filtered.map((lesson) => `
        <tr>
          <td class="text-nowrap">${esc(lesson.lesson_time)}</td>
          <td><button type="button" class="btn btn-link p-0 text-start" data-lesson="${esc(lesson.id)}">${esc(lesson.subject)}</button></td>
          <td>${esc(lesson.lesson_type || "Лекция")}</td><td>${esc(lesson.room)}</td><td>${esc(lesson.group)}</td>
          <td><button type="button" class="btn btn-link p-0 text-start" data-teacher="${esc(lesson.teacher_id)}">${esc(lesson.teacher)}</button></td>
        </tr>`).join("")}</tbody></table></div>`;
  }

  daysContainer.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest("[data-day]");
    if (!button) return;
    selectedDay = button.dataset.day;
    renderDays();
    renderSchedule();
  });
  programSelect.addEventListener("change", updateGroups);
  groupSelect.addEventListener("change", renderSchedule);

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const teacherButton = target.closest("[data-teacher]");
    const lessonButton = target.closest("[data-lesson]");
    if (teacherButton) {
      const teacher = lessons.find((item) => String(item.teacher_id) === teacherButton.dataset.teacher);
      if (!teacher) return;
      document.getElementById("teacherModalBody").innerHTML = `
        <h5>${esc(teacher.teacher)}</h5><p>Дисциплина: ${esc(teacher.subject)}</p>
        <p>Email: ${esc(teacher.teacher_email || "Не указан")}</p>`;
      window.bootstrap?.Modal.getOrCreateInstance(document.getElementById("teacherModal"))?.show();
    }
    if (lessonButton) {
      const lesson = lessons.find((item) => String(item.id) === lessonButton.dataset.lesson);
      if (!lesson) return;
      document.getElementById("lessonModalBody").innerHTML = `
        <p><strong>Дисциплина:</strong> ${esc(lesson.subject)}</p>
        <p><strong>Программа:</strong> ${esc(lesson.program)}</p><p><strong>Группа:</strong> ${esc(lesson.group)}</p>
        <p><strong>День:</strong> ${esc(lesson.day)}</p><p><strong>Время:</strong> ${esc(lesson.lesson_time)}</p>
        <p><strong>Преподаватель:</strong> ${esc(lesson.teacher)}</p><p><strong>Аудитория:</strong> ${esc(lesson.room)}</p>
        <p><strong>Тип занятия:</strong> ${esc(lesson.lesson_type || "Лекция")}</p>`;
      window.bootstrap?.Modal.getOrCreateInstance(document.getElementById("lessonModal"))?.show();
    }
  });

  async function initialize() {
    resultContainer.innerHTML = '<div class="alert alert-info">Загружаем расписание...</div>';
    try {
      if (window.sb) {
        const remoteLoaded = await loadRemoteData();
        if (!remoteLoaded) {
          createDemoData();
          dataMode = "demo";
        }
      } else {
        createDemoData();
      }
    } catch (error) {
      console.warn("Schedule data fallback:", error);
      createDemoData();
      dataMode = "demo";
    }
    renderProgramOptions();
    updateGroups();
    renderDays();
  }

  document.addEventListener("DOMContentLoaded", initialize);
})();
