import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { themes } from "../src/content/themes";
import { visualLessons } from "../src/content/visual-lessons";
import { addUser, authenticatedContext, deleteTestUser } from "./helpers";

async function captureSection(page: Page, section: Locator, name: string) {
  const viewport = page.viewportSize();
  if (!viewport) throw new Error("A fixed viewport is required for course screenshots.");
  const height = await section.evaluate((element) => Math.ceil(element.getBoundingClientRect().height));
  await page.setViewportSize({ width: viewport.width, height: Math.max(viewport.height, height + 160) });
  await section.evaluate((element) => window.scrollTo({
    top: window.scrollY + element.getBoundingClientRect().top - 100, behavior: "instant",
  }));
  await section.screenshot({ path: join("artifacts", name), animations: "disabled" });
  await page.setViewportSize(viewport);
}

test("all courses render their original image, terms, explorable diagram and separate real case", async ({ browser, baseURL, request }) => {
  test.setTimeout(120_000);
  if (!baseURL) throw new Error("Playwright baseURL is required.");
  const anonymous = await request.get("/cours/gouvernance-si", { maxRedirects: 0 });
  expect(anonymous.status()).toBe(307);
  expect(anonymous.headers().location).toContain("/connexion");
  const student = await addUser("Lectrice illustrations", "student");
  const context = await authenticatedContext(browser, student.token, baseURL);
  try {
    const page = await context.newPage();
    await page.setViewportSize({ width: 1440, height: 1000 });
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    mkdirSync("artifacts", { recursive: true });
    for (const theme of themes) {
      const lesson = visualLessons[theme.slug];
      await page.goto(`/cours/${theme.slug}`);
      const visual = page.locator(".lesson-visual");
      const image = visual.getByRole("img", { name: lesson.imageAlt });
      await image.scrollIntoViewIfNeeded();
      await expect.poll(() => image.evaluate((element: HTMLImageElement) =>
        element.complete && element.naturalWidth === 800 && element.naturalHeight === 480)).toBe(true);
      for (const { term, example } of lesson.examples) {
        await expect(visual.locator("dt").filter({ hasText: new RegExp(`^${term}$`) })).toBeVisible();
        await expect(visual.getByText(example, { exact: true })).toBeVisible();
      }
      const steps = visual.locator("details");
      await expect(steps).toHaveCount(lesson.diagram.steps.length);
      await expect(steps.first()).toHaveAttribute("open", "");
      await steps.nth(1).locator("summary").focus();
      await page.keyboard.press("Enter");
      await expect(steps.nth(1)).toHaveAttribute("open", "");
      await expect(steps.first()).not.toHaveAttribute("open", "");
      await expect(steps.nth(1).getByText(lesson.diagram.steps[1].explanation)).toBeVisible();
      const realCase = page.locator(".documented-case");
      await expect(realCase.getByText("EXEMPLE RÉEL DOCUMENTÉ", { exact: true })).toBeVisible();
      await expect(realCase.getByText(lesson.realCase.facts, { exact: true })).toBeVisible();
      await expect(realCase.getByText(lesson.realCase.lesson, { exact: true })).toBeVisible();
      await expect(realCase.locator("a")).toHaveAttribute("href", lesson.realCase.source.url);
      await expect(page.locator(".case-sim-label")).toContainText("ORGANISATION FICTIVE");
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
      if (theme.slug === "gouvernance-si" || theme.slug === "cloud") {
        await captureSection(page, visual, `cours-${theme.slug}-desktop.png`);
      }
      if (theme.slug === "continuite") {
        await captureSection(page, realCase, "cours-cas-reel.png");
      }
    }
    expect(pageErrors).toEqual([]);

    const svgResults = await page.evaluate(async (slugs) => Promise.all(slugs.map(async (slug) => {
      const response = await fetch(`/illustrations/${slug}.svg`);
      const text = await response.text();
      const document = new DOMParser().parseFromString(text, "image/svg+xml");
      return { slug, status: response.status, errors: document.querySelectorAll("parsererror").length };
    })), themes.map(({ slug }) => slug));
    for (const result of svgResults) {
      expect(result.status, result.slug).toBe(200);
      expect(result.errors, result.slug).toBe(0);
    }

    await page.setContent(`<html lang="fr"><head><style>
      body{margin:0;padding:28px;background:#eef1f4;font:18px Arial;color:#223149}
      main{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px}
      figure{margin:0;background:#fff;border-radius:12px;overflow:hidden}
      img{display:block;width:100%;height:auto}figcaption{padding:14px 18px;font-weight:600}
    </style></head><body><h1>Gouvernance Academy · 14 illustrations originales</h1><main>
      ${themes.map((theme) => `<figure><img src="${baseURL}/illustrations/${theme.slug}.svg" width="800" height="480" alt="${theme.slug}"><figcaption>${theme.number}. ${theme.shortTitle}</figcaption></figure>`).join("")}
    </main></body></html>`);
    await expect.poll(() => page.locator("img").evaluateAll((images: HTMLImageElement[]) =>
      images.every((image) => image.complete && image.naturalWidth > 0))).toBe(true);
    await page.screenshot({ path: join("artifacts", "cours-illustrations-galerie.png"), fullPage: true, animations: "disabled" });
  } finally {
    try {
      await context.close();
    } finally {
      await deleteTestUser(student.id);
    }
  }
});

