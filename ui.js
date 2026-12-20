const search = createIndex(documents);
const element = id => document.getElementById(id);

function update() {
  const limit = element("windowSize").valueAsNumber;
  const reserve = element("reserve").valueAsNumber;
  const bars = document.querySelectorAll(".bar span");
  element("size").textContent = limit;
  element("results").replaceChildren();
  element("preview").textContent = "";
  for (const bar of bars) bar.style.width = "0";
  let result;
  try {
    const question = element("query").value.trim();
    result = pack(search, question, limit, reserve);
    const {greedy, best} = compare(search, question, limit, reserve);
    for (const [id, label, choice] of [["greedy", "Greedy", greedy], ["best", "Best subset", best]]) {
      element(id).textContent = label + ": " + (choice.sources.join(" + ") || "no sources") +
        " · " + choice.score.toFixed(3) + " · " + choice.used + " units";
    }
    const gap = best.score - greedy.score;
    element("gap").textContent = gap > 0.0005 ? "Same budget, +" + gap.toFixed(3) + " score." :
      greedy.sources.length ? "Greedy matches the best score at this precision." : "No matching passage fits.";
  } catch (error) {
    for (const id of ["greedy", "best", "gap"]) element(id).textContent = "";
    element("summary").textContent = error.message;
    return;
  }
  bars[0].style.width = result.used / limit * 100 + "%";
  bars[1].style.width = reserve / limit * 100 + "%";
  element("summary").textContent = result.used + " input · " + reserve + " reserved · " + result.remaining + " free";
  element("preview").textContent = result.prompt;
  for (const item of result.decisions) {
    const row = document.createElement("div");
    row.className = "row " + item.status.replace(" ", "-");
    const score = document.createElement("b");
    score.textContent = item.id + " · " + item.score.toFixed(2);
    const passage = document.createElement("p");
    passage.dir = "auto";
    passage.textContent = item.text;
    const status = document.createElement("small");
    status.textContent = item.status;
    row.append(score, passage, status);
    element("results").append(row);
  }
}

document.addEventListener("input", update);
for (const button of document.querySelectorAll("button")) {
  button.onclick = () => {
    if (button.id === "example") {
      for (const id of ["query", "windowSize", "reserve"]) element(id).value = element(id).defaultValue;
    } else element("query").value = button.textContent;
    update();
  };
}
update();
