// node add-analytics.js
const fs = require("fs");
const edits = [
 [
  "server.js",
  "route(\"POST\", /^\\/api\\/admin\\/applications\\/",
  "route(\"GET\", /^\\/api\\/admin\\/stats$/, (req, res) => {\n  requireRole(req, \"admin\");\n  const all = sql => db.prepare(sql).all();\n  const count = sql => db.prepare(sql).get().n;\n  json(res, 200, {\n    students: count(\"SELECT COUNT(*) AS n FROM users WHERE role = 'student'\"),\n    drafts: count(\"SELECT COUNT(*) AS n FROM applications WHERE status = 'draft'\"),\n    status: all(\"SELECT status AS k, COUNT(*) AS n FROM applications WHERE status != 'draft' GROUP BY status ORDER BY n DESC\"),\n    level: all(\"SELECT level AS k, COUNT(*) AS n FROM applications WHERE status != 'draft' GROUP BY level ORDER BY n DESC\"),\n    university: all(`SELECT u.ar, u.en, u.de, COUNT(*) AS n FROM applications a JOIN universities u ON u.id = a.university_id\n      WHERE a.status != 'draft' GROUP BY u.id ORDER BY n DESC LIMIT 10`),\n    country: all(`SELECT country AS k, COUNT(*) AS n FROM users WHERE role = 'student'\n      GROUP BY country ORDER BY n DESC LIMIT 10`),\n  });\n});\n\nroute(\"POST\", /^\\/api\\/admin\\/applications\\/"
 ],
 [
  "public/admin.html",
  "    <p id=\"empty\"",
  "    <div class=\"cards\" id=\"stats\"></div>\n    <p id=\"empty\""
 ],
 [
  "public/js/admin.js",
  "function render() {",
  "let stats = null;\n\nfunction statCard(title, rows, total) {\n  const card = el(\"article\", undefined, \"card uni\");\n  card.append(el(\"h2\", t(title)));\n  for (const [label, n] of rows) {\n    const bar = el(\"progress\");\n    bar.max = total || 1;\n    bar.value = n;\n    card.append(el(\"div\", `${label}: ${n}`), bar);\n  }\n  return card;\n}\n\nfunction renderStats() {\n  if (!stats) return;\n  const sum = rows => rows.reduce((s, r) => s + r.n, 0);\n  const sent = sum(stats.status);\n  $(\"stats\").replaceChildren(\n    statCard(\"overview\", [[t(\"students\"), stats.students], [t(\"total\"), sent], [t(\"st_draft\"), stats.drafts]],\n      Math.max(stats.students, sent + stats.drafts)),\n    statCard(\"status\", stats.status.map(r => [t(\"st_\" + r.k), r.n]), sent),\n    statCard(\"level\", stats.level.map(r => [t(r.k), r.n]), sent),\n    statCard(\"university\", stats.university.map(r => [r[currentLang], r.n]), sent),\n    statCard(\"country\", stats.country.map(r => [r.k || \"-\", r.n]), stats.students));\n}\n\nasync function loadStats() {\n  stats = await api(\"GET\", \"/api/admin/stats\");\n  renderStats();\n}\n\nfunction render() {\n  renderStats();"
 ],
 [
  "public/js/admin.js",
  "say(\"saved\");",
  "say(\"saved\");\n        loadStats().catch(sayError);"
 ],
 [
  "public/js/admin.js",
  "render(); // رسم الطلبات بعد تحميلها",
  "render(); // رسم الطلبات بعد تحميلها\n    await loadStats();"
 ],
 [
  "public/js/text-admin.js",
  "\"total\": \"الطلبات\",",
  "\"total\": \"الطلبات\",\n  \"overview\": \"نظرة عامة\",\n  \"students\": \"الطلاب\",\n  \"country\": \"الدولة\","
 ],
 [
  "public/js/text-admin.js",
  "\"total\": \"Applications\",",
  "\"total\": \"Applications\",\n  \"overview\": \"Overview\",\n  \"students\": \"Students\",\n  \"country\": \"Country\","
 ],
 [
  "public/js/text-admin.js",
  "\"total\": \"Anträge\",",
  "\"total\": \"Anträge\",\n  \"overview\": \"Übersicht\",\n  \"students\": \"Studierende\",\n  \"country\": \"Land\","
 ]
];
const files = {};
for (const [file, from, to] of edits) {
  if (!(file in files)) {
    const raw = fs.readFileSync(file, "utf8");
    files[file] = { crlf: raw.includes("\r\n"), s: raw.replace(/\r\n/g, "\n") };
  }
  const f = files[file];
  if (f.s.includes(to)) continue;
  if (!f.s.includes(from)) throw new Error("Not found in " + file + ": " + from);
  f.s = f.s.replace(from, () => to);
}
for (const [file, f] of Object.entries(files)) fs.writeFileSync(file, f.crlf ? f.s.replace(/\n/g, "\r\n") : f.s);
console.log("Done");