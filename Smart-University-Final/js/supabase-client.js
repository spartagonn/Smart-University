// Smart University — Supabase client and shared authentication helpers.
// Only the publishable key belongs in browser code. Never place service_role here.
(() => {
  const SUPABASE_URL = "https://unhdfqudnectdxhfyuug.supabase.co";
  const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_wvlvOOQI-G9_2h3Tk3Ke4A_lpCcFgUi";

  const roleLabels = {
    student: "Студент",
    teacher: "Преподаватель",
    admin: "Администратор"
  };
  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[char]);
  }

  if (!window.supabase?.createClient) {
    const initError = "Не удалось загрузить Supabase JS. Проверь подключение к интернету и CDN.";
    window.SU = {
      initError,
      roleLabels,
      escapeHTML,
      requireRole: async () => { throw new Error(initError); },
      getCurrentProfile: async () => { throw new Error(initError); }
    };
    console.error(window.SU.initError);
    return;
  }

  if (!window.sb) {
    window.sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
        flowType: "pkce"
      }
    });
  }

  async function getCurrentProfile({ createIfMissing = true } = {}) {
    const { data: sessionData, error: sessionError } = await window.sb.auth.getSession();
    if (sessionError) throw sessionError;
    const session = sessionData.session;
    if (!session?.user) return null;

    const user = session.user;
    const selectProfile = () => window.sb
      .from("profiles")
      .select("id, full_name, email, role, group_id")
      .eq("id", user.id)
      .maybeSingle();

    let { data: profile, error } = await selectProfile();
    if (error) throw new Error(`Не удалось прочитать профиль: ${error.message}`);

    // Self-healing for accounts created before the profile trigger was installed.
    // SQL migration also adds a policy allowing only self-insert as role=student.
    if (!profile && createIfMissing) {
      const metadataName = user.user_metadata?.full_name;
      const fallbackName = (user.email || "student").split("@")[0];
      const payload = {
        id: user.id,
        full_name: String(metadataName || fallbackName).trim() || "Студент",
        email: user.email || "",
        role: "student"
      };
      const { error: insertError } = await window.sb.from("profiles").insert(payload);
      // A trigger may have inserted the row concurrently; read again in either case.
      ({ data: profile, error } = await selectProfile());
      if (error) {
        throw new Error(`Профиль не найден; повторное чтение не удалось: ${error.message}`);
      }
      if (!profile) {
        const reason = insertError?.message || "профиль не создан";
        throw new Error(`${reason}. Выполни миграцию supabase/SETUP.sql и проверь RLS.`);
      }
    }

    return { user, profile };
  }

  async function requireRole(allowedRoles = []) {
    const result = await getCurrentProfile();
    if (!result) {
      window.location.replace("login.html");
      return null;
    }
    if (!result.profile) {
      throw new Error("Для аккаунта не найден профиль. Проверь таблицу profiles и миграцию Supabase.");
    }
    if (allowedRoles.length && !allowedRoles.includes(result.profile.role)) {
      window.location.replace("dashboard.html");
      return null;
    }
    return result;
  }

  window.SU = { roleLabels, getCurrentProfile, requireRole, escapeHTML };
  console.info("Smart University: Supabase client initialized");
})();
