// The fun animated characters for the word games.
import { el } from "./common.js";

// ---------- Long Shot: an animal that evolves as your score grows ----------
const STAGES = [
  { min: 0, emoji: "🦕", name: "Sleepy Dino" },
  { min: 35, emoji: "🦖", name: "T-Rex" },
  { min: 75, emoji: "🦣", name: "Woolly Mammoth" },
  { min: 115, emoji: "🐺", name: "Wolf" },
  { min: 155, emoji: "🐆", name: "Cheetah" },
  { min: 195, emoji: "🦈", name: "Great White" },
  { min: 235, emoji: "🦅", name: "Eagle" },
  { min: 270, emoji: "🐉", name: "LEGENDARY Dragon" },
];
const stageFor = (score) => STAGES.filter((s) => score >= s.min).length - 1;

export function evolutionPanel() {
  const big = el("div", { class: "evo-big" });
  const walker = el("div", { class: "evo-walk" }, big);
  const sparkles = el("div", { class: "sparkles" }, ..."✨⭐✨💫✨⭐".split("").filter((c) => c.trim()).map((c, k) => el("span", { style: `--a:${k * 60}deg` }, c)));
  const stageBox = el("div", { class: "evo-stage" }, walker, sparkles);
  const name = el("div", { class: "evo-name" });
  const note = el("div", { class: "muted" });
  const ladder = el("div", { class: "evo-ladder" }, STAGES.map((s) => el("span", { title: s.name }, s.emoji)));
  const panel = el("div", { class: "card evo" }, stageBox, name, note, ladder);
  let current = -1;
  panel.update = (score) => {
    const k = stageFor(score);
    const nextStage = STAGES[k + 1];
    big.textContent = STAGES[k].emoji;
    name.textContent = current >= 0 && k > current ? `Evolved into ${STAGES[k].name}!` : STAGES[k].name;
    note.textContent = nextStage ? `${score} pts · ${nextStage.min - score} more to evolve` : `${score} pts · max evolution!`;
    [...ladder.children].forEach((c, j) => { c.className = j < k ? "past" : j === k ? "now" : "locked"; });
    if (current >= 0 && k > current) {
      big.classList.remove("evolve"); sparkles.classList.remove("burst"); void big.offsetWidth;
      big.classList.add("evolve"); sparkles.classList.add("burst");
    } else if (current >= 0) { big.classList.remove("happy"); void big.offsetWidth; big.classList.add("happy"); }
    current = k;
  };
  return panel;
}

// ---------- Hive Mind: Grumble, a spiky shell creature who flies higher for common answers ----------
const GRUMBLE = `<svg viewBox="0 0 100 100" aria-label="Grumble">
  <g class="g-spikes" fill="#14b8a6" stroke="#1f1d2b" stroke-width="3" stroke-linejoin="round">
    <path d="M22 44 L14 30 L30 36 Z"/><path d="M34 30 L32 14 L44 28 Z"/><path d="M52 27 L58 11 L64 29 Z"/><path d="M70 33 L82 22 L80 40 Z"/><path d="M80 48 L95 44 L86 58 Z"/>
  </g>
  <ellipse cx="54" cy="56" rx="36" ry="30" fill="#0f766e" stroke="#1f1d2b" stroke-width="3"/>
  <ellipse cx="44" cy="62" rx="30" ry="27" fill="#a855f7" stroke="#1f1d2b" stroke-width="3"/>
  <ellipse cx="42" cy="72" rx="18" ry="12" fill="#f5d0fe"/>
  <path d="M22 38 Q18 28 26 26" fill="none" stroke="#fde68a" stroke-width="5" stroke-linecap="round"/>
  <path d="M48 36 Q52 26 60 28" fill="none" stroke="#fde68a" stroke-width="5" stroke-linecap="round"/>
  <g class="g-eyes"><circle cx="32" cy="52" r="8" fill="#fff" stroke="#1f1d2b" stroke-width="2.5"/><circle cx="50" cy="52" r="8" fill="#fff" stroke="#1f1d2b" stroke-width="2.5"/>
  <circle class="g-pupil" cx="34" cy="53" r="3.5" fill="#1f1d2b"/><circle class="g-pupil" cx="52" cy="53" r="3.5" fill="#1f1d2b"/></g>
  <path d="M28 66 Q41 76 56 66" fill="#7f1d1d" stroke="#1f1d2b" stroke-width="2.5"/>
  <path d="M33 67 l2 4 l2 -4 M47 67 l2 4 l2 -4" fill="#fff" stroke="#fff" stroke-width="1.5"/>
  <rect class="g-foot l" x="26" y="84" width="12" height="9" rx="4" fill="#a855f7" stroke="#1f1d2b" stroke-width="2.5"/><rect class="g-foot r" x="48" y="84" width="12" height="9" rx="4" fill="#a855f7" stroke="#1f1d2b" stroke-width="2.5"/>
</svg>`;

