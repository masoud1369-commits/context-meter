"use strict";

function terms(text) {
  const normalized = text.normalize("NFKC").toLowerCase().replaceAll("ي", "ی").replaceAll("ك", "ک")
    .replace(/(\p{Script=Arabic})\u200c(?=\p{Script=Arabic})/gu, "$1");
  return (normalized.match(/[\p{L}\p{N}]+/gu) || [])
    .map(word => word.replace(/^(\p{Script=Arabic}{3,})ها(?:یی?)?$/u, "$1"));
}

function demoTokens(text) {
  return (text.match(/[\p{L}\p{N}]+|[^\s]/gu) || []).length;
}

function createIndex(documents) {
  const frequency = new Map();
  const rows = documents.map(({id, text}) => ({id, text, words: terms(text)}));
  for (const {words} of rows) {
    for (const word of new Set(words)) {
      frequency.set(word, (frequency.get(word) || 0) + 1);
    }
  }

  function vector(words) {
    const weights = new Map();
    for (const word of words) {
      if (!frequency.has(word)) continue;
      const idf = 1 + Math.log((rows.length + 1) / (frequency.get(word) + 1));
      weights.set(word, (weights.get(word) || 0) + idf);
    }
    const norm = Math.sqrt([...weights.values()].reduce((sum, value) => sum + value ** 2, 0));
    for (const [word, value] of weights) weights.set(word, value / norm);
    return weights;
  }

  const indexed = rows.map(({id, text, words}) => ({id, text, weights: vector(words)}));
  return function search(question) {
    const query = vector(terms(question));
    return indexed.map(({id, text, weights}) => {
      let score = 0;
      for (const [word, value] of query) score += value * (weights.get(word) || 0);
      return {id, text, score};
    }).sort((left, right) => right.score - left.score);
  };
}

function pack(search, question, limit, reserve, count = demoTokens) {
  if (![limit, reserve].every(value => Number.isSafeInteger(value) && value >= 0)) {
    throw new RangeError("Use whole, nonnegative budgets.");
  }
  function measure(text) {
    const size = count(text);
    if (!Number.isSafeInteger(size) || size < 0) throw new RangeError("Invalid token count.");
    return size;
  }
  let prompt = "Use only the supplied sources. Cite source IDs.\nQuestion: " + question + "\nSources:";
  const base = measure(prompt);
  if (base + reserve > limit) throw new RangeError("Question and reply reserve exceed the window.");
  const seen = new Set();
  const decisions = search(question).map(row => {
    const key = row.text.trim().replace(/\s+/g, " ");
    const candidate = prompt + "\n[" + row.id + "] " + row.text;
    let status = "included";
    if (row.score <= 0) status = "no match";
    else if (seen.has(key)) status = "duplicate";
    else if (measure(candidate) + reserve > limit) status = "over budget";
    else {
      prompt = candidate;
      seen.add(key);
    }
    return {...row, status};
  });
  const used = measure(prompt);
  return {prompt, decisions, base, used, reserve, remaining: limit - reserve - used};
}

if (typeof module !== "undefined") module.exports = {createIndex, pack, demoTokens};
