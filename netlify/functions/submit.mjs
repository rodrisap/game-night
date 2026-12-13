// POST /api/submit  -> saves a score for the year, flag and globe games.
import { db, reply, checkGroupCode, cleanPlayer, cleanDay, playerKey, addToTotals, SCORE_GAMES } from "../lib/common.mjs";

export default async (req) => {
  if (req.method !== "POST") return reply({ error: "Use POST" }, 405);
  const denied = checkGroupCode(req);
  if (denied) return denied;

  const body = await req.json().catch(() => ({}));
  const game = body.game in SCORE_GAMES ? body.game : null;
  const day = cleanDay(body.day);
  const player = cleanPlayer(body.player);
  if (!game || !day || !player) return reply({ error: "Missing or bad information" }, 400);

  const score = Math.max(0, Math.min(SCORE_GAMES[game], Math.round(Number(body.score) || 0)));
  const details = Array.isArray(body.details) ? body.details.slice(0, 20).map((d) => String(d).slice(0, 120)) : [];

  const store = db();
  const key = `results/${game}/${day}/${playerKey(player)}`;
  const existing = await store.get(key, { type: "json" });
  if (existing) return reply({ ...existing, alreadyPlayed: true });

  const result = { player, total: score, details };
  await store.setJSON(key, result);
  await addToTotals(game, player, score);
  return reply(result);
};

export const config = { path: "/api/submit" };
