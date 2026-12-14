import { randomBytes, scryptSync } from "node:crypto";
import { createInterface } from "node:readline";
import { stdin, stdout } from "node:process";
import { randomUUID } from "node:crypto";
import { openDatabase } from "../src/lib/database";

function ask(prompt: string): Promise<string> {
  const rl = createInterface({ input: stdin, output: stdout });
  return new Promise((resolve) => rl.question(prompt, (answer) => {
    rl.close();
    resolve(answer.trim());
  }));
}

function askPassword(): Promise<string> {
  if (!stdin.isTTY || !stdin.setRawMode) {
    throw new Error("Cette commande doit être lancée dans un terminal interactif pour saisir le mot de passe sans l’afficher.");
  }
  return new Promise((resolve, reject) => {
    stdout.write("Mot de passe enseignant (10 caractères minimum, saisie masquée) : ");
    stdin.setRawMode(true);
    stdin.resume();
    let value = "";
    const cleanup = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.off("data", onData);
    };
    const onData = (chunk: Buffer) => {
      for (const byte of chunk) {
        if (byte === 3) {
          cleanup();
          stdout.write("\n");
          reject(new Error("Création annulée."));
          return;
        }
        if (byte === 13 || byte === 10) {
          cleanup();
          stdout.write("\n");
          resolve(value);
          return;
        }
        if (byte === 8 || byte === 127) {
          value = value.slice(0, -1);
          continue;
        }
        if (byte >= 32 && byte <= 126) value += String.fromCharCode(byte);
      }
    };
    stdin.on("data", onData);
  });
}

async function main() {
  const name = await ask("Nom affiché de l’enseignant : ");
  const email = (await ask("Adresse e-mail : ")).toLowerCase();
  if (name.length < 2 || name.length > 60 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Indique un nom (2–60 caractères) et une adresse e-mail valides.");
  }
  const password = await askPassword();
  if (password.length < 10 || password.length > 128) {
    throw new Error("Le mot de passe doit contenir de 10 à 128 caractères.");
  }

  const db = await openDatabase({ requireRemote: process.argv.includes("--remote") });
  const salt = randomBytes(16);
  const passwordHash = `scrypt$${salt.toString("hex")}$${scryptSync(password, salt, 64).toString("hex")}`;
  try {
    await db.run("INSERT INTO users(id, email, name, password_hash, role, created_at) VALUES (?, ?, ?, ?, 'teacher', ?)",
      randomUUID(), email, name, passwordHash, new Date().toISOString());
  } catch (error) {
    if (error instanceof Error && error.message.includes("UNIQUE constraint failed")) {
      throw new Error("Cette adresse e-mail possède déjà un compte. Aucun compte n’a été modifié.");
    }
    throw error;
  } finally {
    db.close();
  }
  stdout.write(`Compte enseignant créé pour ${email}. Le mot de passe n’a pas été enregistré en clair.\n`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "La création du compte enseignant a échoué.");
  process.exitCode = 1;
});
