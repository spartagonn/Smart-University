(() => {
  const form = document.getElementById("authForm");
  if (!form) return;

  const loginTab = document.getElementById("loginTab");
  const registerTab = document.getElementById("registerTab");
  const nameField = document.getElementById("nameField");
  const fullNameInput = document.getElementById("fullName");
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const submitButton = document.getElementById("submitBtn");
  const message = document.getElementById("message");
  let mode = "login";

  function showMessage(text, isError = false) {
    message.textContent = text;
    message.className = `mt-3 small text-center ${isError ? "text-danger" : "text-success"}`;
  }

  function setMode(nextMode) {
    mode = nextMode;
    const registering = mode === "register";
    nameField.classList.toggle("d-none", !registering);
    fullNameInput.required = registering;
    submitButton.textContent = registering ? "Зарегистрироваться" : "Войти";
    loginTab.className = registering ? "btn btn-outline-primary" : "btn btn-primary";
    registerTab.className = registering ? "btn btn-primary" : "btn btn-outline-primary";
    showMessage("");
  }

  loginTab.addEventListener("click", () => setMode("login"));
  registerTab.addEventListener("click", () => setMode("register"));

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const email = emailInput.value.trim().toLowerCase();
    const password = passwordInput.value;
    const fullName = fullNameInput.value.trim();
    submitButton.disabled = true;
    showMessage("Выполняется запрос...");

    try {
      if (!window.sb) throw new Error(window.SU?.initError || "Supabase не инициализирован.");

      if (mode === "register") {
        if (fullName.length < 3) throw new Error("Укажите ФИО (не менее 3 символов).");
        const { data, error } = await window.sb.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName } }
        });
        if (error) throw error;

        if (!data.session) {
          setMode("login");
          showMessage("Аккаунт создан. Подтверди email по ссылке из письма, затем войди.");
          return;
        }
      } else {
        const { error } = await window.sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }

      showMessage("Вход выполнен. Открываем кабинет...");
      window.location.replace("dashboard.html");
    } catch (error) {
      console.error("Auth error:", error);
      showMessage(error.message || "Не удалось выполнить запрос.", true);
    } finally {
      submitButton.disabled = false;
    }
  });

  // A valid existing session should not trigger a second simultaneous profile lookup.
  window.sb?.auth.getSession().then(({ data, error }) => {
    if (error) showMessage(error.message, true);
    else if (data.session) window.location.replace("dashboard.html");
  });
})();
