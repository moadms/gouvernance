import { expect, request as playwrightRequest, test } from "@playwright/test";
import { addUser, database, deleteTestUser } from "./helpers";

test("une salle accepte au plus 100 étudiants même quand ils arrivent tous en même temps", async ({ baseURL }) => {
  test.setTimeout(120_000);
  if (!baseURL) throw new Error("Playwright baseURL is required.");
  const teacher = await addUser("Professeur capacité", "teacher");
  const students = [];
  for (let index = 0; index < 102; index++) students.push(await addUser(`Étudiant capacité ${index + 1}`, "student"));
  const clients = await Promise.all([teacher, ...students].map((user) =>
    playwrightRequest.newContext({ baseURL, extraHTTPHeaders: { Cookie: `academy_session=${user.token}` } })));
  try {
    const created = await clients[0].post("/api/live", { data: { action: "create" } });
    expect(created.status()).toBe(201);
    const { code } = await created.json() as { code: string };

    const statuses = await Promise.all(clients.slice(1).map(async (client) =>
      (await client.post("/api/live", { data: { action: "join", code } })).status()));
    expect(statuses.filter((status) => status === 200)).toHaveLength(100);
    expect(statuses.filter((status) => status === 409)).toHaveLength(2);

    // Un étudiant déjà inscrit qui clique encore sur « Rejoindre » reste accepté.
    const accepted = clients.slice(1)[statuses.indexOf(200)];
    expect((await accepted.post("/api/live", { data: { action: "join", code } })).status()).toBe(200);
    const room = await (await clients[0].get(`/api/live?code=${code}`)).json() as { participants: unknown[] };
    expect(room.participants).toHaveLength(100);
  } finally {
    await Promise.all(clients.map((client) => client.dispose()));
    await database.run("DELETE FROM live_rooms WHERE teacher_id = ?", teacher.id);
    await Promise.all([teacher, ...students].map((user) => deleteTestUser(user.id)));
  }
});
