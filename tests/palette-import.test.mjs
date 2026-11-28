import assert from "node:assert/strict";
import test from "node:test";
import { readFile } from "node:fs/promises";
import { build } from "esbuild";

const bundled = await build({
  entryPoints: ["src/palette-import.ts"],
  bundle: true,
  format: "esm",
  platform: "node",
  write: false,
});
const output = bundled.outputFiles[0];
if (!output) throw new Error("No palette import test bundle was produced.");
const sourceUrl = `data:text/javascript;base64,${Buffer.from(output.text).toString("base64")}`;
const { parsePaletteColorList, parseItermColors } = await import(sourceUrl);
const accept = () => true;

test("JSON imports a list of CSS color strings without changing their contents", () => {
  const colors = ["#abcd", "rgba(1, 2, 3, 0.5)", "oklch(70%  0.2 40)", "transparent"];
  assert.deepEqual(parsePaletteColorList(JSON.stringify(colors), "json", accept), colors);
  assert.deepEqual(parsePaletteColorList('["  #aabbcc  ", " rgba(1, 2, 3, 0.5) "]', "json", accept), [
    "#aabbcc", "rgba(1, 2, 3, 0.5)",
  ]);
});

test("CSV supports columns, rows, CRLF and a final row terminator", () => {
  assert.deepEqual(parsePaletteColorList("  #112233 , red\r\n#abcdef,  blue\r\n", "csv", accept), [
    "#112233", "red", "#abcdef", "blue",
  ]);
  assert.deepEqual(parsePaletteColorList("red\nblue\n", "csv", accept), ["red", "blue"]);
  assert.deepEqual(parsePaletteColorList("red\rblue\r", "csv", accept), ["red", "blue"]);
});

test("CSV supports quoted fields, escaped quotes and newlines inside a quoted field", () => {
  assert.deepEqual(parsePaletteColorList('  " rgba(1, 2, 3, 0.5) " , "oklch(50% 0.2 30)"\n', "csv", accept), [
    "rgba(1, 2, 3, 0.5)", "oklch(50% 0.2 30)",
  ]);
  assert.deepEqual(parsePaletteColorList('"var(--color, ""red"")", blue', "csv", accept), [
    'var(--color, "red")', "blue",
  ]);
  assert.deepEqual(parsePaletteColorList('"rgb(1\n 2 3)",red', "csv", accept), ["rgb(1\n 2 3)", "red"]);
});

test("CSV accepts commas and nested functions in unquoted CSS color expressions", () => {
  const input = "#fff, rgba(1, 2, 3, 0.25), color-mix(in srgb, rgba(4, 5, 6, .5), var(--other, oklch(50% .2 30)))\nblue";
  assert.deepEqual(parsePaletteColorList(input, "csv", accept), [
    "#fff", "rgba(1, 2, 3, 0.25)",
    "color-mix(in srgb, rgba(4, 5, 6, .5), var(--other, oklch(50% .2 30)))", "blue",
  ]);
  assert.deepEqual(parsePaletteColorList("rgb(1,\n 2, 3), black", "csv", accept), ["rgb(1,\n 2, 3)", "black"]);
});

test("CSV preserves CSS comments while ignoring their parentheses, commas, quotes and newlines", () => {
  const colors = [
    "rgb(1, /* ) */ 2, 3)",
    '/* ) , " */ red',
    "color-mix(in srgb, /* ( , ) */ rgba(1, 2, 3, .5), blue)",
    "rgb(1, /* comment\n ) , */ 2, 3)",
  ];
  assert.deepEqual(parsePaletteColorList(colors.join(", "), "csv", accept), colors);
  assert.deepEqual(parsePaletteColorList('"rgb(1, /* "" ) , */ 2, 3)",blue', "csv", accept), [
    'rgb(1, /* " ) , */ 2, 3)', "blue",
  ]);
});

test("CSS comment markers and parentheses inside CSS strings or escapes stay literal", () => {
  const colors = [
    'var(--foo, "/* ) , */")',
    "var(--foo, '/* ) , */')",
    "var(--foo, thing\\)more)",
  ];
  assert.deepEqual(parsePaletteColorList(colors.join(", "), "csv", accept), colors);
  assert.deepEqual(parsePaletteColorList(JSON.stringify(colors), "json", accept), colors);
  assert.deepEqual(parsePaletteColorList('"var(--foo, ""/*"")",blue', "csv", accept), [
    'var(--foo, "/*")', "blue",
  ]);
});

test("unterminated CSS comments are rejected in unquoted and quoted CSV and JSON", () => {
  for (const input of ["red /* unfinished", "red, rgb(1, /* unfinished", '"rgb(1, /* unfinished 2, 3)"']) {
    assert.throws(() => parsePaletteColorList(input, "csv", accept), /unclosed css comment/i, input);
  }
  assert.throws(() => parsePaletteColorList('["red /* unfinished"]', "json", accept), /unclosed css comment/i);
});

test("empty and malformed CSV entries are rejected rather than discarded", () => {
  for (const input of ["", "  ", ",", "red,,blue", "red,", "red, \nblue", "red\n\nblue", '""', "red\n "]) {
    assert.throws(() => parsePaletteColorList(input, "csv", accept), /empty/i, input);
  }
  for (const input of ['"red', '"red"suffix', 'red"blue', "rgba(1,2,3", "red)"]) {
    assert.throws(() => parsePaletteColorList(input, "csv", accept), /quote|character|parenthesis/i, input);
  }
});

