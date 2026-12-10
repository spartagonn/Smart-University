// Smart University — каталог, LocalStorage, поиск, фильтры, сортировка, REST API.
(() => {
  const STORAGE_KEY = "su_programs_v2";
  const FAVORITES_KEY = "su_favorites_v1";
  const THEME_KEY = "su_theme_v1";
  const facultyNames = {
    it: "IT и инженерия",
    economy: "Экономика и бизнес",
    law: "Право",
    education: "Педагогика и гуманитарные науки"
  };

  const initialPrograms = [
    { id: 1, name: "Информационные системы и технологии", faculty: "it", price: 850000, description: "Разработка информационных систем, баз данных и цифровых сервисов." },
    { id: 2, name: "Программная инженерия", faculty: "it", price: 950000, description: "Проектирование, разработка и тестирование программного обеспечения." },
    { id: 3, name: "Кибербезопасность", faculty: "it", price: 900000, description: "Защита информационных систем, сетей и цифровых данных." },
    { id: 4, name: "Компьютерные сети", faculty: "it", price: 820000, description: "Построение, настройка и администрирование компьютерных сетей." },
    { id: 5, name: "Цифровая экономика", faculty: "economy", price: 800000, description: "Экономические процессы и цифровые технологии в бизнесе." },
    { id: 6, name: "Менеджмент", faculty: "economy", price: 780000, description: "Управление организациями, командами и проектами." },
    { id: 7, name: "Финансы и кредит", faculty: "economy", price: 810000, description: "Финансовый анализ, банковское дело и управление капиталом." },
    { id: 8, name: "Маркетинг", faculty: "economy", price: 790000, description: "Исследование рынка, продвижение и коммуникации бренда." },
    { id: 9, name: "Юриспруденция", faculty: "law", price: 830000, description: "Изучение правовых систем, законодательства и юридической практики." },
    { id: 10, name: "Международное право", faculty: "law", price: 860000, description: "Правовое регулирование международных отношений." },
    { id: 11, name: "Педагогика и психология", faculty: "education", price: 750000, description: "Психология обучения, воспитание и образовательные методики." },
    { id: 12, name: "Иностранные языки", faculty: "education", price: 760000, description: "Изучение иностранных языков и методики преподавания." }
  ];

  const teachers = [
    { name: "Александр Садыков", subject: "Интернет-программирование", faculty: "IT и инженерия", email: "a.sadykov@university.example" },
    { name: "Мария Алиева", subject: "Базы данных", faculty: "IT и инженерия", email: "m.alieva@university.example" },
    { name: "Ерлан Нуртаев", subject: "Компьютерные сети", faculty: "IT и инженерия", email: "e.nurtaev@university.example" },
    { name: "Динара Касымова", subject: "Web-дизайн", faculty: "IT и инженерия", email: "d.kassymova@university.example" },
    { name: "Лейла Омарова", subject: "Английский язык", faculty: "Педагогика", email: "l.omarova@university.example" },
    { name: "Нурлан Беков", subject: "Экономика", faculty: "Экономика и бизнес", email: "n.bekov@university.example" },
    { name: "Айжан Толеуова", subject: "Юриспруденция", faculty: "Право", email: "a.toleuova@university.example" },
    { name: "Руслан Иманов", subject: "Менеджмент", faculty: "Экономика и бизнес", email: "r.imanov@university.example" }
  ];

  const localNews = [
    { title: "Открыта регистрация на студенческую научную конференцию", date: "12 ноября 2026", text: "Студенты могут представить исследовательские проекты и выступить в тематических секциях." },
    { title: "Обновлено расписание консультаций", date: "8 ноября 2026", text: "В личном кабинете доступна информация о консультациях преподавателей." },
    { title: "Неделя цифровых технологий", date: "2 ноября 2026", text: "В университете запланированы мастер-классы по разработке и информационной безопасности." }
  ];

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      console.warn("LocalStorage read error:", error);
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error("LocalStorage write error:", error);
      notify("Не удалось сохранить изменения в LocalStorage.", "danger");
      return false;
    }
  }

  function getPrograms() {
    const stored = readStorage(STORAGE_KEY, null);
    if (Array.isArray(stored)) return stored;
    saveStorage(STORAGE_KEY, initialPrograms);
    return [...initialPrograms];
  }

  function notify(message, type = "success") {
    const area = document.getElementById("toastArea");
    if (!area) {
      console.info(message);
      return;
    }
    const item = document.createElement("div");
    item.className = `alert alert-${type} shadow`;
    item.setAttribute("role", "status");
    item.textContent = message;
    area.append(item);
    window.setTimeout(() => item.remove(), 3500);
  }

  function renderPrograms(items = getPrograms()) {
    const container = document.getElementById("catalogContainer");
    if (!container) return;
    const count = document.getElementById("programCount");
    if (count) count.textContent = `Найдено программ: ${items.length}`;
    if (!items.length) {
      container.innerHTML = '<div class="col-12"><div class="empty-state surface">По вашему запросу ничего не найдено.</div></div>';
      return;
    }
    const favorites = readStorage(FAVORITES_KEY, []);
    container.innerHTML = items.map((item) =>
      `<div class="col-md-6 col-xl-4">${window.SUComponents.programCard(item, facultyNames[item.faculty] || "Другое", favorites.includes(String(item.id)))}</div>`
    ).join("");
  }

  function applyProgramFilters() {
    const q = (document.getElementById("searchInput")?.value || "").trim().toLocaleLowerCase("ru");
    const faculty = document.getElementById("facultyFilter")?.value || "all";
    const sort = document.getElementById("sortSelect")?.value || "default";
    const favoriteFilter = document.getElementById("favoritesFilter")?.value || "all";
    const favorites = readStorage(FAVORITES_KEY, []);
    const items = getPrograms().filter((program) =>
      `${program.name} ${program.description}`.toLocaleLowerCase("ru").includes(q) &&
      (faculty === "all" || program.faculty === faculty) &&
      (favoriteFilter !== "only" || favorites.includes(String(program.id)))
    );
    if (sort === "az") items.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    if (sort === "za") items.sort((a, b) => b.name.localeCompare(a.name, "ru"));
    if (sort === "priceAsc") items.sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "priceDesc") items.sort((a, b) => Number(b.price) - Number(a.price));
    renderPrograms(items);
  }

  function setupPrograms() {
    const container = document.getElementById("catalogContainer");
    if (!container) return;
    ["searchInput", "facultyFilter", "sortSelect", "favoritesFilter"].forEach((id) => {
      const element = document.getElementById(id);
      element?.addEventListener(id === "searchInput" ? "input" : "change", applyProgramFilters);
    });

    const modalElement = document.getElementById("programModal");
    const modal = modalElement && window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(modalElement) : null;
    const form = document.getElementById("programForm");
    const get = (id) => document.getElementById(id);

    get("addProgramBtn")?.addEventListener("click", () => {
      form?.reset();
      get("programId").value = "";
      get("programModalTitle").textContent = "Новая программа";
      modal?.show();
    });

    container.addEventListener("click", (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const favoriteButton = target.closest("[data-favorite]");
      const editButton = target.closest("[data-edit]");
      const deleteButton = target.closest("[data-delete]");
      const items = getPrograms();

      if (favoriteButton) {
        const id = String(favoriteButton.dataset.favorite);
        const favorites = readStorage(FAVORITES_KEY, []);
        const updated = favorites.includes(id) ? favorites.filter((value) => value !== id) : [...favorites, id];
        saveStorage(FAVORITES_KEY, updated);
        applyProgramFilters();
        notify(updated.includes(id) ? "Добавлено в избранное." : "Удалено из избранного.");
        return;
      }

      if (editButton) {
        const item = items.find((program) => String(program.id) === editButton.dataset.edit);
        if (!item) return;
        get("programId").value = String(item.id);
        get("programName").value = item.name;
        get("programFaculty").value = item.faculty;
        get("programPrice").value = String(item.price);
        get("programDescription").value = item.description;
        get("programModalTitle").textContent = "Редактировать программу";
        modal?.show();
      }

      if (deleteButton) {
        const id = deleteButton.dataset.delete;
        if (!window.confirm("Удалить эту образовательную программу?")) return;
        saveStorage(STORAGE_KEY, items.filter((program) => String(program.id) !== id));
        applyProgramFilters();
        notify("Программа удалена.");
      }
    });

    form?.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const idValue = get("programId").value;
      const id = idValue ? Number(idValue) : Date.now();
      const item = {
        id,
        name: get("programName").value.trim(),
        faculty: get("programFaculty").value,
        price: Number(get("programPrice").value),
        description: get("programDescription").value.trim()
      };
      if (!item.name || !item.description || !Number.isFinite(item.price) || item.price < 0) {
        notify("Проверьте название, описание и стоимость.", "danger");
        return;
      }
      let items = getPrograms();
      if (idValue) items = items.map((program) => program.id === id ? item : program);
      else items.push(item);
      if (!saveStorage(STORAGE_KEY, items)) return;
      modal?.hide();
      applyProgramFilters();
      notify(idValue ? "Изменения сохранены." : "Программа добавлена.");
    });

    renderPrograms();
  }

  async function renderTeachers() {
    const container = document.getElementById("teacherList");
    if (!container) return;

    if (!window.sb) {
      container.innerHTML = teachers.map((teacher) =>
        `<div class="col-sm-6 col-lg-3">${window.SUComponents.teacherCard(teacher)}</div>`
      ).join("");
      return;
    }

    container.innerHTML = '<div class="col-12 text-center py-4">Загрузка преподавателей из базы данных...</div>';

    try {
      // 1. Загружаем всех преподавателей из Supabase
      const { data: dbTeachers, error: tErr } = await window.sb
        .from("profiles")
        .select("id, full_name, email, age, degree, phone, office, department, bio")
        .eq("role", "teacher")
        .order("full_name");

      if (tErr) throw tErr;

      if (!dbTeachers || !dbTeachers.length) {
        container.innerHTML = '<div class="col-12"><div class="alert alert-info">В базе данных пока нет зарегистрированных преподавателей.</div></div>';
        return;
      }

      // 2. Подтягиваем предметы каждого преподавателя из таблицы schedule
      const { data: schedRows } = await window.sb
        .from("schedule")
        .select("teacher_id, subject");

      const subjectsByTeacher = new Map();
      (schedRows || []).forEach((row) => {
        const key = String(row.teacher_id);
        if (!subjectsByTeacher.has(key)) subjectsByTeacher.set(key, new Set());
        if (row.subject) subjectsByTeacher.get(key).add(row.subject);
      });

      const enrichedTeachers = dbTeachers.map((t) => {
        const subjList = Array.from(subjectsByTeacher.get(String(t.id)) || []);
        return {
          ...t,
          subjects: subjList.length ? subjList.join(", ") : "Предметы уточняются"
        };
      });

      // 3. Отрисовываем кликабельные карточки
      container.innerHTML = enrichedTeachers.map((t, index) => {
        const initials = (t.full_name || "ПР")
          .split(" ")
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join("");

        return `
          <div class="col-sm-6 col-lg-3">
            <article class="card h-100 teacher-card" style="cursor: pointer;" data-teacher-index="${index}">
              <div class="card-body d-flex flex-column">
                <div class="d-flex align-items-center gap-3 mb-3">
                  <div class="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold" style="width:48px;height:48px;flex-shrink:0;">
                    ${initials}
                  </div>
                  <div>
                    <h5 class="card-title mb-1">${t.full_name}</h5>
                    <span class="badge text-bg-secondary">${t.degree || "Преподаватель"}</span>
                  </div>
                </div>
                <p class="small mb-2"><strong>Предметы:</strong> ${t.subjects}</p>
                ${t.department ? `<p class="small text-muted mb-2">${t.department}</p>` : ""}
                <div class="mt-auto pt-2 border-top small text-primary">
                  Нажмите для подробной информации →
                </div>
              </div>
            </article>
          </div>
        `;
      }).join("");

      // 4. Открываем полную анкету при клике на карточку
      const modalEl = document.getElementById("teacherProfileModal");
      const modal = modalEl && window.bootstrap ? window.bootstrap.Modal.getOrCreateInstance(modalEl) : null;

      container.addEventListener("click", (event) => {
        const card = event.target.closest("[data-teacher-index]");
        if (!card || !modal) return;
        const t = enrichedTeachers[Number(card.dataset.teacherIndex)];
        if (!t) return;

        document.getElementById("tmFullName").textContent = t.full_name;
        document.getElementById("tmBody").innerHTML = `
          <ul class="list-group list-group-flush">
            <li class="list-group-item"><strong>Учёная степень / звание:</strong> ${t.degree || "Не указано"}</li>
            <li class="list-group-item"><strong>Возраст:</strong> ${t.age ? t.age + " лет" : "Не указан"}</li>
            <li class="list-group-item"><strong>Кафедра / факультет:</strong> ${t.department || "Не указана"}</li>
            <li class="list-group-item"><strong>Ведёт предметы:</strong> ${t.subjects}</li>
            <li class="list-group-item"><strong>Кабинет:</strong> ${t.office || "Не указан"}</li>
            <li class="list-group-item"><strong>Телефон:</strong> ${t.phone || "Не указан"}</li>
            <li class="list-group-item"><strong>Email:</strong> <a href="mailto:${t.email}">${t.email}</a></li>
            ${t.bio ? `<li class="list-group-item"><strong>О преподавателе:</strong><br>${t.bio}</li>` : ""}
          </ul>
        `;
        modal.show();
      });
    } catch (error) {
      console.error("Ошибка загрузки преподавателей:", error);
      container.innerHTML = `<div class="col-12"><div class="alert alert-danger">Ошибка загрузки: ${error.message}</div></div>`;
    }
  }


    let loadedNewsItems = [];
  let currentNewsIdx = 0;

  function ensureNewsReaderModal() {
    if (document.getElementById("newsReaderModal")) return;
    document.body.insertAdjacentHTML("beforeend", `
      <div class="modal fade" id="newsReaderModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">
          <div class="modal-content" id="newsSwipeArea" style="touch-action: pan-y; user-select: none;">
            <div class="modal-header">
              <div>
                <span class="badge text-bg-primary me-2" id="nrBadge">Новость</span>
                <small class="text-muted" id="nrCounter">1 / 1</small>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Закрыть"></button>
            </div>
            <div class="modal-body">
              <h4 class="mb-3" id="nrTitle"></h4>
              <p class="fs-6 lh-base mb-3" id="nrFullText" style="white-space: pre-line;"></p>
              <div class="small text-muted border-top pt-2">
                💡 Подсказка: свайпайте влево/вправо или используйте кнопки и стрелки клавиатуры ← → для перелистывания.
              </div>
            </div>
            <div class="modal-footer justify-content-between">
              <button type="button" class="btn btn-outline-secondary" id="nrPrevBtn">← Предыдущая</button>
              <button type="button" class="btn btn-primary" id="nrNextBtn">Следующая →</button>
            </div>
          </div>
        </div>
      </div>
    `);

    const renderModalNews = (idx) => {
      if (!loadedNewsItems.length) return;
      currentNewsIdx = (idx + loadedNewsItems.length) % loadedNewsItems.length;
      const item = loadedNewsItems[currentNewsIdx];
      document.getElementById("nrBadge").textContent = item.date || item.badge || "Новость";
      document.getElementById("nrCounter").textContent = `${currentNewsIdx + 1} из ${loadedNewsItems.length}`;
      document.getElementById("nrTitle").textContent = item.title;
      document.getElementById("nrFullText").textContent = item.fullText || item.text;
    };

    window.openNewsReader = (index) => {
      ensureNewsReaderModal();
      renderModalNews(index);
      const el = document.getElementById("newsReaderModal");
      window.bootstrap?.Modal.getOrCreateInstance(el).show();
    };

    document.getElementById("nrPrevBtn").addEventListener("click", () => renderModalNews(currentNewsIdx - 1));
    document.getElementById("nrNextBtn").addEventListener("click", () => renderModalNews(currentNewsIdx + 1));

    // Свайп влево / вправо (сенсорный экран и мышь)
    const swipeArea = document.getElementById("newsSwipeArea");
    let startX = 0;
    swipeArea.addEventListener("touchstart", (e) => { startX = e.changedTouches[0].clientX; }, { passive: true });
    swipeArea.addEventListener("touchend", (e) => {
      const diff = e.changedTouches[0].clientX - startX;
      if (Math.abs(diff) > 45) renderModalNews(diff < 0 ? currentNewsIdx + 1 : currentNewsIdx - 1);
    });
    swipeArea.addEventListener("mousedown", (e) => { startX = e.clientX; });
    swipeArea.addEventListener("mouseup", (e) => {
      const diff = e.clientX - startX;
      if (Math.abs(diff) > 60) renderModalNews(diff < 0 ? currentNewsIdx + 1 : currentNewsIdx - 1);
    });

    // Стрелки клавиатуры ← → при открытом окне
    document.addEventListener("keydown", (e) => {
      const modalEl = document.getElementById("newsReaderModal");
      if (!modalEl || !modalEl.classList.contains("show")) return;
      if (e.key === "ArrowLeft") renderModalNews(currentNewsIdx - 1);
      if (e.key === "ArrowRight") renderModalNews(currentNewsIdx + 1);
    });
  }

  
