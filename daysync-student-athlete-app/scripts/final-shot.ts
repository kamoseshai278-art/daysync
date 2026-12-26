import { chromium } from "playwright";

const run = async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await ctx.newPage();
  await page.goto("http://127.0.0.1:4175/", { waitUntil: "networkidle" });
  await page.evaluate(() => {
    localStorage.setItem(
      "daysync.settings.v1",
      JSON.stringify({
        name: "Siya",
        sport: "Rugby",
        wakeTime: "05:30",
        getReadyMin: 35,
        schoolStart: "07:30",
        schoolEnd: "14:30",
        commuteSchoolMin: 30,
        isRestDay: false,
        trainingStart: "15:30",
        trainingEnd: "17:30",
        postTrainingMode: "minutes",
        postTrainingMin: 25,
        postTrainingTime: "18:00",
        lightsOut: "22:00",
        homeworkLoad: "heavy",
        urgentDeadline: "English essay — 800 words",
        energy: "okay",
      })
    );
    localStorage.removeItem("daysync.day.v1");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(900);
  await page.screenshot({ path: "shots/17-final-heavy-warning.png" });
  // scroll to the overflow verdict area + coach notes
  await page.locator("text=COACH'S CALL").scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: "shots/18-final-coach-notes.png" });
  await browser.close();
  console.log("done");
};
run().catch((e) => {
  console.error(e);
  process.exit(1);
});
