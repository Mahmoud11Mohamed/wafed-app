// صفحتا تسجيل الدخول وإنشاء الحساب
const form = $("form");
form.addEventListener("submit", async event => {
  event.preventDefault();
  const button = form.querySelector("button");
  button.disabled = true;
  try {
    const data = await api("POST", form.dataset.endpoint, Object.fromEntries(new FormData(form)));
    goTo(data.role === "admin" ? "admin.html" : "dashboard.html");
  } catch (e) {
    sayError(e);
    button.disabled = false;
  }
});
startLanguage();
