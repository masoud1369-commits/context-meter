const test = require("node:test");
const assert = require("node:assert/strict");
const {compare} = require("./compare");

test("two short matches beat one long match without counting duplicate text", () => {
  const rows = [
    {id:"A", text:"one very long passage", score:0.9},
    {id:"B", text:"one", score:0.7},
    {id:"C", text:"one ", score:0.7},
    {id:"D", text:"two", score:0.5}
  ];
  const count = text => text.length;
  const base = compare(() => [], "query", 200, 10, count).best.used;
  const limit = base + "\n[A] one very long passage".length + 10;
  const {greedy, best} = compare(() => rows, "query", limit, 10, count);
  assert.deepEqual(greedy.sources, ["A"]);
  assert.deepEqual(best.sources, ["B", "D"]);
  assert.equal(best.score, 1.2);
  assert.ok(best.used + 10 <= limit);
});

test("exhaustive comparison refuses oversized inputs", () => {
  assert.throws(() => compare(() => Array(13).fill({score:1}), "query", 200, 0), /12/);
});
