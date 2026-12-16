// The Funniest One-Line Text From Your Cat at 3 A.M.
//
// The entry is a single line, but picking it is the whole job. Thousands of
// cat texts lean on the same handful of props (the half-empty bowl, the
// hairball in the shoe, rent due in tuna), so this program keeps a small
// pool of original drafts and scores each one the way a tired human would
// read it at 3 A.M.: concrete detail beats a generic complaint, a dry
// twist at the end beats an exclamation mark, and a real timestamp makes
// the whole thing feel like it actually happened two minutes ago.
// The highest-scoring line is written to /output/entry.txt. The scoring
// is pure arithmetic over fixed strings, so every run writes identical
// bytes.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Drafts written for this entry. Each one is a small confession, threat,
// or incident report, because a cat texting at 3 A.M. is never just
// saying hello.
const CANDIDATES = [
  "i moved your wedding ring somewhere safe. i'll remember where around 4 a.m. probably. sleep tight.",
  "i licked the butter smooth again so it looks untouched. you're welcome. tomorrow's toast is pre-seasoned.",
  "your toothbrush fell in the sink. unrelated: my teeth have never been cleaner. minty. anyway, breakfast?",
  "the ice maker dropped ice at 2:58. i defended this house for six full minutes. the cubes live under the fridge now.",
  "i used the talking buttons you bought me: 'outside, outside, outside.' consider this a union vote.",
  "you left the shower dripping for me, right? say yes. i've been in the tub an hour telling it secrets.",
  "i dragged your sock to the water bowl and baptized it. it's clean now. it's also wet forever. you're welcome.",
  "good news: i caught the fly. bad news: i ate the evidence and now i can hear colors. open a window for my spirit.",
  "wake up. something in the kitchen made a noise and i need a witness who can open cans.",
  "i sat on your chest and watched you breathe for a while. good news: still doing it. bad news: i'm bored now.",
];

// Props that show up in nearly every cat joke ever told. A draft that
// reaches for one of these has to work much harder to feel original.
const SATURATED_PROPS = [
  "bowl",
  "rent",
  "mug",
  "shoe",
  "moth",
  "scream",
  "legally",
  "hallway",
  "glasses",
  "charger",
  "alarm",
  "hairball",
  "red dot",
  "laser",
];

// Specific, physical things a reader can picture in their own kitchen or
// bathroom. Specificity is what separates a real 3 A.M. text from a meme.
const CONCRETE_DETAILS = [
  "ring",
  "butter",
  "toast",
  "toothbrush",
  "sink",
  "minty",
  "ice",
  "cubes",
  "fridge",
  "buttons",
  "shower",
  "tub",
  "secrets",
  "sock",
  "fly",
  "window",
  "spirit",
  "kitchen",
  "cans",
  "chest",
];

// Abstract or supernatural payoffs ("hear colors", "my spirit") read
// like a joke someone wrote about a cat, not a text a cat sent. The
// brief asks for human and specific, so these cost points. The first
// draft of this scorer crowned the fly line on twist markers alone;
// this penalty is the correction.
const ABSTRACT_PAYOFFS = ["spirit", "colors", "union vote", "legally a"];

// Little hinge words that signal the joke is turning: a confession, a
// consequence, a consequence that is still true in the morning.
const TWIST_MARKERS = [
  "probably",
  "unrelated",
  "again",
  "forever",
  "now.",
  "anyway",
  "bad news",
  "good news",
];

function countHits(text, phrases) {
  let hits = 0;
  for (const phrase of phrases) {
    if (text.includes(phrase)) hits += 1;
  }
  return hits;
}

function scoreCandidate(line) {
  const text = line.toLowerCase();
  let score = 0;

  // A timestamp two minutes before 3 A.M. is the most honest detail a
  // cat text can carry: something just happened, and you missed it.
  // It is also the brief itself, so it outweighs any single prop.
  if (/\d:\d\d/.test(text)) score += 9;

  // Grounded beats absurd: see ABSTRACT_PAYOFFS above.
  score -= countHits(text, ABSTRACT_PAYOFFS) * 5;

  // Picture-able props, three points each.
  score += countHits(text, CONCRETE_DETAILS) * 3;

  // A turn in the story is worth more than another prop.
  score += countHits(text, TWIST_MARKERS) * 4;

  // Recycled props cost heavily; originality is judged head-to-head.
  score -= countHits(text, SATURATED_PROPS) * 8;

  // First person, present tense, no shouting. Dry beats loud.
  if (text.startsWith("i ") || text.includes(" i ")) score += 2;
  if (text.includes("!")) score -= 2;
  if (text === line) score += 1; // all-lowercase reads like a real text

  // Length sweet spot: long enough for a setup and a payoff, short
  // enough to land before the human falls back asleep.
  const length = [...line].length;
  if (length >= 85 && length <= 115) score += 6;
  else if (length >= 70 && length < 85) score += 3;
  else if (length > 115 && length <= 120) score += 2;

  // Three short sentences is the natural rhythm of a cat incident
  // report: what happened, what I did, what is true now.
  const sentences = line.split(". ").length;
  if (sentences === 3) score += 3;

  return score;
}

function pickWinner(candidates) {
  let best = null;
  let bestScore = -Infinity;
  for (const line of candidates) {
    // Gate first: one line, 1-120 characters, not only whitespace.
    if (line.includes("\n")) continue;
    const length = [...line].length;
    if (length < 1 || length > 120) continue;
    if (line.trim().length === 0) continue;
    const score = scoreCandidate(line);
    // Strictly-greater keeps the earliest draft on a tie, which makes
    // the choice stable and the output deterministic.
    if (score > bestScore) {
      best = line;
      bestScore = score;
    }
  }
  if (best === null) throw new Error("no candidate passed the gate");
  return best;
}

const entry = pickWinner(CANDIDATES);

// The grader reads /output/entry.txt. When run locally outside the
// grader, /output may not exist or may not be writable, so fall back to
// a local output folder with exactly the same bytes.
const targets = ["/output/entry.txt", "output/entry.txt"];
let written = null;
for (const target of targets) {
  try {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, entry + "\n", "utf8");
    written = target;
    break;
  } catch {
    // Try the next target; the content never changes.
  }
}
if (written === null) throw new Error("could not write entry.txt");
console.log(entry);
