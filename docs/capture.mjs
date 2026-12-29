import process from "node:process";
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 990 } });
page.on("pageerror", (e) => process.stdout.write(e.message));
await page.goto("http://localhost:5198/", { waitUntil: "networkidle" });
async function shot(name) {
  await page.screenshot({ path: "docs/" + name + ".png" });
}
await shot("analyzer");
await page.setViewportSize({ width: 390, height: 844 });
await shot("mobile");
await page.setViewportSize({ width: 1440, height: 990 });
await page.getByRole("button", { name: "Load example" }).click();
await page.getByText("Technical explanation").click();
await page.getByText("Analyze content").click();
await page.locator(".results").waitFor({ timeout: 4000 });
await page
  .locator(".results")
  .evaluate((el) => globalThis.scrollTo(0, el.offsetTop - 36));
await shot("results");
await page.emulateMedia({ colorScheme: "dark" });
await page.setViewportSize({ width: 1200, height: 800 });
await page.locator(".review summary").nth(1).click();
await page
  .locator(".review")
  .evaluate((el) =>
    globalThis.scrollTo(
      0,
      el.getBoundingClientRect().top + globalThis.scrollY - 20,
    ),
  );
await shot("review");
await browser.close();
