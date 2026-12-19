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
    result = pack(search, element("query").value.trim(), limit, reserve);
  } catch (error) {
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
    element("query").value = button.textContent;
    update();
  };
}
update();
