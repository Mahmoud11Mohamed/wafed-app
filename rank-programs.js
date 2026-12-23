// ترتيب البرامج حسب المجموع والميزانية
function rankPrograms(rows, grade, budget) {
const fits = rows.filter(p => grade >= (p.min_grade ?? 0));
const near = rows.filter(p => grade < (p.min_grade ?? 0)); 
const ok = p => !budget || !p.fee || p.fee <= budget;

const picks = fits.filter(ok).slice(0, 3).map(p => ({
    ...p,
    alternatives: near.filter(n => n.name === p.name).slice(0, 2) }));

return { picks, fallback: near.slice(0, 3) };
}

module.exports = { rankPrograms };