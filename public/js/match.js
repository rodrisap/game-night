// Forgiving text matching, shared by the browser and the server.
// Ignores capitals, accents, "the", plurals and spaces, and allows small typos.

function normalize(text) {
  return String(text || "")
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’`.]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^(the|a|an|el|la|los|las) /, "");
}

function singular(word) {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 4 && /(ches|shes|xes|ses|zes|oes)$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss") && !word.endsWith("us")) return word.slice(0, -1);
  return word;
}

export function answerKey(text) {
  return normalize(text).split(" ").map(singular).join("");
}

export function editDistance(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 99;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return row[b.length];
}

// entries: [{ keys: [...] , ...}]  -> best matching entry or null
export function bestMatch(entries, text) {
  const key = answerKey(text);
  if (!key) return null;
  for (const e of entries) if (e.keys.includes(key)) return e;
  const allowed = key.length >= 8 ? 2 : key.length >= 5 ? 1 : 0;
  if (!allowed) return null;
  let best = null, bestDist = allowed + 1;
  for (const e of entries) for (const k of e.keys) {
    const d = editDistance(key, k);
    if (d < bestDist) { best = e; bestDist = d; }
  }
  return best;
}
