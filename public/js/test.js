const test = require("node:test");
const assert = require("node:assert/strict");
const { rankPrograms } = require("../rankPrograms"); // عدّل المسار

const rows = [{ id: 1, min_grade: 70, fee: 10000 }];

for (const [grade, count] of [[80, 1], [70, 1], [69, 0]]) {
  test(`grade ${grade}`, () => {
    const { picks } = rankPrograms(rows, { grade });
    assert.equal(picks.length, count);
  });
}

for (const grade of [150, -1]) {
  test(`invalid grade ${grade}`, () => {
    assert.throws(() => rankPrograms(rows, { grade }));
  });
}