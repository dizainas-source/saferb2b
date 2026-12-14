## Choose the source before opening any design tool

Follow [task routing](frontend-pipeline/00-routing.md) for each request. Default to local frontend work. Use the user's instructions, screenshots, supplied files, existing code and rendered site. For browser comments, animation tuning, responsive fixes, styling and behavior changes, skip Figma entirely, including metadata and session calls.

Use Figma MCP only when the user asks for Figma work or design parity that requires a specific Figma source. A project link, a previous task or a mention of Figma in a checklist never triggers access on its own. If the user excludes Figma, stay local. Apply this decision to all pipeline stages.

When the user invokes `$saferb2b-design-system` or asks to reconcile the project's typography with Figma, load [the project skill](frontend-pipeline/saferb2b-design-system/SKILL.md).

## UI implementation and validation

1. Implement the requested change using the selected source. For Figma implementation, inspect the requested nodes via Figma MCP first and map them explicitly to DOM elements.
2. Open the page in browser using Chrome DevTools MCP
3. For each key element:
    - getBoundingClientRect()
    - getComputedStyle()
4. Compare:
    - spacing (margin/padding/gap)
    - font-size, line-height
    - colors
    - layout (flex/grid, alignment)
5. Identify mismatches
6. Fix code
7. Repeat until match

Check the affected DOM, computed styles, layout and behavior against the selected reference. For Figma implementation, match the node hierarchy, computed values and visual layout.

Never trust static HTML inspection alone.
Never claim completion without browser validation.

Tool usage rules:

- ALWAYS call Chrome DevTools MCP after implementing UI
- NEVER skip validation steps
- If mismatch exists → MUST fix and re-run tools

Element mapping rules:

- Prefer stable selectors:
    - data-testid
    - semantic structure
- Avoid guessing by visual similarity

Before any validation:

1. Resolve absolute path of the HTML file
2. Open it using Chrome DevTools MCP:
   open_page("file:///ABSOLUTE_PATH")
3. Call list_pages()
4. Ensure the active page is NOT about:blank
5. Only then proceed with validation


## SCSS Compilation Rules

- Follow the existing project SCSS compilation workflow.
- Never create standalone CSS files.
- Never create standalone SCSS entry points unless explicitly instructed.
- Add new SCSS only within the existing SCSS architecture.
- Import new SCSS files through the project's existing main SCSS entry point (for example `app.scss`) when required.
- Never edit `app.css` or any compiled CSS directly.
- Always modify the source SCSS files.
- Never bypass the project's SCSS build pipeline.
- Never leave SCSS files disconnected from the compilation flow.

# REM Unit Rules

- Use Design System tokens and `rem` for scalable UI values whenever possible.
- Use `rem`-based tokens for font sizes, spacing, gaps, padding, margins, border radius, icon sizes, and layout spacing.
- Use `px` only where technically necessary (for example `1px` borders or hairline dividers).

 ## Static HTML Markup Rule

For standalone HTML component/catalog pages:

- Do not generate static visible content with JavaScript.
- Final static content must exist directly in the HTML source.
- JavaScript may remain only for behavior: toggles, sliders, accordions, active states, form behavior, maps, analytics, etc.
- Do not leave empty mount points such as `<div data-*-grid></div>` when the content is known.
- Do not leave template loops, JSON data blobs, static data arrays, or runtime render helpers for static sections.
- If refactoring existing JS-rendered sections, hardcode the browser-rendered final markup into HTML.
- Preserve the exact DOM hierarchy, class names, attributes, text, image sources, ARIA attributes, and visual output.
- Keep existing CSS/SCSS integration unchanged; never solve this by editing compiled CSS.
- After refactoring, opening the HTML file must show complete content immediately, even with JavaScript disabled.

Enforcement:
- Before claiming completion, search the edited HTML for empty static content mounts, static data arrays, template/render helper functions, and `replaceChildren()`/`innerHTML` content injection.
- Validate the page in a browser with JavaScript disabled and confirm all static sections are populated.
- Validate the page in a browser with JavaScript enabled and confirm behavior-only JS still works.
- Compare against the previous rendered state at desktop and mobile widths:
  - key element counts match
  - `getBoundingClientRect()` matches for important sections
  - relevant `getComputedStyle()` values match
- If any mismatch exists, fix the HTML/behavior JS and repeat validation before reporting completion.
