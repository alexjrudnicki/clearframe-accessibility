import { expect, it } from "vitest";
import {
  analyzeText as run,
  countWords,
  type RuleId,
  rules,
} from "../src/engine";
import { estimate } from "../src/engine/readability";
import { terms } from "../src/engine/dictionary";
import { serialize, csvCell } from "../src/features/Export";
import { segments } from "../src/features/Findings";
import { values } from "../src/features/Dashboard";
const has = (text: string, id: RuleId) =>
  run(text).findings.some((f) => f.rule === id);
it.each<[string, number]>([
  ["", 0],
  ["   \t", 0],
  ["😀!!!", 0],
  ["don't stop", 2],
  ["long-term plan", 2],
  ["3.14 apples", 2],
  ["café naïve 東京", 3],
  ["go https://example.test/a?x=1", 2],
  ["1. **Open** [the file](https://example.com)", 3],
  ["# Title\n- apple\n- pear", 3],
  ["the U.S. Navy", 3],
])("counts %s", (text, n) => expect(countWords(text)).toBe(n));
it.each<[string, number]>([
  ["Dr. Green sat. Ms. Gray ran.", 2],
  ["We saw 3.14 and 2.5. Good!", 2],
  ["“Really?” Yes!", 2],
  ["Visit https://abc.net/site. Try it!", 2],
  ["Wait... What?!", 2],
  ["Try e.g. pears. Buy two.", 2],
  ["First line\nSecond line", 2],
  ["", 0],
  ["No final period", 1],
  ["A. B. Fox eats. She sleeps.", 2],
])("segments %s", (s, n) => expect(run(s).metrics.sentences).toBe(n));
it.each<[string, number]>([
  ["cat", 1],
  ["house", 1],
  ["apple", 2],
  ["banana", 3],
  ["123", 1],
])("estimates %s", (w, n) => expect(estimate(w)).toBe(n));
const sample = run("The cat sat. The dog ran.", { minimumWords: 1 }).metrics;
it("calculates Flesch from 3 words per sentence and one syllable per word", () =>
  expect(sample.ease).toBeCloseTo(119.19));
it("calculates grade without clamping", () =>
  expect(sample.grade).toBeCloseTo(-2.62));
it("uses 18 letters in ARI", () => expect(sample.ari).toBeCloseTo(-5.8));
it("withholds short grades", () =>
  expect(run("Has two. Sentences.").metrics.grade).toBeNull());
it("withholds a one sentence ease score", () =>
  expect(run("word ".repeat(40)).metrics.ease).toBeNull());
it("handles full limit", () =>
  expect(run("word ".repeat(10000)).metrics.words).toBe(10000));
it("rejects oversize", () =>
  expect(() => run("x".repeat(50001))).toThrow(RangeError));
it("rejects reversed limits", () =>
  expect(() => run("x", { long: 45 })).toThrow(RangeError));
it("supports overrides", () =>
  expect(run("We go now.", { long: 2 }).findings[0].rule).toBe("long"));
it("does not flag exactly 25 words as long", () =>
  expect(has("red ".repeat(25), "long")).toBe(false));
it("counts distinct dictionary entries", () =>
  expect(
    new Set(
      Object.values(terms).flatMap((t) =>
        t.split("\n").map((x) => x.split("|")[0]),
      ),
    ).size,
  ).toBeGreaterThanOrEqual(100));
