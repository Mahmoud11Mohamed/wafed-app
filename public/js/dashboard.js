// صفحة الطالب: بيانات الطلب ورفع الأوراق ومتابعة الحالة
const DOCS = ["certificate", "passport", "photo", "birth", "aptitude"];
const FIELDS = ["level", "university_id", "faculty", "certificate", "grade", "passport_number"];
let user, application, universities = [];
let dirty = false;
const canEdit = () => ["draft", "needs_docs"].includes(application.status);

function fillForm() {
  for (const f of FIELDS) $("f_" + f).value = application[f] ?? "";
  dirty = false;
}

function renderOptions() {
  const select = $("f_university_id");
  const value = select.value || application?.university_id || "";
  select.replaceChildren(new Option(t("choose"), ""), ...universities.map(u => new Option(u[currentLang], u.id)));
  select.value = value;
  const level = $("f_level");
  for (const o of level.options) o.textContent = t(o.value || "choose");
}

function render() {
  if (!application) return;
  renderOptions();
  $("who").textContent = `${user.name} · ${user.email}`;
  $("status").textContent = t("st_" + application.status);
  $("note").textContent = application.admin_note;
  $("noteBox").hidden = !application.admin_note;
  $("fields").disabled = !canEdit();
  $("submit").hidden = !canEdit();
  $("docs").replaceChildren(...DOCS.map(type => {
    const doc = application.documents.find(d => d.type === type);
    const row = el("div", undefined, "doc");
    row.append(el("strong", t("doc_" + type)));
    if (doc) {
      const link = el("a", doc.original_name);
      link.href = "/api/documents/" + doc.id;
      row.append(link);
    } else row.append(el("span", t("notUploaded"), "muted"));
    if (canEdit()) {
      const input = el("input");
      input.type = "file";
      input.accept = ".pdf,.jpg,.jpeg,.png";
      input.setAttribute("aria-label", t("doc_" + type));
      input.addEventListener("change", () => upload(type, input.files[0]));
      row.append(input);
      if (doc) {
        const remove = el("button", t("remove"), "chip");
        remove.type = "button";
        remove.addEventListener("click", () => run(() => api("DELETE", "/api/documents/" + doc.id), "removed"));
        row.append(remove);
      }
    }
    return row;
  }));
}

// تحديث الحالة والأوراق بدون مسح ما لم يُحفظ في النموذج
async function refresh() {
  application = await api("GET", "/api/application");
  render();
  if (!dirty) fillForm();
}

async function run(action, done) {
  try { await action(); await refresh(); say(done); }
  catch (e) { if (e.status === 401) return goTo("login.html"); sayError(e); render(); }
}

function upload(type, file) {
  if (!file) return;
  if (file.size > 5 * 1024 * 1024) return say("err_tooBig", true);
  run(() => api("POST", `/api/documents?type=${type}&name=${encodeURIComponent(file.name)}`, file), "uploaded");
}

async function save() {
  await api("PUT", "/api/application", Object.fromEntries(FIELDS.map(f => [f, $("f_" + f).value])));
  dirty = false;
}

$("form").addEventListener("input", () => dirty = true);
$("form").addEventListener("submit", e => { e.preventDefault(); run(save, "saved"); });
$("submit").addEventListener("click", () => {
  if ($("form").reportValidity())
    run(async () => { await save(); await api("POST", "/api/application/submit"); }, "sent");
});
$("logout").addEventListener("click", logout);
document.addEventListener("languagechange-site", render);

startLanguage();
(async () => {
  try {
    user = await api("GET", "/api/me");
    if (user.role === "admin") return goTo("admin.html");
    universities = await api("GET", "/api/universities");
    await refresh();
    $("content").hidden = false;
  } catch (e) {
    if (e.status === 401) return goTo("login.html");
    sayError(e);
  }
})();
(() => {
  const q = new URLSearchParams(location.search);
  const uid = q.get("university_id");
  const fac = q.get("faculty");
  if (!uid) return;
  let n = 0;
  const t = setInterval(() => {
    const sel = document.getElementById("f_university_id");
    if (sel && sel.options.length > 1) {
      sel.value = uid;
      sel.dispatchEvent(new Event("change"));
      const f = document.getElementById("f_faculty");
      if (f && fac && !f.value) f.value = fac;
      clearInterval(t);
    }
    if (++n > 40) clearInterval(t);
  }, 150);
})();
