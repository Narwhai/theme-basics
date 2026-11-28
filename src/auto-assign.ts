import type { StringProfileKey } from "./types";

/** Semantic color roles shared by Base16 and iTerm2 schemes. */
export type SchemeRole =
  | "background" | "surface" | "raised" | "selection"
  | "text" | "muted" | "faint" | "bold"
  | "red" | "green" | "cyan" | "blue" | "magenta" | "url";

/** Which role each color setting takes when auto-assigning imported colors. */
export const SETTING_ROLES: Readonly<Partial<Record<StringProfileKey, SchemeRole>>> = {
  backgroundPrimary: "background",
  backgroundSecondary: "surface",
  backgroundPrimaryAlt: "surface",
  backgroundSecondaryAlt: "raised",
  interactiveBackground: "raised",
  formFieldBackground: "surface",
  textNormal: "text",
  textMuted: "muted",
  textFaint: "faint",
  linkColor: "blue",
  externalLinkColor: "url",
  unresolvedLinkColor: "red",
  boldColor: "bold",
  italicColor: "magenta",
  highlightBackground: "selection",
  hrColor: "raised",
  blockquoteBorderColor: "cyan",
  codeNormal: "green",
  codeBackground: "surface",
  tagColor: "magenta",
  tagBackground: "surface",
  tagBorderColor: "raised",
  // Headings are deliberately left out: they inherit the body text color.
};

/** Palette slots for each role, following the Base16 styling guidelines. */
export const BASE16_ROLE_SLOTS: Readonly<Record<SchemeRole, number>> = {
  background: 0x00,
  surface: 0x01,
  raised: 0x02,
  selection: 0x02,
  faint: 0x03,
  muted: 0x04,
  text: 0x05,
  red: 0x08,
  url: 0x09,
  bold: 0x0a,
  green: 0x0b,
  cyan: 0x0c,
  blue: 0x0d,
  magenta: 0x0e,
};

/** iTerm2 palette slots: ANSI 0–15, UI colors 16–23, derived colors 24–27. */
export const ITERM_ROLE_SLOTS: Readonly<Record<SchemeRole, number>> = {
  red: 1,
  green: 2,
  blue: 4,
  magenta: 5,
  cyan: 6,
  url: 6,
  background: 16,
  text: 17,
  bold: 18,
  selection: 20,
  surface: 24,
  raised: 25,
  muted: 26,
  faint: 27,
};

/** Map settings to slots, skipping roles whose slot the scheme did not supply. */
export function autoAssignments(
  roleSlots: Readonly<Record<SchemeRole, number>>,
  hasSlot: (slot: number) => boolean,
): Partial<Record<StringProfileKey, number>> {
  const assignments: Partial<Record<StringProfileKey, number>> = {};
  for (const [key, role] of Object.entries(SETTING_ROLES) as [StringProfileKey, SchemeRole][]) {
    const slot = roleSlots[role];
    if (hasSlot(slot)) assignments[key] = slot;
  }
  return assignments;
}
