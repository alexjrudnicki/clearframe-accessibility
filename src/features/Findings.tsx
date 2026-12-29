import { useMemo, useState, useEffect } from "react";
import { categories, type Analysis, type Finding } from "../engine";
const size = 12;
const sectionSize = 250;
function focus(id: string) {
  requestAnimationFrame(() => {
    const node = document.getElementById(id);
    node?.focus({ preventScroll: true });
    node?.scrollIntoView({ block: "center" });
  });
}
// Split at endpoints, keeping each character in the DOM exactly once.
export function segments(active: Finding[], length: number) {
  const changes = new Map<number, number[]>();
  for (const f of active)
    for (const p of [f.start, f.end]) {
      if (!changes.has(p)) changes.set(p, []);
      changes.get(p)!.push(f.id);
    }
  const points = [...new Set([0, ...changes.keys(), length])].sort(
    (a, b) => a - b,
  );
  const ids = new Set<number>();
  return points.slice(0, -1).map((p, i) => {
    for (const id of changes.get(p) ?? [])
      if (ids.has(id)) ids.delete(id);
      else ids.add(id);
    return { p, end: points[i + 1], ids: [...ids] };
  });
}
export function Findings({
  result: r,
  category,
  setCategory,
}: {
  result: Analysis;
  category: string;
  setCategory: (s: string) => void;
}) {
  const [priority, setP] = useState(""),
    [query, search] = useState(""),
    [hidden, hide] = useState<number[]>([]),
    [selected, select] = useState(-1),
    [page, turn] = useState(0),
    [message, say] = useState(""),
    [overlap, pick] = useState<number[]>([]);
  const active = useMemo(() => {
    const excluded = new Set(hidden);
    return r.findings.filter((f) => !excluded.has(f.id));
  }, [r, hidden]);
  const chunks = useMemo(() => segments(active, r.text.length), [active, r]);
  useEffect(() => {
    if (category) turn(0);
  }, [category]);
  // Limit mounted controls for highly repetitive documents.
  const [part, setPart] = useState(0);
  const last = Math.max(0, Math.ceil(chunks.length / sectionSize) - 1);
  const visible = Math.min(last, part);
  function locate(id: number, moveFocus = false) {
    const index = chunks.findIndex(
      (c) => c.ids.includes(id) && r.text.slice(c.p, c.end).trim(),
    );
    if (index < 0) return;
    setPart(Math.floor(index / sectionSize));
    const key = "passage" + chunks[index].p;
    if (moveFocus) {
      focus(key);
      return;
    }
    requestAnimationFrame(() => {
      const passage = document.getElementById(key);
      const box = passage?.parentElement;
      if (passage && box)
        box.scrollTop +=
          passage.getBoundingClientRect().top -
          box.getBoundingClientRect().top -
          40;
    });
  }
  const filtered = active.filter(
    (f) =>
      (!category || f.category === category) &&
      (!priority || priority === f.priority) &&
      (!query ||
        [
          f.title,
          f.rule,
          f.recommendation,
          f.explanation,
          f.impact,
          f.category,
          r.text.slice(f.start, f.end),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase())),
  );
  const current = Math.min(
    page,
    Math.max(0, Math.ceil(filtered.length / size) - 1),
  );
  function reset() {
    setCategory("");
    setP("");
    search("");
    turn(0);
  }
  function reveal(id: number) {
    reset();
    turn(Math.floor(active.findIndex((f) => f.id === id) / size));
    select(id);
    const detail = document.getElementById("finding" + id)?.parentElement;
    if (detail instanceof HTMLDetailsElement) detail.open = true;
    focus("finding" + id);
  }
  return (
    <section>
      <h3 className="sectionHead">Findings</h3>
      <div className="flex flex-wrap gap-2">
        {["High", "Medium", "Low"].map((p) => (
          <button
            aria-pressed={priority === p}
            key={p}
            onClick={() => {
              setP(priority === p ? "" : p);
              turn(0);
            }}
          >
            {p} · {active.filter((f) => f.priority === p).length}
          </button>
        ))}
      </div>
      <div className="filters flex flex-wrap gap-3">
        <label>
          Category
          <select
            value={category}
            onChange={(e) => {
              turn(0);
              setCategory(e.target.value);
            }}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Priority
          <select
            value={priority}
            onChange={(e) => {
              turn(0);
              setP(e.target.value);
            }}
          >
            <option value="">All priorities</option>
            {["High", "Medium", "Low"].map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label>
          Search findings
          <input
            type="search"
            value={query}
            onChange={(e) => {
              turn(0);
              search(e.target.value);
            }}
          />
        </label>
        <button onClick={reset}>Reset filters</button>
      </div>
      {hidden.length > 0 && (
        <button
          onClick={() => {
            hide([]);
            reset();
            say("Dismissed findings restored.");
          }}
        >
          Restore dismissed ({hidden.length})
        </button>
      )}
      <p role="status" id="status" tabIndex={-1}>
        {filtered.length} matching findings · {hidden.length} dismissed.{" "}
        {message}
      </p>
      <div className="review grid lg:grid-cols-2 gap-5">
        <div>
          <h4>Review suggestions</h4>
          {!filtered.length && (
            <p>
              {active.length
                ? "Try resetting filters."
                : "No active flags. A human review is still needed."}
            </p>
          )}
          {filtered.slice(current * size, (current + 1) * size).map((f) => (
            <details
              key={f.id}
              open={selected === f.id}
              onToggle={(e) => {
                if (e.currentTarget.open && selected !== f.id) {
                  select(f.id);
                  locate(f.id);
                }
              }}
            >
              <summary id={"finding" + f.id}>
                {f.title}
                <small>
                  {f.category} · {f.priority} priority
                </small>
              </summary>
              <blockquote>{r.text.slice(f.start, f.end)}</blockquote>
              <p>
                {f.explanation} {f.impact}
              </p>
              <p>
                <b>Suggestion</b> {f.recommendation}
              </p>
              <p>
                {f.confidence} confidence ·{" "}
                <a href={"#methodology-" + f.rule}>Rule {f.rule}</a>
              </p>
              <div className="flex flex-wrap">
                <button
                  onClick={() => {
                    select(f.id);
                    locate(f.id, true);
                  }}
                >
                  Show passage
                </button>
                <button
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(f.recommendation);
                      say("Recommendation copied.");
                    } catch {
                      say(
                        "Copy unavailable. Select the suggestion and copy it manually.",
                      );
                    }
                  }}
                >
                  Copy suggestion
                </button>
                <button
                  onClick={() => {
                    hide([...hidden, f.id]);
                    pick([]);
                    say("Finding dismissed.");
                    focus("status");
                  }}
                >
                  Dismiss
                </button>
              </div>
            </details>
          ))}
          {filtered.length > size && (
            <div className="flex items-center gap-2">
              <button
                disabled={!current}
                onClick={() => {
                  turn(current - 1);
                  focus("status");
                }}
              >
                Previous
              </button>
              {current + 1} / {Math.ceil(filtered.length / size)}
              <button
                disabled={(current + 1) * size >= filtered.length}
                onClick={() => {
                  turn(current + 1);
                  focus("status");
                }}
              >
                Next
              </button>
            </div>
          )}
        </div>
        <div className="preview">
          <h4>Annotated text</h4>
          <p>
            Select an underlined passage to review its findings. Dotted lines
            mark document-wide checks.
          </p>
          {overlap.length > 1 && (
            <div className="flex flex-wrap">
              <span>Overlapping findings</span>
              {overlap.map((id) => (
                <button key={id} onClick={() => reveal(id)}>
                  {r.findings[id].title}
                </button>
              ))}
            </div>
          )}
          {last > 0 && (
            <div className="flex flex-wrap gap-2 items-center">
              <button
                disabled={visible === 0}
                onClick={() => {
                  setPart(visible - 1);
                  focus("preview");
                }}
              >
                Previous section
              </button>{" "}
              {visible + 1} / {last + 1}{" "}
              <button
                disabled={visible === last}
                onClick={() => {
                  setPart(visible + 1);
                  focus("preview");
                }}
              >
                Next section
              </button>
            </div>
          )}
          <div
            key={visible}
            id="preview"
            className="source"
            tabIndex={0}
            role="region"
            aria-label="Annotated passages"
          >
            {chunks
              .slice(visible * sectionSize, (visible + 1) * sectionSize)
              .map(({ p, end, ids }) =>
                ids.length && r.text.slice(p, end).trim() ? (
                  <span
                    role="button"
                    tabIndex={0}
                    aria-description={ids.length + " related findings"}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.currentTarget.click();
                      }
                    }}
                    className={
                      ids.includes(selected)
                        ? "selected"
                        : ids.every((id) =>
                              ["ease", "headings", "overload"].includes(
                                r.findings[id].rule,
                              ),
                            )
                          ? "globalMark"
                          : ""
                    }
                    id={"passage" + p}
                    key={p}
                    onClick={() => {
                      pick(ids);
                      reveal(ids.at(-1)!);
                    }}
                  >
                    {r.text.slice(p, end)}
                  </span>
                ) : (
                  r.text.slice(p, end)
                ),
              )}
          </div>
        </div>
      </div>
    </section>
  );
}
