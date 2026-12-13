// Offline stand-in for the Netlify server, used only by the preview build.
// Scores are kept in this browser only.
import { dailyCategories } from "./daily.js";
import { CATEGORY_NAMES, findAnswer, maxPopularity, commentFor, rankOf, topAnswers } from "./answers.js";

const KEY = "gn-preview-db";
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
const save = (db) => { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch {} };
const pk = (name) => name.toLowerCase();

function addTotals(db, game, player, score) {
  db.totals ??= {}; db.totals[game] ??= {};
  const row = db.totals[game][pk(player)] ??= { player, total: 0, games: 0, best: 0 };
  row.total += score; row.games += 1; row.best = Math.max(row.best, score);
}

export async function handle(path, body) {
  const url = new URL(path, location.href);
  const db = load();
  db.results ??= {};
  if (url.pathname.endsWith("/api/today")) {
    return { categories: dailyCategories(CATEGORY_NAMES, url.searchParams.get("day"), url.searchParams.get("mode")) };
  }
  if (url.pathname.endsWith("/api/grade")) {
    const { mode, day, player, slot, answer, timeUp } = body;
    const category = dailyCategories(CATEGORY_NAMES, day, mode)[slot];
    const key = `${mode}/${day}/${pk(player)}`;
    const result = db.results[key] ??= { player, answers: [], total: 0 };
    const old = result.answers.find((a) => a.slot === slot);
    if (old) return old;
    const match = timeUp ? null : findAnswer(category, answer);
    if (!match && !timeUp) return { slot, category, answer, valid: false, retry: true, comment: commentFor(null, mode) };
    const popularity = match ? match.popularity : 0, maxPop = maxPopularity(category);
    const score = !match ? 0 : mode === "rare" ? Math.max(5, Math.round(100 * (1 - popularity / maxPop))) : Math.max(1, Math.round((100 * popularity) / maxPop));
    const entry = { slot, category, answer: answer || "(no answer)", canonical: match ? match.answer : answer, valid: !!match, popularity, score, rank: rankOf(category, match), comment: timeUp ? "Time's up! ⏰" : commentFor(match, mode) };
    result.answers.push(entry); result.answers.sort((a, b) => a.slot - b.slot);
    result.total = result.answers.reduce((s, a) => s + a.score, 0);
    if (result.answers.length === 3) addTotals(db, mode, player, result.total);
    save(db);
    return entry;
  }
  if (url.pathname.endsWith("/api/submit")) {
    const { game, day, player, score, details } = body;
    const key = `${game}/${day}/${pk(player)}`;
    if (db.results[key]) return { ...db.results[key], alreadyPlayed: true };
    db.results[key] = { player, total: Math.round(score), details };
    addTotals(db, game, player, Math.round(score));
    save(db);
    return db.results[key];
  }
  if (url.pathname.endsWith("/api/board")) {
    const game = url.searchParams.get("game"), day = url.searchParams.get("day");
    const today = Object.entries(db.results).filter(([k]) => k.startsWith(`${game}/${day}/`)).map(([, v]) => v).sort((a, b) => b.total - a.total);
    const allTime = Object.values(db.totals?.[game] || {}).sort((a, b) => b.total - a.total);
    const reveal = ["rare", "common"].includes(game)
      ? dailyCategories(CATEGORY_NAMES, day, game).map((category) => ({ category, reference: { top: topAnswers(category, 10) } }))
      : null;
    return { game, day, today, allTime, reveal };
  }
  throw new Error("Unknown request");
}
