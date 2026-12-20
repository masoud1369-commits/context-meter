const packSubset = typeof module === "undefined" ? pack : require("./engine").pack;

function summary(result) {
  const included = result.decisions.filter(row => row.status === "included");
  return {
    sources: included.map(row => row.id),
    score: included.reduce((total, row) => total + row.score, 0),
    used: result.used
  };
}

function compare(search, question, limit, reserve, count) {
  const rows = search(question).filter(row => row.score > 0);
  if (rows.length > 12) throw new RangeError("Comparison supports at most 12 matching passages.");
  const evaluate = subset => packSubset(() => subset, question, limit, reserve, count);
  const greedy = summary(evaluate(rows));
  let best = greedy;
  for (let mask = 0; mask < 2 ** rows.length; mask++) {
    const subset = rows.filter((row, index) => mask & (1 << index));
    const candidate = summary(evaluate(subset));
    if (candidate.score > best.score ||
        (candidate.score === best.score && candidate.used < best.used)) best = candidate;
  }
  return {greedy, best};
}

if (typeof module !== "undefined") module.exports = {compare};
