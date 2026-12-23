document.getElementById("f").onsubmit = async e => {
  e.preventDefault();
  const out = document.getElementById("out");
  out.textContent = "";
  try {
    const body = Object.fromEntries(new FormData(e.target));
    const r = await fetch("/api/rank", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" },
      body: JSON.stringify(body)
    });
    const text = await r.text();
    if (!r.ok) {
      out.textContent = "خطأ " + r.status + ": " + text.slice(0, 300);
      return;
    }
    const d = JSON.parse(text);
    const row = p => {
      const el = document.createElement("div");
      el.className = "card";
      const t = document.createElement("div");
      t.textContent = p.university + " - " + p.name + " - " + (p.fee ?? "غير متاح");
      el.appendChild(t);
      const a = document.createElement("a");
      a.className = "chip";
      a.href = "/dashboard.html?university_id=" + p.university_id + "&faculty=" + encodeURIComponent(p.name);
      a.textContent = "قدّم على دي";
      a.style.display = "inline-block";
      a.style.marginTop = "10px";
      el.appendChild(a);
      return el;
    };
    (d.picks || []).forEach(p => {
      out.appendChild(row(p));
      (p.alternatives || []).forEach(a => out.appendChild(row(a)));
    });
    if (!d.picks || !d.picks.length) out.textContent = "مفيش نتائج";
  } catch (err) {
    out.textContent = "خطأ: " + err.message;
  }
  if (!Number.isFinite(grade) || grade < 0 || grade > 100) {
  throw new Error("Invalid grade");
}
};