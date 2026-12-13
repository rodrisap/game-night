// POST /api/grade  -> Claude checks a word-game answer and scores it.
import categories from "../../public/data/categories.json" with { type: "json" };
import { dailyCategories } from "../../public/js/daily.js";
import { db, reply, checkGroupCode, cleanPlayer, cleanDay, playerKey, normalizeAnswer, addToTotals, WORD_GAMES } from "../lib/common.mjs";
import { buildReference, gradeAnswer } from "../lib/claude.mjs";

export default async (req) => {
  if (req.method !== "POST") return reply({ error: "Use POST" }, 405);
  const denied = checkGroupCode(req);
  if (denied) return denied;

  const body = await req.json().catch(() => ({}));
  const mode = WORD_GAMES.includes(body.mode) ? body.mode : null;
  const day = cleanDay(body.day);
  const player = cleanPlayer(body.player);
  const slot = Number(body.slot);
  const answer = String(body.answer || "").trim().slice(0, 60);
  if (!mode || !day || !player || !answer || ![0, 1, 2].includes(slot)) {
    return reply({ error: "Missing or bad information" }, 400);
  }

  const store = db();
  const category = dailyCategories(categories, day, mode)[slot];
  const resultKey = `results/${mode}/${day}/${playerKey(player)}`;
  const result = (await store.get(resultKey, { type: "json" })) || { player, answers: [], total: 0 };
  const already = result.answers.find((a) => a.slot === slot);
  if (already) return reply({ ...already, alreadyAnswered: true });

  try {
    // 1) The list of common answers for this category (made once, then reused).
    const refKey = `reference/${day}/${category}`;
    let reference = await store.get(refKey, { type: "json" });
    if (!reference) {
      reference = await buildReference(category);
      await store.setJSON(refKey, reference);
    }

    // 2) Grade the answer (or reuse the grade if someone already gave the same answer).
    const cacheKey = `graded/${day}/${category}`;
    const cache = (await store.get(cacheKey, { type: "json" })) || {};
    const norm = normalizeAnswer(answer);
    let grade = cache[norm];
    if (!grade) {
      grade = await gradeAnswer(category, answer, reference);
      grade.popularity = Math.max(0, Math.min(100, Math.round(grade.popularity)));
      cache[norm] = grade;
      if (grade.valid) cache[normalizeAnswer(grade.canonical)] = grade;
      await store.setJSON(cacheKey, cache);
    }

    // 3) Turn popularity into points (0-100).
    const maxPop = Math.max(grade.popularity, ...reference.top.map((r) => r.popularity), 1);
    let score = 0;
    if (grade.valid) {
      score = mode === "rare"
        ? Math.max(5, Math.round(100 * (1 - grade.popularity / maxPop)))
        : Math.max(1, Math.round((100 * grade.popularity) / maxPop));
    }

    const entry = {
      slot, category, answer,
      canonical: grade.canonical, valid: grade.valid,
      popularity: grade.popularity, comment: grade.comment, score,
    };
    result.answers.push(entry);
    result.answers.sort((a, b) => a.slot - b.slot);
    result.total = result.answers.reduce((s, a) => s + a.score, 0);
    result.player = player;
    await store.setJSON(resultKey, result);
    if (result.answers.length === 3) await addToTotals(mode, player, result.total);
    return reply(entry);
  } catch (err) {
    console.error(err);
    return reply({ error: "The judge had a problem. Try again in a moment." }, 502);
  }
};

export const config = { path: "/api/grade" };
