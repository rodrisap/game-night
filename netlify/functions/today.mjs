// GET /api/today?mode=rare&day=2026-01-31  -> the three categories for that day.
import { dailyCategories } from "../../public/js/daily.js";
import { reply, cleanDay, WORD_GAMES } from "../lib/common.mjs";
import { CATEGORY_NAMES } from "../lib/answers.mjs";

export default async (req) => {
  const url = new URL(req.url);
  const mode = url.searchParams.get("mode");
  const day = cleanDay(url.searchParams.get("day"));
  if (!WORD_GAMES.includes(mode) || !day) return reply({ error: "Bad request" }, 400);
  return reply({ categories: dailyCategories(CATEGORY_NAMES, day, mode) });
};

export const config = { path: "/api/today" };