test("course diagrams work without JavaScript, at small sizes and with enlarged text", async ({ browser, baseURL }) => {
  if (!baseURL) throw new Error("Playwright baseURL is required.");
  const student = await addUser("Lecteur accessibilité", "student");
  const authenticated = await authenticatedContext(browser, student.token, baseURL);
  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    reducedMotion: "reduce",
    storageState: await authenticated.storageState(),
  });
  try {
    const page = await context.newPage();
    await page.goto("/cours/continuite");
    const visual = page.locator(".lesson-visual");
    const steps = visual.locator("details");
    await steps.nth(2).locator("summary").focus();
    await page.keyboard.press("Space");
    await expect(steps.nth(2)).toHaveAttribute("open", "");
    await expect(steps.first()).not.toHaveAttribute("open", "");
    for (const viewport of [
      { width: 1440, height: 1000 }, { width: 1024, height: 768 },
      { width: 768, height: 1024 }, { width: 375, height: 812 }, { width: 812, height: 375 },
    ]) {
      await page.setViewportSize(viewport);
      if (viewport.width <= 900) await expect(page.locator(".sidebar")).not.toBeInViewport();
      await visual.scrollIntoViewIfNeeded();
      expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), JSON.stringify(viewport)).toBe(false);
      const controls = await page.locator(".course-view-links a, .visual-caption-top a, .diagram-steps summary, .documented-case-source")
        .evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().height));
      expect(controls.every((height) => height >= 44)).toBe(true);
      if (viewport.width === 375) {
        mkdirSync("artifacts", { recursive: true });
        await captureSection(page, visual, "cours-continuite-mobile.png");
      }
    }
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/cours/cloud");
    await page.evaluate(() => {
      const elements = Array.from(document.querySelectorAll<HTMLElement>(
        ".lesson-visual h2, .lesson-visual h3, .lesson-visual p, .lesson-visual dt, .lesson-visual dd, .lesson-visual summary, .documented-case h2, .documented-case h3, .documented-case p, .documented-case a",
      ));
      const sizes = elements.map((element) => parseFloat(getComputedStyle(element).fontSize));
      elements.forEach((element, index) => { element.style.fontSize = `${sizes[index] * 2}px`; });
    });
    const enlargedLayout = await page.evaluate(() => ({
      viewport: innerWidth,
      width: document.documentElement.scrollWidth,
      outside: Array.from(document.querySelectorAll("main *"))
        .filter((element) => element.getBoundingClientRect().right > innerWidth)
        .map((element) => ({ tag: element.tagName, class: element.className, text: element.textContent?.slice(0, 80) })),
    }));
    expect(enlargedLayout.width, JSON.stringify(enlargedLayout)).toBe(enlargedLayout.viewport);
    await page.getByRole("navigation", { name: "Repères du cours" }).getByRole("link", { name: "Exemple réel sourcé" }).click();
    await expect(page).toHaveURL(/#exemple-reel$/);
    expect(await page.locator(".documented-case").evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(61);
  } finally {
    try {
      await Promise.all([context.close(), authenticated.close()]);
    } finally {
      await deleteTestUser(student.id);
    }
  }
});
