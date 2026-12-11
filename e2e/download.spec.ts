import { expect, test } from "@playwright/test";

const field = (page: import("@playwright/test").Page) => page.getByRole("textbox", { name: "Media link" });

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("single link resolves and starts a download", async ({ page }) => {
  await field(page).fill("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  await expect(page.getByText("Detected: YouTube")).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download", exact: true }).click();
  await expect(page.getByText("Ready to download")).toBeVisible();
  expect((await download).suggestedFilename()).toMatch(/^Mediaraya sample \(.+\)\.mp4$/);
});

test("audio mode shows audio options", async ({ page }) => {
  await page.getByRole("radio", { name: "Audio only" }).click();
  await expect(page.getByLabel("Audio format")).toBeVisible();
  await expect(page.getByLabel("Video quality")).toHaveCount(0);
});

test("carousel shows a picker with selectable items", async ({ page }) => {
  await field(page).fill("https://www.instagram.com/p/picker123/");
  await page.getByRole("button", { name: "Download", exact: true }).click();
  await expect(page.getByText("This post has 4 items")).toBeVisible();
  await expect(page.getByRole("button", { name: "Download 4 items" })).toBeEnabled();
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect(page.getByRole("button", { name: "Download 0 items" })).toBeDisabled();
});

test("engine errors are explained in plain words", async ({ page }) => {
  await field(page).fill("https://www.youtube.com/watch?v=private1");
  await page.getByRole("button", { name: "Download", exact: true }).click();
  await expect(page.getByRole("alert").filter({ hasText: "This content is private" })).toContainText("Only public content can be downloaded.");
});

test("invalid and internal links are refused before reaching the engine", async ({ page }) => {
  for (const value of ["bukan link", "http://127.0.0.1/admin"]) {
    await field(page).fill(value);
    await page.getByRole("button", { name: "Download", exact: true }).click();
    await expect(page.getByText("That does not look like a link yet")).toBeVisible();
  }
});

test("history keeps successful downloads and can be undone after clearing", async ({ page }) => {
  await field(page).fill("https://vimeo.com/123456");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Download", exact: true }).click();
  await download;
  await page.goto("/riwayat");
  await expect(page.getByText(/Mediaraya sample/)).toBeVisible();
  await page.getByRole("button", { name: "Clear all" }).click();
  await expect(page.getByText(/Mediaraya sample/)).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText(/Mediaraya sample/)).toBeVisible();
});
