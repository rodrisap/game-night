// GET /api/board?game=rare&day=2026-01-31  -> everyone's results for that day + all-time totals.
import categories from "../../public/data/categories.json" with { type: "json" };
import { dailyCategories } from "../../public/js/daily.js";
import { db, reply, checkGroupCode, cleanDay, SCORE_GAMES, WORD_GAMES } from "../lib/common.mjs";

export default async (req) => {
  const denied = checkGroupCode(req);
  if (denied) return denied;

  const url = new URL(req.url);
  const game = url.searchParams.get("game");
  const day = cleanDay(url.searchParams.get("day"));
  if (game === "ping") return reply({ ok: true });
  if (!(game in SCORE_GAMES) && !WORD_GAMES.includes(game)) return reply({ error: "Unknown game" }, 400);
  if (!day) return reply({ error: "Bad day" }, 400);

  const store = db();
  const { blobs } = await store.list({ prefix: `results/${game}/${day}/` });
  const today = (await Promise.all(blobs.map((b) => store.get(b.key, { type: "json" })))).filter(Boolean);
  today.sort((a, b) => b.total - a.total);

  const totalsObj = (await store.get(`totals/${game}`, { type: "json" })) || {};
  const allTime = Object.values(totalsObj).sort((a, b) => b.total - a.total);

  let reveal = null;
  if (WORD_GAMES.includes(game)) {
    const cats = dailyCategories(categories, day, game);
    reveal = await Promise.all(
      cats.map(async (category) => ({
        category,
        reference: await store.get(`reference/${day}/${category}`, { type: "json" }),
      }))
    );
  }
  return reply({ game, day, today, allTime, reveal });
};

export const config = { path: "/api/board" };
