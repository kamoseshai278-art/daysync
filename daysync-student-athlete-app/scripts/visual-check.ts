import { chromium } from "playwright";
import fs from "node:fs";

const BASE = process.env.BASE_URL ?? "http://127.0.0.1:4173/";
const OUT = "shots";
fs.mkdirSync(OUT, { recursive: true });

const run = async () => {
  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
  });
  const page = await context.newPage();
  page.on("console", (m) => {
    if (m.type() === "error") console.log("[console.error]", m.text());
  });
  page.on("pageerror", (e) => console.log("[pageerror]", e.message));

  const shot = (name: string) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: false });
  const fullshot = (name: string) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: true });

  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await shot("01-welcome");

  // Start onboarding
  await page.getByRole("button", { name: /build my plan/i }).click();
  await page.waitForTimeout(500);
  await page.getByPlaceholder(/Thandi/i).fill("Siya");
  await shot("02-step-athlete");

  await page.getByRole("button", { name: /continue/i }).click();
  await page.waitForTimeout(450);
  await shot("03-step-morning");

  await page.getByRole("button", { name: /continue/i }).click();
  await page.waitForTimeout(450);
  await shot("04-step-school");

  await page.getByRole("button", { name: /continue/i }).click();
  await page.waitForTimeout(450);
  await shot("05-step-training");

  await page.getByRole("button", { name: /continue/i }).click();
  await page.waitForTimeout(450);
  await page.getByPlaceholder(/English essay/i).fill("English essay — 800 words due 07:30");
  await shot("06-step-evening");

  await page.getByRole("button", { name: /continue/i }).click();
  await page.waitForTimeout(600);
  await shot("07-step-review");

  await page.getByRole("button", { name: /lock in my day/i }).click();
  await page.waitForTimeout(900);
  await shot("08-dashboard-top");
  await fullshot("09-dashboard-full");

  // Scroll to timeline
  await page.locator("ol").first().scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await shot("10-timeline");

  // Toggle two blocks complete
  const cards = page.locator("ol li button");
  await cards.nth(0).click();
  await page.waitForTimeout(200);
  await cards.nth(6).click();
  await page.waitForTimeout(400);
  await shot("11-blocks-checked");

  // Rescue mode
  await page.getByRole("button", { name: /training ran late/i }).scrollIntoViewIfNeeded();
  await page.getByRole("button", { name: /training ran late/i }).click();
  await page.waitForTimeout(500);
  // add +20 late
  await page.getByRole("button", { name: "+20m" }).click();
  await page.waitForTimeout(500);
  await shot("12-rescue-mode");

  // Back to standard
  await page.getByRole("button", { name: /undo/i }).click();
  await page.waitForTimeout(400);

  // Edit routine overlay
  await page.getByRole("button", { name: /edit routine/i }).first().click();
  await page.waitForTimeout(600);
  await shot("13-edit-routine");

  // Rest day scenario: navigate athlete->morning->school->training, toggle rest day
  for (let i = 0; i < 3; i++) {
    await page.getByRole("button", { name: /continue/i }).click();
    await page.waitForTimeout(350);
  }
  await page.getByRole("switch").click();
  await page.waitForTimeout(300);
  await shot("14-rest-day-toggle");
  // training -> evening -> review
  await page.getByRole("button", { name: /continue/i }).click();
  await page.waitForTimeout(350);
  await page.getByRole("button", { name: /continue/i }).click();
  await page.waitForTimeout(400);
  await shot("15-rest-day-review");
  await page.getByRole("button", { name: /update my plan/i }).click();
  await page.waitForTimeout(700);
  await shot("14-rest-day-dashboard");

  const storage = await page.evaluate(() => ({
    settings: localStorage.getItem("daysync.settings.v1"),
    day: localStorage.getItem("daysync.day.v1"),
  }));
  console.log("settings saved:", !!storage.settings, "| day state saved:", !!storage.day);

  await browser.close();
  console.log("screenshots done");
};

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
