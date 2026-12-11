import { expect, test } from "@playwright/test";

test("language follows the browser and can be switched", async ({ page, context }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("One door, every medium.");
  await context.addCookies([{ name: "mr_lang", value: "id", url: page.url() }]);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Satu pintu, semua media.");
});

test("bulk page removes duplicates and reports each link", async ({ page }) => {
  await page.goto("/massal");
  await page
    .getByRole("textbox")
    .fill(["https://youtu.be/abc", "https://www.youtube.com/watch?v=abc&utm_source=x", "https://www.youtube.com/watch?v=private2", "not a link"].join("\n"));
  await expect(page.getByText("2 unique links, 1 duplicates removed, 1 lines are not links")).toBeVisible();
  await page.getByRole("button", { name: "Process all" }).click();
  await expect(page.getByText("1 done, 1 failed of 2")).toBeVisible();
  await expect(page.getByRole("button", { name: "Retry failed" })).toBeVisible();
});

test("share target hands the link over through the URL fragment", async ({ page, request }) => {
  const res = await request.post("/bagikan", {
    form: { text: "Look at this https://www.tiktok.com/@a/video/42 wow" },
    maxRedirects: 0,
  });
  expect(res.status()).toBe(303);
  const location = res.headers()["location"];
  expect(location).toMatch(/^\/#u=/);
  await page.goto(location);
  await expect(page.getByText("Ready to download")).toBeVisible();
});

test("manifest and security headers are served", async ({ request }) => {
  const manifest = await (await request.get("/manifest.webmanifest")).json();
  expect(manifest.name).toBe("Mediaraya");
  expect(manifest.share_target.action).toBe("/bagikan");
  const home = await request.get("/");
  expect(home.headers()["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(home.headers()["referrer-policy"]).toBe("no-referrer");
});

test("api refuses internal addresses", async ({ request }) => {
  const res = await request.post("/api/resolve", { data: { url: "http://169.254.169.254/latest/meta-data" } });
  expect(res.status()).toBe(400);
});
