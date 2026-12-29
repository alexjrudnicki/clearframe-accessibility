import type { Analysis } from "../engine";

// Keep private content outside the printable tree unless the reader opts in.
export function printReport(r: Analysis, include: boolean) {
  const article = document.createElement("article");
  article.id = "print";
  function line(tag: string, text: string) {
    const element = document.createElement(tag);
    element.textContent = text;
    article.append(element);
  }
  line("h1", "Clearframe report");
  line(
    "p",
    r.metadata.date +
      " · App " +
      r.metadata.version +
      " · Methodology " +
      r.metadata.methodology,
  );
  line("p", r.metadata.limitations);
  line("h2", r.findings.length + " potential issues");
  for (const summary of r.summaries)
    line(
      "div",
      summary.category + " · " + summary.count + " · " + summary.status,
    );
  const fields = (o: object) =>
    Object.entries(o)
      .map(([k, v]) => k + " = " + (v ?? "Unavailable"))
      .join(" · ");
  line("h2", "Metrics");
  line("p", fields(r.metrics));
  line("h2", "Analysis settings");
  line("p", fields(r.metadata.settings));
  line("h2", "Findings");
  for (const f of r.findings) {
    line("h3", f.title + " (" + f.rule + ")");
    line(
      "div",
      f.category +
        " · " +
        f.priority +
        " priority · " +
        f.confidence +
        " confidence · " +
        f.start +
        "–" +
        f.end,
    );
    if (include) line("blockquote", r.text.slice(f.start, f.end));
    line("p", f.explanation + " " + f.impact);
    line("p", f.recommendation);
  }
  if (include) {
    line("h2", "Original text");
    line("blockquote", r.text);
  }
  document.body.append(article);
  try {
    window.print();
  } finally {
    article.remove();
  }
}