async function loadNews() {
    const target = document.getElementById("newsList") ||
                   document.getElementById("homeNews");

    if (!target) return;

    // =====================================
    // 23 НОВОСТИ SMART UNIVERSITY
    // =====================================

    loadedNewsItems = [
        {
            title: "Открыта регистрация на студенческую научную конференцию",
            date: "12 ноября 2026",
            text: "Студенты могут представить исследовательские проекты и выступить в тематических секциях.",
            fullText: `Открыта регистрация на ежегодную студенческую научно-практическую конференцию Smart University 2026.

Участники могут подать тезисы и выступить с докладами по четырём ключевым секциям: искусственный интеллект и программная инженерия, кибербезопасность, цифровая экономика, а также современное право и педагогика.

Лучшие работы будут опубликованы в электронном сборнике университета, а победители получат дополнительные баллы к рейтингу и гранты на развитие стартап-проектов.`
        },
        {
            title: "Обновлено расписание консультаций",
            date: "8 ноября 2026",
            text: "В личном кабинете доступна информация о консультациях преподавателей.",
            fullText: `Учебный отдел обновил график еженедельных очных и онлайн-консультаций преподавательского состава.

Теперь каждый студент может открыть раздел «Преподаватели» или нажать на имя лектора прямо в расписании, чтобы узнать номер его кабинета, кафедру, корпоративную почту и часы приёма.

Рекомендуем заранее согласовывать тему консультации по электронной почте перед посещением кафедры.`
        },
        {
            title: "Неделя цифровых технологий",
            date: "2 ноября 2026",
            text: "В университете запланированы мастер-классы по разработке и информационной безопасности.",
            fullText: `С 16 по 21 ноября в главном корпусе Smart University пройдёт Неделя цифровых технологий.

В программе: открытые воркшопы от практикующих разработчиков по архитектуре веб-приложений, проектированию облачных баз данных на PostgreSQL и Supabase, тестированию на проникновение и UX/UI-дизайну.

Вход для всех студентов и преподавателей свободный при наличии студенческого пропуска.`
        },
        {
            title: "Студенты представили новые IT-проекты",
            date: "30 октября 2026",
            text: "Команды студентов продемонстрировали собственные веб-приложения и цифровые сервисы.",
            fullText: `В Smart University состоялась выставка студенческих IT-проектов.

Участники представили информационные системы, мобильные приложения, веб-платформы и проекты с использованием искусственного интеллекта.

Экспертная комиссия оценила практическую пользу, качество реализации и оригинальность представленных решений. Лучшие команды получили возможность доработать проекты совместно с наставниками.`
        },
        {
            title: "Началась подготовка к зимней экзаменационной сессии",
            date: "27 октября 2026",
            text: "Учебный отдел опубликовал рекомендации для студентов перед экзаменами.",
            fullText: `В университете началась подготовка к зимней экзаменационной сессии.

Студентам рекомендуется заранее проверить академические задолженности, посещаемость занятий и допуск к экзаменам.

Расписание экзаменов будет опубликовано в личном кабинете. Преподаватели также проведут дополнительные консультации по сложным дисциплинам.`
        },
        {
            title: "Университет объявляет конкурс стартап-проектов",
            date: "24 октября 2026",
            text: "Студенты могут представить бизнес-идеи и получить поддержку для их реализации.",
            fullText: `Smart University объявляет конкурс студенческих стартап-проектов.

К участию приглашаются студенты всех факультетов. Принимаются проекты в сфере информационных технологий, образования, финансов, медицины и социальных инноваций.

Победители смогут получить наставническую поддержку, помощь в разработке бизнес-модели и возможность представить свои проекты потенциальным инвесторам.`
        },
        {
            title: "В университете прошёл день открытых дверей",
            date: "20 октября 2026",
            text: "Абитуриенты познакомились с факультетами, преподавателями и образовательными программами.",
            fullText: `В Smart University состоялся день открытых дверей.

Будущие абитуриенты и их родители посетили учебные аудитории, лаборатории и библиотеку университета.

Представители факультетов рассказали о направлениях подготовки, правилах поступления, студенческой жизни и возможностях академической мобильности.`
        },
        {
            title: "Запущена новая электронная библиотека",
            date: "17 октября 2026",
            text: "Студенты получили доступ к дополнительным учебным материалам в цифровом формате.",
            fullText: `Университет расширил возможности электронного обучения и запустил обновлённую цифровую библиотеку.

В каталоге доступны учебники, научные публикации, методические пособия и дополнительные материалы по образовательным программам.

Студенты могут пользоваться библиотекой через университетский портал.`
        },
        {
            title: "Команда университета победила в хакатоне",
            date: "14 октября 2026",
            text: "Студенты факультета информационных технологий заняли призовое место на соревновании разработчиков.",
            fullText: `Команда Smart University успешно выступила на межвузовском хакатоне.

За ограниченное время участники разработали прототип цифрового сервиса для решения актуальной социальной проблемы.

Жюри отметило качество программной реализации, командную работу и потенциал дальнейшего развития проекта.`
        },
        {
            title: "Новые возможности академической мобильности",
            date: "11 октября 2026",
            text: "Университет расширяет программы международного студенческого обмена.",
            fullText: `Smart University продолжает развивать международное сотрудничество.

Студентам предлагаются программы академической мобильности, позволяющие пройти обучение в зарубежных университетах-партнёрах.

Для участия необходимо соответствовать академическим требованиям, подготовить необходимые документы и пройти конкурсный отбор.`
        },
        {
            title: "Проведён семинар по кибербезопасности",
            date: "8 октября 2026",
            text: "Эксперты рассказали студентам о современных угрозах информационной безопасности.",
            fullText: `На факультете информационных технологий состоялся образовательный семинар по кибербезопасности.

Участники рассмотрели вопросы защиты персональных данных, безопасности компьютерных сетей, фишинговых атак и методов обнаружения подозрительной активности.

В завершение мероприятия студенты приняли участие в практическом разборе ситуационных задач.`
        },
        {
            title: "Обновлены учебные лаборатории",
            date: "5 октября 2026",
            text: "В университете модернизировали оборудование для практических занятий.",
            fullText: `В Smart University продолжается модернизация учебной инфраструктуры.

Обновлённые лаборатории оснащены современными компьютерами и оборудованием для изучения сетевых технологий, программирования и информационной безопасности.

Это позволит студентам выполнять практические задания и работать над собственными проектами в комфортных условиях.`
        },
        {
            title: "День преподавателя отметили в университете",
            date: "1 октября 2026",
            text: "Студенты поздравили преподавателей и организовали праздничную программу.",
            fullText: `В университете состоялось праздничное мероприятие, посвящённое Дню учителя.

Студенты подготовили концертную программу, творческие выступления и поздравления для преподавательского состава.

Руководство университета поблагодарило преподавателей за профессионализм, вклад в образование и развитие молодых специалистов.`
        },
        {
            title: "Студенческий совет объявил набор участников",
            date: "27 сентября 2026",
            text: "Активные студенты могут присоединиться к организации университетских мероприятий.",
            fullText: `Студенческий совет Smart University объявляет набор новых участников.

Приглашаются студенты, заинтересованные в организации мероприятий, развитии студенческих инициатив, волонтёрстве и работе над университетскими проектами.

Участники смогут развить лидерские навыки, получить опыт командной работы и внести вклад в жизнь университета.`
        },
        {
            title: "Состоялась олимпиада по программированию",
            date: "23 сентября 2026",
            text: "Участники проверили знания алгоритмов, структур данных и языков программирования.",
            fullText: `На факультете информационных технологий прошла студенческая олимпиада по программированию.

Участникам предстояло решить задачи разной сложности, используя алгоритмическое мышление и навыки написания программного кода.

Победители получили дипломы и возможность представлять университет на следующих соревнованиях.`
        },
        {
            title: "Университет расширяет сотрудничество с IT-компаниями",
            date: "19 сентября 2026",
            text: "Новые партнёрства помогут студентам проходить практику и стажировки.",
            fullText: `Smart University развивает сотрудничество с представителями IT-индустрии.

Основная цель партнёрства — предоставить студентам больше возможностей для прохождения производственной практики, стажировок и участия в реальных проектах.

Также планируется проведение совместных лекций и мастер-классов от специалистов отрасли.`
        },
        {
            title: "Открыта регистрация на спортивные соревнования",
            date: "15 сентября 2026",
            text: "Студенты приглашаются принять участие в университетском спортивном турнире.",
            fullText: `Спортивный клуб Smart University объявляет регистрацию на осенний турнир.

В программе соревнований предусмотрены командные и индивидуальные дисциплины.

К участию приглашаются студенты всех факультетов. Цель мероприятия — популяризация здорового образа жизни и укрепление студенческого сообщества.`
        },
        {
            title: "Начался новый учебный год",
            date: "1 сентября 2026",
            text: "Smart University приветствует студентов и преподавателей с началом учебного года.",
            fullText: `В Smart University состоялось торжественное открытие нового учебного года.

Первокурсники познакомились с университетом, преподавателями, учебными корпусами и основными возможностями информационного портала.

Руководство университета пожелало студентам успехов в обучении, новых достижений и интересных проектов.`
        },
        {
            title: "Запущена система электронного расписания",
            date: "25 августа 2026",
            text: "Теперь студенты могут просматривать расписание занятий через интернет.",
            fullText: `Университет внедрил обновлённую систему электронного расписания.

В личном кабинете студенты могут просматривать учебные пары, аудитории, информацию о преподавателях и изменения в расписании.

Система предназначена для упрощения доступа к учебной информации и повышения удобства образовательного процесса.`
        },
        {
            title: "Преподаватели прошли обучение цифровым технологиям",
            date: "18 августа 2026",
            text: "Педагогический состав освоил новые инструменты цифрового обучения.",
            fullText: `В Smart University состоялась программа повышения квалификации преподавателей.

Участники изучили возможности цифровых образовательных платформ, интерактивных инструментов и современных методов организации дистанционного обучения.

Полученные знания будут применяться в учебном процессе.`
        },
        {
            title: "Объявлены результаты летней практики",
            date: "10 августа 2026",
            text: "Студенты завершили производственную практику и представили результаты своей работы.",
            fullText: `В университете завершилась летняя производственная практика.

Студенты представили отчёты о выполненных заданиях, приобретённых профессиональных навыках и результатах работы в организациях.

Руководители практики оценили выполнение индивидуальных заданий и дали рекомендации по дальнейшему профессиональному развитию.`
        },
        {
            title: "Университет приглашает к участию в волонтёрской программе",
            date: "3 августа 2026",
            text: "Студенты могут принять участие в социальных и образовательных инициативах.",
            fullText: `Smart University приглашает студентов присоединиться к волонтёрской программе.

Участники смогут помогать в организации образовательных мероприятий, социальных акций и благотворительных инициатив.

Волонтёрская деятельность поможет получить практический опыт, развить коммуникационные навыки и познакомиться с новыми людьми.`
        },
        {
            title: "Опубликован академический календарь",
            date: "27 июля 2026",
            text: "Студенты могут ознакомиться с основными датами учебного года.",
            fullText: `Учебный отдел опубликовал академический календарь Smart University.

В календаре указаны периоды обучения, промежуточной аттестации, экзаменационных сессий, каникул и производственной практики.

Рекомендуем студентам заранее ознакомиться с основными датами и планировать учебную нагрузку.`
        },
        {
            title: "Smart University развивает цифровую образовательную среду",
            date: "20 июля 2026",
            text: "Университет продолжает совершенствовать электронные сервисы для студентов.",
            fullText: `Smart University продолжает работу над развитием цифровой образовательной среды.

В планах университета — совершенствование личного кабинета, электронного расписания, системы новостей, каталога преподавателей и образовательных программ.

Основная задача — объединить важные учебные сервисы в единой информационной системе, доступной студентам и преподавателям.`
        }
    ];

    // =====================================
    // ВСПОМОГАТЕЛЬНЫЕ ФУНКЦИИ
    // =====================================

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    let currentNewsIndex = 0;

    // =====================================
    // СОЗДАНИЕ ОКНА ЧТЕНИЯ НОВОСТЕЙ
    // =====================================

    let readerModal = document.getElementById("newsReaderModal");

    if (!readerModal) {
        document.body.insertAdjacentHTML("beforeend", `
            <div class="modal fade" id="newsReaderModal"
                 tabindex="-1" aria-hidden="true">

                <div class="modal-dialog modal-lg modal-dialog-centered modal-dialog-scrollable">

                    <div class="modal-content">

                        <div class="modal-header">
                            <div>
                                <span class="tag" id="newsReaderDate">Новость</span>
                                <div class="small text-muted mt-2" id="newsReaderCounter">
                                    1 из 23
                                </div>
                            </div>

                            <button type="button" class="btn-close"
                                    data-bs-dismiss="modal"
                                    aria-label="Закрыть"></button>
                        </div>

                        <div class="modal-body p-4" id="newsReaderBody"></div>

                        <div class="modal-footer justify-content-between">

                            <button type="button"
                                    class="btn btn-outline-primary"
                                    id="newsPrevBtn"
                                    aria-label="Предыдущая новость">
                                ← Назад
                            </button>

                            <button type="button"
                                    class="btn btn-primary"
                                    id="newsNextBtn"
                                    aria-label="Следующая новость">
                                Далее →
                            </button>

                        </div>
                    </div>
                </div>
            </div>
        `);

        readerModal = document.getElementById("newsReaderModal");
    }

    const newsModal = bootstrap.Modal.getOrCreateInstance(readerModal);

    // =====================================
    // ОТОБРАЖЕНИЕ ОТДЕЛЬНОЙ НОВОСТИ
    // =====================================

    function renderNewsReader(index) {
        currentNewsIndex =
            (index + loadedNewsItems.length) % loadedNewsItems.length;

        const item = loadedNewsItems[currentNewsIndex];

        document.getElementById("newsReaderDate").textContent =
            item.date || "Новость";

        document.getElementById("newsReaderCounter").textContent =
            `${currentNewsIndex + 1} из ${loadedNewsItems.length}`;

        document.getElementById("newsReaderBody").innerHTML = `
            <h3 class="mb-3">${escapeHTML(item.title)}</h3>

            <p class="text-muted small mb-4">
                ${escapeHTML(item.date || "")}
            </p>

            <p class="mb-4" style="white-space: pre-line; line-height: 1.8;">
                ${escapeHTML(item.fullText || item.text || "")}
            </p>

            <div class="border-top pt-3 mt-4 small text-muted">
                Smart University | Информационный портал университета
            </div>
        `;

        document.getElementById("newsReaderBody").scrollTop = 0;

        document.getElementById("newsPrevBtn").disabled =
            loadedNewsItems.length < 2;

        document.getElementById("newsNextBtn").disabled =
            loadedNewsItems.length < 2;
    }

    // =====================================
    // ОТКРЫТИЕ НОВОСТИ
    // =====================================

    window.openNewsReader = function(index) {
        renderNewsReader(index);
        newsModal.show();
    };

    // =====================================
    // БОКОВЫЕ СТРЕЛКИ
    // =====================================

    document.getElementById("newsPrevBtn").onclick = () => {
        renderNewsReader(currentNewsIndex - 1);
    };

    document.getElementById("newsNextBtn").onclick = () => {
        renderNewsReader(currentNewsIndex + 1);
    };

    // =====================================
    // СТРЕЛКИ КЛАВИАТУРЫ
    // =====================================

    readerModal.addEventListener("keydown", event => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            renderNewsReader(currentNewsIndex - 1);
        }

        if (event.key === "ArrowRight") {
            event.preventDefault();
            renderNewsReader(currentNewsIndex + 1);
        }
    });

    // =====================================
    // ОТОБРАЖЕНИЕ КАРТОЧЕК НОВОСТЕЙ
    // =====================================

    function renderNewsGrid() {
        target.innerHTML = loadedNewsItems.map((item, index) => `
            <div class="col-md-4 col-sm-6">

                <article
                    class="content-card h-100 d-flex flex-column"
                    style="cursor:pointer;"
                    data-news-idx="${index}"
                    tabindex="0"
                    role="button"
                    aria-label="Читать новость: ${escapeHTML(item.title)}">

                    <div class="mb-2">
                        <span class="tag">
                            ${escapeHTML(item.date || "Новость")}
                        </span>
                    </div>

                    <h5 class="mb-2">
                        ${escapeHTML(item.title)}
                    </h5>

                    <p class="muted mb-3">
                        ${escapeHTML(item.text)}
                    </p>

                    <div class="mt-auto pt-2 border-top small text-primary">
                        Читать полностью →
                    </div>

                </article>

            </div>
        `).join("");
    }

    // =====================================
    // ОБРАБОТКА КЛИКОВ ПО КАРТОЧКАМ
    // =====================================

    target.onclick = event => {
        const card = event.target.closest("[data-news-idx]");

        if (!card || !target.contains(card)) return;

        window.openNewsReader(Number(card.dataset.newsIdx));
    };

    target.onkeydown = event => {
        if (event.key !== "Enter" && event.key !== " ") return;

        const card = event.target.closest("[data-news-idx]");

        if (!card || !target.contains(card)) return;

        event.preventDefault();

        window.openNewsReader(Number(card.dataset.newsIdx));
    };

    // =====================================
    // СТАТУС НОВОСТЕЙ
    // =====================================

    renderNewsGrid();

    const status = document.getElementById("apiStatus");

    if (status) {
        status.className = "alert alert-success api-status";
        status.textContent =
            `Новости Smart University: загружено ${loadedNewsItems.length} публикаций.`;
    }

}



  function setupThemeToggle() {
    const nav = document.querySelector(".navbar .navbar-nav");
    if (!nav || document.getElementById("themeToggle")) return;
    const item = document.createElement("li");
    item.className = "nav-item ms-lg-1";
    item.innerHTML = '<button type="button" id="themeToggle" class="btn btn-outline-light btn-sm" aria-label="Переключить тему">Тема</button>';
    nav.append(item);
    const applyTheme = (theme) => {
      document.documentElement.dataset.theme = theme;
      saveStorage(THEME_KEY, theme);
      document.getElementById("themeToggle").textContent = theme === "dark" ? "☀️ Светлая" : "🌙 Тёмная";
    };
    applyTheme(readStorage(THEME_KEY, "light"));
    document.getElementById("themeToggle").addEventListener("click", () => {
      applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    });
  }

  async function updateAccountLink() {
    const account = document.getElementById("accountLink");
    if (!account || !window.sb) return;
    try {
      const { data } = await window.sb.auth.getSession();
      if (data.session) {
        account.href = "dashboard.html";
        account.textContent = "Мой кабинет";
      } else {
        account.href = "login.html";
        account.textContent = "Войти";
      }
    } catch (error) {
      console.warn("Could not check auth session:", error);
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const currentFile = location.pathname.split("/").pop() || "index.html";
    document.querySelectorAll(".nav-link").forEach((link) => {
      if (link.getAttribute("href") === currentFile) link.classList.add("active");
    });
    setupPrograms();
    setupThemeToggle();
    renderTeachers();
    if (currentFile === "news.html" || currentFile === "index.html") loadNews();
    updateAccountLink();
  });
})();
