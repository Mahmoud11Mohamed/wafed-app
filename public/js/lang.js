// Shared by all pages: language switching (Arabic, English, German)
const COMMON = {
  "ar": {
    "brand": "دليل الوافد",
    "navHome": "الرئيسية",
    "navAccount": "حسابي",
    "navUnis": "الجامعات",
    "navUni": "جامعة أسيوط",
    "navApply": "التقديم والأوراق",
    "footer": "دليل مستقل وليس موقعًا حكوميًا. تأكد من المصروفات والشروط من الجامعة أو المنصة الرسمية قبل الدفع.",
    "platform": "افتح المنصة الرسمية للتقديم"
  },
  "en": {
    "brand": "Wafed Guide",
    "navHome": "Home",
    "navAccount": "My account",
    "navUnis": "Universities",
    "navUni": "Assiut University",
    "navApply": "Apply & documents",
    "footer": "An independent guide, not a government website. Confirm fees and requirements with the university or the official platform before paying.",
    "platform": "Open the official application platform"
  },
  "de": {
    "brand": "Wafed Guide",
    "navHome": "Startseite",
    "navAccount": "Mein Konto",
    "navUnis": "Universitäten",
    "navUni": "Universität Assiut",
    "navApply": "Bewerbung & Unterlagen",
    "footer": "Ein unabhängiger Wegweiser, keine Regierungswebsite. Prüfen Sie Gebühren und Voraussetzungen vor jeder Zahlung bei der Universität oder auf der offiziellen Plattform.",
    "platform": "Offizielle Bewerbungsplattform öffnen"
  }
};
let currentLang = "ar";

function t(key) {
  const page = (window.PAGE && window.PAGE[currentLang]) || {};
  return page[key] !== undefined ? page[key] : COMMON[currentLang][key];
}

function setLanguage(lang) {
  currentLang = Object.prototype.hasOwnProperty.call(COMMON, lang) ? lang : "ar";
  const root = document.documentElement;
  root.lang = currentLang;
  root.dir = currentLang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach(el => el.textContent = t(el.dataset.i18n));
  document.title = t(document.body.dataset.title) + (document.body.dataset.title === "brand" ? "" : " | " + t("brand"));
  const locale = currentLang === "de" ? "de-DE" : "en-US";
  document.querySelectorAll("[data-amount]").forEach(el => el.textContent = Number(el.dataset.amount).toLocaleString(locale));
  document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === currentLang)));
  // keep the chosen language when moving between pages
  document.querySelectorAll("a[data-page]").forEach(a => {
    const url = new URL(a.getAttribute("href"), location.href);
    url.searchParams.set("lang", currentLang);
    a.setAttribute("href", a.dataset.page + url.search + url.hash);
  });
  try { localStorage.setItem("lang", currentLang); } catch (e) {}
  document.dispatchEvent(new Event("languagechange-site"));
}

document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => {
  const url = new URL(location.href);
  url.searchParams.set("lang", b.dataset.lang);
  try { history.replaceState(null, "", url); } catch (e) {}
  setLanguage(b.dataset.lang);
}));

function startLanguage() {
  let saved = null;
  try { saved = localStorage.getItem("lang"); } catch (e) {}
  const fromUrl = new URLSearchParams(location.search).get("lang");
  setLanguage(fromUrl || saved || (navigator.language || "ar").slice(0, 2));
}
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('[data-i18n="navUni"]').forEach(el => (el.closest("li") || el).remove());
});