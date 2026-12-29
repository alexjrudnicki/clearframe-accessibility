# Developer guide

Use Node 24 and npm ci. Run `npm run example` for [a runnable TypeScript consumer](example.ts). Run `npm run dev` for the UI. The engine has no React or browser dependencies and can be copied as a directory with its MIT notice. Use a TypeScript loader or a bundler supporting .ts imports.

## Contract

Import analyzeText, defaults, categories, rules, countWords and types Analysis, Finding, Settings, RuleId, Category and Priority from [src/engine/index.ts](../src/engine/index.ts). Pass a string and optional Partial&lt;Settings&gt;. For example, `analyzeText(text, {long: 22, veryLong: 35, hedges: 4})`. Settings must be positive integers up to 50,000. The shorter threshold must precede the longer one. phraseLength is capped at 64. Oversize inputs and invalid thresholds throw RangeError. Empty input returns an empty report. The UI requests meaningful text.

- text retains the exact input. Use text.slice(start, end) for zero-based UTF-16 offsets with an exclusive end.
- metrics contains words, sentences, averageLength, syllablesPerWord, readingSeconds, ease, grade and ari. Null indicates unavailable scores.
- findings contains a report-local numeric id, stable rule, category, start, end, title, priority, confidence, explanation, impact and recommendation. IDs index the findings array. Never reuse them between analyses.
- summaries contains category counts and statuses.
- metadata contains a UTC timestamp, version, methodology, effective settings and limitations. For a given version, input and settings, results are deterministic apart from the timestamp.

## Architecture

The UI sends drafts to a dedicated worker. Each run creates a fresh worker and terminates it on completion or edits. The analyzer keeps state in memory while hash navigation changes help pages. Findings split ranges at sorted endpoints to preserve overlapping matches. A single report feeds the dashboard, comparison and export adapters. CSV uses one field per row grouped by section and numeric ID. Arbitrary text always goes through React text nodes or textContent.

## Adding a rule

1. Add a unique key to rules.ts using the existing rule helper. Choose a category index, title, detection explanation, impact, suggested edit, editorial priority and confidence. Preserve published IDs.
2. For a local expression, add a global regular expression under that ID in matches in index.ts. For count-based rules, add a defaults entry and call add with original UTF-16 offsets. Avoid unbounded nested repetition. The masked text preserves string length.
3. Add a triggering case to the exhaustive cases map in tests/engine.test.ts. Add exceptions, threshold boundaries and overlap tests. Review exact quotes, false positives and runtime on long samples.
4. Update the rule reference, methodology version and changelog when output changes. Check the generated catalog, screen reader announcements and exports. Run every check in [testing](testing.md).

## Publication

See the [README](../README.md) for Pages and root deployments. Before tagging, align package.json, lockfile, footer, metadata and documentation versions. Refresh bundled license notices and screenshots. The capture script expects a development server at localhost port 5198. Start it with `npm run dev -- --port 5198`, then use `node docs/capture.mjs`.
