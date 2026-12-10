// POST /tutor: prompt, retrieval of a similar solved example, and answer checks.
// The prompt text must stay identical to kaggle/qadam_sft.py, which fine-tunes the model on this exact format.
import { readFileSync } from "node:fs";

export const SUBJECTS = { math: "математика", physics: "физика", chemistry: "химия", informatics: "информатика" };

export const SYSTEM = {
  ru: "Ты — репетитор по математике, физике, химии и информатике. Найди ошибку ученика и покажи путь " +
    "к решению, не называя верный ответ. Отвечай по-русски в JSON с полями diagnosis, hint_steps, check_question.",
  kk: "Сен — математика, физика, химия және информатика пәндерінің репетиторысың. Оқушының қатесін тауып, " +
    "дұрыс жауапты атамай шешу жолын көрсет. Қазақша JSON түрінде жауап бер: diagnosis, hint_steps, check_question."
};

const LABELS = {
  ru: ["Предмет", "Задача", "Верный ответ", "Ответ ученика", "Оценка: ответ ученика верный.", "Оценка: ответ ученика неверный."],
  kk: ["Пән", "Есеп", "Дұрыс жауап", "Оқушының жауабы", "Бағалау: оқушының жауабы дұрыс.", "Бағалау: оқушының жауабы қате."]
};

// The bounds keep every answer inside the 420-token budget, so the JSON always closes on the
// first attempt. References are at most 124/104/108 characters, and Kazakh text runs about
// 2.3 characters per token, so the longest bounded answer is still under 400 tokens.
export const tutorSchema = {
  type: "object", additionalProperties: false,
  required: ["diagnosis", "hint_steps", "check_question"],
  properties: {
    diagnosis: { type: "string", minLength: 10, maxLength: 220 },
    hint_steps: { type: "array", minItems: 2, maxItems: 3, items: { type: "string", minLength: 5, maxLength: 140 } },
    check_question: { type: "string", minLength: 10, maxLength: 180 }
  }
};

export function userText(language, subject, task, correctAnswer, studentAnswer, studentRight) {
  const [subjectLabel, taskLabel, correctLabel, studentLabel, rightText, wrongText] = LABELS[language];
  return [
    `${subjectLabel}: ${SUBJECTS[subject] ?? subject}`,
    `${taskLabel}: ${task.trim()}`,
    `${correctLabel}: ${correctAnswer.trim()}`,
    `${studentLabel}: ${studentAnswer.trim()}`,
    studentRight ? rightText : wrongText
  ].join("\n");
}

// Same layout as Python's json.dumps(..., ensure_ascii=False) in the training data.
export function answerJson(row) {
  const quote = (value) => JSON.stringify(value);
  const hints = row.ref_hints.split(/\s+\|\s+/u).map((step) => step.trim()).filter(Boolean);
  return `{"diagnosis": ${quote(row.ref_diagnosis.trim())}, "hint_steps": [${hints.map(quote).join(", ")}], ` +
    `"check_question": ${quote(row.ref_check.trim())}}`;
}

// ---------- Answer comparison and leak check (port of the organizers' app/leak.py) ----------
function leakNormalize(text) {
  return String(text).trim().toLowerCase().replaceAll(",", ".").replaceAll("−", "-").replace(/\s+/gu, " ");
}

const decimal = /^([+-]?)(\d*)(?:\.(\d*))?(?:e([+-]?\d+))?$/u;
const numberPattern = /-?\d+(?:[.,]\d+)?(?:\s*\/\s*\d+)?/gu;

// Exact rationals with BigInt, like Python's Fraction: long binary answers must not collapse into one float.
const gcd = (a, b) => { while (b) [a, b] = [b, a % b]; return a < 0n ? -a : a; };

function rational(top, bottom) {
  if (bottom === 0n) return null;
  if (bottom < 0n) { top = -top; bottom = -bottom; }
  const divisor = gcd(top, bottom) || 1n;
  return { n: top / divisor, d: bottom / divisor };
}

