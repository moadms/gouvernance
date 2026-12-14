import { openDatabase } from "../src/lib/database";

try {
  const db = await openDatabase({ migrate: true });
  await db.close();
  console.log("Schéma MySQL Gouvernance Academy prêt.");
} catch (error) {
  console.error(`Impossible de préparer la base MySQL : ${error instanceof Error ? error.message : "erreur inconnue"}`);
  process.exitCode = 1;
}
