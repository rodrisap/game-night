import { getStore } from "@netlify/blobs";

export const SCORE_GAMES = { year: 500, flags: 100, globe: 500 };
export const WORD_GAMES = ["rare", "common"];

export function db() {
  return getStore({ name: "game-night", consistency: "strong" });
}

export function reply(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", "cache-control": "no-store" },
  });
}

// If you set GROUP_CODE in Netlify, only people who know the code can play.
// This stops strangers from using up your Claude credits.
export function checkGroupCode(req) {
  const code = process.env.GROUP_CODE;
  if (!code) return null;
  const sent = req.headers.get("x-group-code") || "";
  if (sent.trim().toLowerCase() !== code.trim().toLowerCase()) {
    return reply({ error: "Wrong group code" }, 401);
  }
  return null;
}

export function cleanPlayer(name) {
  const n = String(name || "").trim().replace(/\s+/g, " ").slice(0, 20);
  return n.length ? n : null;
}

export function playerKey(name) {
  return name.toLowerCase().replace(/[^a-z0-9áéíóúñü]+/g, "-");
}

export function cleanDay(day) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(day)) ? String(day) : null;
}

export function normalizeAnswer(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

// Keeps a running all-time total for each player in each game.
export async function addToTotals(game, player, score) {
  const store = db();
  const key = `totals/${game}`;
  const totals = (await store.get(key, { type: "json" })) || {};
  const k = playerKey(player);
  const row = totals[k] || { player, total: 0, games: 0, best: 0 };
  row.player = player;
  row.total += score;
  row.games += 1;
  row.best = Math.max(row.best, score);
  totals[k] = row;
  await store.setJSON(key, totals);
}
