import { createRoot } from "react-dom/client";
import { useEffect, useState } from "react";
import { ArrowUpRight, Moon, Sun } from "lucide-react";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import "./style.css";
import { Analyzer } from "./features/Analyzer";
import { Guide, Method } from "./pages/Info";
const scheme = window.matchMedia("(prefers-color-scheme: dark)");
const repository = import.meta.env.VITE_REPOSITORY;
function App() {
  const [tip, showTip] = useState(false);
  const [route, go] = useState(location.hash),
    [dark, set] = useState(scheme.matches),
    [manual, override] = useState(false);
  const method = route.startsWith("#methodology"),
    docs = route === "#documentation";
  useEffect(() => {
    const change = () => go(location.hash);
    const theme = () => {
      if (!manual) set(scheme.matches);
    };
    window.addEventListener("hashchange", change);
    scheme.addEventListener("change", theme);
    theme();
    return () => {
      window.removeEventListener("hashchange", change);
      scheme.removeEventListener("change", theme);
    };
  }, [manual]);
  useEffect(() => {
    document.documentElement.dataset.theme = dark ? "dark" : "light";
  }, [dark]);
  useEffect(() => {
    document.title =
      (method ? "Methodology" : docs ? "Documentation" : "Analyzer") +
      " · Clearframe";
    const target =
      document.getElementById(route.slice(1)) ??
      document.querySelector("h1:not([hidden])");
    if (route && target instanceof HTMLElement) {
      target.focus({ preventScroll: true });
      if (route.includes("-")) target.scrollIntoView();
      else window.scrollTo(0, 0);
    }
  }, [route, method, docs]);
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.querySelector("main")?.focus();
        }}
      >
        Skip to content
      </a>
      <header>
        <div className="wrap flex items-center">
          <a className="brand" href="#analyzer">
            <img
              width="34"
              height="34"
              src={import.meta.env.BASE_URL + "frame.svg"}
              alt=""
            />
            Clearframe
          </a>
          <nav aria-label="Main">
            {["Analyzer", "Methodology", "Documentation"].map((n, i) => (
              <a
                key={n}
                href={"#" + n.toLowerCase()}
                aria-current={
                  [!method && !docs, method, docs][i] ? "page" : undefined
                }
              >
                {n}
              </a>
            ))}
            <a
              href={
                repository
                  ? "https://github.com/" + repository
                  : "https://github.com/search?q=clearframe-accessibility&type=repositories"
              }
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ArrowUpRight size={15} />
            </a>
          </nav>
          <div
            className="themeControl"
            onMouseEnter={() => showTip(true)}
            onMouseLeave={() => showTip(false)}
            onKeyDown={(e) => {
              if (e.key === "Escape") showTip(false);
            }}
          >
            <button
              className="theme"
              onFocus={() => showTip(true)}
              onBlur={() => showTip(false)}
              aria-describedby={tip ? "themeHint" : undefined}
              aria-label={"Switch to " + (dark ? "light" : "dark") + " mode"}
              onClick={() => {
                override(true);
                showTip(false);
                set(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
            {tip && (
              <span id="themeHint" role="tooltip">
                Switch to {dark ? "light" : "dark"} mode
              </span>
            )}
          </div>
        </div>
      </header>
      <main className="wrap" id="main" tabIndex={-1}>
        <div hidden={method || docs}>
          <Analyzer />
        </div>
        {method ? <Method /> : docs ? <Guide /> : null}
      </main>
      <footer className="wrap flex flex-wrap justify-between gap-3">
        <span>Clearframe · Independent open-source initiative</span>
        <span>MIT License / v0.1.0</span>
      </footer>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
