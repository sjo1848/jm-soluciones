async (page) => {
  const report = [];
  const url = page.url().split("/").slice(0, 3).join("/") + "/";
  const check = (value, msg) => {
    if (!value) throw Error(msg);
  };
  const surface = page.locator(".surface");
  const play = page.locator(".play");
  for (const slug of ["filamento", "campo", "arco", "pliegue", "relieve"]) {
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
    await page.locator("#presupuesto").waitFor({ state: "hidden" });
    await page.waitForTimeout(550);
    const progress = async (fraction) => {
      await page.evaluate(
        (f) =>
          window.scrollTo({
            top: document.querySelector(".showcase").clientHeight * f,
            behavior: "instant",
          }),
        fraction,
      );
      await page.waitForTimeout(180);
      return page
        .locator(".scene")
        .evaluate((el) => Number(getComputedStyle(el).opacity));
    };
    if (
      await page.evaluate(
        () =>
          CSS.supports("animation-timeline:view()") &&
          CSS.supports("view-timeline-name:--photo"),
      )
    ) {
      const mid = await progress(0.3);
      check(mid > 0.32 && mid < 1 && (await progress(1)) === 1, "photo " + mid);
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    check((await progress(0.3)) === 1, "reduced photo");
    await progress(0);
    await page.locator(".foreground").waitFor();
    check((await surface.isHidden()) && (await play.isHidden()), "reduced");
    check(
      await page
        .locator(".instrument img")
        .evaluateAll(
          (images) =>
            images.length === 2 && images.every((i) => i.naturalWidth >= 1600),
        ),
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
        [...document.querySelectorAll("#optica nav a")].every(
          (a) =>
            a.getBoundingClientRect().right <= innerWidth &&
            a.getBoundingClientRect().left >= 0,
        ),
      ]);
      check(
        data[0] === width &&
          Math.abs(data[1] - height) < 1 &&
          Math.abs(data[2] - height) < 1 &&
          data[4] === width &&
          data[5] < data[6] &&
          data[7] &&
          data[3].startsWith("Electricidad"),
        JSON.stringify(data),
      );
      report.push([slug, width, data[2]]);
    }
  }
  return report;
}
