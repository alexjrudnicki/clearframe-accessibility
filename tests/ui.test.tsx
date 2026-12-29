// @vitest-environment jsdom
import { it, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Analyzer } from "../src/features/Analyzer";
afterEach(cleanup);
it("announces validation and focuses editor", async () => {
  render(<Analyzer />);
  await userEvent.click(screen.getByText("Analyze content"));
  expect(screen.getByRole("alert").textContent).toContain("Enter text");
  expect(document.activeElement).toBe(screen.getByLabelText("Your content"));
});
it("exposes a keyboard mode switch", async () => {
  render(<Analyzer />);
  const user = userEvent.setup();
  screen.getByText("Compare").focus();
  await user.keyboard("{Enter}");
  expect(screen.getAllByRole("textbox")).toHaveLength(2);
  expect(screen.getByText("Compare").getAttribute("aria-pressed")).toBe("true");
});
it("updates the count on typing and clearing", async () => {
  render(<Analyzer />);
  await userEvent.type(screen.getByRole("textbox"), "Test this.");
  expect(screen.getByText(/2 words/)).toBeTruthy();
  await userEvent.click(screen.getByText("Clear"));
  expect(screen.getByText(/0 words/)).toBeTruthy();
});
it("offers a clipboard fallback", async () => {
  render(<Analyzer />);
  await userEvent.click(screen.getByText("Paste"));
  expect(screen.getByRole("alert").textContent).toMatch(/paste/i);
});
