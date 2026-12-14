import { mkdirSync } from "node:fs";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { addUser, authenticatedContext, deleteTestUser } from "./helpers";

async function contrast(element: Locator) {
  return element.first().evaluate((el) => {
    function luminance(css: string) {
      const rgb = css.match(/[\d.]+/g)!.slice(0, 3).map((value) => Number(value) / 255)
        .map((v) => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
      return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
    }
    let panel: Element | null = el;
    while (panel && getComputedStyle(panel).backgroundColor === "rgba(0, 0, 0, 0)") panel = panel.parentElement;
    if (!panel) throw new Error("Missing opaque background");
    const fg = luminance(getComputedStyle(el).color);
    const bg = luminance(getComputedStyle(panel).backgroundColor);
    return (Math.max(fg, bg) + .05) / (Math.min(fg, bg) + .05);
  });
}

async function expectFit(page: Page, description: string) {
  await page.evaluate(() => new Promise<void>((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  const layout = await page.evaluate(() => ({
    width: innerWidth, actual: document.documentElement.scrollWidth,
    header: [...document.querySelectorAll(".brand, .top-links, .top-actions > *")]
      .map((el) => el.getBoundingClientRect()).filter((r) => r.width > 0).sort((a, b) => a.left - b.left)
      .map((r) => [r.left, r.right]),
  }));
  expect(layout.actual, description).toBe(layout.width);
  for (const [i, [left, right]] of layout.header.entries()) {
    expect(left, description).toBeGreaterThanOrEqual(i ? layout.header[i - 1][1] - 1 : 0);
    expect(right, description).toBeLessThanOrEqual(layout.width);
  }
}

test("appearance follows the OS, can be overridden and survives reload before hydration", async ({ page, browser, baseURL }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/connexion");
  const picker = page.getByRole("combobox", { name: "Apparence du site" });
  const surface = page.locator(".auth-layout");
  const background = () => surface.evaluate((el) => getComputedStyle(el).backgroundColor);
  await expect(picker).toHaveValue("system");
  const dark = await background();
  await page.emulateMedia({ colorScheme: "light" });
  const light = await background();
  expect(light).not.toBe(dark);
  for (const [value, expected] of [["dark", dark], ["light", light], ["system", light]]) {
    await picker.selectOption(value);
    await expect(surface).toHaveCSS("background-color", expected);
    expect(await contrast(page.locator(".auth-box h2"))).toBeGreaterThanOrEqual(4.5);
    expect(await contrast(page.locator(".auth-submit"))).toBeGreaterThanOrEqual(4.5);
  }
  await picker.focus();
  await page.keyboard.press("End");
  await expect(picker).toHaveValue("dark");
  await page.reload();
  await expect(picker).toHaveValue("dark");
  await expect(surface).toHaveCSS("background-color", dark);
  const noJs = await browser.newContext({ baseURL, javaScriptEnabled: false, colorScheme: "light", storageState: await page.context().storageState() });
  try {
    const next = await noJs.newPage();
    await next.goto("/");
    await expect(next.locator("html")).toHaveAttribute("data-appearance", "dark");
    await expect(next.locator(".theme-card").first()).toHaveCSS("background-color", dark);
  } finally { await noJs.close(); }
  await picker.selectOption("system");
  await page.emulateMedia({ colorScheme: "dark" });
  await expect(surface).toHaveCSS("background-color", dark);
});

test("responsive navigation, illustrations, quiz and teacher tools work in both appearances", async ({ browser, baseURL }) => {
  test.setTimeout(150_000);
  if (!baseURL) throw new Error("Playwright baseURL is required.");
  const teacher = await addUser("Louise".repeat(8), "teacher");
  const context = await authenticatedContext(browser, teacher.token, baseURL);
  try {
    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto("/");
    const picker = page.getByRole("combobox", { name: "Apparence du site" });
    await picker.selectOption("dark");
    mkdirSync("artifacts", { recursive: true });
    for (const [route, ready] of [
      ["/", ".theme-card h3"], ["/profil", ".profile-header h1"], ["/classement", ".leaderboard-heading h1"],
      ["/glossaire", ".glossary-card h2"], ["/cours/cloud", ".visual-heading h2"],
      ["/quiz/cloud", ".question-prompt"], ["/direct", ".live-start-card h2"], ["/back-office", ".office-card-heading h2"],
    ]) {
      await page.goto(route);
      const text = page.locator(ready).first();
      await expect(text).toBeVisible();
      for (const [width, height] of [[320, 640], [375, 812], [812, 375], [768, 1024], [901, 768], [1024, 768], [1440, 900]]) {
        await page.setViewportSize({ width, height });
        await expectFit(page, `${route} @ ${width}×${height}`);
      }
      await text.scrollIntoViewIfNeeded();
      for (const mode of ["light", "dark"]) {
        await picker.selectOption(mode);
        await expect(page.locator("html")).toHaveAttribute("data-appearance", mode);
        await expect.poll(() => contrast(text), { message: `${ready} in ${mode}` }).toBeGreaterThanOrEqual(4.5);
      }
      if (route === "/quiz/cloud") {
        const answer = page.locator(".answer-option").first();
        await answer.click();
        await expect(answer).toHaveAttribute("aria-pressed", "true");
        expect(await contrast(answer)).toBeGreaterThanOrEqual(4.5);
        await page.setViewportSize({ width: 375, height: 812 });
        await page.screenshot({ path: "artifacts/quiz-sombre-mobile.png" });
      } else if (route === "/cours/cloud") {
        const image = page.locator(".visual-figure img");
        await image.scrollIntoViewIfNeeded();
        await image.evaluate((img) => (img as HTMLImageElement).decode());
        const night = await image.screenshot();
        await picker.selectOption("light");
        expect((await image.screenshot()).equals(night)).toBe(false);
        await picker.selectOption("dark");
        await page.locator(".visual-heading").evaluate((el) => window.scrollTo({ top: scrollY + el.getBoundingClientRect().top - 100, behavior: "instant" }));
        await page.screenshot({ path: "artifacts/cours-sombre-desktop.png" });
      }
    }
    await page.setViewportSize({ width: 375, height: 812 });
    const menu = page.getByRole("button", { name: /le menu/ });
    const sidebar = page.locator("#academy-sidebar");
    await expect(sidebar).toBeHidden();
    await menu.click();
    await expect(sidebar).toBeVisible();
    await sidebar.getByRole("link", { name: "Glossaire" }).focus();
    await page.keyboard.press("Escape");
    await expect(menu).toBeFocused();
    await expect(sidebar).toBeHidden();
    await menu.click();
    await sidebar.getByRole("link", { name: "Glossaire" }).click();
    await expect(page).toHaveURL(/\/glossaire$/);
    await expect(sidebar).toBeHidden();
    await expect(picker).toHaveValue("dark");
  } finally {
    try { await context.close(); } finally { await deleteTestUser(teacher.id); }
  }
});