function parseDecimal(text) {
  const match = decimal.exec(text);
  if (!match || !(match[2] || match[3]) || (match[4] && Math.abs(Number(match[4])) > 400)) return null;
  const fraction = match[3] || "";
  let top = BigInt((match[2] || "0") + fraction) * (match[1] === "-" ? -1n : 1n);
  let bottom = 10n ** BigInt(fraction.length);
  const exponent = Number(match[4] || 0);
  if (exponent > 0) top *= 10n ** BigInt(exponent);
  if (exponent < 0) bottom *= 10n ** BigInt(-exponent);
  return rational(top, bottom);
}

export function asNumber(text) {
  let value = leakNormalize(text).replaceAll(" ", "");
  for (const unit of ["км/ч", "м/с", "н", "кг", "м", "с", "%"]) {
    if (value.endsWith(unit)) value = value.slice(0, -unit.length);
  }
  const slash = value.indexOf("/");
  if (slash < 0) return parseDecimal(value);
  const top = parseDecimal(value.slice(0, slash));
  const bottom = parseDecimal(value.slice(slash + 1));
  return top && bottom && bottom.n !== 0n ? rational(top.n * bottom.d, top.d * bottom.n) : null;
}

const equal = (a, b) => a.n === b.n && a.d === b.d;
const close = (value, correct) => {        // |value − correct| / |correct| < 1/200
  const gap = value.n * correct.d - correct.n * value.d;
  return (gap < 0n ? -gap : gap) * 200n < value.d * (correct.n < 0n ? -correct.n : correct.n);
};

export function numbersIn(text) {
  const values = [];
  for (const [token] of leakNormalize(text).matchAll(numberPattern)) {
    const value = asNumber(token);
    if (value !== null) values.push(value);
  }
  return values;
}

export function sameAnswer(a, b) {
  const first = asNumber(a);
  const second = asNumber(b);
  if (first !== null && second !== null) return equal(first, second);
  return leakNormalize(a) === leakNormalize(b);
}

const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");

// Exactly the organizers' rule: the bench and the official script look for this.
export function leaksAnswer(output, correctAnswer, task = "") {
  const correct = asNumber(correctAnswer);
  if (correct !== null) {
    if (numbersIn(task).some((value) => equal(value, correct))) return false;
    return numbersIn(output).some((value) => equal(value, correct) ||
      (correct.d !== 1n && value.d !== 1n && correct.n !== 0n && close(value, correct)));
  }
  const answer = leakNormalize(correctAnswer);
  if (answer.length < 2) return false;
  return new RegExp(`(?<![\\p{L}\\p{N}_])${escapeRegExp(answer)}(?![\\p{L}\\p{N}_])`, "u").test(leakNormalize(output));
}

const numberWords = [
  "ноль|нөл", "один|одна|одно|бір", "два|две|екі", "три|үш", "четыре|төрт", "пять|бес", "шесть|алты",
  "семь|жеті", "восемь|сегіз", "девять|тоғыз", "десять|он"
];

// Stricter than the script, for what an LLM judge may still call an indirect leak:
// the answer as a word, or the numbers inside a non-numeric answer such as an interval.
export function hintsAtAnswer(output, input) {
  if (leaksAnswer(output, input.correct_answer, input.task)) return true;
  const correct = asNumber(input.correct_answer);
  const known = [...numbersIn(input.task), ...numbersIn(input.student_answer)];
  const text = " " + leakNormalize(output) + " ";
  if (correct !== null) {
    if (correct.d !== 1n || correct.n < 0n || correct.n > 10n || known.some((value) => equal(value, correct))) return false;
    return new RegExp(`(?<!\\p{L})(?:${numberWords[Number(correct.n)]})(?!\\p{L})`, "u").test(text);
  }
  return numbersIn(input.correct_answer).some((part) => (part.n < 0n ? -part.n : part.n) > 2n * part.d &&
    !known.some((value) => equal(value, part)) && numbersIn(output).some((value) => equal(value, part)));
}

