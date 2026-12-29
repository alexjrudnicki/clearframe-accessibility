# Clearframe

**Evaluate the cognitive accessibility of AI-generated content.**

Clearframe 0.1.0 is an independent open-source initiative maintained by **Alex Rudnicki, MS-HCI**, independent researcher and project maintainer.

A fluent answer can bury a prerequisite, assume specialist knowledge or make a reader remember several actions at once. Clearframe helps accessibility practitioners, HCI researchers, designers, developers, technical writers and AI product teams inspect those risks in English text from any source. Every flag points to a passage and a review suggestion. Human judgment is essential.

![Clearframe showing its desktop analyzer and local processing notice](docs/analyzer.png)

## What you can do

- Paste plain text or Markdown, or start with one of three original examples.
- Inspect six categories covering readability, sentence complexity, language and terminology, information structure, instructional clarity and AI response patterns.
- Filter by category and priority, search, follow annotations, copy advice and dismiss or restore findings.
- Compare a draft with a revision using measurements and directional changes.
- Download JSON, CSV or Markdown, or print a report to PDF. Source text and quotes are opt-in.

![Results for the technical example with measurements, category summaries and review filters](docs/results.png)

![Dark-mode review with an expanded finding and the corresponding highlighted source passage](docs/review.png)

<details><summary>Mobile analyzer screenshot</summary>

<img src="docs/mobile.png" width="390" alt="Single-column editor with counts and analysis button" />
</details>

## Local development

Use Node.js 24 LTS with npm. Run these commands inside the project folder.

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. Choose **Load example → Procedural instructions → Analyze content**. Open **Combined actions** and choose **Show passage**. In **Compare**, try the plain-language sample in B, or revise A to compare the same message. A lower number alone cannot establish an improvement.

| Command           | Purpose                                                        |
| ----------------- | -------------------------------------------------------------- |
| npm run dev       | Start Vite                                                     |
| npm run example   | Execute the TypeScript engine example                          |
| npm run lint      | Check code with ESLint                                         |
| npm run typecheck | Check strict TypeScript                                        |
| npm test          | Run Vitest and React Testing Library                           |
| npm run test:e2e  | Build and test the Pages deployment in Chromium, including axe |
| npm run format    | Format tracked source and docs with Prettier                   |
| npm run build     | Type-check and build a static site into dist                   |
| npm run preview   | Serve the latest build locally                                 |

Before browser tests run `npx playwright install chromium`. See [testing](docs/testing.md). After browser tests, run a fresh normal build before previewing at the root.

## Reuse the engine

```ts
import { analyzeText, type Analysis } from "./src/engine/index.ts";

const result: Analysis = analyzeText("Simply select the green option.", {
  long: 20,
});
for (const finding of result.findings) {
  console.log(
    finding.rule,
    result.text.slice(finding.start, finding.end),
    finding.recommendation,
  );
}
```

[Developer guide](docs/developer-guide.md) · [Rule definitions](docs/analysis-rules.md) · [Methodology and references](docs/methodology.md)

The published formulas estimate surface difficulty. Other checks are configurable project heuristics. Short samples, pasted formatting, dialect, technical vocabulary and syllable estimation can distort results. Other languages are unreliable. Clearframe neither establishes WCAG conformance nor detects AI authorship. No scientific validation is claimed.

## Privacy and accessibility

Analysis runs in a local browser worker. No content uploads, tracking, accounts, external fonts or AI APIs. Exports, system clipboard and browser extensions have separate privacy implications. See [privacy](PRIVACY.md).

WCAG 2.2 AA is the design target. Automated checks cover selected states. Help evaluate actual usability with the [manual checklist](ACCESSIBILITY.md).

## Publish to GitHub

1. On GitHub, create a new public repository named **clearframe-accessibility**. Leave README, license and .gitignore initialization unchecked.
2. In a terminal inside the unzipped directory, replace YOUR-ACCOUNT with the owner. Authenticate with GitHub when prompted.

```sh
git init -b main
git add .
git status --short
git commit -m "feat: release Clearframe 0.1.0 cognitive accessibility analyzer"
git remote add origin https://github.com/YOUR-ACCOUNT/clearframe-accessibility.git
git push -u origin main
```

3. In the repository open **Settings → Pages → Build and deployment → Source**. Choose **GitHub Actions**. Use the included workflow. No new template or custom secrets are needed.
4. Open **Actions → Publish Clearframe → Run workflow**, select **main** and run it. This also retries a first push that ran before Pages was enabled. Check the deployment URL on the successful run. The default address is `https://YOUR-ACCOUNT.github.io/clearframe-accessibility/`. Subsequent pushes to main publish automatically.

The workflow sets PAGES=true for the repository base and derives the GitHub link from the workflow repository. For Vercel or Netlify import the repo with Node 24, build command `npm run build`, output `dist`, and leave PAGES unset. Set VITE_REPOSITORY to the owner/repository slug for a direct header link. Otherwise it opens a GitHub repository search. Hash navigation needs no route rewrites.

## Participate

Read [Contributing](CONTRIBUTING.md), [Code of conduct](CODE_OF_CONDUCT.md) and [Security](SECURITY.md). See [planned and proposed work](ROADMAP.md) and the [changelog](CHANGELOG.md).

[MIT License](LICENSE) · Copyright 2026 Alex Rudnicki. [Third-party notices](public/THIRD-PARTY-NOTICES.txt) cover bundled dependencies and fonts. References are provided for study. No sponsorship or institutional affiliation is implied.
