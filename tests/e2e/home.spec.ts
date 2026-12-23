import { expect, test } from "@playwright/test";

test("home loads the seeded catalog", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "BUILT TO BREAK GLASS." })).toBeVisible();
  await expect(page.getByText("RAGE FUEL").first()).toBeVisible();
});

test("browse filters artists by real genre data", async ({ page }) => {
  await page.goto("/browse");
  await page.getByRole("button", { name: "INDUSTRIAL" }).click();
  await expect(page.getByText("VOID HOWLER").first()).toBeVisible();
});

test("mobile navigation exposes all public destinations", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const mobileNavigation = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(mobileNavigation).toBeVisible();
  await expect(mobileNavigation.getByRole("link")).toHaveCount(3);
});

test("search finds an artist", async ({ page }) => {
  await page.goto("/search");
  await page.waitForLoadState("networkidle");
  await page.getByRole("textbox", { name: "Search catalog" }).fill("neon");
  await expect(page.getByText("NIGHTSHADE 9").first()).toBeVisible();
});

test("search shows matching playlists without track results", async ({ page }) => {
  await page.goto("/search");
  await page.waitForLoadState("networkidle");
  await page.getByRole("textbox", { name: "Search catalog" }).fill("clenched fist");
  const playlistSection = page
    .locator("section")
    .filter({ has: page.getByRole("heading", { name: "Playlists" }) });
  const playlistLink = playlistSection.getByRole("link", { name: /PUNK COMMUNION/ });
  await expect(playlistLink).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tracks" })).toHaveCount(0);
});

test("search album results link to their album page", async ({ page }) => {
  await page.goto("/search");
  await page.waitForLoadState("networkidle");
  await page.getByRole("textbox", { name: "Search catalog" }).fill("BLOODLINE");
  const albumLink = page.locator('a[href="/album/al1"]');
  await expect(albumLink).toBeVisible();
  await albumLink.click();
  await expect(page.getByRole("heading", { name: "BLOODLINE" })).toBeVisible();
});

test("album route loads tracks", async ({ page }) => {
  await page.goto("/album/al1");
  await expect(page.getByRole("heading", { name: "BLOODLINE" })).toBeVisible();
  await expect(page.getByText("Bloodline Sermon").first()).toBeVisible();
});
