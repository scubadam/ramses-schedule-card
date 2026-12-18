import fs from "node:fs";
import path from "node:path";
import { test, expect } from "@playwright/test";

const SCREENSHOT_DIR = process.env.UPDATE_DOCS_SCREENSHOTS
  ? path.resolve("docs/images")
  : path.resolve("test-results/screenshots");

test.beforeAll(() => {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
});

async function shot(locator, name) {
  await locator.screenshot({ path: path.join(SCREENSHOT_DIR, name) });
}

test.describe("RAMSES Schedule & Boost Card — Headless Chromium E2E", () => {
  test("multi-zone HA overlay creation, live clash warning, deduplication, DHW, and Boost card", async ({ page }) => {
    const errors = [];
    page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`console.error: ${msg.text()}`);
    });

    await page.goto("/preview/");

    const card = page.locator("#card");
    const boostCard = page.locator("#boost-card");
    await expect(card.locator(".title")).toHaveText("Living Room");

    // Select Thursday (index 3) so baseline and DHW overlay align cleanly
    await card.locator('.day-tab[data-day="3"]').click();

    // 1. Open + Add HA Overlay and build a 3-zone overlay with live clash warning
    await card.locator("#btn-add-ov-toggle").click();
    await card.locator("#ov-name").fill("WFH Warmth");
    await card.locator("#ov-start").fill("08:30");
    await card.locator("#ov-stop").fill("17:00");
    // Step target temp from 20.0°C -> 21.0°C
    await card.locator("#ov-temp-inc").click();
    await card.locator("#ov-temp-inc").click();
    // Click "All zones" to select Living Room + Office + Bedroom
    await card.locator("#ov-zones-all").click();

    await expect(card.locator(".clash-warn")).toContainText("Office overlaps Evohome switchpoint at 12:00");
    await expect(card.locator(".hint-note")).toContainText("Re-import");
    await shot(card.locator(".panel"), "multi-zone-overlay-form.png");

    // Submit and verify the "3 zones" badge appears across all 3 selected zones
    await card.locator("#ov-submit").click();
    await expect(card.locator(".ha-row")).toHaveCount(1);
    await expect(card.locator(".badge.zones")).toHaveText("3 zones");
    await shot(card, "multi-zone-schedule.png");

    // Verify Office tab also shows the shared overlay
    await card.locator('[data-zone="climate.office"]').click();
    await expect(card.locator(".ha-row")).toHaveCount(1);
    await expect(card.locator(".badge.zones")).toHaveText("3 zones");

    // 2. Regression: 7 expanded recurring Friday occurrences with per-instance UIDs & rrule: null
    // must deduplicate into 1 Weekly row (issue #15 follow-up)
    await page.evaluate(async () => {
      const fridays = [
        "2026-12-18", "2026-12-25", "2027-01-01", "2027-01-08",
        "2027-01-15", "2027-01-22", "2027-01-29",
      ];
      const desc = JSON.stringify({ entities: ["climate.living_room", "climate.office", "climate.bedroom"], temp: 20 });
      for (const d of fridays) {
        window.__mockEvents.push({
          uid: `gcal999_${d.replace(/-/g, "")}T200000Z`,
          summary: "20.0°C Boost",
          description: desc,
          start: { dateTime: `${d}T20:00:00` },
          end: { dateTime: `${d}T21:00:00` },
          rrule: null,
        });
      }
      await document.getElementById("card")._fetchCalendarEvents();
    });
    await card.locator('.day-tab[data-day="4"]').click(); // Friday
    await expect(card.locator(".ha-row")).toHaveCount(1);
    await expect(card.locator(".ha-row .badge.rec")).toHaveText("Weekly");

    // 3. Hot Water (DHW) fortnightly Legionella overlay screenshot
    await card.locator('[data-zone="water_heater.stored_hw"]').click();
    await card.locator('.day-tab[data-day="3"]').click(); // Thursday
    await expect(card.locator(".ha-row")).toContainText("Legionella 60°C");
    await shot(card, "hot-water-overlay.png");

    // 4. Mode-switch warning dialog screenshot (active HA overlay -> Evohome Sync)
    await card.locator('[data-zone="climate.living_room"]').click();
    await card.locator("#btn-mode").click();
    await expect(card.locator("#sw-keep")).toBeVisible();
    await shot(card.locator(".panel.warn"), "mode-switch-dialog.png");
    await card.locator("#sw-cancel").click();

    // 5. Companion RamsesBoostCard interaction & screenshot
    await expect(boostCard.locator(".title")).toHaveText("Living Room");
    await boostCard.locator("#b-inc").click();
    await boostCard.locator('[data-boost-min="60"]').click();
    await expect(boostCard.locator(".status-banner.ok")).toContainText("Boosted for 1h");
    await shot(boostCard, "boost-card.png");

    expect(errors).toEqual([]);
  });
});
