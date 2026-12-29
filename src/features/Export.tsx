import { printReport } from "./print";
import { useState } from "react";
import { Download } from "lucide-react";
import type { Analysis } from "../engine";
export function csvCell(value: unknown) {
  const raw = String(value);
  return (
    '"' +
    (/^(?:[\t\r\n]|\s*[=+@\-＝＋＠－])/u.test(raw) ? "'" : "") +
    raw.replaceAll('"', '""') +
    '"'
  );
}
export function serialize(r: Analysis, include: boolean, format: string) {
  const { metadata, metrics, summaries } = r;
  const findings = r.findings.map((f) =>
    include ? { ...f, quote: r.text.slice(f.start, f.end) } : f,
  );
  const report = {
    metadata,
    metrics,
    total: r.findings.length,
    summaries,
    findings,
    ...(include ? { text: r.text } : {}),
  };
  if (format === "JSON") return JSON.stringify(report, null, 2);
  const { settings, ...info } = metadata;
  const entries = { ...info, ...settings, ...metrics, total: findings.length };
  if (format === "CSV") {
    const rows: unknown[][] = [["Section", "ID", "Field", "Value"]];
    function record(section: string, id: number, obj: object) {
      for (const [key, value] of Object.entries(obj))
        rows.push([section, id, key, value]);
    }
    record("Report", 0, entries);
    summaries.forEach((c, i) => record("Category", i, c));
    findings.forEach((f) => record("Finding", f.id, f));
    if (include) record("Source", 0, { text: r.text });
    return rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
  }
  const fields = (obj: object) =>
    Object.entries(obj)
      .map(([k, v]) => "- " + k + " = " + (v ?? "Unavailable"))
      .join("\n");
  const literal = (s: string) =>
    "\n\n    " + s.replaceAll(/\r\n?|\n/g, "\n    ") + "\n\n";
  return [
    "# Clearframe report",
    fields(entries),
    "## Categories",
    ...summaries.map(fields),
    "## Findings",
    ...findings.map(
      (f) =>
        "### " +
        f.title +
        "\n\n" +
        fields(r.findings[f.id]) +
        (include ? literal(r.text.slice(f.start, f.end)) : ""),
    ),
    include ? "## Source" + literal(r.text) : "",
  ].join("\n\n");
}
export function Export({
  result: r,
  version,
}: {
  result: Analysis;
  version?: "A" | "B";
}) {
  const [include, set] = useState(false);
  function download(format: string) {
    const url = URL.createObjectURL(
      new Blob([serialize(r, include, format)], {
        type: "text/plain;charset=utf-8",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download =
      "clearframe-report-" +
      (version ? "version-" + version + "-" : "") +
      r.metadata.date.replace(/[:.]/g, "-") +
      "." +
      (format === "Markdown" ? "md" : format.toLowerCase());
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }
  return (
    <>
      <details className="export">
        <summary>
          <Download /> Export report
        </summary>
        <p>
          Includes all findings, even dismissed ones. Source and quotations are
          excluded by default.
        </p>
        <label>
          <input
            type="checkbox"
            checked={include}
            onChange={(e) => set(e.target.checked)}
          />{" "}
          Include original text and quoted passages
        </label>
        <div className="flex flex-wrap gap-2">
          {["JSON", "CSV", "Markdown"].map((f) => (
            <button key={f} onClick={() => download(f)}>
              {f}
            </button>
          ))}
          <button onClick={() => printReport(r, include)}>Print / PDF</button>
        </div>
      </details>
    </>
  );
}
