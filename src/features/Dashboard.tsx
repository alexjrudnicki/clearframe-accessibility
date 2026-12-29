import { useState } from "react";
import { categories, type Analysis } from "../engine";
import { Findings } from "./Findings";
import { Export } from "./Export";
import { icons } from "./icons";
export function values(r: Analysis) {
  const m = r.metrics;
  return {
    "Potential issues": r.findings.length,
    "Reading grade": m.grade,
    "Reading ease": m.ease,
    "Words per sentence": m.averageLength,
    "Word count": m.words,
    "Reading time (sec)": m.readingSeconds,
    Sentences: m.sentences,
    "Syllables per word": m.syllablesPerWord,
    "Automated Readability Index": m.ari,
    "Jargon per 100 words": Number(
      (
        (100 * r.findings.filter((f) => f.rule === "jargon").length) /
        (m.words || 1)
      ).toFixed(2),
    ),
    "Structural findings": r.summaries[3].count,
    "Instructional clarity findings": r.summaries[4].count,
  };
}
export function Comparison({ a, b }: { a: Analysis; b: Analysis }) {
  const [second, set] = useState(false);
  const rows = values(a),
    other = values(b);
  return (
    <>
      <p>
        Changes show B relative to A. Numbers alone cannot determine which
        version works better for readers.
      </p>
      <table>
        <thead>
          <tr>
            <th>Measure</th>
            <th>Version A</th>
            <th>Version B</th>
            <th>Change</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(rows).map(([name, v]) => {
            const w = other[name as keyof typeof rows],
              diff =
                w === null || v === null ? null : Number((w - v).toFixed(2));
            return (
              <tr key={name}>
                <th scope="row">{name}</th>
                <td>{v ?? "N/A"}</td>
                <td>{w ?? "N/A"}</td>
                <td>
                  {diff === null
                    ? "Unavailable"
                    : diff === 0
                      ? "No change"
                      : (diff > 0 ? "Up " : "Down ") + Math.abs(diff)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <div className="flex flex-wrap gap-2">
        {["A", "B"].map((k, i) => (
          <button
            aria-pressed={!!i === second}
            key={k}
            onClick={() => set(!!i)}
          >
            Review version {k}
          </button>
        ))}
      </div>
      <p role="status">Reviewing version {second ? "B" : "A"}</p>
      <Dashboard
        key={String(second)}
        version={second ? "B" : "A"}
        result={second ? b : a}
      />
    </>
  );
}
export function Dashboard({
  result: r,
  version,
}: {
  result: Analysis;
  version?: "A" | "B";
}) {
  const [category, set] = useState("");
  return (
    <>
      <div className="metrics grid grid-cols-2 md:grid-cols-3">
        {Object.entries(values(r))
          .slice(0, 9)
          .map(([k, v]) => (
            <div key={k}>
              {k}
              <strong>{v ?? "N/A"}</strong>
            </div>
          ))}
      </div>
      <p>
        {r.metrics.grade === null
          ? "Readability formulas need at least 30 words and two sentences. "
          : ""}
        Grade estimates are approximate and describe the text, not a reader’s
        ability. Review specialist terms before editing.
      </p>
      <div className="summaries grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {r.summaries.map(({ category: c, count, status }, i) => {
          const Icon = icons[i];
          return (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => set(category === c ? "" : c)}
            >
              <Icon />
              <span>
                {categories[i]}
                <small>{status}</small>
              </span>
              <b>{count}</b>
            </button>
          );
        })}
      </div>
      <Export result={r} version={version} />
      <Findings result={r} category={category} setCategory={set} />
    </>
  );
}
