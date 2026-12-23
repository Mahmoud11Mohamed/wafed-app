// لوحة الإدارة: مراجعة الطلبات وتغيير حالتها
const STATUSES = ["under_review", "needs_docs", "accepted", "rejected"];
let applications = null;

function render() {
  if (!applications) return;
  $("total").textContent = applications.length;
  $("empty").hidden = applications.length > 0;
  $("list").replaceChildren(...applications.map(a => {
    const card = el("article", undefined, "card uni");
    card.append(el("div", t("st_" + a.status), "tag"), el("h2", a.name), el("div", `${a.email} · ${a.country}`, "muted"));
    const info = el("ul", undefined, "list");
    for (const [label, value] of [
      ["level", t(a.level)], ["university", a["uni_" + currentLang]], ["faculty", a.faculty],
      ["certificate", a.certificate], ["grade", a.grade], ["passport_number", a.passport_number]
    ]) info.append(el("li", `${t(label)}: ${value ?? "-"}`));
    for (const d of a.documents) {
      const li = el("li", t("doc_" + d.type) + ": ");
      const link = el("a", d.original_name);
      link.href = "/api/documents/" + d.id; 
      li.append(link);
      info.append(li);
    }
    const select = el("select");
    select.setAttribute("aria-label", t("status"));
    select.append(...STATUSES.map(s => new Option(t("st_" + s), s)));
    select.value = STATUSES.includes(a.status) ? a.status : "under_review";
    const note = el("textarea");
    note.rows = 3;
    note.maxLength = 1000;
    note.value = a.admin_note;
    note.placeholder = t("noteLabel");
    note.setAttribute("aria-label", t("noteLabel"));
    const button = el("button", t("save"), "button");
    button.type = "button";
    button.addEventListener("click", async () => {
      try {
        await api("POST", "/api/admin/applications/" + a.id, { status: select.value, note: note.value });
        a.status = select.value;     // تحديث الحالة في الواجهة بعد الحفظ
        a.admin_note = note.value;   // تحديث الملاحظة في الواجهة بعد الحفظ
        render();   // إعادة رسم البطاقة بعد التحديث
        say("saved");   // عرض رسالة نجاح
      } catch (e) { sayError(e); } // عرض رسالة خطأ في حال فشل الحفظ
    });
    card.append(info, select, note, button);
    return card;
  }));
}

$("logout").addEventListener("click", logout);
document.addEventListener("languagechange-site", render); // إعادة رسم الواجهة عند تغيير اللغة
startLanguage(); 
(async () => { // تحميل الطلبات من الخادم عند فتح الصفحة
  try {
    applications = await api("GET", "/api/admin/applications");
    $("content").hidden = false; // إظهار المحتوى بعد تحميل البيانات
    render(); // رسم الطلبات بعد تحميلها
  } catch (e) { // التعامل مع الأخطاء عند تحميل الطلبات
    if (e.status === 401 || e.status === 403) return goTo("login.html");
    sayError(e);
  }
})();