const RIDES = {
  rocket:  { icon: "🚀", text: "ROCKET BLAST! Top answer!" },
  jetpack: { icon: "🔥", text: "Jetpack boost! Top 3 answer!" },
  balloon: { icon: "🎈", text: "Balloon ride! Top 10 answer." },
  hop:     { icon: "💨", text: "A little hop… not very common." },
  thud:    { icon: "💥", text: "Thud! Not on the list." },
};
export function rideFor(answer) {
  if (!answer.valid) return "thud";
  if (answer.rank === 1) return "rocket";
  if (answer.rank && answer.rank <= 3) return "jetpack";
  if (answer.rank && answer.rank <= 10) return "balloon";
  return "hop";
}

export function skyPanel() {
  const creature = el("div", { class: "grumble" });
  creature.innerHTML = GRUMBLE;
  const ride = el("div", { class: "ride" });
  const trail = el("div", { class: "trail" });
  const flyer = el("div", { class: "flyer" }, trail, ride, creature);
  const caption = el("div", { class: "sky-caption" }, "Grumble is waiting on the ground. Give common answers to make him fly!");
  const panel = el("div", { class: "sky" },
    el("div", { class: "sky-label", style: "bottom:88%" }, "🌌 Space"),
    el("div", { class: "sky-label", style: "bottom:62%" }, "☁️ Clouds"),
    el("div", { class: "sky-label", style: "bottom:36%" }, "🏔️ Mountains"),
    el("div", { class: "sky-label", style: "bottom:14%" }, "🌳 Treetops"),
    el("div", { class: "ground" }), flyer, caption);
  panel.update = (total, last) => {
    flyer.style.bottom = `calc(${Math.min(1, total / 300) * 76}% + 22px)`;
    if (last) {
      const r = RIDES[rideFor(last)];
      ride.textContent = r.icon;
      ride.className = `ride ${rideFor(last)}`;
      caption.textContent = `${r.text} (${total} / 300 pts)`;
      flyer.classList.remove("boost"); void flyer.offsetWidth; flyer.classList.add("boost");
      flyer.dataset.ride = rideFor(last);
      clearTimeout(flyer.t); flyer.classList.add("moving"); flyer.t = setTimeout(() => flyer.classList.remove("moving"), 1900);
    }
  };
  return panel;
}

// ---------- Flag Frenzy: your flag climbs the pole with every right answer ----------
export function flagpolePanel() {
  const pennant = el("div", { class: "pennant" }, "🚩");
  const caption = el("div", { class: "pole-caption" }, "Get flags right to raise yours to the top!");
  const panel = el("div", { class: "polebox" },
    el("div", { class: "pole" }),
    ...[["🥇 Gold", 90], ["🥈 Silver", 60], ["🥉 Bronze", 30]].map(([t, v]) => el("div", { class: "medal", style: `bottom:${12 + (v / 100) * 78}%` }, t)),
    pennant, caption);
  panel.update = (total, gained, name) => {
    pennant.style.bottom = `${12 + (total / 100) * 78}%`;
    if (gained != null) {
      caption.textContent = gained ? `+${gained}! ${name} raises your flag to ${total}.` : `${name}: no points this time.`;
      pennant.classList.remove("wave"); void pennant.offsetWidth; pennant.classList.add("wave");
    }
  };
  return panel;
}

// ---------- Globe Drop: a plane flies further around the world with each country ----------
export function flightPanel(count) {
  const plane = el("div", { class: "plane" }, "✈️");
  const caption = el("div", { class: "flight-caption" }, "Your plane is waiting at the gate…");
  const stops = Array.from({ length: count }, (_, k) => el("span", { class: "stop", style: `left:${((k + 1) / count) * 92}%` }));
  const panel = el("div", { class: "flight" }, el("div", { class: "route" }), ...stops, plane, caption);
  panel.update = (total, max, gained, name) => {
    plane.style.left = `${(total / max) * 92}%`;
    if (gained != null) {
      caption.textContent = gained >= 100 ? `Bullseye on ${name}! Full speed ahead! 🎯` : gained >= 50 ? `Close to ${name}! +${gained}` : gained > 0 ? `${name}: a bit off, +${gained}` : `${name}: way off! Turbulence… 🌪️`;
      plane.classList.remove("zoom"); void plane.offsetWidth; plane.classList.add("zoom");
    }
  };
  return panel;
}
