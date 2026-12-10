import re
from pathlib import Path
from bs4 import BeautifulSoup

PROJECT_DIR = Path(__file__).resolve().parent
HTML_FILES = sorted(PROJECT_DIR.glob("*.html"))
CSS_FILES = sorted(PROJECT_DIR.rglob("*.css"))
JS_FILES = [p for p in PROJECT_DIR.rglob("*.js") if "node_modules" not in str(p) and "dist" not in str(p)]
TS_FILES = [p for p in PROJECT_DIR.rglob("*.ts") if "node_modules" not in str(p)]

results = []

def check(category: str, title: str, passed: bool, details: str):
    status = "✅ PASS" if passed else "❌ FAIL"
    results.append((status, category, title, details))

def read_all(files):
    buf = []
    for f in files:
        try:
            buf.append((f.name, f.read_text(encoding="utf-8", errors="ignore")))
        except Exception:
            buf.append((f.name, ""))
    return buf

html_contents = read_all(HTML_FILES)
css_contents = read_all(CSS_FILES)
js_contents = read_all(JS_FILES)
ts_contents = read_all(TS_FILES)

all_html = "\n".join(c for _, c in html_contents)
all_css = "\n".join(c for _, c in css_contents)
all_js = "\n".join(c for _, c in js_contents)
all_ts = "\n".join(c for _, c in ts_contents)

check(
    "Неделя 2 (Структура)",
    "Количество HTML-страниц >= 7",
    len(HTML_FILES) >= 7,
    f"Найдено {len(HTML_FILES)} стр.: {', '.join(f.name for f in HTML_FILES)}"
)

semantic_tags = ["header", "nav", "main", "section", "article", "aside", "footer"]
found_tags = [t for t in semantic_tags if re.search(rf"<{t}\b", all_html, re.I)]
check(
    "Неделя 2 (HTML5)",
    "Использование семантических тегов HTML5",
    len(found_tags) >= 5,
    f"Найдено {len(found_tags)}/7 тегов: {', '.join(found_tags)}"
)

soup_all = BeautifulSoup(all_html, "html.parser")
has_headings = bool(soup_all.find(["h1", "h2", "h3"]))
has_lists = bool(soup_all.find(["ul", "ol"]))
has_tables = bool(soup_all.find("table"))
has_links = len(soup_all.find_all("a", href=True)) >= 10
check(
    "Неделя 3 (Контент)",
    "Наличие заголовков, списков, таблиц и навигационных ссылок",
    has_headings and has_lists and has_tables and has_links,
    f"h1-h3={has_headings}, ul/ol={has_lists}, table={has_tables}, ссылок={len(soup_all.find_all('a', href=True))}"
)

forms = soup_all.find_all("form")
input_types = {inp.get("type", "text").lower() for inp in soup_all.find_all("input")}
if soup_all.find("select"):
    input_types.add("select")
if soup_all.find("textarea"):
    input_types.add("textarea")
has_validation = any(
    soup_all.find(attrs={attr: True}) for attr in ["required", "min", "max", "pattern", "maxlength"]
)
check(
    "Неделя 4 (Формы)",
    "Минимум 2 формы, >= 6 типов полей и HTML5-валидация",
    len(forms) >= 2 and len(input_types) >= 6 and has_validation,
    f"Форм: {len(forms)}, типы полей ({len(input_types)}): {', '.join(sorted(input_types))}, валидация={has_validation}"
)

has_custom_css = any("bootstrap" not in f.name.lower() for f in CSS_FILES)
has_flex_grid = bool(re.search(r"display\s*:\s*(flex|grid)", all_css, re.I))
has_hover = ":hover" in all_css
has_transition = "transition" in all_css or "@keyframes" in all_css
check(
    "Неделя 5 (CSS3)",
    "Отдельный CSS, Flexbox/Grid, :hover и transition/анимации",
    has_custom_css and has_flex_grid and has_hover and has_transition,
    f"customCSS={has_custom_css}, flex/grid={has_flex_grid}, hover={has_hover}, transition={has_transition}"
)

has_bootstrap = "bootstrap" in all_html.lower()
has_viewport = 'name="viewport"' in all_html.lower()
has_grid_classes = bool(re.search(r"col-(sm|md|lg|xl)-\d+", all_html))
check(
    "Неделя 6 (Bootstrap)",
    "Подключение Bootstrap, meta viewport и адаптивная сетка",
    has_bootstrap and has_viewport and has_grid_classes,
    f"bootstrap={has_bootstrap}, viewport={has_viewport}, сетка col-*={has_grid_classes}"
)

