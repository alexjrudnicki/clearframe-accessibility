import { rules, defaults } from "../engine";
export function Method() {
  return (
    <article>
      <h1 id="methodology" tabIndex={-1}>
        Methodology
      </h1>
      <p>Version 0.1.0 · English only</p>
      <h2>What a finding means</h2>
      <p>
        Reading, remembering details and planning actions can compete for
        attention. Clearframe looks for wording, structure and sequences that
        may make those tasks harder. It applies fixed patterns to any author’s
        text. It cannot identify AI authorship, check accuracy or measure
        comprehension.
      </p>
      <p>
        Priority estimates how much a barrier could disrupt a task. Confidence
        expresses how directly the pattern identifies the feature. Both are
        editorial judgments. Neither is a measured probability. These checks
        have not been scientifically validated.
      </p>
      <h2>Published measures</h2>
      <p>
        Let L mean words per sentence, S syllables per word and C letters and
        digits per word. Scores use unrounded averages.
      </p>
      <ul>
        <li>
          <a href="https://pubmed.ncbi.nlm.nih.gov/18867058/">
            Flesch Reading Ease (1948)
          </a>{" "}
          = 206.835 − 1.015L − 84.6S. Higher suggests easier reading.
        </li>
        <li>
          <a href="https://stars.library.ucf.edu/istlibrary/56/">
            Flesch–Kincaid grade (1975)
          </a>{" "}
          = 0.39L + 11.8S − 15.59.
        </li>
        <li>
          <a href="https://pubmed.ncbi.nlm.nih.gov/5302480/">
            Automated Readability Index (1967)
          </a>{" "}
          = 4.71C + 0.5L − 21.43.
        </li>
      </ul>
      <p>
        Grades approximate US school levels. They describe surface features of
        the text and cannot measure reader ability. Values can fall outside
        ordinary grade ranges. Below 30 words or two sentences we withhold
        scores because small changes can dominate. Reading time assumes 200
        words per minute.
      </p>
      <p>
        We count English vowel patterns and exceptions with a local estimator
        that counts vowel groups, adjusts common endings and handles selected
        vowel pairs. Names, numbers, acronyms and regional pronunciations can
        distort estimates. We treat newlines as boundaries, recognize common
        abbreviations and mask Markdown markers and link destinations. Pasted
        formatting and ambiguous periods can change results.
      </p>
      <h2>Guidance and limits</h2>
      <p>
        <a href="https://www.w3.org/TR/WCAG22/">WCAG 2.2</a> defines normative
        requirements. This tool does not test conformance.{" "}
        <a href="https://www.w3.org/TR/coga-usable/">
          Making Content Usable for People with Cognitive and Learning
          Disabilities
        </a>{" "}
        offers supplemental guidance. See also the{" "}
        <a href="https://www.w3.org/WAI/">Web Accessibility Initiative</a> and
        the{" "}
        <a href="https://ies.ed.gov/sites/default/files/rel-central/document/2024/10/Federal%20Plain%20Language%20Guidelines.pdf">
          Federal Plain Language Guidelines (PDF)
        </a>{" "}
        for practical writing advice.
      </p>
      <p>
        Even a short sentence can leave out a critical step. A specialist may
        prefer a precise technical term. US English conventions can penalize
        dialects and cultural differences. Other languages are unreliable.
        Review meaning, layout and task completion with intended readers,
        including people with cognitive and learning disabilities.
      </p>
      <h2>Project thresholds</h2>
      <p>
        These starting points separate occasional patterns from clusters and
        long passages from very long ones. We chose round editing limits for
        ease of inspection. They are configurable engine defaults, independent
        of WCAG.
      </p>
      <dl>
        {Object.entries(defaults).map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <h2>Rule catalog</h2>
      {Object.entries(rules).map(([id, r]) => (
        <section key={id}>
          <h3 tabIndex={-1} id={"methodology-" + id}>
            {r.title}
          </h3>
          <small>
            {id} · {r.category}
          </small>
          <p>
            {r.explanation} {r.impact} {r.recommendation}
          </p>
          <a href="#analyzer">Return to analyzer</a>
        </section>
      ))}
    </article>
  );
}
export function Guide() {
  return (
    <article>
      <h1 id="documentation" tabIndex={-1}>
        Documentation
      </h1>
      <h2>Review a response</h2>
      <ol>
        <li>
          Paste English text or Markdown, or load a sample. Each editor accepts
          50,000 UTF-16 units. A pasted sample replaces the editor contents.
        </li>
        <li>
          Choose Analyze content. Start with high priority items and inspect
          each suggestion in context.
        </li>
        <li>
          Open a finding and choose Show passage. Select an underlined passage
          to reveal its suggestions. Use Tab and Enter or Space with a keyboard.
        </li>
        <li>
          Dismiss irrelevant findings. Restore dismissed brings them all back.
          Editing clears the current report. Your words never change
          automatically.
        </li>
      </ol>
      <h2>Compare revisions</h2>
      <p>
        Compare keeps the current draft in A. Put a revision in B and choose
        Compare versions. Review each version below the table. Counts describe
        text features. Decide which wording works for the intended task.
      </p>
      <h2>Export and privacy</h2>
      <p>
        Expand Export report for JSON, CSV, Markdown or browser printing. Choose
        Save as PDF where supported. Exports include all findings for the
        selected version. Only include passages if safe to share.
      </p>
      <p>
        Analysis runs in a local worker. No account, content storage, analytics
        or remote AI service is used. Reloading discards your draft. Browser
        extensions, clipboard services, print systems and downloaded files are
        outside Clearframe’s control.
      </p>
      <h2>Developers</h2>
      <p>
        Import analyzeText from src/engine/index.ts. Pass a string and optional
        threshold overrides. See docs/developer-guide.md and
        docs/analysis-rules.md in the source distribution.
      </p>
      <a href="#methodology">Read the methodology</a>
    </article>
  );
}