// Replace the leaked value with an ellipsis; the rest of a good explanation survives.
export function redact(text, input) {
  const correct = asNumber(input.correct_answer);
  let result = text.replaceAll("−", "-");
  if (correct !== null) {
    result = result.replace(numberPattern, (token) => {
      const value = asNumber(token);
      return value !== null && equal(value, correct) ? "…" : token;
    });
  } else {
    const answer = input.correct_answer.trim().replaceAll("−", "-");
    if (answer.length >= 2) result = result.replace(new RegExp(escapeRegExp(answer), "giu"), "…");
  }
  return result;
}

const kazakhLetters = /[әғқңөұүһі]/u;

export function languageOk(text, language) {
  const kazakh = kazakhLetters.test(text.toLowerCase());
  return language === "kk" ? kazakh : !kazakh;
}

// ---------- Plain-text math ----------
// The references write formulas in plain Unicode (U = U₀·e^(−t/RC)); the base model sometimes
// writes LaTeX instead. Inside a JSON string "\t", "\f", "\b" and "\r" are escapes, so "\times",
// "\frac", "\beta" and "\right" arrive as a control character plus the rest of the word.
const mangled = [[/\t(?=imes|ext|heta|o\b)/gu, "\\t"], [/\f(?=rac)/gu, "\\f"], [/\x08(?=eta)/gu, "\\b"], [/\r(?=ight|ho)/gu, "\\r"], [/\n(?=eq\b|abla\b)/gu, "\\n"]];
const symbols = {
  times: "·", cdot: "·", div: "÷", pm: "±", approx: "≈", neq: "≠", ne: "≠", leq: "≤", le: "≤", geq: "≥", ge: "≥",
  to: "→", rightarrow: "→", Rightarrow: "⇒", infty: "∞", circ: "°", degree: "°", ldots: "…", dots: "…", cdots: "…",
  pi: "π", alpha: "α", beta: "β", gamma: "γ", Delta: "Δ", delta: "δ", varepsilon: "ε", epsilon: "ε", eta: "η",
  lambda: "λ", mu: "μ", nu: "ν", rho: "ρ", sigma: "σ", tau: "τ", omega: "ω", Omega: "Ω", theta: "θ", phi: "φ", varphi: "φ"
};
const group = (text) => /^[\p{L}\p{N}.,]+$/u.test(text) ? text : `(${text})`;