program_ids = re.findall(r"\bid\s*:\s*\d+", all_js)
has_search_filter_sort = (
    ".filter(" in all_js and ".sort(" in all_js and ("localeCompare" in all_js or "includes(" in all_js)
)
check(
    "Недели 7 и 9 (Каталог)",
    "Каталог >= 10 объектов, поиск, фильтрация и сортировка",
    len(program_ids) >= 10 and has_search_filter_sort,
    f"Объектов в каталоге: {len(program_ids)}, filter+sort в JS={has_search_filter_sort}"
)

has_create = "insert(" in all_js or "push(" in all_js
has_read = "select(" in all_js or "getPrograms(" in all_js
has_update = "update(" in all_js or ".map(" in all_js
has_delete = "delete(" in all_js or "data-delete" in all_js
check(
    "Неделя 10 (CRUD)",
    "Реализация Create, Read, Update, Delete",
    has_create and has_read and has_update and has_delete,
    f"C={has_create}, R={has_read}, U={has_update}, D={has_delete}"
)

has_ls = "localStorage.getItem" in all_js and "localStorage.setItem" in all_js
has_theme = "su_theme" in all_js or "dataset.theme" in all_js
has_fav = "su_favorites" in all_js or "data-favorite" in all_js
check(
    "Неделя 11 (LocalStorage)",
    "Сохранение в LocalStorage + минимум 2 доп. функции (Тема, Избранное)",
    has_ls and has_theme and has_fav,
    f"localStorage={has_ls}, Dark/Light тема={has_theme}, Избранное={has_fav}"
)

has_ts = len(TS_FILES) > 0
has_interface = "interface " in all_ts
has_class = "class " in all_ts
has_types = all(t in all_ts for t in ["string", "number", "boolean"])
check(
    "Неделя 12 (TypeScript)",
    "Наличие .ts файлов с interface, class и базовыми типами",
    has_ts and has_interface and has_class and has_types,
    f"TS-файлов: {len(TS_FILES)}, interface={has_interface}, class={has_class}, типы={has_types}"
)

has_components = any("component" in f.name.lower() for f in JS_FILES) or "SUComponents" in all_js
check(
    "Неделя 13 (Компоненты)",
    "Вынесение повторяющихся карточек/элементов в отдельный модуль компонентов",
    has_components,
    f"Модуль компонентов подключён={has_components}"
)

has_fetch = "fetch(" in all_js
has_states = ("alert-info" in all_js and "alert-success" in all_js and ("alert-warning" in all_js or "alert-danger" in all_js))
has_supabase = "supabase" in all_js.lower()
check(
    "Неделя 14 (REST API & Routing)",
    "REST API (GET-запрос + состояния Loading/Success/Error) и навигация",
    has_fetch and has_states and has_supabase,
    f"fetch GET={has_fetch}, состояния Loading/Success/Error={has_states}, Supabase API={has_supabase}"
)

broken_refs = []
for html_file, content in html_contents:
    s = BeautifulSoup(content, "html.parser")
    for tag, attr in [("a", "href"), ("script", "src"), ("link", "href"), ("img", "src")]:
        for el in s.find_all(tag):
            ref = el.get(attr, "").strip()
            if not ref or ref.startswith(("http://", "https://", "mailto:", "tel:", "#", "data:", "javascript:")):
                continue
            clean_ref = ref.split("?")[0].split("#")[0]
            if clean_ref and not (PROJECT_DIR / clean_ref).exists():
                broken_refs.append(f"{html_file} -> {ref}")

check(
    "Неделя 15 (Качество кода)",
    "Отсутствие битых локальных ссылок, скриптов и стилей",
    len(broken_refs) == 0,
    "Битых ссылок нет" if not broken_refs else f"Найдены битые пути: {', '.join(broken_refs)}"
)

report_lines = [
    "=" * 72,
    "ОТЧЁТ АВТОМАТИЧЕСКОЙ ПРОВЕРКИ ПРОЕКТА SMART UNIVERSITY (НЕДЕЛИ 1–15)",
    "=" * 72,
]
passed_count = sum(1 for r in results if r[0].startswith("✅"))
for status, cat, title, det in results:
    report_lines.append(f"{status} | {cat}: {title}")
    report_lines.append(f"       ↳ {det}")

report_lines.append("=" * 72)
report_lines.append(f"ИТОГО ПРОЙДЕНО: {passed_count} из {len(results)} проверок")
report_lines.append("=" * 72)

report_text = "\n".join(report_lines)
print(report_text)
(PROJECT_DIR / "audit_report.txt").write_text(report_text, encoding="utf-8")
