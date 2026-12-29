import { analyzeText, type Analysis } from "../src/engine/index.ts";
const report: Analysis = analyzeText(
  "Simply click here and select the green option.",
  { long: 20 },
);
for (const f of report.findings)
  console.log(f.rule, report.text.slice(f.start, f.end), f.recommendation);
