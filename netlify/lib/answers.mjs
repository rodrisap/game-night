// Reads the answer lists and checks players' answers against them. No AI, no cost.
import { RAW } from "../data/answers.mjs";

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’`.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^(the|a|an|el|la|los|las) /, "");
}

function singular(word) {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 4 && /(ches|shes|xes|ses|zes|oes)$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss") && !word.endsWith("us")) return word.slice(0, -1);
  return word;
}

// The "matching key": lowercase, no accents, no plurals, no spaces.
export function answerKey(text) {
  return normalize(text).split(" ").map(singular).join("");
}

function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

function parse(raw) {
  const categories = new Map();
  for (const block of raw.split(/^## /m).slice(1)) {
    const [titleLine, ...rest] = block.split("\n");
    const name = titleLine.trim();
    const answers = [];
    const seen = new Set();
    for (const item of rest.join(" ").split(";")) {
      const m = item.trim().match(/^(.*?)\s*(?:\(([^)]*)\))?\s*(\d+)?$/);
      if (!m || !m[1]) continue;
      const answer = m[1].trim();
      const key = answerKey(answer);
      if (!key || seen.has(key)) continue;
      seen.add(key);
      const aliases = (m[2] || "").split(",").map((s) => s.trim()).filter(Boolean);
      answers.push({ answer, popularity: Number(m[3] || 0), keys: [key, ...aliases.map(answerKey)] });
    }
    categories.set(name, answers);
  }
  return categories;
}

export const CATEGORIES = parse(RAW);
export const CATEGORY_NAMES = [...CATEGORIES.keys()];

export function findAnswer(category, text) {
  const list = CATEGORIES.get(category) || [];
  const key = answerKey(text);
  if (!key) return null;
  for (const entry of list) if (entry.keys.includes(key)) return entry;
  // Allow small typos: 1 letter off for medium words, 2 for long words.
  const allowed = key.length >= 8 ? 2 : key.length >= 5 ? 1 : 0;
  if (!allowed) return null;
  let best = null, bestDist = allowed + 1;
  for (const entry of list) {
    for (const k of entry.keys) {
      const d = editDistance(key, k);
      if (d < bestDist) { best = entry; bestDist = d; }
    }
  }
  return best;
}

export function topAnswers(category, count = 10) {
  return (CATEGORIES.get(category) || [])
    .slice()
    .sort((a, b) => b.popularity - a.popularity)
    .slice(0, count)
    .map(({ answer, popularity }) => ({ answer, popularity }));
}

export function maxPopularity(category) {
  return Math.max(1, ...(CATEGORIES.get(category) || []).map((e) => e.popularity));
}

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export function commentFor(entry, mode) {
  if (!entry) return pick([
    "Hmm, that one isn't on our list. Maybe a typo, or maybe it's too creative!",
    "Not on the list, sorry! Try spelling it the most common way next time.",
    "Our list doesn't have that one. If you're sure it's right, argue it out in the group chat!",
  ]);
  const p = entry.popularity;
  if (p === 0) return mode === "rare"
    ? pick(["Wow, a true deep cut! Almost nobody says that.", "Super rare pick. Big brain move!", "Hardly anyone would think of that one!"])
    : pick(["Correct, but almost nobody else would say that.", "Valid, but way too unique for this game!"]);
  if (p >= 15) return mode === "rare"
    ? pick(["That's what everybody says!", "Very popular choice, so not many points.", "Half the world would say that one!"])
    : pick(["Great minds think alike! Super common answer.", "Exactly what the crowd would say!", "You read everyone's mind!"]);
  return pick(["Nice one!", "Solid answer!", "Good pick!", "Not bad at all!"]);
}
