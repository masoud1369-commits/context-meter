const {getEncoding} = require("js-tiktoken");
const {createIndex, pack} = require("./engine");
const documents = require("./sample");
const encoding = getEncoding("cl100k_base");
const [question = "Fiber installation", limit = "80", reserve = "24"] = process.argv.slice(2);
try {
  const result = pack(createIndex(documents), question, Number(limit), Number(reserve),
    text => encoding.encode(text, [], []).length);
  console.table(result.decisions.map(({id, score, status}) => ({id, score: score.toFixed(3), status})));
  console.log(result.prompt);
  console.log("cl100k_base:", result.used, "input +", result.reserve, "reserved +", result.remaining, "free");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