test("invalid JSON and non-list or non-string JSON entries are rejected", () => {
  for (const input of ["", "{", '["red",]', "null", "{}", '"red"']) {
    assert.throws(() => parsePaletteColorList(input, "json", accept), /JSON/i, input);
  }
  assert.throws(() => parsePaletteColorList("[]", "json", accept), /at least one/i);
  for (const input of ['["red", null]', '[42]', '[{}]', '["red", " "]']) {
    assert.throws(() => parsePaletteColorList(input, "json", accept), /color \d+.*(string|empty)/i, input);
  }
});

test("the caller's validator sees each trimmed value and rejects invalid colors", () => {
  const seen = [];
  const validate = (color) => { seen.push(color); return color !== "not-a-color"; };
  assert.throws(
    () => parsePaletteColorList(" red, rgba(1, 2, 3, 0.5), not-a-color ", "csv", validate),
    /Invalid color at position 3: not-a-color/,
  );
  assert.deepEqual(seen, ["red", "rgba(1, 2, 3, 0.5)", "not-a-color"]);
  assert.throws(() => parsePaletteColorList('["valid", "invalid"]', "json", (value) => value === "valid"), /position 2/);
});

test("the parser has no arbitrary color-count limit and rejects unknown formats", () => {
  const colors = Array.from({ length: 256 }, (_, index) => `color${index}`);
  assert.deepEqual(parsePaletteColorList(JSON.stringify(colors), "json", accept), colors);
  assert.deepEqual(parsePaletteColorList(colors.join(","), "csv", accept), colors);
  assert.throws(() => parsePaletteColorList("red", "yaml", accept), /unsupported/i);
});

function itermColor(key, [r, g, b, a], space = "sRGB") {
  return `<key>${key}</key>\n<dict>\n<key>Color Space</key><string>${space}</string>\n` +
    `<key>Red Component</key><real>${r}</real>\n<key>Green Component</key><real>${g}</real>\n` +
    `<key>Blue Component</key><integer>${b}</integer>\n` +
    (a === undefined ? "" : `<key>Alpha Component</key><real>${a}</real>\n`) + "</dict>";
}
const plist = (...entries) => `<?xml version="1.0"?><plist version="1.0"><dict>${entries.join("\n")}</dict></plist>`;

test("iTerm2 import maps a real scheme: ANSI 0-15 to slots 0-15, UI colors after", async () => {
  const input = await readFile(new URL("./fixtures/Flexoki Dark.itermcolors", import.meta.url), "utf8");
  const colors = parseItermColors(input, "dark", accept);
  assert.equal(colors.get(0), "#100f0f");
  assert.equal(colors.get(1), "#d14d41");
  assert.equal(colors.get(16), "#100f0f", "background");
  assert.deepEqual([...colors.keys()], Array.from({ length: 24 }, (_, index) => index));
  for (const color of colors.values()) assert.match(color, /^#[0-9a-f]{6}$/);
});

test("iTerm2 import handles alpha, P3, clamping, comments and missing keys", () => {
  const input = plist(
    "<!-- <key>Ansi 1 Color</key><dict><key>Red Component</key><real>1</real></dict> -->",
    itermColor("Ansi 0 Color", [1, 0, 0, 0.5]),
    itermColor("Ansi 2 Color", [1.2, -0.1, 0]),
    itermColor("Ansi 3 Color", [0.5, 0.25, 1], "P3"),
    itermColor("Ansi 4 Color", [0.5, 0.25, 1, 0.5], "P3"),
    itermColor("Selection Color", [0, 0, 1, 1]),
  );
  const colors = parseItermColors(input, "light", accept);
  assert.deepEqual([...colors], [
    [0, "#ff000080"], [2, "#ff0000"], [3, "color(display-p3 0.5 0.25 1)"],
    [4, "color(display-p3 0.5 0.25 1 / 0.5)"], [20, "#0000ff"],
  ]);
});

test("iTerm2 import prefers the variant matching the profile mode", () => {
  const input = plist(
    itermColor("Background Color", [0.5, 0.5, 0.5]),
    itermColor("Background Color (Dark)", [0, 0, 0]),
    itermColor("Background Color (Light)", [1, 1, 1]),
    itermColor("Ansi 0 Color (Dark)", [0, 0, 0]),
  );
  assert.equal(parseItermColors(input, "dark", accept).get(16), "#000000");
  assert.equal(parseItermColors(input, "light", accept).get(16), "#ffffff");
  assert.equal(parseItermColors(input, "light", accept).has(0), false, "no fallback to the other variant");
});

test("iTerm2 import rejects empty, unrelated or malformed input", () => {
  for (const input of ["", "base00: 123456", '["#fff"]', plist(itermColor("Tab Color", [0, 0, 0]))]) {
    assert.throws(() => parseItermColors(input, "dark", accept), /No iTerm2 colors/, input);
  }
  const missing = plist("<key>Ansi 0 Color</key><dict><key>Red Component</key><real>1</real></dict>");
  assert.throws(() => parseItermColors(missing, "dark", accept), /Ansi 0 Color.*green/i);
  const bad = plist(itermColor("Ansi 0 Color", ["x", 0, 0]));
  assert.throws(() => parseItermColors(bad, "dark", accept), /Ansi 0 Color.*red/i);
  assert.throws(() => parseItermColors(plist(itermColor("Ansi 0 Color", [0, 0, 0])), "dark", () => false),
    /Unsupported color for Ansi 0 Color/);
});
