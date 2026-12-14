import { openDatabase } from "../src/lib/database";

const db = await openDatabase({ migrate: true, requireRemote: process.argv.includes("--remote") });
db.close();
console.log("Schéma Gouvernance Academy prêt.");
