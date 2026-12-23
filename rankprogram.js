const test = require("node:test");
const assert = require("node:assert");
const { rankPrograms } = require("../rank-programs");

const rows = [
{ name: "هندسة", min_grade: 70, fee: 10000 },
{ name: "طب", min_grade: 80, fee: 14000 }
];

test("المجموع المساوي للحد الأدنى مقبول", () => {
const { picks } = rankPrograms(rows, 70, 0);
assert.deepStrictEqual(picks.map(p => p.name), ["هندسة"]);
});

test("البرنامج الأغلى من الميزانية مايظهرش", () => {
const { picks } = rankPrograms(rows, 90, 12000);
assert.deepStrictEqual(picks.map(p => p.name), ["هندسة"]);
});