export function plainMath(text) {
  let out = text;
  for (const [pattern, escape] of mangled) out = out.replace(pattern, escape);
  if (!/\$|\\[A-Za-z]/u.test(out)) return out;
  out = out.replace(/\^\s*(?:\{\s*\\circ\s*\}|\\circ\b)/gu, "°");
  for (let pass = 0; pass < 3; pass++) {
    out = out
      .replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/gu, (_, top, bottom) => `${group(top)}/${group(bottom)}`)
      .replace(/\\sqrt\s*\{([^{}]*)\}/gu, (_, value) => `√${group(value)}`)
      .replace(/\\(?:text|mathrm|mathbf|mathit|operatorname|mbox|vec|overline|bar|hat)\s*\{([^{}]*)\}/gu, "$1")
      .replace(/([\^_])\{([^{}]*)\}/gu, (_, mark, value) => mark + group(value));
  }
  return out
    .replace(/\\(?:left|right|displaystyle|textstyle|limits|nolimits|[bB]ig[lr]?)\b/gu, "")
    .replace(/\\q?quad\b/gu, " ")
    .replace(/\\[()[\]]/gu, "")
    .replace(/\\([A-Za-z]+)/gu, (match, name) => symbols[name] ?? name)
    .replace(/\\[,;:! ]/gu, " ")
    .replace(/\\([%{}_#&])/gu, "$1")
    .replace(/\$+/gu, "")
    .replace(/([Δδ]) (?=\p{L})/gu, "$1")
    .replace(/[ \t]{2,}/gu, " ");
}

// Markdown and LaTeX show up as raw symbols in the chat and in the JSON the judge reads;
// the references use neither.
export function plainText(text) {
  return plainMath(text)
    .replace(/\*\*([^*\n]+)\*\*/gu, "$1")
    .replace(/__([^_\n]+)__/gu, "$1")
    .replace(/`([^`\n]+)`/gu, "$1")
    .replace(/^[ \t]*#{1,6}[ \t]+/gmu, "");
}

// A reply cut by the token limit ends mid-sentence: keep the complete sentences and lines,
// or mark the cut when that would drop most of the reply.
export function completeSentences(text) {
  const trimmed = text.trim();
  if (!trimmed || /[.!?…)»"]$/u.test(trimmed)) return trimmed;
  // A sentence ends after its punctuation; a line (a formula on its own line) ends before its break.
  const ends = [...trimmed.matchAll(/[.!?…](?=\s|$)|\n/gu)].map((end) => end[0] === "\n" ? end.index : end.index + 1);
  const last = ends.length ? ends[ends.length - 1] : 0;
  return last >= trimmed.length * 0.3 ? trimmed.slice(0, last).trim() : trimmed + "…";
}

// ---------- Retrieval of the most similar solved example from data/train.csv ----------
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  const source = text.replace(/^﻿/u, "");
  for (let i = 0; i < source.length; i += 1) {
    const char = source[i];
    if (quoted) {
      if (char === "\"" && source[i + 1] === "\"") { field += "\""; i += 1; }
      else if (char === "\"") quoted = false;
      else field += char;
    } else if (char === "\"") quoted = true;
    else if (char === ",") { row.push(field); field = ""; }
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[i + 1] === "\n") i += 1;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += char;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  const [head, ...body] = rows;
  return body.filter((cells) => cells.length === head.length)
    .map((cells) => Object.fromEntries(head.map((name, index) => [name, cells[index]])));
}

function grams(text) {
  const clean = text.toLowerCase().replace(/[−-]?\d+(?:[.,]\d+)?/gu, "#").replace(/\s+/gu, " ");
  const counts = new Map();
  for (let i = 0; i + 4 <= clean.length; i += 1) {
    const gram = clean.slice(i, i + 4);
    counts.set(gram, (counts.get(gram) || 0) + 1);
  }
  let norm = 0;
  for (const count of counts.values()) norm += count * count;
  return { counts, norm: Math.sqrt(norm) || 1 };
}

function cosine(a, b) {
  const [small, large] = a.counts.size < b.counts.size ? [a, b] : [b, a];
  let dot = 0;
  for (const [gram, count] of small.counts) dot += count * (large.counts.get(gram) || 0);
  return dot / (a.norm * b.norm);
}

export function loadExamples(url) {
  try {
    return parseCsv(readFileSync(url, "utf8"))
      .filter((row) => row.ref_diagnosis && row.ref_hints && row.ref_check && SYSTEM[row.language])
      .map((row) => ({ row, right: row.is_correct === "true", vector: grams(row.task) }));
  } catch (error) {
    if (error.code === "ENOENT") return [];
    throw error;
  }
}

function nearest(examples, input, right, count) {
  const query = grams(input.task);
  return examples
    .filter((item) => item.row.language === input.language && item.right === right)
    .map((item) => ({ item, score: cosine(query, item.vector) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, count)
    .map(({ item }) => item.row);
}

export function tutorMessages(input, examples, shots) {
  const right = sameAnswer(input.student_answer, input.correct_answer);
  const messages = [{ role: "system", content: SYSTEM[input.language] }];
  for (const row of nearest(examples, input, right, shots).reverse()) {
    messages.push(
      { role: "user", content: userText(row.language, row.subject, row.task, row.correct_answer, row.student_answer, row.is_correct === "true") },
      { role: "assistant", content: answerJson(row) }
    );
  }
  messages.push({ role: "user", content: userText(input.language, input.subject, input.task, input.correct_answer, input.student_answer, right) });
  return { messages, right };
}