const cases: Record<RuleId, string> = {
  ease: "Unanticipated institutionalization increases complexity significantly. ".repeat(
    8,
  ),
  long: "word ".repeat(26),
  veryLong: "word ".repeat(41),
  nested: "Try (one (two)).",
  clauses: "A, B, C, D.",
  semis: "one; two; three",
  qualifications: "If ready, unless blocked, go.",
  complex: "In the event that it fails",
  jargon: "Leverage synergy",
  redundant: "past history",
  filler: "Obviously",
  acronym: "Use API today.",
  negative: "This is not uncommon.",
  hedge: "Perhaps this might possibly work.",
  paragraph: "red ".repeat(100),
  dense: "red ".repeat(170),
  headings: "red ".repeat(250),
  bullets: "red, green, brown, pink, blue",
  steps: "Open it. Select it. Save it.",
  list: "- item\n".repeat(9),
  level: "# Header\n### Deep",
  link: "[click here](#)",
  caps: "PLEASE READ THIS FIRST",
  actions: "Open and select.",
  vague: "Do it as usual",
  direction: "Use the button on the right",
  visual: "Select the green option",
  technical: "Use a webhook",
  order: "1. Do it\n3. Done",
  time: "Come back soon",
  intro: "Certainly! I can help.",
  conclusion: "In conclusion, go. To sum up, leave.",
  repeat: "Hello there. Hello there!",
  phrase: "Here is the new cat. Here is the new dog. Here is the new pet.",
  disclaimer: "Please note this. Please note that.",
  question: "You asked about books.",
  depth: "      - item",
  transition: "With that being said, go.",
  overload: "red ".repeat(800),
};
it.each(Object.keys(rules) as RuleId[])(
  "detects %s with usable source offsets",
  (id) => {
    const s = cases[id],
      f = run(s).findings.find((f) => f.rule === id)!;
    expect(f).toBeDefined();
    expect(s.slice(f.start, f.end).trim()).toBeTruthy();
    expect(f.recommendation).toBeTruthy();
  },
);
it.each(["preutilize", "utilized", "éutilize", "utilizeß", "commencementary"])(
  "respects boundaries in %s",
  (s) => expect(has(s, "complex")).toBe(false),
);
it("recognizes acronym expansion", () =>
  expect(
    has("Application Programming Interface (API). Use API.", "acronym"),
  ).toBe(false));
it("ignores Markdown destinations", () =>
  expect(has("[site](https://example.com/leverage)", "jargon")).toBe(false));
it("keeps unicode source coordinates", () => {
  const t = "🍏 **Prior to** lunch",
    f = run(t).findings[0];
  expect(t.slice(f.start, f.end)).toBe("Prior to");
});
it("keeps all overlaps and complete text", () => {
  const r = run("As mentioned above, go."),
    parts = segments(r.findings, r.text.length);
  expect(parts.some((p) => p.ids.length === 2)).toBe(true);
  expect(parts.map((p) => r.text.slice(p.p, p.end)).join("")).toBe(r.text);
});
it("normalizes jargon for comparison", () =>
  expect(values(run("Leverage it."))["Jargon per 100 words"]).toBe(50));
it.each([
  "=1",
  "+SUM(1)",
  "-1",
  "@test",
  "  =2",
  "\ttest",
  "\rtest",
  "\ntest",
  "＝2",
])("escapes CSV %s", (v) => expect(csvCell(v).startsWith("\"'")).toBe(true));
it("escapes embedded quotes", () => expect(csvCell('a"b')).toBe('"a""b"'));
it.each(["Markdown", "JSON", "CSV"])(
  "controls source inclusion in %s",
  (format) => {
    const r = run("Simply open Secret987 and press Save.");
    expect(serialize(r, false, format)).not.toContain("Secret987");
    expect(serialize(r, true, format)).toContain("Secret987");
    expect(serialize(r, false, format)).toContain("recommendation");
    expect(serialize(r, false, format)).toContain("0.1.0");
  },
);
it("retains newlines before Markdown headings", () =>
  expect(run("First line\n## Header\n- Item").metrics.sentences).toBe(3));
it("identifies a whole Markdown label without its destination", () => {
  const r = run("[click here](#go)");
  const f = r.findings.find((f) => f.rule === "link")!;
  expect(r.text.slice(f.start, f.end)).toBe("click here");
});
it("keeps candidate phrase alternatives specific to each row", () => {
  expect(run("At this point in time").findings[0].recommendation).toContain(
    "“now”",
  );
});
it("does not merge sentence data between analyses", () => {
  const a = run("Once upon a time. Once upon a time.");
  const b = run("Once upon a time.");
  expect(a.findings.some((f) => f.rule === "repeat")).toBe(true);
  expect(b.findings.some((f) => f.rule === "repeat")).toBe(false);
});
