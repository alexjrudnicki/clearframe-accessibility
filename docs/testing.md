# Verification

Use a clean checkout, Node 24 LTS and npm.

```sh
npm ci
npx playwright install chromium
npm run lint
npm run typecheck
npm test
npm run example
npm run build
npm run test:e2e
```

On Linux CI use `npx playwright install --with-deps chromium`. Playwright builds the production application under /clearframe-accessibility/ and serves it on 127.0.0.1 port 4189. Keep the port free. Use `npm run test:e2e -- --headed` to observe. Tests use synthetic drafts and exercise the clipboard in an isolated browser context.

Vitest covers formulas, Unicode boundaries, Markdown, threshold overrides, a positive fixture for each rule, comparison, overlaps, export controls and CSV escaping. React Testing Library checks validation, keyboard operation, counts and clipboard failure.

Playwright covers analysis, comparison, annotations, dismissal, copying, filtering, guide navigation, downloads, the print handler, inert text, reflow, theme changes and maximum length. Axe runs against major light and dark states and the sample dialog. The print test intercepts window.print to inspect report content. It does not verify the operating system PDF dialog.

For a root build use `npm run build` followed by `npm run preview`. Verify the host serves the worker with a JavaScript MIME type. Repeat the [manual checklist](../ACCESSIBILITY.md) in multiple browsers. Inspect network requests and browser storage while editing a unique fictional marker. Check reports for that marker with inclusion off and on. Record manual results separately. Passing automated tests cannot establish cognitive usability, accessibility conformance or scientific validity.
