// Reads the answer lists and checks players' answers against them. No AI, no cost.
import { RAW } from "../data/answers.mjs";
import { answerKey, bestMatch } from "../../public/js/match.js";
export { answerKey };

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
  return bestMatch(CATEGORIES.get(category) || [], text);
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

// 1 = the most common answer. null for answers almost nobody gives.
export function rankOf(category, entry) {
  if (!entry || !entry.popularity) return null;
  const list = CATEGORIES.get(category) || [];
  return 1 + list.filter((e) => e.popularity > entry.popularity).length;
}
