type PaletteListFormat = "csv" | "json";

type CsvFieldState = "start" | "unquoted" | "quoted" | "after-quote";

/** Parse CSV cells while allowing commas inside unquoted CSS functions. */
function parseCsvColorList(input: string): string[] {
  const fields: string[] = [];
  let field = "";
  let state: CsvFieldState = "start";
  let parentheses = 0;
  let inComment = false;
  let cssQuote = "";
  let escaped = false;
  let endedWithRowBreak = false;

  const finishField = (): void => {
    const value = field.trim();
    if (!value) throw new Error(`CSV color ${fields.length + 1} is empty.`);
    fields.push(value);
    field = "";
    state = "start";
    parentheses = 0;
  };

  for (let index = 0; index < input.length; index++) {
    const char = input.charAt(index);
    const next = input.charAt(index + 1);

    if (state === "quoted") {
      if (char === '"') {
        if (next === '"') {
          field += '"';
          index++;
        } else {
          state = "after-quote";
        }
      } else {
        field += char;
      }
      continue;
    }

    if (state !== "after-quote") {
      if (inComment) {
        field += char;
        if (char === "*" && next === "/") {
          field += next;
          index++;
          inComment = false;
        }
        continue;
      }
      if (cssQuote) {
        field += char;
        if (escaped) escaped = false;
        else if (char === "\\") escaped = true;
        else if (char === cssQuote) cssQuote = "";
        continue;
      }
      if (escaped) {
        field += char;
        escaped = false;
        continue;
      }
      if (char === "/" && next === "*") {
        field += "/*";
        state = "unquoted";
        inComment = true;
        endedWithRowBreak = false;
        index++;
        continue;
      }
      if (char === "\\") {
        field += char;
        state = "unquoted";
        escaped = true;
        endedWithRowBreak = false;
        continue;
      }
      if (state === "unquoted" && parentheses > 0 && (char === "'" || char === '"')) {
        field += char;
        cssQuote = char;
        continue;
      }
    }

    const isRowBreak = (char === "\n" || char === "\r") && parentheses === 0;
    const isComma = char === "," && parentheses === 0;
    if (isRowBreak || isComma) {
      finishField();
      if (char === "\r" && next === "\n") index++;
      endedWithRowBreak = isRowBreak;
      continue;
    }

    endedWithRowBreak = false;
    if (state === "after-quote") {
      if (char.trim()) throw new Error(`Unexpected character after quoted CSV color ${fields.length + 1}.`);
      continue;
    }

    if (state === "start") {
      if (char === '"') {
        field = "";
        state = "quoted";
        continue;
      }
      if (!char.trim()) {
        field += char;
        continue;
      }
      state = "unquoted";
    }

    if (char === '"') throw new Error(`Unexpected quote in CSV color ${fields.length + 1}.`);
    if (char === "(") parentheses++;
    if (char === ")") {
      if (parentheses === 0) throw new Error(`Unmatched parenthesis in CSV color ${fields.length + 1}.`);
      parentheses--;
    }
    field += char;
  }

  if (state === "quoted") throw new Error(`Unclosed quoted CSV color ${fields.length + 1}.`);
  if (inComment) throw new Error(`Unclosed CSS comment in CSV color ${fields.length + 1}.`);
  if (cssQuote) throw new Error(`Unclosed CSS string in CSV color ${fields.length + 1}.`);
  if (parentheses !== 0) throw new Error(`Unclosed parenthesis in CSV color ${fields.length + 1}.`);
  if (!endedWithRowBreak) finishField();
  return fields;
}

function parseJsonColorList(input: string): string[] {
  let parsed: unknown;
  try {
    parsed = JSON.parse(input);
  } catch {
    throw new Error("Invalid JSON palette: expected an array of color strings.");
  }

  if (!Array.isArray(parsed)) throw new Error("JSON palette must be an array of color strings.");
  const items: unknown[] = parsed;
  return items.map((item, index) => {
    if (typeof item !== "string") throw new Error(`JSON color ${index + 1} must be a string.`);
    const value = item.trim();
    if (!value) throw new Error(`JSON color ${index + 1} is empty.`);
    return value;
  });
}

/** Distinguish comments from quoted and escaped CSS text, including in JSON/quoted CSV. */
function hasUnclosedCssComment(value: string): boolean {
  let inComment = false;
  let quote = "";
  for (let index = 0; index < value.length; index++) {
    const char = value.charAt(index);
    const next = value.charAt(index + 1);
    if (inComment) {
      if (char === "*" && next === "/") {
        inComment = false;
        index++;
      }
    } else if (char === "\\") {
      index++;
    } else if (quote) {
      if (char === quote) quote = "";
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === "/" && next === "*") {
      inComment = true;
      index++;
    }
  }
  return inComment;
}

/** Parse and validate a complete palette list without changing any settings. */
export function parsePaletteColorList(
  input: string,
  format: PaletteListFormat,
  isValidColor: (color: string) => boolean,
): string[] {
  let colors: string[];
  if (format === "csv") {
    colors = parseCsvColorList(input);
  } else if (format === "json") {
    colors = parseJsonColorList(input);
  } else {
    throw new Error("Unsupported palette format.");
  }

  if (colors.length === 0) throw new Error("Palette must contain at least one color.");
  for (const [index, color] of colors.entries()) {
    if (hasUnclosedCssComment(color)) throw new Error(`Unclosed CSS comment in color ${index + 1}.`);
    if (!isValidColor(color)) throw new Error(`Invalid color at position ${index + 1}: ${color}`);
  }
  return colors;
}

