/**
 * Burmese (Myanmar) ASR Character Error Rate (CER), Unicode Normalization,
 * Runaway/Empty Guard, Unicode-Safe Word Deletion, and QWERTY Finger Mapping Suite.
 *
 * Run with: node cer_eval.mjs
 */

import assert from "node:assert/strict";

const ZAWGYI_SPECIFIC_RE = /[\u1060-\u1097\u1033\u1034\u103A\u107D-\u1084]|(\u1031[\u1000-\u1021])/;

export function normalizeBurmeseUnicode(input) {
  if (!input) return "";
  let text = String(input);
  if (ZAWGYI_SPECIFIC_RE.test(text) && /[\u1060-\u1097]/.test(text)) {
    const map = {
      "\u106A": "\u1009", "\u106B": "\u100A", "\u107D": "\u103C",
      "\u107E": "\u103C", "\u107F": "\u103C", "\u1080": "\u103C",
      "\u1081": "\u103C", "\u1082": "\u103C", "\u1083": "\u103C",
      "\u1084": "\u103C", "\u108F": "\u1014", "\u1090": "\u101B",
      "\u1033": "\u102F", "\u1034": "\u1030", "\u1039": "\u103A",
      "\u1094": "\u1037", "\u1095": "\u1037"
    };
    text = text.replace(/[\u106A\u106B\u107D-\u1084\u108F\u1090\u1033\u1034\u1039\u1094\u1095]/g, (m) => map[m] || m);
    text = text.replace(/\u1031([\u1000-\u1021])/g, "$1\u1031");
  }
  return text.normalize("NFC");
}

export function deleteLastWordUnicodeSafe(input) {
  const text = normalizeBurmeseUnicode(input).replace(/\s+$/u, "");
  if (!text) return "";

  if (typeof Intl !== "undefined" && Intl.Segmenter) {
    const segmenter = new Intl.Segmenter("my", { granularity: "word" });
    const segments = Array.from(segmenter.segment(text));
    if (segments.length <= 1) return "";
    let cutIdx = segments.length - 1;
    while (cutIdx > 0 && /^\s+$/u.test(segments[cutIdx].segment)) {
      cutIdx -= 1;
    }
    return text.slice(0, segments[cutIdx].index).replace(/\s+$/u, "");
  }
  return text.replace(/\S+$/u, "").replace(/\s+$/u, "");
}

export function validateAsrTranscript(raw) {
  const clean = normalizeBurmeseUnicode(raw).trim();
  if (!clean) return { ok: false, reason: "empty", text: "" };

  const tokens = clean.split(/\s+/);
  if (tokens.length >= 8) {
    const unique = new Set(tokens.map((t) => t.toLowerCase()));
    if (unique.size / tokens.length < 0.28) {
      return { ok: false, reason: "runaway_loop", text: "" };
    }
  }
  if (/(.{3,})\1{4,}/u.test(clean)) {
    return { ok: false, reason: "runaway_loop", text: "" };
  }
  return { ok: true, reason: "ok", text: clean };
}

export function computeCER(reference, hypothesis) {
  const refChars = Array.from(normalizeBurmeseUnicode(reference).replace(/\s+/g, ""));
  const hypChars = Array.from(normalizeBurmeseUnicode(hypothesis).replace(/\s+/g, ""));
  const n = refChars.length;
  const m = hypChars.length;
  if (n === 0) return m === 0 ? 0 : 1;

  const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 0; i <= n; i++) dp[i][0] = i;
  for (let j = 0; j <= m; j++) dp[0][j] = j;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const cost = refChars[i - 1] === hypChars[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[n][m] / n;
}

// Ground-truth QWERTY finger-to-key mapping verification
const GROUND_TRUTH_FINGER_MAP = {
  Q: "pinky", A: "pinky", Z: "pinky",
  W: "ring", S: "ring", X: "ring",
  E: "middle", D: "middle", C: "middle",
  R: "index", F: "index", V: "index", T: "index", G: "index", B: "index",
  Y: "index", H: "index", N: "index", U: "index", J: "index", M: "index",
  I: "middle", K: "middle", ",": "middle", "<": "middle",
  O: "ring", L: "ring", ".": "ring", ">": "ring",
  P: "pinky", ";": "pinky", ":": "pinky", "/": "pinky", "?": "pinky", "\"": "pinky",
  SPACE: "thumb"
};

console.log("Running KEO Workspace CER, Unicode, Deletion & QWERTY Mapping Tests...");

// 1. CER checks
assert.equal(computeCER("မင်္ဂလာပါ", "မင်္ဂလာပါ"), 0);
assert.equal(computeCER("ရန်ကုန် weather ရှာပါ", "ရန်ကုန် weather ရှာပါ"), 0);
const partialCer = computeCER("မင်္ဂလာပါ", "မင်္ဂလာ");
assert.ok(partialCer > 0 && partialCer < 0.35);

// 2. Empty & runaway loop guards
assert.deepEqual(validateAsrTranscript("   "), { ok: false, reason: "empty", text: "" });
assert.deepEqual(
  validateAsrTranscript("test test test test test test test test"),
  { ok: false, reason: "runaway_loop", text: "" }
);
assert.equal(validateAsrTranscript("မင်္ဂလာပါ Myanmar").ok, true);

// 3. Zawgyi-to-Unicode normalization
assert.equal(normalizeBurmeseUnicode("\u1031\u1000\u106B\u1033"), "\u1000\u1031\u100A\u102F");

// 4. Burmese Unicode-safe 1-word deletion
const afterOneDelete = deleteLastWordUnicodeSafe("ရန်ကုန် မြို့");
assert.ok(!/^[\u102B-\u103E]/.test(afterOneDelete));

// 5. QWERTY ground-truth mapping check (all 26 letters + home row + punctuation)
for (const ch of "ABCDEFGHIJKLMNOPQRSTUVWXYZ,.;/") {
  assert.ok(GROUND_TRUTH_FINGER_MAP[ch], `Missing finger mapping for ${ch}`);
}
assert.equal(GROUND_TRUTH_FINGER_MAP.F, "index");
assert.equal(GROUND_TRUTH_FINGER_MAP.J, "index");
assert.equal(GROUND_TRUTH_FINGER_MAP.SPACE, "thumb");

console.log("All KEO Workspace tests PASSED.");
