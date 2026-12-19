const test = require("node:test");
const assert = require("node:assert/strict");
const {createIndex, pack} = require("./engine");
const search = createIndex(require("./sample"));
const encoder = require("js-tiktoken").getEncoding("cl100k_base");
const count = text => encoder.encode(text, [], []).length;

test("exact prompt includes labels, separators and question", () => {
  const result = pack(search, "Fiber installation", 79, 24, count);
  assert.equal(count(result.prompt), 55);
  assert.equal(result.remaining, 0);
  assert.deepEqual(result.decisions.slice(0,4).map(row => row.status),
    ["included", "duplicate", "included", "over budget"]);
});

test("skip large passage and fit a shorter match", () => {
  const result = pack(search, "Fiber installation", 72, 24, count);
  assert.match(result.prompt, /A2/);
  assert.doesNotMatch(result.prompt, /A1/);
});

test("Persian spelling variants and unknown query", () => {
  assert.equal(search("نصب فيبر")[0].id, "F2");
  assert.ok(search("xylophone").every(row => row.score === 0));
});

test("reject impossible and fractional budgets", () => {
  assert.throws(() => pack(search, "refund", 20, 20), RangeError);
  assert.throws(() => pack(search, "refund", 90, 0.5), RangeError);
});

test("Persian prompt stays within every feasible tested window", () => {
  for (let limit = 60; limit <= 150; limit++) {
    const result = pack(search, "نصب فیبر", limit, 20, count);
    assert.ok(count(result.prompt) + 20 <= limit);
  }
});
