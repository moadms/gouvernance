import { randomBytes, randomUUID } from "node:crypto";
import { mkdirSync } from "node:fs";
import ExcelJS from "exceljs";
import { expect, test, type BrowserContext } from "@playwright/test";
import { legacyFinalQuizQuestions } from "../src/content/legacy-questions";
import type { Question } from "../src/content/types";
import type { TeacherCatalog } from "../src/lib/quiz-settings";
import { addUser, authenticatedContext, database, deleteTestUser } from "./helpers";

test("teacher imports Excel, saves timers, and runs an immutable private quiz", async ({ browser, baseURL, request }) => {
  if (!baseURL) throw new Error("Playwright baseURL is required.");
  const teacher = await addUser("Enseignante test Excel", "teacher");
  const otherTeacher = await addUser("Autre enseignante", "teacher");
  const student = await addUser("Amine Test", "student");
  const contexts: BrowserContext[] = [];
  try {
    const owner = await authenticatedContext(browser, teacher.token, baseURL);
    const other = await authenticatedContext(browser, otherTeacher.token, baseURL);
    const learner = await authenticatedContext(browser, student.token, baseURL);
    contexts.push(owner, other, learner);
    for (const path of ["/api/teacher/quizzes", "/api/teacher/template"]) {
      expect((await request.get(path)).status()).toBe(401);
      expect((await learner.request.get(path)).status()).toBe(403);
    }
    expect((await learner.request.post("/api/teacher/import")).status()).toBe(403);
    expect((await learner.request.patch("/api/teacher/quizzes", { data: {} })).status()).toBe(403);

    const page = await owner.newPage();
    await page.goto("/back-office");
    await expect(page.getByRole("heading", { name: "Questionnaires & chronomètres" })).toBeVisible();
    const downloadResponse = await owner.request.get("/api/teacher/template");
    expect(downloadResponse.ok()).toBe(true);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(new Uint8Array(await downloadResponse.body()).buffer);
    const sheet = workbook.getWorksheet("QCM")!;
    sheet.getCell("B2").value = "Mon QCM importé : quelle description correspond au cadre COBIT ?";
    sheet.getCell("K2").value = 7;
    sheet.getCell("K3").value = 11;
    const file = Buffer.from(await workbook.xlsx.writeBuffer());
    await page.getByLabel("Titre du questionnaire").fill("Atelier importé");
    await page.getByLabel("Fichier Excel (.xlsx)", { exact: true }).setInputFiles({
      name: "atelier.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer: file,
    });
    await page.getByRole("button", { name: "Importer le QCM", exact: true }).click();
    await expect(page.getByRole("status")).toContainText("2 questions importées");
    const catalog = await (await owner.request.get("/api/teacher/quizzes")).json() as TeacherCatalog;
    const imported = catalog.quizzes.find((quiz) => quiz.title === "Atelier importé")!;
    await expect(page.getByLabel("Questionnaire à préparer")).toHaveValue(imported.id);
    await page.getByLabel("Durée par défaut (secondes)", { exact: true }).fill("45");
    await page.getByRole("button", { name: "Appliquer à toutes" }).click();
    await expect(page.getByLabel("Durée de la question 1 secondes", { exact: true })).toHaveValue("45");
    await page.getByLabel("Durée de la question 1 secondes", { exact: true }).fill("7");
    await page.getByLabel("Durée de la question 2 secondes", { exact: true }).fill("11");
    await page.getByRole("button", { name: "Enregistrer les durées" }).click();
    await expect(page.getByRole("status")).toContainText("Durées enregistrées");
    await page.reload();
    await page.getByLabel("Questionnaire à préparer").selectOption(imported.id);
    await expect(page.getByLabel("Durée de la question 1 secondes", { exact: true })).toHaveValue("7");
    await expect(page.getByLabel("Durée de la question 2 secondes", { exact: true })).toHaveValue("11");
    await expect(page.getByLabel("Durée par défaut (secondes)", { exact: true })).toHaveValue("45");

    mkdirSync("artifacts", { recursive: true });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.screenshot({ path: "artifacts/back-office-desktop.png", fullPage: true, animations: "disabled" });
    await page.setViewportSize({ width: 375, height: 812 });
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await expect(page.locator(".sidebar")).not.toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    await page.screenshot({ path: "artifacts/back-office-mobile.png", fullPage: true, animations: "disabled" });
    await page.setViewportSize({ width: 812, height: 375 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
    await page.setViewportSize({ width: 1280, height: 900 });

    const otherCatalog = await (await other.request.get("/api/teacher/quizzes")).json() as TeacherCatalog;
    expect(otherCatalog.quizzes.some((quiz) => quiz.id === imported.id)).toBe(false);
    const durations = Object.fromEntries(imported.questions.map((question) => [question.id, 60]));
    expect((await other.request.patch("/api/teacher/quizzes", { data: { quizId: imported.id, defaultSeconds: 60, durations } })).status()).toBe(404);
    expect((await other.request.post("/api/live", { data: { action: "create", quizId: imported.id } })).status()).toBe(404);
    sheet.getCell("K3").value = 0;
    const invalidImport = await owner.request.post("/api/teacher/import", {
      multipart: { title: "Ne pas importer", file: { name: "invalide.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer: Buffer.from(await workbook.xlsx.writeBuffer()) } },
    });
    expect(invalidImport.status()).toBe(400);
    expect((await invalidImport.json()).issues.join(" ")).toContain("Ligne 3");
    expect(((await (await owner.request.get("/api/teacher/quizzes")).json()) as TeacherCatalog).quizzes).toHaveLength(2);

    await page.getByRole("button", { name: "Créer une salle avec ce QCM" }).click();
    await expect(page.locator(".live-code-button")).toBeVisible();
    const code = (await page.locator(".live-code-button").innerText()).trim();
    expect((await learner.request.post("/api/live", { data: { action: "join", code } })).ok()).toBe(true);
    expect((await owner.request.patch("/api/teacher/quizzes", { data: { quizId: imported.id, defaultSeconds: 60, durations } })).ok()).toBe(true);
    expect((await owner.request.post("/api/live", { data: { action: "start", code } })).ok()).toBe(true);
    expect((await owner.request.post("/api/live", { data: { action: "advance", code } })).status()).toBe(409);
    const state = await (await learner.request.get(`/api/live?code=${code}`)).json();
    expect(state.room.questionCount).toBe(2);
    expect(state.room.questionSeconds).toBe(7);
    expect(state.currentQuestion.prompt).toContain("Mon QCM importé");
    expect(state.currentQuestion).not.toHaveProperty("correct");
    expect(state.currentQuestion).not.toHaveProperty("explanation");
    expect(state.corrections).toEqual([]);
    expect((await learner.request.post("/api/live", { data: { action: "answer", code, questionId: state.currentQuestion.id, answers: imported.questions[0].correct } })).ok()).toBe(true);
    await database.run("UPDATE live_rooms SET question_started_at = ? WHERE code = ?", Date.now() - 8_000, code);
    expect((await owner.request.post("/api/live", { data: { action: "advance", code } })).ok()).toBe(true);
    const second = await (await learner.request.get(`/api/live?code=${code}`)).json();
    expect(second.room.questionSeconds).toBe(11);
    expect(second.currentQuestion.type).toBe("multiple");
    expect((await learner.request.post("/api/live", { data: { action: "answer", code, questionId: second.currentQuestion.id, answers: imported.questions[1].correct } })).ok()).toBe(true);
    await database.run("UPDATE live_rooms SET question_started_at = ? WHERE code = ?", Date.now() - 12_000, code);
    const late = await learner.request.post("/api/live", { data: { action: "answer", code, questionId: second.currentQuestion.id, answers: imported.questions[1].correct } });
    expect(late.status()).toBe(409);
    expect((await late.json()).error).toContain("écoulé");
    expect((await owner.request.post("/api/live", { data: { action: "advance", code } })).ok()).toBe(true);
    const finished = await (await learner.request.get(`/api/live?code=${code}`)).json();
    expect(finished.room.state).toBe("finished");
    expect(finished.corrections).toHaveLength(2);
    expect(finished.standings[0].name).toBe(student.name);
    expect(finished.standings[0].points).toBeGreaterThanOrEqual(2000);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await Promise.all([teacher, otherTeacher, student].map((user) => deleteTestUser(user.id)));
  }
});

test("new attempts are owned and idempotent while old quizzes and rooms retain their marking", async ({ browser, baseURL }) => {
  if (!baseURL) throw new Error("Playwright baseURL is required.");
  const teacher = await addUser("Enseignant versionnage", "teacher");
  const first = await addUser("Étudiant versionnage", "student");
  const second = await addUser("Autre étudiant", "student");
  const contexts: BrowserContext[] = [];
  try {
    const learner = await authenticatedContext(browser, first.token, baseURL);
    const outsider = await authenticatedContext(browser, second.token, baseURL);
    contexts.push(learner, outsider);
    const payload = await (await learner.request.get("/api/quizzes/final")).json();
    const snapshot = await database.get("SELECT questions_json FROM quiz_drafts WHERE id = ?", payload.attemptId) as { questions_json: string };
    const quiz = JSON.parse(snapshot.questions_json) as Question[];
    expect((await outsider.request.post("/api/quizzes/final", { data: { attemptId: payload.attemptId, edition: "v2", answers: {} } })).status()).toBe(409);
    const answers = Object.fromEntries(quiz.map((question) => [question.id, question.correct]));
    const scored = await learner.request.post("/api/quizzes/final", { data: { attemptId: payload.attemptId, edition: "v2", answers } });
    expect(scored.status()).toBe(201);
    expect((await scored.json()).score).toBe(14);
    const repeat = await (await learner.request.post("/api/quizzes/final", { data: { attemptId: payload.attemptId, edition: "v2", answers: {} } })).json();
    expect(repeat.score).toBe(14);
    expect(repeat.duplicate).toBe(true);
    expect((await learner.request.post("/api/quizzes/final", { data: { attemptId: randomUUID(), edition: "v2", answers: {} } })).status()).toBe(409);

    const legacy = legacyFinalQuizQuestions();
    const oldAttempt = await learner.request.post("/api/quizzes/final", { data: {
      attemptId: randomUUID(), answers: Object.fromEntries(legacy.map((question) => [question.id, question.correct])),
    } });
    expect(oldAttempt.status()).toBe(201);
    expect((await oldAttempt.json()).score).toBe(14);
    const roomId = randomUUID();
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const code = Array.from(randomBytes(6), (byte) => alphabet[byte % alphabet.length]).join("");
    await database.run("INSERT INTO live_rooms(id, code, teacher_id, state, questions_json, current_index, question_started_at, question_seconds, created_at) VALUES (?, ?, ?, 'active', ?, 10, ?, 25, ?)",
      roomId, code, teacher.id, JSON.stringify(legacy.map((question) => question.id)), Date.now(), new Date().toISOString());
    await database.run("INSERT INTO live_participants(id, room_id, user_id, joined_at) VALUES (?, ?, ?, ?)",
      randomUUID(), roomId, first.id, new Date().toISOString());
    const oldRoom = await (await learner.request.get(`/api/live?code=${code}`)).json();
    expect(oldRoom.currentQuestion.id).toBe("cloud-q1");
    expect(oldRoom.currentQuestion.options).toEqual(legacy[10].options);
    expect(oldRoom.room.questionSeconds).toBe(25);
    expect((await learner.request.post("/api/live", { data: { action: "answer", code, questionId: "cloud-q1", answers: legacy[10].correct } })).ok()).toBe(true);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
    await Promise.all([teacher, first, second].map((user) => deleteTestUser(user.id)));
  }
});
