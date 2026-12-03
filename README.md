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

## Color palettes

You can define a 'color palette' for each profile, a list of colors you can then 
assign to any of the available color settings. This includes backgrounds, text, links, etc.
This should make it easier to assign colors more consistently if multiple items need to be the same color, and keep a consistent color scheme.

There are also a few import options to load colors from specific sources to give you a
starting point. The two main options are [Base16](https://github.com/chriskempson/base16) and [iTerm2 color schemes](https://iterm2colorschemes.com/). 

You can also import a list of colors from a CSV or JSON file. With these you have the option to Append colors, or Replace by Position. When "Appending", your current color palette remains, and the imported colors are added as additional colors. Meaning, if you had Colors 1-8 configured, and then import another 8 through a CSV, you will have 16 colors configured. When you "Replace by Position", the 8 colors you configured are *replaced* by the 8 colors you import. 

The JSON must be an array of colors strings, like so:

```json
["#112233", "rgba(1, 2, 3, 0.5)", "oklch(60% 0.2 30)"]
```

CSVs must have their colors separated by commas or newlines. If you are defining colors in a way that includes commas such as `rgba(1, 2, 3, 0.5)`, then this should be wrapped in quotation marks. 

```
#112233, "rgba(1, 2, 3, 0.5)", oklch(60% 0.2 30)
```

### Auto-assigning imported colors

Base16 and iTerm2 imports also have an option that can be toggled to "Auto-assign colors". Both of these color scheme types have semantic meanings attached to specific colors, so it will attempt to apply them based on that. Here is a table describing how they are applied:

| Settings                                                                     | Base16                   | iTerm2                               |
| ---------------------------------------------------------------------------- | ------------------------ | ------------------------------------ |
| Primary background                                                           | base00                   | Background                           |
| Secondary and primary alt backgrounds, form fields, code and tag backgrounds | base01                   | Surface (blended)                    |
| Secondary alt and interactive backgrounds, divider, tag border               | base02                   | Raised surface (blended)             |
| Highlight background                                                         | base02                   | Selection                            |
| Body / muted / faint text                                                    | base05 / base04 / base03 | Foreground / muted / faint (blended) |
| Bold                                                                         | base0A                   | Bold                                 |
| Italic, tag text                                                             | base0E                   | ANSI 5 (magenta)                     |
| Internal links                                                               | base0D                   | ANSI 4 (blue)                        |
| External links                                                               | base09                   | ANSI 6 (cyan)                        |
| Unresolved links                                                             | base08                   | ANSI 1 (red)                         |
| Code text                                                                    | base0B                   | ANSI 2 (green)                       |
| Blockquote border                                                            | base0C                   | ANSI 6 (cyan)                        |

When Auto-assigning colors, any existing settings for the elements listed above are overwritten. Anything not listed keeps its configured color, or keep its default value. Auto-assigning can act as a starting point where you can continue to tweak from if you'd like. 

## Screenshots

![](assets/Color-Palette.webp)



![](assets/Backgrounds.webp)
![](assets/LinksAndEmphasis.webp)
![](assets/Typography.webp)
![](assets/Headings.webp)
![](assets/Advanced.webp)
![](assets/ImportExport.webp)
 

