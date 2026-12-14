export const appearanceCookie = "academy_appearance";
export type Appearance = "system" | "light" | "dark";

export function readAppearance(value: string | undefined): Appearance {
  return value === "light" || value === "dark" ? value : "system";
}
