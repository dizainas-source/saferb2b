# SaferB2B Figma font and color tokens

Source: SaferB2B Figma file `oFUnOn0i00uMgw6FhJwHX2`, local Font, Foundation, Semantic color and Alias collections. `_typography.scss` contains all 137 Font variables and 132 uniquely named text-style mixins (134 Figma styles; two duplicate names have identical recipes). `_colors.scss` contains 173 color variables, preserving Figma alias relationships and opacity.

Typography modes: 1920, 1336/834, and 390. Font sizes and line heights interpolate between the 390, 834, 1336 and 1920 viewport anchors; at 390px and below the 390 mode values apply. Values use `rem` assuming a 16px root; weights remain unitless.

Use `@use '../design-system/typography' as type;` in a component partial and `@include type.type-button-m-500;`, for example. Use semantic color aliases such as `var(--color-alias-text-primary)` where the Figma component binds one; use a semantic or foundation color only when that is the actual Figma reference.

The Figma `Subheading/S/500` style does not bind its font size to a variable; its Figma style value is retained in the mixin. `Body/L italic/700` uses Montserrat SemiBold Italic (600) and has an unbound line height; the mixin preserves these source values rather than inferring a 700 weight. The button border and two pre-existing legacy colors have no matching published Figma color variable and are documented separately as component-level values in `_colors.scss`.

The Figma source is the authority for token updates. When modifying this generated snapshot, update values and all three modes together; verify aliases, component bindings, computed browser values and the source styles.

## Figma font change check

When the user explicitly requests a font design-system check, the agent reads the current local Font collection via Figma MCP (including all modes), exports its name, modes and name/valuesByMode for each variable to a temporary JSON file in the same format as `figma-fonts.snapshot.json`, and runs `npm run check:figma-fonts -- <fresh-json-path>`. The check reports new, changed and removed variables and mode values. If differences exist, update the shared SCSS tokens and snapshot together, then build and validate affected breakpoints in the browser. Do not silently change component styles or claim the tokens are synchronized if Figma is unavailable. This check runs when explicitly invoked; it is not a background watcher.