/** iTerm2 keys in palette order: ANSI 0–15 fill Colors 1–16, extras follow. */
export const ITERM_COLOR_KEYS: readonly string[] = [
  ...Array.from({ length: 16 }, (_, index) => `Ansi ${index} Color`),
  "Background Color",
  "Foreground Color",
  "Bold Color",
  "Link Color",
  "Selection Color",
  "Selected Text Color",
  "Cursor Color",
  "Cursor Text Color",
];

const XML_ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decodeXmlText(value: string): string {
  return value.replace(/&(amp|lt|gt|quot|apos);/g, (_, name: string) => XML_ENTITIES[name] ?? "").trim();
}

function formatComponent(value: number): string {
  return String(Math.round(value * 10000) / 10000);
}

function hexByte(value: number): string {
  return Math.round(value * 255).toString(16).padStart(2, "0");
}

/** Convert one iTerm2 color dictionary body to a CSS color, or throw if malformed. */
function itermColorToCss(name: string, body: string): string {
  const fields: Record<string, string> = {};
  const fieldPattern = /<key>([^<]*)<\/key>\s*<(real|integer|string)>([^<]*)<\/\2>/g;
  for (const match of body.matchAll(fieldPattern)) {
    fields[decodeXmlText(match[1] ?? "")] = decodeXmlText(match[3] ?? "");
  }

  const component = (label: string, fallback?: number): number => {
    const raw = fields[`${label} Component`];
    if (raw === undefined && fallback !== undefined) return fallback;
    const value = raw === undefined || raw === "" ? Number.NaN : Number(raw);
    if (!Number.isFinite(value)) throw new Error(`${name} has an invalid ${label.toLowerCase()} component.`);
    return Math.min(1, Math.max(0, value));
  };
  const red = component("Red");
  const green = component("Green");
  const blue = component("Blue");
  const alpha = component("Alpha", 1);

  // P3 colors keep their gamut; sRGB, Calibrated and unspecified spaces use hex.
  if ((fields["Color Space"] ?? "").toLowerCase() === "p3") {
    const channels = [red, green, blue].map(formatComponent).join(" ");
    return alpha < 1
      ? `color(display-p3 ${channels} / ${formatComponent(alpha)})`
      : `color(display-p3 ${channels})`;
  }
  return `#${hexByte(red)}${hexByte(green)}${hexByte(blue)}${alpha < 1 ? hexByte(alpha) : ""}`;
}

/**
 * Parse an iTerm2 .itermcolors plist into palette slot assignments. A
 * "Key (Dark)" or "Key (Light)" variant matching the mode wins over "Key".
 */
export function parseItermColors(
  input: string,
  mode: "light" | "dark",
  isValidColor: (color: string) => boolean,
): Map<number, string> {
  const source = input.replace(/<!--[\s\S]*?-->/g, "");
  const entries = new Map<string, string>();
  for (const match of source.matchAll(/<key>([^<]*)<\/key>\s*<dict>([\s\S]*?)<\/dict>/g)) {
    entries.set(decodeXmlText(match[1] ?? ""), match[2] ?? "");
  }

  const variant = mode === "dark" ? "Dark" : "Light";
  const colors = new Map<number, string>();
  ITERM_COLOR_KEYS.forEach((key, slot) => {
    const name = entries.has(`${key} (${variant})`) ? `${key} (${variant})` : key;
    const body = entries.get(name);
    if (body === undefined) return;
    const color = itermColorToCss(name, body);
    if (!isValidColor(color)) throw new Error(`Unsupported color for ${name}: ${color}`);
    colors.set(slot, color);
  });

  if (colors.size === 0) {
    throw new Error("No iTerm2 colors found. Paste the full contents of a .itermcolors file.");
  }
  return colors;
}

/** Derived iTerm2 slots: [slot, share of foreground mixed into the background]. */
export const ITERM_DERIVED_COLORS: ReadonlyArray<readonly [slot: number, name: string, amount: number]> = [
  [24, "Surface", 0.06],
  [25, "Raised surface", 0.12],
  [26, "Muted text", 0.65],
  [27, "Faint text", 0.4],
];

function mixColors(base: string, mixed: string, amount: number): string {
  const rgb = (value: string): number[] | null => {
    const digits = /^#([0-9a-f]{6})(?:[0-9a-f]{2})?$/i.exec(value)?.[1];
    return digits ? [0, 2, 4].map((offset) => Number.parseInt(digits.slice(offset, offset + 2), 16)) : null;
  };
  const from = rgb(base);
  const to = rgb(mixed);
  if (!from || !to) return `color-mix(in srgb, ${mixed} ${Math.round(amount * 100)}%, ${base})`;
  return "#" + from.map((channel, index) =>
    Math.round(channel + ((to[index] ?? channel) - channel) * amount).toString(16).padStart(2, "0")).join("");
}

/**
 * iTerm2 schemes lack secondary surfaces and dimmed text, so derive them by
 * mixing foreground into background. Returns nothing if either is missing.
 */
export function deriveItermColors(colors: ReadonlyMap<number, string>): Map<number, string> {
  const background = colors.get(16);
  const foreground = colors.get(17);
  const derived = new Map<number, string>();
  if (!background || !foreground) return derived;
  for (const [slot, , amount] of ITERM_DERIVED_COLORS) derived.set(slot, mixColors(background, foreground, amount));
  return derived;
}
