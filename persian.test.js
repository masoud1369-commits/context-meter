const test = require("node:test");
const assert = require("node:assert/strict");
const {createIndex} = require("./engine");

test("Persian half-spaces and plural endings match without rewriting source text", () => {
  const rows = [{id: "A", text: "پرداخت"}, {id: "B", text: "بازدیدهای امروز ثبت می‌شود"}];
  const search = createIndex(rows);
  for (const query of ["میشود", "می‌شود", "بازدید", "بازدیدها", "بازدید‌هایی"]) {
    const first = search(query)[0];
    assert.equal(first.id, "B");
    assert.ok(first.score > 0);
    assert.equal(first.text, rows[1].text);
  }
});

test("short words and real spaces remain distinct", () => {
  const search = createIndex([{id:"A", text:"تنها کد ملی"}]);
  assert.equal(search("تن کدملی")[0].score, 0);
});
