# Theme Basics

Customize basic appearance properties such as background colors, text sizes, line spacing, and more without the need to write custom CSS snippets. 

Release 1.2.0 features a large overhaul of the settings structure to better align with Obsidian's native settings, and also exposes the settings to the settings search feature, making it easier to find the appropriate setting.

Available through the official Obsidian Community Plugins: https://community.obsidian.md/plugins/theme-basics

![](assets/SettingsOverview.webp)

## Features 

- Customize a wide variety of Appearance settings through a UI, and see your changes in real time, without needing to write any custom CSS yourself. 
- Configure separate light and dark profiles, each with their own settings.
- Set up a color palette per profile, allowing you to easily assign colors to settings and keep your color scheme consistent.
- Export your settings to a CSS snippet directly in your vault. This allows you to easily share or reuse your settings without needing to reconfigure them manually. Additionally, you could even delete this plugin altogether after exporting your settings, and still keep your customizations by using the exported CSS snippet.

### Available Settings

- Separate light and dark profiles
- Backgrounds
  - Primary background color
  - Secondary background color
  - Primary alt background color
  - Secondary alt background color
  - Interactive background color for buttons and dropdowns throughout Obsidian
  - Form field background color for search and other text fields throughout Obsidian
- Set link colors and emphasis colors
  - Internal link color
  - External link color
  - Unresolved link color
  - Bold color
  - Italic color
  - Highlight background
- Set typography properties such as font size, line height, and paragraph spacing
  - Body text color
  - Muted text color
  - Faint text color
  - Base font size
  - Line height
  - Paragraph spacing
- Set header properties
  - Per-heading controls for H1-H6
  - Color
  - Size
  - Weight
  - Line height
- Lists
  - Indent width
  - Spacing between list items
- Horizontal divider
  - Color
  - Thickness
- Blockquotes
  - Text color
  - Background color
  - Border color
- Code blocks
  - Text color
  - Background color
  - Font size
- Tags
  - Text color
  - Background color
  - Border color

## Notes

- Intended to work mainly with the default theme, if you are using a community theme, settings may not work as intended. However, it is technically possible, and the settings chosen here will try to override the theme's settings. This could be an option if you like the layout changes offered by a theme, but want to change details like the colors, font sizes, etc. 
- If you have custom CSS snippets, they also might interfere with the settings found in this plugin if they target the same properties.

## Screenshots

![](assets/Color-Palette.webp)



![](assets/Backgrounds.webp)
![](assets/LinksAndEmphasis.webp)
![](assets/Typography.webp)
![](assets/Headings.webp)
![](assets/Advanced.webp)
![](assets/ImportExport.webp)
 

## Color palettes

> [!NOTE] 
> Disclaimer: Most of the following text is LLM generated, although I have reviewed it for correctness. These import settings might change to something more useful further down the line if I can find a better solution. The imports work correctly, but I'm thinking supporting [Iterm2 color schemes](https://iterm2colorschemes.com/) in addition to the current Base16 import would be more beneficial than a CSV/JSON list of colors.

Open **Color palette** from the main Theme Basics settings. Light and dark
profiles have separate palettes, each starting with 16 slots. Use **Add color**
to add further slots. Enter a complete CSS color such as `#abc`, `#11223380`,
`rgba(1, 2, 3, 0.5)`, or `oklch(60% 0.2 30)`, then press **Set**, or use the
color picker. The picker supplies opaque hex colors; merely displaying a picker
never converts an existing CSS value. Palette swatches preview the actual color.

Assign any color setting to a numbered slot in its searchable color chooser.
Editing a slot updates every setting assigned to it; unset slots inherit the
theme. Each setting can also inherit directly. Select **Custom** to draft a color
starting from the current selection, then press **Set** to add it to the palette
and assign the resulting slot. If the color already exists, its existing slot is
reused; later palette edits affect every setting using that slot. Draft changes
are not applied until **Set**.
Existing legacy custom CSS values, including transparency, are preserved until
explicitly changed or reset.

### Importing colors

All imports live in one **Import colors** section on the palette page. Choose
an **Import source** (iTerm2 color scheme, Base16 theme, Color list (CSV) or
Color list (JSON)) to show that source's fields. The text box is shared and is
cleared when you switch source. **Load file** fills it from a file; a file whose
extension doesn't match the selected source is still loaded, but a notice flags
the mismatch. Imports go into the profile being edited.

### Importing iTerm2 color schemes

