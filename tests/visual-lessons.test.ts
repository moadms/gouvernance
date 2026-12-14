import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { themes } from "../src/content/themes";
import { visualLessons } from "../src/content/visual-lessons";

describe("illustrated courses", () => {
  it("provides an example for every taught term and a sourced case for every course", () => {
    for (const theme of themes) {
      const lesson = visualLessons[theme.slug];
      expect(lesson.examples.map(({ term }) => term).sort(), theme.slug)
        .toEqual(theme.keyTerms.map(({ term }) => term).sort());
      expect(lesson.examples.every(({ example }) => example.trim().length > 0)).toBe(true);
      expect(lesson.diagram.steps.length).toBeGreaterThan(1);
      expect(lesson.diagram.steps.every(({ title, actor, explanation }) => title && actor && explanation)).toBe(true);
      expect(lesson.realCase.facts).not.toBe(lesson.realCase.lesson);
      expect(new URL(lesson.realCase.source.url).protocol).toBe("https:");
    }
  });

  it("ships distinct, lightweight and self-contained illustrations, not remote placeholders", () => {
    const hashes = new Set<string>();
    let totalBytes = 0;
    for (const theme of themes) {
      const buffer = readFileSync(join(process.cwd(), "public", "illustrations", `${theme.slug}.svg`));
      const svg = buffer.toString("utf8");
      expect(buffer.byteLength, theme.slug).toBeLessThan(10_000);
      expect(svg).not.toMatch(/<script\b|<foreignObject\b|\bon\w+\s*=|\b(?:href|src)\s*=\s*["'](?!#)|url\(\s*["']?(?!#)/i);
      expect(svg).toMatch(/<title\b[^>]*>[^<]+<\/title>/);
      expect(svg).toMatch(/<desc\b[^>]*>[^<]+<\/desc>/);
      hashes.add(createHash("sha256").update(buffer).digest("hex"));
      totalBytes += buffer.byteLength;
    }
    expect(hashes.size).toBe(themes.length);
    expect(totalBytes).toBeLessThan(100_000);
  });
});
