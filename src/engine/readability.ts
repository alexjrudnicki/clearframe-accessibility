export const tokens = (s: string) =>
  s.match(
    /(?:\p{L}\.)+\p{L}(?=\.|\b)|[\p{L}\p{N}][\p{L}\p{M}\p{N}]*(?:['’-][\p{L}\p{N}]+|[.,](?=\d)\d+)*/gu,
  ) ?? [];
export function mask(text: string) {
  return text.replace(
    /\]\([^\n)]{1,2048}\)|(?:https?:\/\/|www\.)[^\s<>]+|^[ \t]{0,30}(?:#{1,6} |[-*+>] |\d+[.)] )|[*_`~]/gim,
    (s) =>
      s.startsWith("]")
        ? " ".repeat(s.length)
        : /^(?:http|www)/i.test(s)
          ? "X".padEnd(s.replace(/[.,!?;:]+$/, "").length) +
            (s.match(/[.,!?;:]+$/)?.[0] ?? "")
          : " ".repeat(s.length),
  );
}
export function sentences(s: string) {
  const out: { start: number; end: number; body: string; words: string[] }[] =
    [];
  let from = 0;
  function push(end: number) {
    const raw = s.slice(from, end),
      body = raw.trim(),
      start = from + raw.length - raw.trimStart().length;
    const words = tokens(body);
    if (words.length)
      out.push({ start, end: start + body.length, body, words });
    from = end;
  }
  for (const m of s.matchAll(/[.!?]+["'”’)]*(?=\s|$)|\n+/g)) {
    const end = m.index + m[0].length;
    if (
      m[0] === "." &&
      /\b(?:mr|mrs|ms|dr|prof|sr|jr|st|vs|e\.g|i\.e|[a-z]|(?:[a-z]\.)+[a-z])\.$/i.test(
        s.slice(Math.max(0, end - 12), end),
      ) &&
      !/\n/.test(s[end] ?? "")
    )
      continue;
    push(end);
  }
  push(s.length);
  return out;
}
const exceptions: Record<string, number> = {
  one: 1,
  once: 1,
  two: 1,
  three: 1,
  people: 2,
  business: 2,
  every: 2,
  family: 3,
  area: 3,
  idea: 3,
  real: 1,
  science: 2,
  quiet: 2,
  being: 2,
  create: 2,
  created: 3,
  fire: 1,
  hour: 1,
  our: 1,
  queue: 1,
  does: 1,
  asked: 1,
  used: 1,
  have: 1,
  make: 1,
  more: 1,
  example: 3,
  english: 2,
  accessibility: 6,
  accessible: 4,
  language: 2,
};
export function estimate(word: string): number {
  if (word.includes("-"))
    return word.split("-").reduce((n, w) => n + estimate(w), 0);
  const w = word
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  if (Object.hasOwn(exceptions, w)) return exceptions[w];
  let n = w.match(/[aeiouy]+/g)?.length ?? 0;
  if (/[^aeiouy]e$/.test(w) && !/[^aeiouy]le$/.test(w)) n--;
  if (/[^aeiouytd]ed$/.test(w)) n--;
  if (
    /[^aeiouysxz]es$/.test(w) &&
    !/(?:ches|shes|ges|ces|[^aeiouy]les)$/.test(w)
  )
    n--;
  n += w.match(/ia(?![ln])|io(?!n)|eo(?!u)|ua(?![rl])/g)?.length ?? 0;
  return Math.max(1, n);
}
export function measure(
  parts: ReturnType<typeof sentences>,
  minimumWords: number,
) {
  let letters = 0,
    syllables = 0,
    words = 0;
  for (const p of parts)
    for (const w of p.words) {
      words++;
      letters += Array.from(w.replace(/[^\p{L}\p{N}]/gu, "")).length;
      syllables += estimate(w);
    }
  const length = words / (parts.length || 1),
    density = syllables / (words || 1);
  const round = (x: number) => Math.round(x * 100) / 100;
  const score = (x: number) =>
    words >= minimumWords && parts.length >= 2 ? round(x) : null;
  return {
    words,
    sentences: parts.length,
    averageLength: round(length),
    syllablesPerWord: round(density),
    readingSeconds: Math.ceil((words * 60) / 200),
    ease: score(206.835 - 1.015 * length - 84.6 * density),
    grade: score(0.39 * length + 11.8 * density - 15.59),
    ari: score((4.71 * letters) / (words || 1) + 0.5 * length - 21.43),
  };
}