Select **iTerm2 color scheme**, paste the contents of an `.itermcolors` file from
[iTerm2 Color Schemes](https://iterm2colorschemes.com/) or load the file, then
press **Apply**. Schemes are imported into the profile being edited, so pick
one that matches it, e.g. *Flexoki Dark* for the Dark profile and *Flexoki
Light* for the Light profile.

- ANSI colors 0–15 fill Colors 1–16.
- Background, foreground, bold, link, selection, selected text, cursor and
  cursor text colors fill Colors 17–24. The palette grows if needed.
- Terminal schemes have no secondary backgrounds or dimmed text, so four colors
  are blended from the background and foreground: surface (6% foreground),
  raised surface (12%), muted text (65%) and faint text (40%). These fill
  Colors 25–28.
- Schemes containing `(Dark)` / `(Light)` variants use the one matching the
  profile.
- sRGB colors are imported as hex (with alpha if it is below 1); Display P3
  colors become `color(display-p3 …)`.

Colors the scheme leaves out stay as they are, and assignments stay attached to
their slots. An invalid scheme changes nothing.

### Auto-assigning imported colors

Base16 and iTerm2 colors have fixed meanings, so both imports have an
**Auto-assign colors** toggle (off by default). When it's on, the import also
assigns settings to the matching palette slots:

| Settings | Base16 | iTerm2 |
| --- | --- | --- |
| Primary background | base00 | Background |
| Secondary and primary alt backgrounds, form fields, code and tag backgrounds | base01 | Surface (blended) |
| Secondary alt and interactive backgrounds, divider, tag border | base02 | Raised surface (blended) |
| Highlight background | base02 | Selection |
| Body / muted / faint text | base05 / base04 / base03 | Foreground / muted / faint (blended) |
| Bold | base0A | Bold |
| Italic, tag text | base0E | ANSI 5 (magenta) |
| Internal links | base0D | ANSI 4 (blue) |
| External links | base09 | ANSI 6 (cyan) |
| Unresolved links | base08 | ANSI 1 (red) |
| Code text | base0B | ANSI 2 (green) |
| Blockquote border | base0C | ANSI 6 (cyan) |

Auto-assigned settings replace their current colors, including custom values.
A setting whose color is missing from the scheme keeps its current value.
Heading colors are never auto-assigned; they keep inheriting the body text
color unless you assign them yourself.
Because these are normal palette assignments, you can change any of them
afterwards, and editing a palette slot updates every setting assigned to it.

### Importing color lists

Select **Color list (CSV)** or **Color list (JSON)**, paste a list or load a file,
then choose **Append colors** or **Replace by position**. JSON must be an array
of color strings, for example:

```json
["#112233", "rgba(1, 2, 3, 0.5)", "oklch(60% 0.2 30)"]
```

CSV accepts colors separated by commas or newlines. Values containing commas
may be quoted, for example `#112233,"rgba(1, 2, 3, 0.5)"`; unquoted CSS
functions with nested commas are also accepted. Invalid colors reject the
entire import without changing the palette.

**Append** adds slots after all existing slots. **Replace by position** changes
only slots represented in the list, leaving later slots and all assignments in
place. Colors assigned to changed slots update accordingly. There is no fixed
palette-size limit.

### Importing Base16 themes

Select **Base16 theme**, then paste or load a Base16 `.yaml` file. Color 1 corresponds to `base00` and
Color 16 to `base0F`. It replaces only supplied first-16 colors, leaving other
slots, assignments, and legacy color overrides untouched. Copying a profile
includes its palette and assignments; resetting a profile clears them along with
its other overrides.

## Color compatibility

- Obsidian 1.13 introduced OKLCH base colors and deprecated legacy RGB/HSL helper variables. Theme Basics preserves existing modern CSS colors, including `oklch()` and `color-mix()`, in settings and exported snippets until they are reassigned or reset.
- Color overrides take complete CSS colors such as `#ff0000`, `rgb(255, 0, 0)`, or `oklch(60% 0.2 30)`, not bare `255, 0, 0` triplets. The breaking change from triplets to complete colors specifically affects `--callout-color`, which this plugin does not override; legacy `*-rgb` helper variables have not changed into complete colors.
- See the [Obsidian 1.13 release notes](https://obsidian.md/changelog/2026-07-30-desktop-v1.13.4/) and [color-variable reference](https://docs.obsidian.md/Reference/CSS%20variables/Foundations/Colors).

## Development checks

```sh
# Node-only regression, import, and CSS color safety tests.
npm test
npm run lint
npm run build
# Requires the Obsidian CLI and the named vault to be open.
# The renderer and CSS color safety files run serially.
OBSIDIAN_TEST_VAULT=Dev-Vault npm run test:obsidian
# UI tests also require Theme Basics and the Quick Switcher core plugin enabled
# in that vault (settings need not be open). This is a test-only prerequisite.
OBSIDIAN_TEST_VAULT=Dev-Vault npm run test:obsidian:ui
```

Renderer tests use temporary offscreen elements and in-memory plugin instances; they do not change saved settings or reload the installed plugin. The separate UI suite obtains Obsidian's `Setting` constructor via the enabled plugin's settings-tab `addRow` helper; the installed build must provide that helper, but its settings tab need not be open. It exercises the legacy settings path and, where available, Obsidian's real declarative page rendering and navigation using an isolated host rather than the actual settings dialog. The fixture reattaches the main tab after the native back transition because it is not a complete settings dialog. On versions without the declarative API, declarative checks are skipped; an Obsidian version without the CLI cannot run these renderer suites. The suite does not verify visual appearance, native color-picker dialogs, or navigation through the complete settings dialog.
