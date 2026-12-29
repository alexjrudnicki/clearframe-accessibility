import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(
    violations.map((v) => [
      v.id,
      v.nodes.slice(0, 2).map((n) => [n.target, n.failureSummary]),
    ]),
  ).toEqual([]);
}
async function sample(page: Page) {
  await page.getByRole("button", { name: "Load example" }).first().click();
  await page.getByText("Procedural instructions").first().click();
  await page.getByText("Analyze content").click();
  await expect(page.getByText("Analysis results")).toBeFocused();
}
test.beforeEach(async ({ page }) => {
  await page.goto("./");
});
for (const mode of ["light", "dark"] as const) {
  test(
    mode + " axe checks across analyzer, report, comparison and guides",
    async ({ page }) => {
      await page.emulateMedia({ colorScheme: mode });
      await expect(page.locator("html")).toHaveAttribute("data-theme", mode);
      await audit(page);
      await sample(page);
      await audit(page);
      await page.getByText("Compare", { exact: true }).click();
      await page.getByLabel("Version B", { exact: true }).fill("Use one step.");
      await page.getByText("Compare versions").click();
      await expect(page.getByText("Version comparison")).toBeVisible();
      await expect(page.locator("table")).toContainText("Down");
      await audit(page);
      await page.getByText("Review version B").click();
      await expect(page.locator(".source")).toHaveText("Use one step.");
      for (const name of ["Methodology", "Documentation"]) {
        await page.getByRole("link", { name, exact: true }).click();
        await audit(page);
      }
    },
  );
}
test("keyboard review, overlapping passages and dismissal", async ({
  page,
}) => {
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await sample(page);
  expect(await page.locator(".source").textContent()).toBe(
    await page.locator("textarea").inputValue(),
  );
  await page.getByLabel("Search findings").fill("vague");
  await page.locator(".review summary").first().press("Enter");
  await page.getByText("Show passage").first().press("Enter");
  await expect(page.locator(".source :focus")).toBeVisible();
  await page
    .locator(".source [role='button']")
    .filter({ hasText: "above" })
    .first()
    .press("Enter");
  await expect(page.getByText("Overlapping findings")).toBeVisible();
  await expect(page.locator(".review summary:focus")).toBeVisible();
  await page
    .locator("details[open]")
    .getByText("Dismiss", { exact: true })
    .click();
  await page.getByText("Restore dismissed (1)").click();
  await expect(page.locator("#status")).toContainText("restored");
});
test("report downloads omit source by default and opt in works", async ({
  page,
}) => {
  await sample(page);
  await page.getByText("Export report").click();
  for (const f of ["CSV", "Markdown", "JSON", "JSON"]) {
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: f, exact: true }).click();
    const body = readFileSync(await (await download).path(), "utf8");
    expect(body.includes("Set up your workspace")).toBe(
      await page.getByRole("checkbox").isChecked(),
    );
    if (f === "JSON") await page.getByRole("checkbox").check();
  }
  await page.getByRole("checkbox").uncheck();
  await page.evaluate(() => {
    window.print = () => {
      document.body.dataset.print =
        document.querySelector("#print")?.textContent ?? "";
    };
  });
  await page.getByText("Print / PDF").click();
  await expect(page.locator("body")).toHaveAttribute(
    "data-print",
    /Clearframe report/,
  );
  await expect(page.locator("body")).not.toHaveAttribute(
    "data-print",
    /Set up your workspace/,
  );
});
test("input is inert and never sent", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", (r) => requests.push(r.url() + (r.postData() ?? "")));
  const t = "<img src=x onerror=alert(1)> SecretMarker Here.";
  await page.getByRole("textbox").fill(t);
  await page.getByText("Analyze content").click();
  await expect(page.locator(".source")).toContainText(t);
  await expect(page.locator(".source img")).toHaveCount(0);
  expect(requests.join("")).not.toContain("SecretMarker");
  expect(
    requests.every((url) => url.startsWith("http://127.0.0.1:4189/")),
  ).toBe(true);
});
test("reflow and validation at narrow widths", async ({ page }) => {
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await sample(page);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    await page.getByText("Clear", { exact: true }).click();
  }
  await page.getByRole("textbox").fill("a".repeat(50001));
  await page.getByText("Analyze content").click();
  await expect(page.getByRole("alert")).toContainText("50,000");
  await page.getByRole("textbox").fill("word ".repeat(10000));
  await page.getByText("Analyze content").click();
  await expect(page.locator(".metrics")).toContainText("10000");
});
test("filter by category and priority, copy and follow a rule reference", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await sample(page);
  await page
    .getByRole("combobox", { name: "Category", exact: true })
    .selectOption("Instructional clarity");
  await page
    .getByRole("combobox", { name: "Priority", exact: true })
    .selectOption("High");
  await expect(page.locator(".review summary").first()).toContainText(
    "High priority",
  );
  await page.locator(".review summary").first().click();
  await page.locator("details[open]").getByText("Copy suggestion").click();
  await expect(page.locator("#status")).toContainText("copied");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain(
    "Separate",
  );
  await page.locator("details[open] a").click();
  await expect(page.locator("article h3:focus")).toContainText(
    "Combined actions",
  );
  await page.getByRole("link", { name: "Analyzer", exact: true }).click();
  await expect(page.getByText("Analysis results")).toBeVisible();
});
test("clipboards, dialogs and theme control support keyboard use", async ({
  page,
}) => {
  await page.getByRole("button", { name: /Switch to/ }).focus();
  await expect(page.getByRole("tooltip")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toHaveCount(0);
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("button", { name: "Load example" }).press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await audit(page);
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("button", { name: "Load example" }),
  ).toBeFocused();
  await page.evaluate(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: {
        readText: async () => {
          throw Error("denied");
        },
      },
    }),
  );
  await page.getByText("Paste", { exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Clipboard unavailable");
});
test("navigates dense annotations across preview sections", async ({
  page,
}) => {
  await page.getByRole("textbox").fill("Go. ".repeat(12500));
  await page.getByText("Analyze content").click();
  await expect(page.getByText("Next section")).toBeVisible();
  await page.getByText("Next section").click();
  await expect(page.locator("#preview")).toBeFocused();
  await page.locator(".source [role=button]").last().press("Space");
  await expect(page.locator(".review summary:focus")).toBeVisible();
  await page.locator(".review details[open]").getByText("Show passage").click();
  await expect(page.locator(".source :focus")).toBeVisible();
});
