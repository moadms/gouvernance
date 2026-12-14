import { randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import { expect, test, type BrowserContext } from "@playwright/test";
import { addUser, authenticatedContext, database } from "./helpers";

test("signup, course decision game, and a private scored quiz", async ({ page }) => {
  const email = `student-${randomUUID()}@example.invalid`;
  try {
    mkdirSync("artifacts", { recursive: true });
    await page.goto("/");
    await page.screenshot({ path: "artifacts/homepage-desktop.png", fullPage: true });
    await page.setViewportSize({ width: 375, height: 812 });
    const mobileOverflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(mobileOverflows).toBe(false);
    await page.screenshot({ path: "artifacts/homepage-mobile.png", fullPage: true });
    await page.setViewportSize({ width: 1280, height: 800 });

    await page.goto("/inscription");
    await page.getByLabel("Ton nom").fill("Lina Test");
    await page.getByLabel("Adresse e-mail").fill(email);
    await page.locator('input[name="password"]').fill("e2e-test-password-2026");
    await page.getByRole("button", { name: "Créer mon espace" }).click();
    await expect(page).toHaveURL("/");

    await page.goto("/cours/gouvernance-si");
    await expect(page.getByText("SIMULATION PÉDAGOGIQUE — ORGANISATION FICTIVE")).toBeVisible();
    await page.locator(".game-choice").first().click();
    await expect(page.getByRole("status")).toBeVisible();
    await page.getByRole("button", { name: "Décision suivante" }).click();
    await expect(page.getByText("Décision 2 sur")).toBeVisible();

    await page.goto("/quiz/gouvernance-si");
    const questionsResponse = await page.context().request.get("/api/quizzes/gouvernance-si");
    const questionsBody = await questionsResponse.json();
    expect(questionsResponse.ok()).toBe(true);
    expect(questionsBody.questions[0]).not.toHaveProperty("correct");
    expect(questionsBody.questions[0]).not.toHaveProperty("explanation");
    for (const question of questionsBody.questions) {
      await page.locator(".question-card").nth(questionsBody.questions.indexOf(question))
        .locator(".answer-option").first().click();
    }
    await page.getByRole("button", { name: "Valider mes réponses" }).click();
    await expect(page.getByText("TON RÉSULTAT")).toBeVisible();
    await expect(page.getByText(/sur 2/)).toBeVisible();

    await page.getByRole("button", { name: "Se déconnecter" }).first().click();
    await expect(page.getByRole("link", { name: "Se connecter" })).toBeVisible();
    const privateQuiz = await page.context().request.get("/api/quizzes/gouvernance-si");
    expect(privateQuiz.status()).toBe(401);

    await page.goto("/connexion");
    await page.getByLabel("Adresse e-mail").fill(email);
    await page.locator('input[name="password"]').fill("e2e-test-password-2026");
    await page.getByRole("button", { name: "Me connecter" }).click();
    await expect(page.getByRole("link", { name: "Lina Test" })).toBeVisible();
  } finally {
    database.prepare("DELETE FROM users WHERE email = ?").run(email);
  }
});

test("teacher-controlled live room shows registered names in the lobby and podium", async ({ browser, baseURL, request }) => {
  if (!baseURL) throw new Error("Playwright baseURL is required.");
  const teacher = addUser("Professeur de test", "teacher");
  const firstStudent = addUser("Élise Benali", "student");
  const secondStudent = addUser("Nora El Amrani", "student");
  let teacherContext: BrowserContext | undefined;
  let firstContext: BrowserContext | undefined;
  let secondContext: BrowserContext | undefined;
  try {
    teacherContext = await authenticatedContext(browser, teacher.token, baseURL);
    firstContext = await authenticatedContext(browser, firstStudent.token, baseURL);
    secondContext = await authenticatedContext(browser, secondStudent.token, baseURL);
    const teacherPage = await teacherContext.newPage();
    const firstPage = await firstContext.newPage();
    const secondPage = await secondContext.newPage();

    await teacherPage.goto("/direct");
    await teacherPage.getByRole("button", { name: "Créer une salle" }).click();
    const codeButton = teacherPage.locator(".live-code-button");
    await expect(codeButton).toBeVisible();
    const code = (await codeButton.innerText()).trim();

    const anonymousRoom = await request.get(`/api/live?code=${code}`);
    expect(anonymousRoom.status()).toBe(401);
    const nonMemberRoom = await firstContext.request.get(`/api/live?code=${code}`);
    expect(nonMemberRoom.status()).toBe(403);
    const unauthorizedStart = await firstContext.request.post("/api/live", { data: { action: "start", code } });
    expect(unauthorizedStart.status()).toBe(403);

    for (const studentPage of [firstPage, secondPage]) {
      await studentPage.goto("/direct");
      await studentPage.getByLabel("Code de la salle").fill(code);
      await studentPage.getByRole("button", { name: "Rejoindre" }).click();
      await expect(studentPage.getByText("On t’attend.")).toBeVisible();
    }
    await expect(teacherPage.getByText("2", { exact: true })).toBeVisible();
    await expect(teacherPage.locator(".participant-name")).toHaveText([firstStudent.name, secondStudent.name]);
    await expect(firstPage.locator(".participant-name")).toHaveText([`${firstStudent.name} (toi)`, secondStudent.name]);
    const lobby = await (await firstContext.request.get(`/api/live?code=${code}`)).json();
    expect(lobby.participants).toEqual([
      { alias: expect.any(String), name: firstStudent.name, isYou: true },
      { alias: expect.any(String), name: secondStudent.name, isYou: false },
    ]);
    mkdirSync("artifacts", { recursive: true });
    await teacherPage.screenshot({ path: "artifacts/live-names-desktop.png", fullPage: true });

    const longName = "Alexandrine".repeat(5);
    database.prepare("UPDATE users SET name = ? WHERE id IN (?, ?)").run(longName, firstStudent.id, secondStudent.id);
    await teacherPage.setViewportSize({ width: 375, height: 812 });
    await expect(teacherPage.locator(".participant-name")).toHaveText([longName, longName]);
    expect(await teacherPage.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    expect(await teacherPage.locator(".participant-chip").evaluateAll((chips) =>
      chips.some((chip) => chip.scrollWidth > chip.clientWidth))).toBe(false);
    database.prepare("UPDATE users SET name = ? WHERE id = ?").run(firstStudent.name, firstStudent.id);
    database.prepare("UPDATE users SET name = ? WHERE id = ?").run(secondStudent.name, secondStudent.id);
    await expect(teacherPage.locator(".participant-name")).toHaveText([firstStudent.name, secondStudent.name]);
    await teacherPage.screenshot({ path: "artifacts/live-names-mobile.png", fullPage: true });
    await teacherPage.setViewportSize({ width: 1280, height: 800 });
    await teacherPage.reload();
    await expect(teacherPage.locator(".participant-name")).toHaveText([firstStudent.name, secondStudent.name]);
    await teacherPage.getByRole("button", { name: "Commencer la partie" }).click();
    await expect(firstPage.locator(".live-answer-option").first()).toBeVisible();
    await expect(secondPage.locator(".live-answer-option").first()).toBeVisible();

    const firstQuestion = (await (await teacherContext.request.get(`/api/live?code=${code}`)).json()).currentQuestion;
    await firstPage.locator(".live-answer-option").first().click();
    await firstPage.getByRole("button", { name: "Valider ma réponse" }).click();
    await expect(firstPage.getByText("Réponse enregistrée. Patiente, la suite arrive.")).toBeVisible();
    const duplicateAnswer = await firstContext.request.post("/api/live", {
      data: { action: "answer", code, questionId: firstQuestion.id, answers: [firstQuestion.options[0].id] },
    });
    expect(duplicateAnswer.status()).toBe(409);

    for (let question = 0; question < 14; question++) {
      database.prepare("UPDATE live_rooms SET question_started_at = ? WHERE code = ?")
        .run(Date.now() - 26_000, code);
      const advance = await teacherContext.request.post("/api/live", { data: { action: "advance", code } });
      expect(advance.ok()).toBe(true);
    }
    await expect(teacherPage.getByText("Le podium de la salle.")).toBeVisible();
    for (const student of [firstStudent, secondStudent]) {
      await expect(teacherPage.locator(".live-podium").getByText(student.name, { exact: true })).toBeVisible();
      await expect(teacherPage.locator(".live-full-standings").getByText(student.name, { exact: true })).toBeVisible();
    }
    await expect(firstPage.locator(".live-full-standings").getByText(`${firstStudent.name} (toi)`, { exact: true })).toBeVisible();
    const results = await (await teacherContext.request.get(`/api/live?code=${code}`)).json();
    expect(results.standings).toEqual(expect.arrayContaining([
      { rank: expect.any(Number), alias: expect.any(String), name: firstStudent.name, points: expect.any(Number), isYou: false },
      { rank: expect.any(Number), alias: expect.any(String), name: secondStudent.name, points: expect.any(Number), isYou: false },
    ]));
    await expect(firstPage.getByText("Réponse attendue :", { exact: false }).first()).toBeVisible();
  } finally {
    await teacherContext?.close();
    await firstContext?.close();
    await secondContext?.close();
    database.prepare("DELETE FROM live_rooms WHERE teacher_id = ?").run(teacher.id);
    database.prepare("DELETE FROM users WHERE id IN (?, ?, ?)").run(teacher.id, firstStudent.id, secondStudent.id);
  }
});
