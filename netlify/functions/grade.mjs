// POST /api/grade  -> checks a word-game answer against the answer lists and scores it.
import { dailyCategories } from "../../public/js/daily.js";
import { db, reply, checkGroupCode, cleanPlayer, cleanDay, playerKey, addToTotals, WORD_GAMES } from "../lib/common.mjs";
import { CATEGORY_NAMES, findAnswer, maxPopularity, commentFor, rankOf } from "../lib/answers.mjs";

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
  const timeUp = body.timeUp === true;
  if (!mode || !day || !player || (!answer && !timeUp) || ![0, 1, 2].includes(slot)) {
    return reply({ error: "Missing or bad information" }, 400);
  }

  const store = db();
  const category = dailyCategories(CATEGORY_NAMES, day, mode)[slot];
  const resultKey = `results/${mode}/${day}/${playerKey(player)}`;
  const result = (await store.get(resultKey, { type: "json" })) || { player, answers: [], total: 0 };
  const already = result.answers.find((a) => a.slot === slot);
  if (already) return reply({ ...already, alreadyAnswered: true });

  const match = timeUp ? null : findAnswer(category, answer);
  // A wrong answer can be retried until the 25 seconds run out, so it isn't saved.
  if (!match && !timeUp) return reply({ slot, category, answer, valid: false, retry: true, comment: commentFor(null, mode) });
  const popularity = match ? match.popularity : 0;
  const maxPop = maxPopularity(category);
  let score = 0;
  if (match) {
    score = mode === "rare"
      ? Math.max(5, Math.round(100 * (1 - popularity / maxPop)))
      : Math.max(1, Math.round((100 * popularity) / maxPop));
  }

  const entry = {
    slot, category, answer: answer || "(no answer)",
    canonical: match ? match.answer : answer,
    valid: Boolean(match), popularity, score, rank: rankOf(category, match),
    comment: timeUp ? "Time's up! ⏰" : commentFor(match, mode),
  };
  result.answers.push(entry);
  result.answers.sort((a, b) => a.slot - b.slot);
  result.total = result.answers.reduce((s, a) => s + a.score, 0);
  result.player = player;
  await store.setJSON(resultKey, result);
  if (result.answers.length === 3) await addToTotals(mode, player, result.total);
  return reply(entry);
};

export const config = { path: "/api/grade" };
