async (page) => {
  const report = [];
  const url = page.url().split("/").slice(0, 3).join("/") + "/";
  const check = (value, msg) => {
    if (!value) throw Error(msg);
  };
  const surface = page.locator(".surface");
  const play = page.locator(".play");
  for (const slug of ["pliegue", "eclipse", "relieve"]) {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(url + slug + "/");
    await surface.waitFor({ timeout: 4000 });
    await page.waitForTimeout(420);
    check(
      await play.evaluate((el) => el.classList.contains("playing")),
      "not running " + slug,
    );
    // The desktop arc must retain its resolution and track the flare through motion.
    const checkArc = async () => {
      const data = await page.evaluate(() => {
        const canvas = document.querySelector(".limb");
        const arc = canvas.getBoundingClientRect();
        const sun = document.querySelector(".eclipse-sun").getBoundingClientRect();
        const x = (sun.left + sun.width / 2 - arc.left - arc.width / 2) / 720;
        const delta = sun.top + sun.height / 2 - arc.top - arc.height * (0.276 + 0.3 * x * x);
        return [canvas.width, arc.width, delta];
      });
      check(data[0] >= data[1] && Math.abs(data[2]) < 1.5, "arc " + data);
      return data[0];
    };
    const resolution = slug === "eclipse" && await checkArc();
    await play.click();
    check(
      !(await play.evaluate((el) => el.classList.contains("playing"))),
      "pause",
    );
    const snapshot = () => page.locator(".instrument").screenshot();
    let a = await snapshot();
    await surface.press("ArrowLeft");
    await page.waitForTimeout(520);
    let b = await snapshot();
    check(!a.equals(b), "keyboard");
    await surface.press("Enter");
    await page.waitForTimeout(200);
    check(
      await play.evaluate((el) => el.classList.contains("playing")),
      "replay",
    );
    await page.mouse.move(1010, 210);
    await page.mouse.down();
    await page.mouse.move(1210, 330, { steps: 5 });
    await page.mouse.up();
    await page.waitForTimeout(380);
    if (resolution) check(await checkArc() === resolution, "arc resolution");
    check(!b.equals(await snapshot()), "drag");
    await page.locator("[data-main-budget]").first().click();
    await page.locator(".budget-title").waitFor({ timeout: 3000 });
    await page.keyboard.press("Escape");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.locator(".instrument img").waitFor();
    check((await surface.isHidden()) && (await play.isHidden()), "reduced");
    check(
      await page
        .locator(".instrument img")
        .evaluate((i) => i.naturalWidth === 1600),
      "poster",
    );
    for (let [width, height] of [
      [320, 568],
      [360, 640],
      [375, 667],
      [390, 844],
      [412, 740],
      [430, 932],
      [580, 740],
      [667, 375],
      [844, 390],
      [768, 1024],
      [820, 1180],
      [1024, 768],
      [1280, 720],
      [1366, 768],
      [1024, 720],
      [1440, 900],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      const data = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.querySelector("#optica").getBoundingClientRect().bottom,
        document.querySelector(".showcase").getBoundingClientRect().top,
        document.querySelector("h1").textContent,
        document.querySelector(".instrument").getBoundingClientRect().width,
        document.querySelector(".actions").getBoundingClientRect().bottom,
        document.querySelector("#optica nav").getBoundingClientRect().top,
      ]);
      check(
        data[0] === width &&
          Math.abs(data[1] - height) < 1 &&
          Math.abs(data[2] - height) < 1 &&
          data[4] === width &&
          data[5] < data[6] &&
          data[3].startsWith("Electricidad"),
        JSON.stringify(data),
      );
      report.push([slug, width, data[2]]);
    }
  }
  return report;
}
