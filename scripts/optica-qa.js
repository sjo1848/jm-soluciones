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
        .evaluate((i) => i.naturalWidth === 1200),
      "poster",
    );
    for (let [width, height] of [
      [320, 568],
      [375, 667],
      [390, 844],
      [768, 1024],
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
      ]);
      check(
        data[0] === width &&
          data[1] <= data[2] &&
          data[3].startsWith("Electricidad"),
        JSON.stringify(data),
      );
      report.push([slug, width, data[2]]);
    }
  }
  return report;
}
