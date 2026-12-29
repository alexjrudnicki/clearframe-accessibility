import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ShieldCheck,
  Clipboard,
  Trash2,
  ChevronDown,
  FileText,
  Columns2,
  BookMarked,
  X,
} from "lucide-react";
import { categories, countWords, type Analysis } from "../engine";
import { Art } from "../Art";
import { examples } from "../examples";
import { Dashboard, Comparison } from "./Dashboard";
import { icons } from "./icons";
const hints = [
  "Reading level and ease",
  "Length and nested clauses",
  "Jargon and unfamiliar words",
  "Headings, lists and layout",
  "Sequence and specific actions",
  "Repetition and excess detail",
];
function Editor({
  value,
  change,
  label,
  dual,
}: {
  value: string;
  change: (v: string) => void;
  label: string;
  dual: boolean;
}) {
  const [error, report] = useState("");
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLTextAreaElement>(null);
  function update(v: string) {
    report("");
    change(v);
  }
  function insert(v: string) {
    if (v.length > 50000) {
      report("Text exceeds 50,000 characters. Paste a shorter selection.");
      return;
    }
    update(v);
    input.current?.focus();
  }
  const wordCount = countWords(value);
  return (
    <div className="editor min-w-0" role="group" aria-label={label + " editor"}>
      <div className="tools flex flex-wrap items-center gap-1">
        <label
          htmlFor={label.replace(" ", "-")}
          className={dual ? "mr-auto" : "sr-only"}
        >
          {label}
        </label>
        <button onClick={() => dialog.current?.showModal()}>
          <BookMarked />
          Load example
          <ChevronDown size={14} />
        </button>
        <button
          onClick={async () => {
            try {
              const v = await navigator.clipboard.readText();
              if (!v)
                report("No text found. Paste directly into the text area.");
              else insert(v);
            } catch {
              report(
                "Clipboard unavailable. Focus the text area and paste with Ctrl+V or ⌘+V.",
              );
            }
          }}
        >
          <Clipboard />
          Paste
        </button>
        <button disabled={!value} onClick={() => insert("")}>
          <Trash2 />
          Clear
        </button>
      </div>
      <dialog ref={dialog} aria-label="Load example">
        <div className="flex justify-between items-center">
          <h2>Load example</h2>
          <button aria-label="Close" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <p>Replace {label.toLowerCase()} with an original sample.</p>
        {examples.map(([name, sample]) => (
          <button
            key={name}
            onClick={() => {
              dialog.current?.close();
              insert(sample);
            }}
          >
            {name}
            <ArrowRight />
          </button>
        ))}
      </dialog>
      <textarea
        autoCorrect="off"
        autoCapitalize="off"
        ref={input}
        id={label.replace(" ", "-")}
        spellCheck={false}
        autoComplete="off"
        value={value}
        placeholder="Paste or type AI-generated content here…"
        aria-describedby={"count" + label.at(-1)}
        onChange={(e) => update(e.target.value)}
      />
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      <div className="counts" id={"count" + label.at(-1)}>
        {wordCount.toLocaleString("en-US")} {wordCount === 1 ? "word" : "words"}{" "}
        <span>·</span> {value.length.toLocaleString("en-US")} / 50,000
        characters
      </div>
    </div>
  );
}
export function Analyzer() {
  const [dual, toggle] = useState(false),
    [a, setA] = useState(""),
    [b, setB] = useState(""),
    [results, show] = useState<Analysis[]>([]),
    [busy, wait] = useState(false),
    [error, report] = useState("");
  const job = useRef<Worker | null>(null),
    heading = useRef<HTMLHeadingElement>(null);
  function reset() {
    job.current?.terminate();
    show([]);
    report("");
    wait(false);
  }
  useEffect(() => {
    if (results.length) {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start" });
    }
  }, [results]);
  function run() {
    reset();
    const inputs = dual ? [a, b] : [a];
    for (const [i, t] of inputs.entries()) {
      if (t.length > 50000 || !countWords(t)) {
        report(
          (dual ? "Version " + (i ? "B" : "A") + " · " : "") +
            (t.length > 50000
              ? "Shorten the text to 50,000 characters or fewer."
              : "Enter text or load an example to continue."),
        );
        document.querySelectorAll("textarea")[i]?.focus();
        return;
      }
    }
    wait(true);
    const worker = new Worker(new URL("../worker.ts", import.meta.url), {
      type: "module",
    });
    job.current = worker;
    worker.onmessage = ({ data }) => {
      show(data);
      wait(false);
      worker.terminate();
    };
    worker.onerror = () => {
      wait(false);
      report("Analysis could not run. Reload the page and try again.");
      worker.terminate();
    };
    worker.postMessage(inputs);
  }
  return (
    <>
      <section className="hero flex items-center justify-between">
        <div>
          <h1 id="analyzer" tabIndex={-1}>
            How accessible is your
            <br />
            <em>AI-generated content?</em>
          </h1>
          <p>
            Identify potential barriers in readability, language, structure, and
            clarity before sharing AI-generated content.
          </p>
          <div className="privacy">
            <ShieldCheck />
            Analyzed locally in your browser.
          </div>
        </div>
        <Art />
      </section>
      <section
        className={"panel " + (dual ? "dual" : "")}
        aria-label="Content analyzer"
      >
        <div className="modes flex" role="group" aria-label="Analysis mode">
          {["Analyze", "Compare"].map((name, i) => (
            <button
              key={name}
              aria-pressed={dual === !!i}
              onClick={() => {
                if (dual !== !!i) {
                  reset();
                  toggle(!!i);
                }
              }}
            >
              {i ? <Columns2 /> : <FileText />}
              {name}
            </button>
          ))}
        </div>
        <div className={dual ? "grid md:grid-cols-2" : ""}>
          <Editor
            label={dual ? "Version A" : "Your content"}
            value={a}
            dual={dual}
            change={(v) => {
              reset();
              setA(v);
            }}
          />
          {dual && (
            <Editor
              label="Version B"
              value={b}
              dual={dual}
              change={(v) => {
                reset();
                setB(v);
              }}
            />
          )}
        </div>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <div className="bottom">
          <button className="primary" disabled={busy} onClick={run}>
            {busy
              ? "Analyzing…"
              : dual
                ? "Compare versions"
                : "Analyze content"}{" "}
            <ArrowRight />
          </button>
        </div>
      </section>
      <div role="status" className="sr-only">
        {busy ? "Analyzing locally" : results.length ? "Analysis complete" : ""}
      </div>
      {results.length ? (
        <section className="results">
          <h2 ref={heading} tabIndex={-1}>
            {dual ? "Version comparison" : "Analysis results"}
          </h2>
          {dual ? (
            <Comparison a={results[0]} b={results[1]} />
          ) : (
            <Dashboard result={results[0]} />
          )}
        </section>
      ) : (
        <section className="checks">
          <div className="flex justify-between items-center gap-2">
            <h2>What we check</h2>
            <a href="#methodology">
              View methodology <ArrowRight />
            </a>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-y-6 gap-x-5">
            {categories.map((c, i) => {
              const Icon = icons[i];
              return (
                <div key={c} className="flex gap-3 items-start">
                  <span className="symbol">
                    <Icon />
                  </span>
                  <div>
                    <h3>{c}</h3>
                    <p>{hints[i]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
      <p className="notice">
        English only. Automated findings are heuristics and require human
        judgment. Clearframe does not determine WCAG conformance or detect AI
        authorship.
      </p>
    </>
  );
}
