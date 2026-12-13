// Things every page uses: the player's name, the group code, talking to the server, and the top menu.
import { todayString } from "./daily.js";
import { PREVIEW } from "./config.js";

export const GAMES = {
  rare:   { name: "Long Shot",   emoji: "🎯", color: "var(--c-rare)", page: "word.html?mode=rare",   blurb: "Name something in the category. The RARER your answer, the more points, and your animal evolves!" },
  common: { name: "Hive Mind",   emoji: "🐝", color: "var(--c-common)", page: "word.html?mode=common", blurb: "Name something in the category. The MORE COMMON your answer, the higher Grumble flies!" },
  year:   { name: "Time Hop",    emoji: "⏳", color: "var(--c-year)", page: "year.html",   blurb: "Guess the year each event happened. The closer you are, the further your time traveler runs." },
  flags:  { name: "Flag Frenzy", emoji: "🚩", color: "var(--c-flags)", page: "flags.html",  blurb: "Ten flags. Type the country. Clues help, but cost points!" },
  globe:  { name: "Globe Drop",  emoji: "🌍", color: "var(--c-globe)", page: "globe.html",  blurb: "Spin the 3D world and tap where each country is." },
};

export const today = todayString();

export function getPlayer() { return localStorage.getItem("gn-player") || ""; }
export function getCode() { return localStorage.getItem("gn-code") || ""; }

export async function api(path, body) {
  if (PREVIEW) return (await import("./preview-api.js")).handle(path, body);
  const res = await fetch(path, {
    method: body ? "POST" : "GET",
    headers: { "content-type": "application/json", "x-group-code": getCode() },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({ error: "Server problem" }));
  if (res.status === 401) { showSetup("That group code didn't work. Ask whoever set up the site."); throw new Error(data.error); }
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  return data;
}

// Remember locally that you've played today (so the home page can show ✓).
export function markPlayed(game, data) { localStorage.setItem(`gn-played/${game}/${today}`, JSON.stringify(data ?? true)); }
export function playedToday(game) {
  const v = localStorage.getItem(`gn-played/${game}/${today}`);
  return v ? JSON.parse(v) : null;
}

export function el(tag, attrs = {}, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") e.className = v;
    else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v);
  }
  for (const c of children.flat()) if (c != null) e.append(c);
  return e;
}

function showSetup(message) {
  document.querySelector(".modal-back")?.remove();
  const name = el("input", { type: "text", placeholder: "Your name (e.g. Rodri)", maxlength: "20", value: getPlayer() });
  const code = el("input", { type: "password", placeholder: "Group code (if you have one)", value: getCode() });
  const err = el("p", { class: "error" }, message || "");
  const back = el("div", { class: "modal-back" },
    el("form", { class: "modal stack", onsubmit: (e) => {
      e.preventDefault();
      if (!name.value.trim()) { err.textContent = "Please type a name."; return; }
      localStorage.setItem("gn-player", name.value.trim().slice(0, 20));
      localStorage.setItem("gn-code", code.value.trim());
      location.reload();
    } },
      el("h2", { style: "margin:0" }, "Who's playing? 👋"),
      el("p", { class: "muted" }, "Your name shows on the leaderboard so friends can see your scores."),
      name, code, err,
      el("button", { type: "submit" }, "Let's play"),
    ));
  document.body.append(back);
  name.focus();
}

export function setupPage() {
  const header = el("header", { class: "top" },
    el("a", { class: "logo", href: "index.html" }, "Game ", el("span", {}, "Night")),
    el("nav", {},
      el("a", { href: "index.html", class: "hide-sm" }, "Games"),
      el("a", { href: "board.html" }, "🏆 Scores"),
      el("span", { class: "who", onclick: () => showSetup() }, getPlayer() ? `👤 ${getPlayer()}` : "Sign in")));
  document.body.prepend(header);
  if (!getPlayer()) showSetup();
  return getPlayer();
}

// Is this a practice round? (practice = random puzzle, score not saved)
export const practice = new URLSearchParams(location.search).has("practice");
export const seedDay = practice ? `practice-${Math.random()}` : today;

// If you already played today, show your result instead of the game.
export function alreadyPlayedBox(game) {
  const played = playedToday(game);
  if (practice || !played) return null;
  return el("div", { class: "card stack", style: "text-align:center" },
    el("div", { class: "muted" }, "You already played today's puzzle"),
    el("div", { class: "score" }, `${played.total ?? ""} pts`),
    el("div", { class: "row", style: "justify-content:center;flex-wrap:wrap" },
      el("a", { class: "btn", href: `board.html?game=${game}` }, "🏆 See friends' scores"),
      el("a", { class: "btn secondary", href: `${GAMES[game].page}${GAMES[game].page.includes("?") ? "&" : "?"}practice=1` }, "Practice round")),
    el("p", { class: "muted" }, "Come back tomorrow for a new one!"));
}

// Shows the final score and saves it (unless it's practice).
export async function finishGame(game, total, max, details) {
  const box = el("div", { class: "card stack", style: "text-align:center;margin-top:16px" },
    el("div", { class: "muted" }, practice ? "Practice score" : "Your score today"),
    el("div", { class: "score" }, `${total} / ${max}`));
  const status = el("p", { class: "muted" }, practice ? "Practice rounds aren't saved." : "Saving…");
  box.append(status, el("div", { class: "row", style: "justify-content:center;flex-wrap:wrap" },
    el("a", { class: "btn", href: `board.html?game=${game}` }, "🏆 See friends' scores"),
    el("a", { class: "btn secondary", href: `${GAMES[game].page}${GAMES[game].page.includes("?") ? "&" : "?"}practice=1` }, "Practice round")));
  if (!practice) {
    try {
      const saved = await api("/api/submit", { game, day: today, player: getPlayer(), score: total, details });
      markPlayed(game, { total: saved.total });
      status.textContent = saved.alreadyPlayed ? `You'd already played today, so your first score (${saved.total}) counts.` : "Saved! Your friends can see it now.";
    } catch (e) { status.textContent = `Couldn't save: ${e.message}`; }
  }
  return box;
}

// A countdown bar. Calls onDone when time runs out. Returns an element with .stop().
export function countdown(seconds, onDone) {
  const fill = el("div", { class: "timer-fill" });
  const label = el("span", { class: "timer-label" }, `${seconds}s`);
  const box = el("div", { class: "timer" }, el("div", { class: "timer-bar" }, fill), label);
  const end = Date.now() + seconds * 1000;
  const tick = () => {
    const left = Math.max(0, end - Date.now());
    fill.style.width = `${(left / (seconds * 1000)) * 100}%`;
    label.textContent = `${Math.ceil(left / 1000)}s`;
    box.classList.toggle("hurry", left < 8000);
    if (left <= 0) { box.stop(); onDone(); }
  };
  const id = setInterval(tick, 100);
  box.stop = () => clearInterval(id);
  tick();
  return box;
}
