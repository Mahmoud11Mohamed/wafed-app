let UNIS = [];
const TYPES = ["all","gov","private","national","tech","intl","branch","other"];
const asked = new URLSearchParams(location.search).get("type");
let type = TYPES.includes(asked) ? asked : "all";
const input = document.getElementById("q");
const norm = s => s.toLowerCase().replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").trim();

function el(tag, text, cls) {
  const n = document.createElement(tag);
  if (text) n.textContent = text;
  if (cls) n.className = cls;
  return n;
}

function render() {
  const q = norm(input.value);
  const found = UNIS.filter(u => (type === "all" || u.type === type) && (!q || [u.ar, u.en, u.de].some(v => norm(v).includes(q))));
  document.getElementById("filters").replaceChildren(...TYPES.map(k => {
    const b = el("button", t(k), "chip");
    b.type = "button";
    b.setAttribute("aria-pressed", String(k === type));
    b.addEventListener("click", () => { type = k; render(); document.querySelectorAll(".chip")[TYPES.indexOf(k)].focus(); });
    return b;
  }));
  document.getElementById("list").replaceChildren(...found.map(u => {
    const card = el("article", "", "card uni");
    card.append(el("div", t(u.type), "tag"), el("h2", u[currentLang]), el("div", t(u.fee || "noFee"), "muted"));
    if (u.fee === "feeAssiut") {
      const a = el("a", t("details"));
      a.href = "university.html?lang=" + currentLang;
      card.append(a);
    }
    return card;
  }));
  document.getElementById("count").textContent = found.length;
  document.getElementById("empty").hidden = found.length > 0;
}
input.addEventListener("input", render);
document.addEventListener("languagechange-site", render);
startLanguage();
fetch("/api/universities").then(r => r.json()).then(list => { UNIS = list; render(); });
