# Methodology 0.1.0

Clearframe examines features that can affect attention, memory and comprehension. For instance, “Press the green button and save before you continue” asks a reader to distinguish color, retain a sequence and infer control names. An editor could instead supply labeled steps and a confirmation cue. Check the actual interface before changing the copy.

## Four kinds of information

1. [WCAG 2.2](https://www.w3.org/TR/WCAG22/) sets normative web accessibility requirements. No Clearframe count or threshold establishes conformance.
2. The W3C note [Making Content Usable for People with Cognitive and Learning Disabilities](https://www.w3.org/TR/coga-usable/) provides supplemental guidance. The [Web Accessibility Initiative](https://www.w3.org/WAI/) provides additional learning resources. The [Federal Plain Language Guidelines](https://ies.ed.gov/sites/default/files/rel-central/document/2024/10/Federal%20Plain%20Language%20Guidelines.pdf) discuss organizing material for a particular audience.
3. Published readability formulas describe surface features of English prose. Given L words per sentence, S syllables per word and C letters and digits per word, Clearframe computes the following using unrounded averages.

   | Measure                                                                                         | Formula                  | Interpretation               |
   | ----------------------------------------------------------------------------------------------- | ------------------------ | ---------------------------- |
   | [Flesch, 1948, A new readability yardstick](https://pubmed.ncbi.nlm.nih.gov/18867058/)          | 206.835 − 1.015L − 84.6S | Higher suggests easier prose |
   | [Kincaid et al., 1975, Navy readability formulas](https://stars.library.ucf.edu/istlibrary/56/) | 0.39L + 11.8S − 15.59    | Approximate US grade         |
   | [Smith and Senter, 1967, Automated readability index](https://pubmed.ncbi.nlm.nih.gov/5302480/) | 4.71C + 0.5L − 21.43     | Approximate US grade         |

4. All other triggers, review priorities, confidence labels and thresholds are project judgments. We chose round starting points that separate isolated occurrences from clusters, and flag unusually long passages more prominently. For instance, 25 words prompts a length review once exceeded, while over 40 prompts closer attention. These are editable defaults without validation studies. They are independent of WCAG criteria.

## Measurement decisions

Word boundaries use Unicode letter and number runs with internal apostrophes, hyphens and decimal separators. We mask common Markdown syntax and inline link destinations while retaining source offsets. Bare URLs count as one token. Sentence candidates end at line breaks or terminal punctuation followed by whitespace or the end. We exempt common titles and initials. Abbreviations at sentence ends, hard wraps and code can cause errors. Link text, headings and list items may contribute sentence fragments. Pasting may strip relevant structure.

The local English estimator in [readability.ts](../src/engine/readability.ts) sums hyphenated components, removes diacritics, applies a short exception table, counts consecutive vowel groups including y, discounts common silent e, ed and es endings, then adds selected split vowel pairs. Each token contributes at least one syllable. Pronunciation, dialect, numbers, names, initialisms and loans can produce inaccurate counts. Reading time rounds up to seconds at an assumed 200 words per minute.

Scores are rounded to hundredths without clamping. They are withheld below 30 words or two sentence candidates because small edits can disproportionately shift averages. Shorter qualifying samples remain noisy. Reading grades do not measure reader ability.

## Interpretation

[Rules](analysis-rules.md) match measurable counts, word sequences and dictionary entries. Each match carries a rationale, source range, priority, confidence and optional alternative. Overlap is possible. Counts are not independent observations. A priority reflects anticipated editing impact. Confidence describes how directly a trigger identifies a feature. Neither is statistically calibrated.

Technical terms may be necessary. An acronym expansion may be present in an earlier message. Repetition can help memory. A short instruction may still omit a prerequisite. US English conventions can disadvantage other dialects and cultural contexts. Analysis of other languages is unreliable. There is no AI-authorship inference.

Record settings and versions, inspect examples in context, then ask intended readers to complete realistic tasks and explain what they understood. Include people with cognitive and learning disabilities in that review. Treat differences between drafts as questions to investigate. No automated rule establishes comprehension.
