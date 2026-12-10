// Reusable UI components (cards and simple status blocks).
(() => {
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);

  function programCard(program, facultyName, isFavorite = false) {
    return `<article class="item-card h-100"><div class="card-body d-flex flex-column">
      <span class="tag align-self-start">${esc(facultyName)}</span>
      <h5 class="mt-3">${esc(program.name)}</h5>
      <p class="muted flex-grow-1">${esc(program.description)}</p>
      <div class="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <strong>${Number(program.price || 0).toLocaleString("ru-RU")} ₸/год</strong>
        <span class="small muted">ID: ${esc(program.id)}</span>
      </div>
      <div class="d-flex gap-2 flex-wrap">
        <button class="btn btn-sm btn-outline-warning" data-favorite="${esc(program.id)}" aria-pressed="${isFavorite}">${isFavorite ? "★ В избранном" : "☆ В избранное"}</button>
        <button class="btn btn-sm btn-outline-primary flex-fill" data-edit="${esc(program.id)}">Изменить</button>
        <button class="btn btn-sm btn-outline-danger" data-delete="${esc(program.id)}" aria-label="Удалить ${esc(program.name)}">Удалить</button>
      </div>
    </div></article>`;
  }

  function teacherCard(teacher) {
    const initials = String(teacher.name || "П").split(/\s+/).map(part => part[0]).slice(0, 2).join("");
    return `<article class="content-card h-100"><div class="profile-avatar mb-3">${esc(initials)}</div>
      <h5>${esc(teacher.name)}</h5><p class="muted mb-1">${esc(teacher.subject)}</p>
      <span class="tag">${esc(teacher.faculty)}</span>
      <a class="d-block small mt-3" href="mailto:${esc(teacher.email)}">${esc(teacher.email)}</a></article>`;
  }

  function newsCard(item, label = "Новости") {
    return `<article class="content-card h-100"><span class="tag">${esc(item.date || label)}</span>
      <h5 class="mt-3">${esc(item.title)}</h5><p class="muted mb-0">${esc(item.text || item.body || "")}</p></article>`;
  }

  window.SUComponents = { programCard, teacherCard, newsCard, escapeHTML: esc };
})();
