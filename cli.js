const {getEncoding} = require("js-tiktoken");
const {createIndex, pack} = require("./engine");
const documents = require("./sample");
const encoding = getEncoding("cl100k_base");
const args = process.argv.slice(2);
const comparison = args[0] === "--compare";
if (comparison) args.shift();
const [question = "Fiber installation", limit = "80", reserve = "24"] = args;
try {
  const search = createIndex(documents);
  const count = text => encoding.encode(text, [], []).length;
  if (comparison) {
    const {compare} = require("./compare");
    const {greedy, best} = compare(search, question, Number(limit), Number(reserve), count);
    console.table({greedy, best});
    console.log("Score gap:", (best.score - greedy.score).toFixed(4));
    return;
  }
  const result = pack(search, question, Number(limit), Number(reserve), count);
  console.table(result.decisions.map(({id, score, status}) => ({id, score: score.toFixed(3), status})));
  console.log(result.prompt);
  console.log("cl100k_base:", result.used, "input +", result.reserve, "reserved +", result.remaining, "free");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
