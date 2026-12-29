import { categories, rules, type RuleId } from "./rules.ts";
import { mask, measure, sentences, tokens } from "./readability.ts";
import { terms } from "./dictionary.ts";
export * from "./rules.ts";
export const defaults = {
  minimumWords: 30,
  easeBelow: 50,
  long: 25,
  veryLong: 40,
  parentheses: 2,
  clauses: 3,
  semicolons: 2,
  qualifications: 2,
  hedges: 3,
  paragraph: 90,
  dense: 160,
  headings: 250,
  commas: 4,
  list: 9,
  indent: 6,
  capitals: 4,
  actions: 2,
  steps: 3,
  phraseLength: 4,
  repetitions: 3,
  disclaimers: 2,
  overload: 800,
};
export type Settings = typeof defaults;
export type Finding = (typeof rules)[RuleId] & {
  id: number;
  rule: RuleId;
  start: number;
  end: number;
};
export const limitations =
  "English heuristics require human review. Formatting may be lost. Grade estimates describe text, never reader ability. Check specialist meaning. No authorship or compliance verdict.";
export const countWords = (text: string) => tokens(mask(text)).length;
const dictionary = Object.entries(terms).flatMap(([key, entries]) =>
  entries.split("\n").map((row) => {
    const [term, alternative] = row.split("|");
    return {
      rule: key as keyof typeof terms,
      alternative,
      re: new RegExp(
        String.raw`(?<![\p{L}\p{N}])` +
          term.replaceAll(" ", String.raw`\s+`) +
          String.raw`(?![\p{L}\p{N}])`,
        "giu",
      ),
    };
  }),
);
const matches: Partial<Record<RuleId, RegExp>> = {
  negative:
    /\b(?:not|never|cannot|can't|don't|doesn't|isn't|no)\s+(?:\w+\s+){0,3}(?:never|without|nothing|no|none|unlikely|uncommon|impossible|unnecessary|incorrect)\b/gi,
  vague:
    /\b(?:click here|as mentioned above|do it as usual|follow the appropriate steps|do that|do this|the same thing|that one)\b/gi,
  direction:
    /\b(?:on (?:the |your )?(?:right|left)|above|below|top right|bottom left)\b/gi,
  visual:
    /\b(?:select|click|choose|use|press|tap) (?:the )?(?:green|blue|red|yellow|orange|round|square|black|purple) (?:option|button|icon|link|box)\b/gi,
  technical:
    /\b(?:webhook|endpoint|tokenization|embeddings?|backpropagation|latency|middleware|containerization|inference|hyperparameters?|oauth|cache|vectorization)\b(?!\s*(?:\(|means\b|is\b))/gi,
  order:
    /\b(?:when appropriate|at some point|as needed|in any order|when ready|before doing that|afterwards|then finally)\b/gi,
  time: /\b(?:soon|shortly|later|tomorrow|in a while|in due course|from time to time|recently)\b/gi,
  intro:
    /^(?:certainly|of course|absolutely|sure|i(?:'d| would) be happy to|here(?:'s| is) (?:a|an|the) (?:detailed|comprehensive|step.by.step)|let['’]s dive)\b/gi,
  question:
    /\b(?:you (?:asked|are asking)|your question (?:is|was)|to (?:answer|restate) your question)\b/gi,
  transition:
    /\b(?:with (?:all )?that (?:being )?said|moving on to the next point|in light of the aforementioned|taking all of this into account|without further ado|having said all of that)\b/gi,
};
export function analyzeText(text: string, options: Partial<Settings> = {}) {
  if (text.length > 50000) throw RangeError("Use at most 50,000 characters.");
  const s = { ...defaults, ...options };
  if (
    Object.values(s).some(
      (v) => !Number.isSafeInteger(v) || v < 1 || v > 50000,
    ) ||
    s.phraseLength > 64 ||
    s.long >= s.veryLong
  )
    throw RangeError(
      "Use positive integer limits up to 50,000, phrase length up to 64 and increasing sentence limits.",
    );
  const cleaned = mask(text),
    parts = sentences(cleaned),
    metrics = measure(parts, s.minimumWords);
  const findings: Finding[] = [];
  function add(rule: RuleId, start: number, end: number, alternative?: string) {
    const spec = rules[rule];
    findings.push({
      ...spec,
      id: findings.length,
      rule,
      start,
      end,
      recommendation: alternative
        ? "Consider “" + alternative + "” if it preserves the intended meaning."
        : spec.recommendation,
    });
  }
  function scan(
    rule: RuleId,
    re: RegExp,
    source = cleaned,
    skip = 0,
    alternative?: string,
  ) {
    let n = 0;
    for (const m of source.matchAll(re))
      if (++n > skip) add(rule, m.index, m.index + m[0].length, alternative);
  }
  if (metrics.ease !== null && metrics.ease < s.easeBelow)
    add("ease", 0, text.length);
  if (metrics.words >= s.overload) add("overload", 0, text.length);
  const seen = new Set<string>(),
    phrases = new Map<string, number>();
  let actionLines = 0,
    actionStart = 0;
  for (const { start, end, words, body } of parts) {
    const flag = (id: RuleId) => add(id, start, end);
    if (words.length > s.veryLong) flag("veryLong");
    else if (words.length > s.long) flag("long");
    let depth = 0;
    for (const c of body) {
      if (c === "(" && ++depth >= s.parentheses) {
        flag("nested");
        break;
      }
      if (c === ")") depth = Math.max(0, depth - 1);
    }
    if ((body.match(/;/g)?.length ?? 0) >= s.semicolons) flag("semis");
    if (
      (body.match(
        /,|\b(?:although|because|which|whereas|while|unless|however)\b/gi,
      )?.length ?? 0) >= s.clauses
    )
      flag("clauses");
    if ((body.match(/,/g)?.length ?? 0) >= s.commas) flag("bullets");
    if (
      (body.match(
        /\b(?:unless|except|provided that|subject to|depending on|assuming|as long as|if|although)\b/gi,
      )?.length ?? 0) >= s.qualifications
    )
      flag("qualifications");
    if (
      (body.match(
        /\b(?:might|may|could|perhaps|possibly|potentially|probably|seems?|arguably|likely)\b/gi,
      )?.length ?? 0) >= s.hedges
    )
      flag("hedge");
    const verbs = body.match(
      /\b(?:open|click|select|press|go to|enter|type|save|choose|tap|download|install|close|restart|submit|copy|paste|upload|check|run|sign in)\b/gi,
    );
    if (verbs && verbs.length >= s.actions) flag("actions");
    if (
      verbs &&
      !/^\s*\d+[.)]\s/.test(
        text
          .slice(Math.max(0, start - 12), start)
          .split("\n")
          .pop() ?? "",
      )
    ) {
      if (!actionLines) actionStart = start;
      actionLines += verbs.length;
      if (actionLines >= s.steps) {
        add("steps", actionStart, end);
        actionLines = 0;
      }
    } else actionLines = 0;
    const key = words.join(" ").toLowerCase();
    if (seen.has(key)) {
      flag("repeat");
      continue;
    }
    seen.add(key);
    {
      const spans = [...body.matchAll(/[\p{L}\p{N}]+/gu)];
      for (let i = 0; i + s.phraseLength <= spans.length; i++) {
        const last = spans[i + s.phraseLength - 1],
          a = spans[i].index,
          b = last.index + last[0].length,
          k = body.slice(a, b).toLowerCase();
        const n = (phrases.get(k) ?? 0) + 1;
        phrases.set(k, n);
        if (n >= s.repetitions) {
          add("phrase", start + a, start + b);
          i += s.phraseLength - 1;
        }
      }
    }
  }
  for (const { re, rule, alternative } of dictionary)
    scan(rule, re, cleaned, 0, alternative);
  for (const [id, re] of Object.entries(matches)) scan(id as RuleId, re);
  scan(
    "conclusion",
    /\b(?:in conclusion|to sum up|in summary|to conclude|in closing|to summarize|overall)\b/gi,
    cleaned,
    1,
  );
  scan(
    "disclaimer",
    /\b(?:as an ai|i cannot|i am not|i'm not|please note|keep in mind|disclaimer|this is not|consult a professional)\b/gi,
    cleaned,
    s.disclaimers - 1,
  );
  const acronyms = new Set<string>();
  for (const m of cleaned.matchAll(/\b[A-Z]{2,10}\b/g)) {
    const word = m[0];
    if (
      acronyms.has(word) ||
      /^(?:A|AN|THE|AND|OR|OF|TO|IN|ON|IS|IT|YOU|FOR|THIS|THAT|NOT|DO|NO|OK)$/.test(
        word,
      )
    )
      continue;
    acronyms.add(word);
    const expanded = (chunk: string) =>
      tokens(chunk)
        .map((w) => w[0])
        .join("")
        .toUpperCase()
        .endsWith(word);
    if (
      cleaned[m.index - 1] === "(" &&
      expanded(cleaned.slice(Math.max(0, m.index - 150), m.index - 1))
    )
      continue;
    const after = cleaned
      .slice(m.index + word.length, m.index + 160)
      .match(/^\s*\(([^)]+)\)/);
    if (after && expanded(after[1])) continue;
    add("acronym", m.index, m.index + word.length);
  }
  for (const m of cleaned.matchAll(/\b[A-Z]{2,}\b(?:[ \t]+[A-Z]{2,}\b)*/g))
    if (tokens(m[0]).length >= s.capitals)
      add("caps", m.index, m.index + m[0].length);
  scan(
    "link",
    /(?<=\[)(?:here|click here|read more|more|this|link|learn more)(?=\]\()|\bclick here\b(?!\])/gi,
    text,
  );
  let level = 0,
    list = 0,
    offset = 0,
    previous = 0;
  for (const line of text.split("\n")) {
    const heading = line.match(/^ {0,3}(#{1,6})\s/)?.[1].length;
    if (heading) {
      if (heading > level + 1) add("level", offset, offset + line.length);
      level = heading;
    }
    const item = line.match(/^(\s*)(?:[-*+]|\d+[.)])\s+/);
    if (item) {
      if (++list === s.list) add("list", offset, offset + line.length);
      if (item[1].replaceAll("\t", "    ").length >= s.indent)
        add("depth", offset, offset + line.length);
      const number = parseInt(item[0]);
      if (number > previous + 1 && previous)
        add("order", offset, offset + line.length);
      previous = number || 0;
    } else {
      list = 0;
      previous = 0;
    }
    offset += line.length + 1;
  }
  if (!level && metrics.words >= s.headings) add("headings", 0, text.length);
  for (const m of text.matchAll(/[^\n]+(?:\n(?![ \t]*\n)[^\n]+)*/g)) {
    if (/^\s*(?:[-*+]|\d+[.)]|#)\s/m.test(m[0])) continue;
    const n = countWords(m[0]);
    if (n >= s.paragraph || n >= s.dense)
      add(n >= s.dense ? "dense" : "paragraph", m.index, m.index + m[0].length);
  }
  const summaries = categories.map((category) => {
    const count = findings.filter((f) => f.category === category).length;
    return {
      category,
      count,
      status:
        count > 1
          ? "Multiple issues detected"
          : count
            ? "Review suggested"
            : !metrics.words ||
                (category === categories[0] && metrics.grade === null)
              ? "Insufficient information"
              : "No issues detected",
    };
  });
  return {
    text,
    metrics,
    findings,
    summaries,
    metadata: {
      date: new Date().toISOString(),
      version: "0.1.0",
      methodology: "0.1.0",
      settings: s,
      limitations,
    },
  };
}
export type Analysis = ReturnType<typeof analyzeText>;
