# 07. UI Design System

## Windows native snapping without a painted frame

The main window retains Electron's `frame: false` / `thickFrame: false` client
layout. Host restores the shell's native snap/caption styles and suppresses
Windows 11's DWM outline. Keyboard and physical titlebar-drag snapping remain
OS-owned; left/right/bottom pixels remain renderer-owned without native insets.
Focus and blur reapply the native border hint without moving, sizing or
activating the window; fullscreen keeps its existing exclusion.
Existing minimum sizes, corner preferences, fullscreen and work-area maximize
correction remain in effect. Hover Snap Layouts on the custom maximize button
is not provided by this style repair. See
[native snapping ADR](../../adr/windows-native-snap-without-frame-insets.md).

## 1. Goals

1. Provide a **single source of truth** for visual tokens, component foundations, and layout metrics across PI-Desktop
2. Ensure **high readability and contrast** in both light and dark themes — this is a developer workstation, not a marketing surface
3. Map all design decisions to **Tailwind CSS tokens** so that spec → implementation is unambiguous
4. Enable **future shadcn-like primitive extraction** without re-specifying foundations

## Visual baseline (CCD-aligned)

The built-in renderer uses the CCD-derived palette, Geist typography, height-based
corners and restrained elevation recorded in [ADR 0347](../../adr/0347-ccd-visual-foundation.md).
Semantic token names and the Appearance font override stay stable. The foundation
includes the window shell, sidebar, composer, conversation header and transcript.
The work panel contains the session overview and files destinations.

### Conversation header and transcript

The header is a borderless 46px canvas band containing only right-aligned
actions: bare 28px seats, 16px glyphs and 2px gaps. Project and session titles
are omitted; session renaming remains in the sidebar overflow menu.
No conversation tabs, feedback or share actions are added.

The transcript shares the 770px composer envelope with a 16px text inset.
User bubbles use opaque track fill, 12px corners, 10px/14px padding and an 80%
width cap. Assistant prose uses 14px/20px with 10px paragraph gaps and
19/16/15px semibold headings (8px above, 6px below). Inline code uses 0.95em,
4px corners and the inline-code fill, border and ink tokens. Links keep soft
solid underlines. Quotes use a 4px border rail and secondary ink; tables use
6px bordered cards and the table-head separator token.

Fenced code uses a 6px bordered card, 13px monospace and 6px/16px padding.
The transcript hides the language band and pins a bare 24px copy control to
the top right, revealed by hover or focus; other Markdown surfaces retain their
own chrome. Process disclosures use quiet 14px/20px rows and trailing rotating
triangles. Existing summaries, states and disclosure ownership remain intact.
Reply actions retain their visibility rules with 24px seats, 16px glyphs and
2px gaps; the timestamp comes before the action buttons in muted 12px tabular
numerals, vertically centered in the same 24px row with a 1px downward optical
adjustment for the numeral glyphs. Action buttons use a fixed 24px minimum width. Existing running
artwork occupies a 24px `turn-working-mark` seat. Table controls occupy no layout row: bare 24px
buttons sit 4px inside the top-right corner and reveal on hover or focus-within.
Quotes have no vertical padding, 12px left padding, 10px block margins and no
outer child margins. Reply footers show only the timestamp and actions; model
names, token usage, speed and usage graphics are not displayed. Changed-file summaries use
8px bordered cards and 40px rows with code glyphs, diff-token counts and a
trailing chevron. The existing Review action remains; no Undo is added.
Jump-to-latest uses a 22px seat and micro shadow. Scroll fades occupy 24px at
each reading edge, retaining the measured composer reserve and scroll anchoring.

The empty new-chat page shows a muted “New session” title with no divider or
right-side information button. A 320px project card sits in the center of the
available space, listing up to three local projects with the current project
checked and an Open folder action below. The pixel companion sits on the card's
top-right edge, not on the composer. Pending questions or permission requests
from other sessions appear below as dismissible links; dismissing a reminder
does not resolve the underlying request. The composer stays at the bottom,
with 64px horizontal gutters (24px on narrow panes).

### Session controls and work panel

The custom file workspace and folder toggle are withdrawn pending integration
with the official file plugin. Stored file/new/file-manager tabs do not open the
custom panel. Review and other plugin surfaces keep their existing behavior.

The conversation header shows the current session title with an action chevron.
Rename opens an inline input; double-click also starts editing. Enter or blur
saves through the existing rename action, and Escape cancels. The title truncates
before the controls. Imported/native and remote titles remain read-only.
The empty new-chat page has no header divider. Header whitespace, including
the unused title width, drags the window; buttons and the title input remain
interactive no-drag regions.

The information toggle belongs only to the Chat route, at the right edge of its
header. Scheduled, plugin and other pages do not show conversation panel controls.
Information occupies a flush right rail below the 46px header, with a thin left
border. The rail reserves up to 320px (40% on narrow panes); transcript and
composer use the same reduced column. Sections share the rail background, with
plain headings, no individual card shadows and subtle dividers. All sections
stay expanded. Header grips retain drag and keyboard reordering.


Projects have a collapsible section heading. Folder glyphs own project
folding; project names retain workspace selection. Project and session names
share a text inset. Selected sessions use an opaque active fill with 8px
corners; running sessions and projects use a quiet 1.6s breathing dot (static
under reduced motion). Completion, failure and permission markers remain at
the session row's trailing edge; selected rows have no leading bar.

Composer menus use elevated surfaces, 13px corners, 6px padding and the menu
shadow. Options use 14px/20px labels, optional 13px/18px descriptions, 8px
corners, opaque hover fill and blue checks. Mode and permission options expose
1-based digit shortcuts while open. Model menus expose up to four pinned rows,
a reasoning side menu and a searchable full-list side menu with pin controls.
Existing Fast mode uses a final switch section for eligible conversation models.

The composer ring is display-only: 16px diameter, 2px stroke, border-token
track and blue used-capacity arc clockwise from twelve o'clock. Its accessible
name and native title state used capacity. Context details, session usage and
environment live in stacked quiet overview cards, with 13px headings,
14px/20px rows and hairline separators. The work-panel strip permanently offers
only Overview and Files; programmatically opened views retain transient tabs.
Selected tabs use the selection-blue glyph and a soft tint of that token.

## 2. Non-goals

1. A consumer-brand identity system with vibrant gradients or playful illustrations
2. A full component library spec (that is [08-component-spec.md](08-component-spec.md))
3. Custom font services or CDN font hosting — use local bundling
4. An interactive color-palette editor; built-in system/light/dark choices and
   plugin-contributed `ui.theme` entries are supported
5. Pixel-perfect Figma handoff artifacts

## 3. Visual principles

| Principle | Application |
|---|---|
| **Clarity over decoration** | No ornamental borders, gradients, or hero images. Every visual element carries information. |
| **Developer density** | Compact spacing, small-but-readable type, minimal marketing whitespace. Information-rich, not sparse. |
| **Paired palettes** | Warm paper and charcoal palettes share an opaque surface hierarchy. |
| **Restraint** | One accent color family. No rainbow status colors — use semantic token names (success, warning, error). |
| **Motion as feedback** | Shared controls respond with color and background-color. Loading and session indicators keep their own status feedback. |
| **Keyboard-first** | Focus rings, tab order, and shortcut labels are primary UX, not afterthoughts. |
| **Continuous shell chrome** | Titlebars stay borderless and continuous with their surfaces; reserve faint separators for boundaries that clarify ownership, such as the window-control side seam. |

### 3.1 AI-generated page copy

AI-generated page surfaces use concise, task-oriented copy:

- Keep visible text to labels, headings, actions, statuses, and helper text that changes a user decision or clarifies non-obvious behavior.
- Do not add filler introductions, repeated summaries, implementation notes, or prose that merely explains an obvious control or layout.
- Empty states default to a title and the next useful action. Keep body text only for required context, risk, error cause, or a non-obvious next step.
- Preserve permission, security, validation, destructive-action, keyboard, path/scope, and error details even when they are longer.
- Put rationale, usage guidance, and implementation detail in documentation or code comments rather than page UI unless the user requests it.

### 3.2 Text selection

PI-Desktop behaves like a desktop application shell, so accidental drag
selection is suppressed for chrome by default. The selection contract is:

- Navigation, titlebar chrome, buttons, labels, badges, menus, and other
  controls are not text-selectable.
- `input`, `textarea`, `select`, and editable content remain selectable so
  users can edit drafts, search, and use native `Cmd/Ctrl+A/C/V` behavior.
- Transcript message bodies, rendered Markdown, code blocks, and tool
  input/output remain selectable for copy and inspection.
- Transient surfaces whose text a user may need to keep — toast messages in
  particular — remain selectable; a toast's icon and dismiss control stay
  non-selectable chrome.
- New document-like surfaces must opt into the shared `.selectable` class (or
  an equivalent explicit `user-select: text` rule).
- The Electron renderer sets both `user-select` and `-webkit-user-select`;
  selection rules must not remove focus-visible rings or window drag regions.
- Copyable selection paint uses the monochrome accent contract via
  `::selection` (`color-mix` of `--ds-text-primary` at ~18% over the surface,
  text remains `--ds-text-primary`). Browser-default blue highlights are not
  allowed on shell surfaces.
- `caret-color` and `accent-color` resolve to `--ds-text-primary` /
  `--ds-accent` so native carets and form accents stay on-theme.
- Focus-visible rings use `color-mix(in oklab, var(--ds-accent) 80%, transparent)`
  (no white wash that drifts off the neutral ramp).

### 3.3 Locale-aware chrome labels

Section labels that use Latin micro-style (`text-transform: uppercase` +
`letter-spacing: wide`) must relax under `:lang(zh-CN)`:

- `letter-spacing` returns to `--tracking-normal`
- `text-transform` is `none` (CJK has no case and wide tracking splits glyphs)

Applies to sidebar section labels, settings rail group labels, destination
section labels, and keyboard-shortcut group labels.

Plugin panel chrome follows the same shell context: the host reserves exactly
a transparent 46px drag band and renders only a minimal page-adaptive capsule
with three window controls at the fixed top-right corner. The capsule stays
inside that band, uses the panel page's computed surface/text colors with the
active theme as a transparent-page fallback, and must not force a black surface
on a light plugin page. The band is not clickable outside the capsule;
development panels expose a localized reminder. The plugin owns its title,
toolbar, and every other visible panel surface.

Plugin pages that use the current chrome contract declare
`<meta name="pi-plugin-chrome" content="v2">` and lay out normal-flow content
with `--pi-plugin-titlebar-height`. Detached panels publish `46px`; docked
views publish `0px`. The host does not add a second top padding to v2 pages,
which keeps the capsule's safe band from becoming an empty spacer. Pages without
the marker retain the additive legacy offset so older installed plugins remain
usable while they migrate.

When a plugin page uses a stable scrollbar gutter, it belongs on that page's
content scroller only. The root `html`/`body` viewport must not reserve another
gutter, because Windows' classic scrollbars make the duplicate visible as an
empty rail outside the panel surface.

### 3.4 Product identity and marks

The visible product identity is **PI-Desktop**, even where the shell borrows
CCD-derived visual values. The product retains its own identity.

- The sidebar shell name, settings copy, and composer placeholder use
  `PI-Desktop`; `Codex` is reserved for the external session-import source or
  historical design-reference text.
- `build/icon_1024.png` is the canonical shell logo master; the renderer
  imports the 192x192 marks derived from it under `src/assets/brand/`
  (ADR 0125). `BrandLogo` imports those
  through Vite so the renderer bundle, development Dock, and packaged
  application all use the same visual asset.
- On macOS, both development and packaged launches expose `PI-Desktop` as the
  native application-menu name. The native About panel uses the PI-Desktop
  name, version, and canonical icon; no stock Electron name or icon is visible.
  Development launches use a generated branded host bundle because AppKit
  reads this identity from the host bundle rather than Electron runtime APIs.
- On Windows, Electron Main registers the canonical `net.aiuo.pi-desktop`
  AppUserModelID before readiness. The runtime ID, packaged executable name,
  and NSIS shortcut identity stay aligned so native notifications,
  notification settings, and taskbar groups identify the app as `PI-Desktop`
  rather than Electron.
- The empty-home greeting is left-aligned near the top of the composer-width
  column. A decorative empty 24×24 mark seat precedes the existing localized
  greeting by 8px. No mascot artwork is mounted on this page.
- Project and temporary identities retain their existing localized greeting;
  their project/scope switcher leads the composer status row instead of being
  embedded in the heading. Selected session identity takes precedence over
  the open workspace.
- New-session controls use the dedicated message-plus icon at 15–16px. The
  generic plus icon remains reserved for non-session additions such as adding
  a project.
- Marks are decorative (`aria-hidden`); the surrounding controls provide the
  localized accessible names and keyboard behavior.

## 4. Color tokens

### 4.1 Semantic token naming

All color references in components use **semantic token names**, never raw hex values.

```text
--color-bg-primary        → main background (chat area, panels)
--color-bg-secondary      → sidebar, cards, nested surfaces
--color-bg-tertiary       → hover states, elevated surfaces
--color-bg-inset          → code blocks, inset areas
--color-text-primary      → main body text
--color-text-secondary    → secondary/label text
--color-text-muted        → disabled, placeholder, hint
--color-border-default    → default borders
--color-border-subtle     → subtle separators (divider lines)
--color-accent            → primary accent (CTA, active states)
--color-accent-hover      → accent hover
--color-success           → success/run states
--color-warning           → warning/caution states
--color-error             → error/denied states
--color-info              → informational states
```

### 4.2 Built-in palettes

`styles/tokens.css` defines both palettes. State fills are opaque and step
darker in light mode and lighter in dark mode. Links use their own accessible
blue and underline. Success, warning and error communicate domain state.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--ds-bg-primary` | `#fcfcfb` | `#141414` | Workspace canvas |
| `--ds-bg-sidebar` | `#fcfcfb` | `#111111` | Sidebar and settings rail through the rail token |
| `--ds-bg-elevated-opaque` | `#ffffff` | `#222222` | Card, menu and dialog plate |
| `--ds-bg-composer` | `#ffffff` | `#222222` | Composer plate; the dark composer also exposes `--ds-bg-elevated-primary` |
| `--ds-bg-inset` | `#f3f3f2` | `#1e1e1e` | Recessed field and segment track |
| `--ds-bg-tertiary` | `#f0f0ef` | `#2c2c2c` | Raised neutral fill |
| `--ds-bg-hover` | `#f0f0ee` | `#303030` | Hover and keyboard menu highlight |
| `--ds-bg-active` | `#ecebe8` | `#353535` | Selected row |
| `--ds-bg-hover-strong` | `#e1e0dd` | `#484848` | Hovered control on a selected row |
| `--ds-border-subtle` | `#ebebe9` | `#303030` | Soft separator |
| `--ds-border-default` | `#e3e3e1` | `#383838` | Hairline outline |
| `--ds-border-strong` | `#e0e0df` | `#484848` | Stronger outline |
| `--ds-panel-border` | `#d7d7d6` | `#484848` | Floating panel and menu outline |
| `--ds-composer-border` | `#c8c8c8` | `#383838` | Composer outline |
| `--ds-table-head-line` | `#d9d9d8` | `#484848` | Table header rule |
| `--ds-text-primary` | `#1f1f1d` | `#e8e8e6` | Body text and current row |
| `--ds-text-nav` | `#4a4a47` | `#b5b5ad` | Inactive navigation labels |
| `--ds-text-secondary` | `#6f6f6a` | `#b5b5ad` | Secondary labels and metadata |
| `--ds-text-muted` | `#8f8f8a` | `#999991` | Quiet ink |
| `--ds-placeholder-ink` | `#89877f` | `#999991` | Placeholder |
| `--ds-text-archived` | `#a0a09b` | `#82807c` | Archived session title |
| `--ds-text-archived-hover` | `#8a8a85` | `#a6a39c` | Hovered archived title |
| `--ds-accent` | `#1f1f1d` | `#e8e8e6` | Neutral emphasis for solid actions |
| `--ds-selection-accent` | `#4b76ce` | `#789be3` | Selection checkmarks, keyboard focus and progress arcs |
| `--ds-link` | `#2b61b5` | `#86b0e8` | Links |
| `--ds-link-underline` | `#a7badd` | `#4a5c76` | Persistent underline |
| `--ds-inline-code-text` | `#a8322d` | `#f0918a` | Inline code ink |
| `--ds-inline-code-fill` | `#f1f1f0` | `#35332f` | Inline code fill |
| `--ds-inline-code-border` | `#e2e2e0` | `#454239` | Inline code outline |
| `--ds-diff-added` | `#508c48` | `#7cbd72` | Added lines |
| `--ds-diff-removed` | `#b33156` | `#e08fae` | Removed lines |
| `--ds-menu-danger` | `#c04742` | `#c04742` | Destructive menu hover |
| `--ds-danger` | `#d33838` | `#d33838` | Destructive confirmation |
| `--ds-danger-hover` | `#e94343` | `#e94343` | Destructive confirmation hover |
| `--ds-scrollbar-thumb` | `#8f8f8a` | `#918f89` | Visible scrollbar thumb |
| `--ds-scrollbar-thumb-hover` | `#6f6f6a` | `#b4b1ab` | Hovered or dragged thumb |

### 4.4 System theme behavior

- `system` theme follows `prefers-color-scheme` media query
- Transition between themes must not flash white when switching to dark on launch
- Initial load: detect system preference before first paint (Electron preload can relay this)
- Native controls inherit the active `color-scheme`. Every native `select`
  trigger and its opened `option`/`optgroup` list also uses opaque semantic
  foreground/background colors, so Windows Chromium does not fall back to an
  unreadable system palette outside Settings either.

### 4.5 Sidebar task status semantics

Compact task rows reserve one `12px` leading status slot. State is never
communicated by color alone, and each status consumes an existing semantic
token rather than introducing a decorative palette:

| State | Semantic color | Shape / motion | Meaning |
|---|---|---|---|
| Selected | neutral accent | static outlined ring | current conversation |
| In progress | warning orange | filled dot; two breathing cycles, then steady | agent is producing or executing |
| Completed | success green | check mark | latest unread task turn completed |
| Failed | error red | circled alert mark | latest unread task turn failed |

Precedence is `in progress → selected → completed/failed`. Starting another
turn clears the prior terminal outcome; abort clears the live indicator without
creating a failure. Opening a conversation acknowledges its unread terminal
outcome: the terminal mark clears immediately and the matching durable task
notification is marked read so the mark cannot return after a notification
refresh or app restart. Restoring/focusing the app with that conversation still
visible in the chat applies the same acknowledgement without requiring a
session switch; other sessions remain unread. Outcomes already marked read
never produce a terminal mark. Marking the row read, marking all rows read, or
clearing the inbox also dismisses any matching task-native banner; a late event
for that durable id cannot restore the mark, row, or banner. Reduced-motion mode
disables the breathing animation while retaining its orange fill and localized
accessible name. Running dots in task rows and related-session hover cards
animate for two 1.6-second cycles when mounted or entering the running state,
then remain steady until the status changes. They must not continuously
submit frames while the rest of the window is idle.

The same bound covers every idle-reachable status indicator, because any
one of them keeps the transparent macOS window dirty and therefore
re-composited even when nothing is happening: the permission dot on a
session waiting for approval, the plan-mode chip in the composer toolbar,
and the warning dot on the backend banner each play two cycles and then
hold a steady state that carries the meaning by itself (purple fill,
planning-tinted icon, warning fill). Only indicators that describe work in
flight — a streaming cursor, a running tool row, a recording microphone —
may animate for as long as that work lasts. Reduced-motion mode disables
all of them.

### 4.6 Tailwind CSS variable stub

Tailwind v4 maps the semantic properties in `styles/tokens.css` to utility
names such as `bg-bg-primary` and `text-text-primary`. The utility alias
references the semantic variable so a built-in or contributed theme can
supply the value.

```css
@theme {
  --color-bg-primary: var(--ds-bg-primary);
  --color-bg-elevated: var(--ds-bg-elevated);
  --color-text-primary: var(--ds-text-primary);
  --color-border-default: var(--ds-border-default);
  --color-accent: var(--ds-accent);
}
```

## 5. Typography

### 5.1 Font stacks

| Role | Stack | Token |
|---|---|---|
| UI | `"Geist", -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif` | `--font-sans` |
| Code | `ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace` | `--font-mono` |

The renderer ships the variable Geist WOFF2 and its SIL Open Font License.
The Appearance Font picker offers the default stack and installed families.
An empty `AppSettings.fontFamily` uses the default stack. A saved stack
overrides `--font-sans` live and appears under Saved when it matches no option.
Generated stacks retain the system CJK fallback tier. The code font uses
the system monospace stack independently.

The Font size row (D343 / ADR 0180) persists an optional multiplier in
`AppSettings.fontScale` (default 1, range 0.8–1.5). The renderer sets
`--font-scale` on the root so every `--text-*` token (and `--leading-row`)
scales in proportion. Shared Lucide icons use the same multiplier. Window
zoom remains independent. The UI never asks for a px value.

### 5.2 Type scale

| Role | Token | Default size and line height |
|---|---|---|
| Body and transcript prose | `--text-base`, `--leading-body` | 14px / 20px |
| Secondary UI and shared menu rows | `--text-md`, `--leading-menu` | 13px / 20px |
| Control labels | `--text-sm` | 12px |
| Empty-session greeting | `--text-xl`, `--leading-tight` | 20px / 25px |
| Inline code and code blocks | `--text-md` or `--text-sm-plus` | 13px monospace |
| Dense metadata | `--text-3xs` through `--text-xs-plus` | 10.5–11.5px |
| Other titles and component-specific sizes | `--text-md-plus`, `--text-base-plus`, `--text-lg`, `--text-lg-plus`, `--text-2xl` | 13.5 / 15 / 16 / 18 / 28px |

Typography uses the `@theme` tokens in `styles/tokens.css`.
`scripts/check-style-tokens.mjs` checks component CSS and TSX. Inline code has
its own ink, fill and 1px outline. The Shiki theme supplies fenced syntax
colors. Numeric readouts use tabular figures.

### 5.3 Weight rules

The shared chrome uses 400 for body, labels, greetings and menu rows.
`--font-weight-medium`, `--font-weight-medium-plus`, `--font-weight-strong`
and `--font-weight-semibold` alias 400 for existing callers.
`--font-weight-chosen` is 600 for the current model label. Menu selection
uses fill, ink and checkmarks.

## 6. Spacing, radius, elevation, borders

### 6.1 Spacing scale

| Token | Value | Usage |
|---|---|---|
| `space-0.25` | 1px | Hairline row gaps in dense list rhythms (sidebar session rows, settings rail items) |
| `space-0.5` | 2px | Tight inline gaps |
| `space-1` | 4px | Icon-text gaps, badge padding |
| `space-1.5` | 6px | Compact inner padding |
| `space-2` | 8px | Standard inner padding, list gaps |
| `space-3` | 12px | Card inner padding, section gaps |
| `space-4` | 16px | Section margins, composer padding |
| `space-6` | 24px | Panel gaps, major separations |
| `space-8` | 32px | Page-level margins (rare) |

### 6.2 Radius scale

| Surface | Token | Radius |
|---|---|---|
| Composer | `--ds-composer-radius` / `--radius-composer` | 13px |
| Floating panels, popovers, menus and dialogs | `--radius-lg` / `--radius-lg-plus` / `--radius-xl` | 12px |
| 26–32px rows and standard buttons | `--radius-sm` / `--radius-md` | 8px |
| 20–24px chips, shared menu rows, send button, code blocks and tables | `--radius-xs` / `--radius-2xs` | 6px |
| Swatches and inline code | `--radius-swatch` / `--radius-3xs` | 3px |
| 4px progress bars | `--radius-progress` | 2px |
| Scroll thumbs and intentional capsules / circles | `--radius-full` / `--radius-round` | Capsule / circle |

Structural panels stay square at the window edge. Compatibility aliases remain
in `styles/tokens.css`.

Shared hover and keyboard-focus tooltips use a black surface and white text
in both themes, a 6px radius, 3px × 8px padding, 18px line height and a soft
shadow. Path and help tooltips retain wrapping on the same surface. The
composer add button uses a 28px flex seat with 6px corners and a 20px plus
glyph, inset 9px from the input left edge and 7px from its bottom edge. Its
hover/focus background is raised; the tooltip reads Add (添加), centered
4px above the button. Shared tooltips use this same 4px anchor gap.

### 6.3 Elevation / shadows

The built-in canvas and hover fills are flat. Floating surfaces use opaque plates,
1px outlines and neutral shadows.

| Token | Light | Dark | Role |
|---|---|---|---|
| `--ds-shadow-card` | `0 1px 2px rgb(0 0 0 / 4%)` | `0 1px 2px rgb(0 0 0 / 40%)` | Card |
| `--ds-raised-shadow` | `0 1px 2px rgb(0 0 0 / 8%)` | `0 1px 2px rgb(0 0 0 / 50%)` | Segment thumb |
| `--ds-shadow-composer` | `0 8px 24px rgb(0 0 0 / 6%)` | `0 1px 2px rgb(0 0 0 / 40%)` | Composer |
| `--ds-shadow-panel` | `0 1px 3px rgb(0 0 0 / 4%), 0 5px 14px rgb(0 0 0 / 8%)` | `0 1px 2px rgb(0 0 0 / 35%), 0 4px 10px rgb(0 0 0 / 35%)` | Floating panel |
| `--ds-shadow-menu` | `0 1px 3px rgba(0, 0, 0, .08), 0 8px 20px rgba(0, 0, 0, .12), 0 16px 32px rgba(0, 0, 0, .06)` | `0 1px 3px rgba(0, 0, 0, .4), 0 8px 20px rgba(0, 0, 0, .3), 0 16px 32px rgba(0, 0, 0, .2)` | Menu |
| `--ds-shadow-dialog` | `0 12px 24px rgba(0, 0, 0, .16), 0 2px 6px rgba(0, 0, 0, .08)` | `0 12px 24px rgba(0, 0, 0, .4), 0 2px 6px rgba(0, 0, 0, .25)` | Dialog |
| `--ds-scrim` | `rgba(0, 0, 0, .4)` | `rgba(0, 0, 0, .55)` | Flat dialog backdrop |

Sidebar footer: a transparent utility band with no separator. The Settings,
Plugins and notification icon buttons stay grouped on the left. The
build/version chip is right-aligned and remains the update check/release entry
point. Hover and active states use semantic sidebar surfaces; neither side adds
a persistent card fill.

Renderer scrollbars have a transparent 6px track and a rounded 4px thumb.
Scroll events reveal the thumb in `--ds-scrollbar-thumb` for 800ms after the
last event. Its hover and drag states use `--ds-scrollbar-thumb-hover`.
Use the native Chromium pseudo-elements and preserve layout gutters and any
intentionally hidden rails. The Markdown table preview keeps its visible
overflow affordance. Preload-owned plugin panels and external Browser pages
keep their own scrollbar behavior.

The expanded sidebar is user-resizable from 240px to 520px (default 264px).
Dragging the right-edge handle below 160px collapses the column. Collapse/open
preserves the preferred expanded width.

The sidebar uses a single 1px `--ds-border-subtle` seam against the canvas,
10px body insets, 26px navigation rows with 1px gaps, and 28px session/project
rows. Row corners use `--radius-sm` (8px). Inactive rows use `--ds-text-nav`;
selected rows use primary ink and `--ds-bg-active`. New task takes that fill
while ChatSurface renders its empty-session marker, including empty project
and temporary sessions. Group labels use normal-weight muted 12px text.
Section labels share the primary navigation icon's 10px row inset; session
names share the section headings' 10px inset, without an extra icon-column
indent. Primary navigation labels are New, Search, Scheduled and Plugins (新建、搜索、定时、插件). Search opens the existing search dialog and stays visible when optional destinations are hidden. Its magnifier only tilts on hover or keyboard focus, without scaling or translation, returning smoothly on exit; reduced-motion preferences disable this movement. The sort button sits at the right edge of the Idle heading. Its menu retains group captions, four sort choices, the middle divider and
the archive toggle. Sort choices use trailing checkmarks; the archive indicator
uses a blue selected fill without a checkmark. Only the leading divider
above the first caption is hidden. The sidebar shows Idle, Working and Needs input headings directly, without a
Recent conversations title row. Each heading toggles its own list and has a
down chevron when expanded or a right chevron when collapsed. Headings have no counts, border, shadow or hover fill. Only the sort action
remains at the far right of the Idle heading; there is no new-session button
in the group header.
All project scopes, temporary and remote conversations share this list; there
is no separate Projects or Pinned section. Pinning sorts inside the status
group. Project data remains available through the composer folder picker.
Needs input takes precedence over Working and includes pending questions,
permissions and plan approvals. Collaboration families remain together and
use the most urgent member state. Working and Needs input are not capped by
the idle pagination limit; empty headings remain visible. Other conversations
are Idle. Status changes move a conversation between groups without duplicating
it. Recent rows omit project, temporary-space and source labels.
Sidebar rows and metadata have no hover tooltip or preview card. Only explicit
action buttons retain hover/focus tooltips. Unsent empty sessions remain hidden
without deleting their draft; the first submitted turn makes them visible.

Each session has one trailing vertical overflow button, 20px with 6px corners.
It appears on hover, focus, open menu, and the current session; its selected-row
hover uses `--ds-bg-hover-strong`. Dates yield to it, and temporary scope text
yields on row interaction. Status seats remain 16px; project folder glyphs are
16px. Existing pinned stars, collaboration controls, drag/drop and menu actions
remain available. The footer has a 1px hairline and bare 28px Settings/version
controls with 13px text; version numerals are tabular. No account menu is added.

Toolbar rows are 46px. macOS places traffic lights at `{x:16,y:16}` and keeps
the expanded sidebar's 28px bare Collapse button (16px glyph) immediately
after the traffic lights in that same row. The macOS row omits the sidebar logo/title, reserves `88px`
on the left for native chrome in windowed mode, and reclaims that padding in
fullscreen. That reserve is the shared `--ds-window-lead-inset` token — the
cluster's `76px` right edge (the same `@pi-desktop/shared` geometry the main
process positions the buttons with) plus `12px` of breathing room. Windows/Linux
keep the identity and sidebar actions in their first row and reserve the
rightmost 120px for three frameless-window controls. The
controls retain 112px of full-height hit targets, while the outer band adds an
8px visual buffer before adjacent work-panel actions. The band paints an opaque
`bg-primary` surface so page content never shows through the controls, and its
leading and bottom edges use the same `border-subtle` rule as the adjacent
titlebar so the 46px chrome reads as one continuous surface. Main, Settings,
and work-panel drag regions must terminate before this reservation rather than
overlap it and rely only on descendant `no-drag`, so every visible control
pixel remains clickable. Termination is geometric: a region ends where the
element's border box ends, so an element that only pads its content clear of
the band still covers the controls with its rectangle. The open work-panel
header uses a horizontally scrollable tab strip with a fixed `+` add trigger;
each tab owns its close action, and activating a tab scrolls its tab and close
action into the visible strip. The header does not add a second `×` beside
the native Windows close control. The band
floats over the destination pages, so on Windows/Linux a page frame and any
right-edge detail sheet start below it instead of placing their own header
actions or close control under the window controls. No application menu is
rendered inside the window.
Shared menu popovers use the opaque menu plate, 12px radius, panel border and menu shadow.

All renderer-owned custom dropdowns and menus are viewport-fixed floating layers:
they are body-portaled (or use the shared anchored-menu primitive), measured
before reveal, clamped to the viewport, and repositioned when the anchor or
viewport moves. Opening one never adds to or squeezes its parent layout. The
work-panel header has no dropdown: its `+` action creates a real New launcher
tab, and the tool choices live in that tab's body. Native plugin surfaces such
as Browser therefore keep their full measured bounds while the user creates a
new page or selects another tab.
Native `<select>` popups remain OS-owned and are outside this renderer
contract.



### 6.4 Border rules

Single-pixel borders describe the boundary of floating or editable surfaces
and the structure of transcript tables. Use opaque state fills for hover and
selection.

| Layer | Token | Use |
|---|---|---|
| Canvas | `--ds-bg-primary` | Main route and conversation |
| Tile and raised | `--ds-tile`, `--ds-tile-hover`, `--ds-tile-deep`, `--ds-raised` | Neutral state and raised fills |
| Dock | `--ds-bg-dock`, `--ds-bg-dock-raised` | Work-panel column and internal bars |
| Sidebar and settings rail | `--ds-bg-sidebar`, `--ds-settings-rail-bg`, `--ds-bg-sidebar-image` | Opaque built-in fills and optional plugin-owned image |
| Settings search and selection | `--ds-settings-field-bg`, `--ds-settings-nav-active` | Settings search and active navigation |
| Inset search | `--ds-field-inset-bg`, `--ds-field-inset-focus-bg` | Plugin and capability search |
| Transcript utility surfaces | `--ds-prose-kbd-fg`, `--ds-thinking-code-bg`, `--ds-code-head-bg`, `--ds-code-hover-bg`, `--ds-tool-row-bg` | Prose keycap, thinking code, code-card header and tool output |
| Work-panel diff | `--ds-diff-added`, `--ds-diff-removed` | Line signs and diff counts |
| Disabled send | `--ds-send-disabled-bg`, `--ds-send-disabled-fg` | Bare surface and dimmed secondary ink |

Main and settings navigation share the same material, not just matching colors.
The legacy `--ds-settings-rail-bg` remains readable with the shared built-in
palette and supplies the sidebar color fallback, including theme overrides.
An explicit `--ds-bg-sidebar` override takes precedence. This preserves legacy
color reads and inputs without retaining
an independent settings-only plate or creating a circular alias. On macOS the
shared tint derives from that color; on other platforms the shared plate is
opaque. Background imagery uses `--ds-bg-sidebar-image` for both rails.

Both composer input cards consume `--ds-bg-composer`. Switch on-state knobs consume
`--ds-switch-knob-on` in both palettes. These fills keep their built-in paint,
focus rings, and shadows while allowing a contributed stylesheet to override
the variables. Theme-specific component rules may retain their existing shadow
or layout differences, but must not replace a token-driven fill with a literal.

Prose and transcript inks ride `--ds-text-primary`: the light overrides that
used to hardcode `#1a1c1f` now mix the token, so the whole light ink tier moves
with the theme (headings 5/6 at 62%, list markers 40%, quote ink 72%, link
underlines 30% and 80% on hover, the inline-code chip at 6% with full-strength
ink, thinking prose 58% and its code 68%).

**Convention:** a `:root[data-theme="…"]` rule must not write a literal colour.
Such a rule out-specifies the base token rule *and* never reads a variable, so it
silently pins that surface out of every theme's reach — see D419. A
theme-specific value belongs in the token blocks of `styles/tokens.css`, where
both palettes define the same `--ds-*` name and the base rule reads it once.

`pnpm lint` runs `scripts/style-surface-tokens.mjs`, which enforces that
convention mechanically. Rule 1: inside a `:root[data-theme]` rule every colour
declaration — `color`, `background`/`-color`/`-image`, `text-decoration-color`,
`-webkit-text-fill-color`, `border` and its colour longhands, `outline`,
`fill`, `stroke`, `accent-color`, `caret-color`, and `box-shadow` — must resolve
through a custom property; the token blocks themselves are the place for
literals, and a component-local custom property holding a literal colour is a
violation too, because it shadows the root token. Rule 2: the base rules of the
migrated chrome families — settings rail, search, navigation item, switch thumb,
capability search, plugin search, composer shell, composer toolbar/chip/
placeholder/input, plus prose, code-card (`code-block`, head band, language
rail), Mermaid (block, body, head, title, error, source), scrims, tool rows,
send button and empty hero — must not paint a literal either.

Its exemptions are enumerated with reasons rather than left silent:

- the `one-dark-pro` / `one-light` Shiki palette (the plate and its ink are
  authored by the Shiki theme and emitted as inline colours on the highlighted
  markup, so the pair has to move together — through the Shiki theme, not a CSS
  token);
- translucent black- or white-alpha shadow values (`box-shadow`, `text-shadow`,
  `filter`), which only offset darkness; an opaque shadow colour is still
  checked;
- the ⌘K `.search-overlay` veil, which keeps the dark 45% black mix in both
  palettes and so still departs from D148's lighter light veil. That one is a
  maintainer decision recorded as a known gap: it is checked by the guard *and*
  allowed there, so removing the allowance fails `pnpm lint`.

Two boundaries stay open by design. The family rule is a fixed list, not every
selector in the renderer, so it catches a regression in a migrated surface but
not a brand-new literal on a selector nobody has reviewed. And the guard is
static text: it cannot see a cascade conflict between two token-reading rules
(#339's root cause). Both are why the rendered checks in
`pnpm test:e2e:theme-surfaces` remain necessary — that probe compares the built
paint of every migrated surface against values sampled from the pre-change app,
so a token whose default is not exactly the old literal fails there. Keep the
light-qualified `.tool-row-content` rule that probe pins: at (0,3,0) it
out-specifies `.tool-row-content.is-error` and ties with
`.tool-block.is-plain .tool-row-content`, so dropping it would tint error output
and give plain tool blocks a fill in light only.

| Context | Treatment |
|---|---|
| Row / section separators | Spacing within lists; the sidebar/canvas seam and sidebar footer use a single 1px hairline |
| Card / panel outlines | `--ds-tile` fill, no ring, in both themes |
| Selection (theme, language, level) | Deeper tint or raised pill plus the existing check mark; no selected border |
| Floating layers (menus, popovers, dialogs, tooltips, toasts, hover cards) | `0 0 0 0.5px border-default` + shadow on the container; no rules inside |
| Focus rings | accent tint, 2px box-shadow |
| Control affordances (switch off-ring, resize handles) | Allowed; they are the control, not a partition. The sidebar and work-panel dividers paint a 32px centered grip on direct hover/focus, not a full-height rail; keyboard focus and an in-progress drag use the solid accent |

## 7. Iconography

### 7.1 Icon set

- **Primary:** Lucide (SVG, MIT license, 24×24 default grid)
- **Alternative:** Heroicons v2 (outline variant)
- **Sidebar navigation:** MIT stroke artwork adapted from zkforge/dsh-claude-desktop-theme, plus a matching apps grid; license beside the component.
- Never mix both in the same surface — pick one per implementation file
- **Never use emoji as icons** — emoji are text content, not UI affordances

### 7.2 Sizing

| Context | Size | Stroke width |
|---|---|---|
| Inline with text | 16px (1rem) | 1.5px |
| Buttons, toolbar | 20px (1.25rem) | 2px |
| Empty states | 48px (3rem) | 1.5px |

### 7.3 Color rules

- Default: `text-secondary`
- Hover/active: `text-primary`
- Accent actions: `accent` color
- Disabled: `text-muted`
- Never use colored icon backgrounds in buttons (no icon circles/squares)

## 8. Motion

### 8.1 Duration and easing

| Use | Token | Duration and easing |
|---|---|---|
| Shared control response | `--motion-interaction` | 100ms ease, background-color and color only |
| Existing enter/exit and status feedback | `--motion-duration-normal`, `--motion-duration-slow` | 200ms / 300ms with the existing easing tokens |
| User-supplied boot video reveal | `--motion-startup-reveal` | 1000ms, matched to `STARTUP_ANIMATION_REVEAL_MS` |

The centralized `styles/motion.css` layer is enabled by default for sidebar
navigation and icon actions, header icon actions, composer trigger chips, and
settings switches/selects: background-color, color and scale transition over
100ms ease-out; an enabled pressed control scales to .97. Menus/popovers enter
with a 155ms cubic-bezier(.2,.75,.25,1) fade and 4px upward travel. Navigation
icons use the MIT theme's disc fade, clock-hand rotation and case tilt (on the
marketplace grid). The complete layer is disabled under the OS reduced-motion
preference; PI has no separate persisted reduced-motion setting.
Menu rows use the same fill for pointer hover and keyboard navigation.

### 8.3 Startup splash (boot feedback)

While Electron bootstrap is not yet ready, the renderer paints a full-window
**startup splash** (`StartupSplash`, `data-testid="startup-splash"`) instead of
plain status text:

- Brand mark (`BrandLogo` 64px), shell name, and tagline from the active catalog
- Accessible status copy via `app.starting` (screen-reader only) with
  `role="status"` / `aria-live="polite"`
- Soft indeterminate progress bar as loading feedback (≤1.1s loop)
- Minimum visible time ~420ms on normal motion to avoid a flash on fast boots
- Exit: 280ms opacity fade (`startup-splash-out`) once `ready` is true, revealing
  the already-mounted shell underneath
- Reduced motion: near-zero enter/exit and a static full-width bar
- The splash uses the opaque canvas in both themes. On macOS, the mounted
  shell stays hidden until the exit fade.

#### 8.3.1 User-supplied startup animation (D679 / ADR 0338)

A video in `<dataDir>/startup/` replaces the splash above for that launch
(`StartupAnimation`, `data-testid="startup-animation"`). Without such a file
the splash is unchanged, which is what every existing installation gets.

- One layer, opaque `#000` for its whole life: the video sits on it, and once
  the video is gone the same black is the mask the shell fades in from, so there
  is no seam between the last frame and the mask. Literal black rather than
  `--ds-bg-primary` so a video's own letterboxing and fades meet the same colour
  under either theme.
- `object-fit: cover`; the frame is filled and the edges are cropped, so the
  settings copy tells the user to keep the subject centred.
- The element is inert and silent: `muted`, `playsInline`, no controls, no
  picture-in-picture, not focusable, `aria-hidden`. Accessible status copy comes
  from `app.starting`, as the splash's does.
- Sequence: play → opaque black hold until `ready` → `--motion-startup-reveal`
  (1000ms) opacity fade with `pointer-events: none`, so the shell takes input
  for the whole fade rather than after it.
- A hold longer than 3s adds the splash's indeterminate bar, so an opaque mask
  is not mistaken for a hang.
- Reduced motion does not play it at all — a shorter cinematic is still a
  cinematic, and the OS request is the opt-out.


### 8.4 Floating surfaces

Shared dialogs, search and menu surfaces appear in place. The backdrop is a flat
black scrim at 40% opacity in light mode and 55% in dark mode. Toasts retain
their exit `animationend` contract.

### 8.5 Reduced motion

All motion tokens must respect `prefers-reduced-motion: reduce`:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

Boot splash, overlay/dialog enters, running-status pulses, and continuous bars
are also explicitly suppressed or collapsed to a static state.

> See also [09-interaction-patterns.md](09-interaction-patterns.md) §10.

### 8.6 Prohibited motion

- No parallax
- No continuous background animations (particles, waves); the bounded
  empty-home mark and companion seats draw no artwork
- No shimmer/skeleton animations longer than 1s loop — use simple fade-in for loading states. Exception: the transcript Thinking indicator's whole-run TextShimmer runs 1.2s with a 220ms fade (ADR turn-process-and-thinking-display); it is not a per-glyph loop and becomes static under reduced motion.
- No bounce effects
- No multi-second boot theatrical sequences; splash exits as soon as ready (+ min dwell)

### 8.7 Responsive interaction feedback

High-frequency workstation feedback must remain compositor-friendly and bounded:

- Destination surfaces, the work panel, jump-to-latest control, and inline
  error notices enter once with `opacity` plus a maximum 8px
  `transform`/`scale` offset using `--motion-duration-normal` and
  `--motion-ease-out`.
- Icon, navigation, message-action, tab, sidebar tool, and standard button
  controls provide a subtle pressed scale while active. The base transition
  includes `transform`, so press and release never snap; hover styling never
  changes element dimensions or surrounding layout.
- Composer focus lifts by 1px with a restrained token-based shadow. Its
  near-opaque surface must not use backdrop blur: transcript updates beneath a
  blur layer would force avoidable repaint/compositing work while streaming.
- Inline chat error notices wrap long provider detail and keep their actions
  reachable without introducing horizontal page overflow.
- Stream-driven updates never restart route or shell animations. Every enter
  effect is mount/state-transition feedback, not a response to token arrival.
- Sidebar and work-panel dock transitions animate their allocated `width` and
  `flex-basis` together with the bounded opacity/transform offset. MainChat must
  reflow continuously during the 150–200ms transition, never jump to the final
  dock width before the first painted frame.
- Replaceable streamed message/tool partials may be coalesced until the next
  animation frame; terminal, permission, planning, and error states flush first
  and remain synchronous.
- Reduced-motion mode keeps every state change and scroll destination but uses
  near-zero animation durations and instant rather than smooth programmatic
  scrolling.

## 8.0 Home empty stack and bottom composer (D111/D204/D206)

Empty composer placeholder guidance is scoped to the current page and session:
home starts with `chat.placeholderHome` and thread-docked starts with
`chat.placeholder`. Within that context the copy remains stable. Switching
between home/session views or active conversations advances through the localized
command/file hint (`chat.placeholderHomeHint` / `chat.placeholderHint`) and the
keyboard hint (`chat.placeholderShortcut`). It does not rotate on a timer or
because focus, draft, or IME state changes. The visible copy uses an opacity
fade and remains legible on the light and dark composer plates.

Empty chat home keeps the content and composer in separate vertical regions
inside `home-main-content` (D111/D204/D206; supersedes the D047 dual-grow portal
model):

- Column `flex: 1; min-height: 0; overflow: hidden`
- Inner scroller (`.home-scroll`) is the only vertical overflow surface for
  the centered project card and pending-session reminders
- Stack (`.home-stack-inner`) is a centered 320px launcher. The home composer
  fills the available width with 64px gutters, reduced to 24px on narrow panes.
- The composer remains bottom-docked in both empty and populated sessions.
  Its card is at least 42px tall, radius 13px, with a 1px composer border,
  composer shadow and 8px/14px padding. Text reserves another 30px at either
  edge for the 24px attach and submit buttons, plus 30px when Live Voice is
  available. Focus darkens the existing border without an outer ring.
- Input and placeholder use 14px/24px and one empty line, growing to seven
  visible lines before scrolling. Attachments remain above the editable line.
- The transparent status row is 28px tall, 4px below the card, with 5px bottom
  clearance. Chips are 20px tall, radius 6px, 12px labels, 6–7px inline padding
  and one shared 6px cluster gap. They never wrap; only the model name shrinks
  with an ellipsis. Mode and permission triggers are text-only.
- The combined model/effort chip uses normal-weight primary model ink and
  secondary effort ink (maximum effort uses the purple token). The context
  chip follows it, with a 14px ring and 2px blue progress stroke.
- Existing enhancement, undo, plugin and computer-use controls remain. Attach
  is inside the card at the left; existing Live Voice and the single send/stop
  slot are inside at the right, aligned with the final input line. Send uses a
  thin return arrow; Stop uses a square inside a ring. Disabled send is bare
  at 0.4 opacity. No new worktree or dictation entry is added.
- Home renders the interactive 36×24 companion on the central project card,
  with its feet on the top border and a 16px right inset.
- Composer menus open upward with 4px separation. Cards use elevated surface,
  panel border, 12px radius and menu shadow. Rows are 24px/13px with 6px radius;
  hover and keyboard focus share hover fill, selection uses a trailing blue
  check without persistent fill. Mode/permission menus use 280px two-line rows
  (12px/20px name, 12px/16px muted description), capped by viewport minus 24px.
- Model search is a bare 24px row with a full-width bottom hairline and no
  focus box. Only its options scroll, capped at min(320px, viewport minus
  24px), with contained overscroll. Existing model icons and keyboard controls
  remain intact.
- In-transcript message-edit uses `--ds-tile-deep` and `--ds-composer-radius`
  with no outer shadow. The row's paint containment and the transcript
  scroller would clip a composer lift. Focus uses an inset 2px accent ring
  so the cue stays inside the plate.
- Starter cards use a two-column grid at workstation widths and collapse to
  one column below 620px. Each card uses a subtle border, a small icon plate,
  a localized title/description, and a quiet arrow affordance; hover/focus
  uses the shared hover fill, border, shadow, and motion tokens.

## 8.1 Composer transient file references

The passive project / Local / branch rail remains removed under D095. When the
draft references files, a transient wrapping row appears inside the composer
above the textarea. Each quiet text chip uses the inset surface, a subtle
border, a file glyph, an ellipsized leaf name, and a focus-visible remove
action. No references means no reserved row or extra composer height. The
canonical path is tooltip/accessibility metadata and never textarea body copy,
including after unanswered smart-stop restoration. Dispatch and persisted user
messages still carry the canonical path required by D124. After send, the
transcript paints those same references as composer-matching leaf-name chips
rather than full-path text (D320).

Large text pastes use a second presentation: text-only input at or below the
configured `largePasteThreshold` remains native editor content, while input
above it is written as UTF-8 under the active session's scratch `pasted/`
directory and rendered as one sentinel-backed `pasted-text-*.txt` chip at the
paste caret. The chip remains atomic until the user clicks it or presses
Enter/Space; the composer then reads the bounded text file, replaces the
sentinel at its current position with editable text, removes the reference, and
places the caret after the inserted content. A failed or unsupported read keeps
the chip in place. The renderer resolves any remaining sentinel references
exactly once immediately before dispatch. The threshold is an AI → Defaults
setting, defaults to 600 characters, and applies only to text-only pastes;
clipboard files and images retain their chip presentation. Word's mixed
`text/plain` plus generated `image/*` copies selects the text representation
when the text is not whitespace-only and no file has a native path. That text
uses the same threshold. Native files, non-image files, and image-only or
whitespace-plus-image pastes retain their chips.

## 8.2 Composer runtime controls

The composer renders only controls connected to the active pi session:

- Agent / Plan / Goal updates the durable session mode and changes the next pi
  toolset. Plan and Goal are contract states of the same Agent.
- The model trigger shows only the active model ID. Its menu selects a
  configured provider/default-model pair for the active session and links to
  Agent.
- The right toolbar exposes one combined model × reasoning trigger, using the
  current display name and effort as plain text. `off` omits effort. The menu
  contains up to four pinned models, with all configured models and
  reasoning levels in side menus. The root and simple model submenus are 266px
  wide with 28px rows. Mode and permission menus share the same 266px width,
  6px card padding and 10px horizontal row inset. Described choices use a 20px
  title line, 18px muted description line and 4px block padding; checks and
  shortcut digits align with the title. Section headings use 13px text with
  an 18px line and 4px block padding. Submenus prefer the right side, align their bottom edge
  with the owning row, and flip left when the viewport requires it. More models
  always shows one continuous column containing every configured provider’s
  models, grouped under muted 13px provider headings with subtle separators.
  Rows use 16px monochrome model-family marks (initials for unknown families).
  Configured aliases take priority over catalog names; fallback names omit
  routing prefixes and normalize model-family casing. Selection and requests
  retain the complete model ID. Pinned rows use the same names and icons.
  No source rail or capability metadata is shown. Long lists scroll vertically.
  The omitted reasoning parameter is labeled Default, separately from Off. Supported fast
  mode appears as one row with its label at left and a 32×18 switch at right,
  without a separate heading or description. Installed plugins retain
  their text actions; prompt enhancement is not built in.
- While the active session is running, the draft and runtime controls stay
  editable as next-turn choices; only Send is disabled. Host configuration
  remains pinned for the in-flight turn and the latest queued choice is
  persisted after its terminal event. Pending approval still blocks editing.
- File, photo, and appshot controls remain hidden until their payload contracts
  are implemented end to end.
- The combined model × reasoning menu persists changes to the active session and
  returns to its root after a selection. It renders the levels enabled by the
  selected model binding; published catalog levels seed that binding, while
  Settings can explicitly configure a level for an unknown or proxied model.
  Unknown models do not gain reasoning automatically. Changing provider clamps
  or resets the durable session value before the next turn.
- The left-of-input Composer Agent/Plan/Goal chip is the sole active-session mode
  control and opens a menu listing Agent, Plan, and Goal. The Composer-right combined
  chip owns model and reasoning changes; the top bar has no duplicate mode or
  model control. The combined Composer picker closes and is disabled while an active
  `pending` Plan or Goal approval exists;
  terminal proposal snapshots do not disable it. The approval selector remembers
  the last selected mode on this device and uses it for the next pending proposal.
  Live Host events update the latest checkpoint or
  execution status retained for the current renderer lifetime. A renderer
  reload rehydrates only a pending row through `plans.pending`; terminal cards
  are not restored.

## 8.3 Global plugin launcher

`Option + Space` on macOS and `Alt + Space` on Windows/Linux opens a centered,
frameless 620×440 utility window on the display nearest the pointer. The surface
has no close, minimize, maximize, resize, or taskbar controls and dismisses on
blur or Escape. Its solid elevated token surface works in light and dark themes
without a backdrop blur. Electron starts loading the hidden launcher as soon as
the runtime is ready, in parallel with application boot, so the first shortcut
invocation reveals an already-rendered surface rather than waiting for a new
renderer process and document load.

The focused search field filters enabled, ready plugins that contribute a panel.
Chinese display names match their original characters, tone-free full pinyin,
and pinyin initials; plugin IDs, names, and descriptions remain searchable.
Arrow keys move the active option, Enter or click opens the existing sandboxed
plugin panel, and IME composition keystrokes never navigate or dispatch. The
launcher remembers which plugins were opened most recently in renderer-local
device storage and shows an empty query in most-recently-used order; a typed
query still ranks relevance first and uses recency only as a tiebreaker.
- Local and branch context are non-interactive status labels; the project name
  remains an action because it opens the project picker.
- Runtime chip labels (Agent/Plan/Goal, Thinking, permission mode, model ID) use
  `--text-sm` with `--leading-compact` inside the 28px hit target. They must not
  use `leading-none` with overflow clipping: descenders on glyphs such as
  `g`/`y`/`p` stay fully visible. Long model IDs still truncate horizontally via
  ellipsis without crushing the line box (D150).

## 8.3 Thinking disclosure

- Assistant thinking renders before the final answer as a lightweight inline
  disclosure aligned with tool activity rows: transparent transcript surface,
  Sparkles cue, rotating chevron, secondary text, and a subtle left rule only
  around expanded reasoning. It uses semantic theme and focus-ring tokens in
  light and dark modes; it must not introduce a separate inset card.
- The latest thinking disclosure opens while a thinking-only response is
  streaming and closes when the turn settles if it was not touched. A manual
  toggle owns the disclosure and remains effective through later deltas and
  completion.
- The trigger is a button with `aria-expanded`, `aria-controls`, and localized
  Show/Hide labels. Collapsed reasoning is hidden from focus and accessibility
  traversal; reduced-motion mode disables the running marker pulse and
  disclosure transitions.
- Thinking never enters the answer bubble, answer copy action, transcript
  minimap excerpt, or searchable answer text.
- A thinking-only stream opens the transcript surface without an empty answer
  bubble or a duplicate Working indicator.


## 9. Z-index layers

| Layer | Z-index | Usage |
|---|---|---|
| `z-base` | 0 | Default content |
| `z-sticky` | 10 | Sticky headers, topbar |
| `z-dropdown` | 20 | Dropdown menus, select popovers |
| `z-overlay` | 30 | Tooltips |
| `z-dialog` | 40 | Settings and confirmation dialogs |
| `z-toast` | 50 | Toast notifications |
| `z-command-palette` | 60 | Command palette overlay, body-portaled menus/popovers |
| `z-devtools` | 100 | DevTools overlay (non-production) |

Rules:

- Never use `z-index: 9999` or similar arbitrary high values
- Each layer is a fixed offset; no custom z-index outside these layers
- Stacking within a layer uses DOM order, not higher z-values
- Browser-preview and plugin views are native surfaces composited above every
  renderer layer, so no `z-index` in the table above can raise a popover over
  them. A body-portaled popover clamps to the conversation pane, which ends
  where the work panel begins, instead of to the viewport.
- A route surface holds no stacking context once its entrance animation
  finishes, so an overlay authored inside a route page — a modal, a sheet, or
  their scrims — covers the titlebar band without any `z-index` juggling. On
  Windows/Linux the renderer-drawn window controls stay above renderer overlays.
  Route overlays therefore sit on `z-dialog` (40): a leaf popup (60) or a toast
  (50) a dialog raises — portaled to `document.body`, so in that same stacking
  context — keeps painting above the dialog's scrim and keeps taking clicks.

## 10. Layout shell metrics

These metrics define the AppShell frame. See [08-component-spec.md](08-component-spec.md) for component detail.
These metrics describe the existing shell layout.

| Metric | Value | Notes |
|---|---|---|
| Titlebar row height | 46px | Codex toolbar rhythm (D034); traffic lights {x:16,y:16} |
| Sidebar width (collapsed) | 48px | Icon-only rail |
| Sidebar width (expanded) | 240–520px (default 264px) | Right-edge handle; drag below 160px collapses (ADR 0141 / ADR 0290) |
| Main pane minimum readable width | 450px | The MainChat hard floor; the sidebar yields before it is breached (ADR 0238) |
| Work panel width (closed) | 0px | Hidden by default |
| Work panel width (open) | `≥244px` (new-profile default 360px), capped by `client width - 450px - expanded sidebar` with no fixed pixel cap | the panel is an in-flow column whose width is taken from the existing client area; the renderer owns its divider (ADR 0033 / ADR 0151 / ADR 0238); saved widths remain unchanged |
| Composer shell minimum | ~80px | One-line draft + toolbar padding |
| Composer toolbar | MainChat `≥450px` | Left/right control groups stay on one row and do not shrink; mode/permission labels stay single-line and ellipsize |
| Composer draft height | 1–7 text lines | Auto-grow; internal scroll beyond line 7 |
| Chat message max width | 760px default band (user-resizable, min 560px) / 600px user plate | Band follows `min(pane, preferred)`; user turns stay compact |
| Window min width | 800px | Enforced by Electron for the whole app, capped to the current display work area (D635); opening the panel never changes native bounds |
| Window min height | 560px | Enforced by Electron, capped to the current display work area (D635) |

An open work panel is a fixed-width in-flow column inside the existing client
area (ADR 0033 / ADR 0151). Its flex allocation comes from MainChat, but MainPane
retains a 450px hard minimum and the panel's effective maximum is the remaining
client width after the expanded sidebar and that floor (ADR 0238). When the
budget is exhausted the expanded sidebar collapses immediately, and the shared
budget keeps counting it while `sidebar-out` occupies flex space. Side-dock
allocation therefore cannot paint over or claim MainChat's floor. The renderer's
measured panel rect continues to position the native Browser view. Opening and
collapsing do not request a positive native reservation or change persisted
window bounds. Before
collapse motion starts, any native Browser preview surface is detached because
it cannot participate in renderer CSS animation; macOS, Windows, and Linux
retain the fade-and-slide exit.

Preview mode is a transient shell state: MainChat is unmounted and the work
panel occupies the client width beside the sidebar. A window-level 46px chrome
row is pointer-transparent outside New Task/sidebar and native window controls;
it declares neither drag nor no-drag across the panel. The panel header alone
owns the preview pane's drag area. Its border box, not just its padding, excludes
the left action lane plus an 8px gap in both sidebar states on all platforms.
The left inset is 8px except for collapsed-sidebar windowed macOS (88px).
That macOS reserve is the shared `--ds-window-lead-inset` token — the traffic-light
cluster's 76px right edge (native geometry from `@pi-desktop/shared`, the same
constants the main process positions the buttons with) plus a 12px gap.
The action lane uses the shared 28px control size plus an 8px gap when expanded,
and the shared preview action lane (two controls, 4px spacing, 8px gap) when collapsed.
The right native-control exclusion remains unchanged. The panel paints the
header-height background behind the excluded lane without covering its controls.

### 10.1 Responsive collapse

- The work panel never participates in responsive collapse. It keeps its
  committed preferred width of at least `244px` (new-profile default 360px)
  while visible, capped by the shared budget; saved widths remain unchanged.
- The inner panel divider changes the panel width in the renderer. Moving it
  left takes internal space from MainChat until the 450px floor is reached, at
  which point the expanded sidebar yields; moving it right returns that space.
  Window edges resize only the fixed app window.
- Panel open and collapse change only the in-flow flex allocation. No positive
  native reservation is requested, and the panel's preferred width remains a
  renderer-local setting.
- All platforms retain native edge/corner resizing. On Windows the main window
  disables the frameless `WS_THICKFRAME` rim while Electron 43.6's frameless
  hit test continues to own edge and corner resizing; no border is painted on
  the left, right, or bottom. The Windows main window uses the global
  `--radius-md` token (12 DIP) as its default corner request. Windows 11 and
  later use the DWM system-rounded preference for any positive radius and a
  square preference for radius 0; DWM chooses the actual radius and may decline
  to round based on window style or environment. Windows builds before 22000
  retain the existing `contentView` clip and native shape. The Windows 11 path
  uses an opaque top-level surface, so contributed alpha colors are composited
  over the resolved built-in theme background. A selected
  plugin theme with `ui.window.appearance` may set `cornerRadius` to an integer
  from 0 through 24 DIP; removing that theme restores the 12 DIP global
  default. Corners become rectangular while maximized or fullscreen; positive
  values on Windows 11 do not guarantee an exact DIP radius. Native window
  background colors remain theme-owned. Electron's borderless
  fullscreen fallback fills the display without reporting `isFullScreen()`;
  Main tracks its state so toggling back restores the previous bounds and
  fullscreen geometry is never persisted. Frameless titlebar drag
  regions remain separate from window-edge resizing. A
  300ms stable-bounds settle window prevents recovery logic from competing with
  a slow pointer gesture, and normal base bounds persist 600ms after the last
  native resize/move event. Electron enforces an 800×560 minimum, capped to the
  current display's work area (D635); smaller sizes are unsupported.

## 11. Component foundations

These are **token-level foundations** for common primitives. Detailed component specs are in [08-component-spec.md](08-component-spec.md).

### 11.1 Button

| Variant | Font | Radius | Rest and hover |
|---|---|---|---|
| Primary and secondary | 12px / 20px, weight 400 | 8px | Bare with primary ink. Hover uses `--ds-bg-hover`. |
| Ghost | 12px / 20px, weight 400 | 8px | Bare with secondary ink. Hover uses `--ds-bg-hover` and primary ink. |
| Icon-only | Glyph | 8px for a 28px control | Bare. Hover uses `--ds-bg-hover`. |
| 20–24px chip or send action | 12px label or glyph | 6px | Bare. Hover uses `--ds-bg-hover`. |

Inside a selected row, use `--ds-bg-hover-strong` for the nested action.

An icon-only control states `.icon-btn-square`. `.icon-btn` alone takes its
width from its content — glyph plus 8px of side padding — which is what a
label-driven pill wants and what a control with no label must not inherit. The
variant pins both axes to `--ds-control-size` (28px), keeps `flex: 0 0` so a
crowded toolbar row cannot shrink it back out of square, and drops the side
padding that under the global `border-box` would leave a 12px content box for a
15px glyph.

### 11.2 Input / textarea

| Property | Value |
|---|---|
| Height (single-line) | 32px |
| Padding | px-3 py-1.5 |
| Font | text-sm font-mono (for composer); text-sm font-sans (for settings) |
| Border | Bare field with a solid 2px keyboard focus ring and 2px offset |
| Background | `--ds-tile`; focus lifts to `--ds-raised` |
| Radius | radius-sm |
| Text correction (D145) | `spellCheck={false}`, `autoCorrect="off"`, `autoCapitalize="off"` on every text input/textarea |

### 11.3 Card

| Property | Value |
|---|---|
| Padding | p-3 |
| Border | none (D297) |
| Radius | radius-lg |
| Background | Opaque card with `--ds-shadow-card` |
| Hover (interactive) | bg-tertiary, no shadow change |

### 11.4 Dialog / modal

| Property | Value |
|---|---|
| Max width | 480px |
| Padding | p-6 |
| Radius | radius-lg-plus |
| Background | `--ds-bg-elevated-opaque` with `--ds-shadow-dialog` |
| Backdrop | `--ds-scrim` with `z-dialog` |
| Close | Escape key + X button top-right |

**Shared dismissal primitive:** `OverlayBackdrop`, exported from
`components/ui.tsx`, renders the existing backdrop `div` and accepts its normal
HTML attributes and close callback. It forwards a backdrop click only after a
primary pointer press and release both target that backdrop; capture-phase
origin tracking protects text selection across content boundaries and nested
layers. It does not prevent selection or capture the pointer. Callers retain
busy/saving guards and their existing Escape/close controls. Presses cancelled
by pointer cancellation or window blur cannot dismiss the surface.

### 11.5 Tabs

| Variant | Indicator |
|---|---|
| Underline tabs | 2px accent line below active tab |
| Padding | px-3 py-2 text-sm |
| Active | text-primary + accent underline |
| Inactive | text-secondary, hover → text-primary |

### 11.6 Badge

| Variant | Size | Font | Radius | Padding |
|---|---|---|---|---|
| Default | auto | text-xs 500 | radius-sm | px-1.5 py-0.5 |
| Status dot | 8px circle | — | radius-full | — |

Status badge colors: success (green), warning (amber), error (red), info (indigo), muted (slate).

### 11.7 Tooltip

| Property | Value |
|---|---|
| Font | text-xs |
| Padding | px-2 py-1 |
| Radius | radius-sm |
| Background | bg-tertiary (dark); bg-slate-800 (light) |
| Text | text-primary |
| Delay | 300ms show, 100ms hide |
| Max width | 240px |

### 11.8 Toast

Full component contract and usage rules: [08-component-spec.md §17](08-component-spec.md#17-toast).

| Property | Value |
|---|---|
| Position | 16px from the top edge; centered in the main-content safe area when the in-flow shell is visible, falling back to the viewport when no main-content anchor exists; `width: min(360px, safe area − 32px)` |
| Surface | `bg-elevated-opaque` + 1px `border-subtle` + `shadow-dialog` (same family as floating menus) |
| Radius | radius-md-plus |
| Font | text-md, leading-compact-plus |
| Variants | `info` / `success` / `warning` / `error` — 16px Lucide status icon tinted with the semantic token; surface stays neutral (restraint principle) |
| Duration | 4s auto-dismiss; error 8s; `duration: 0` = sticky; hover pauses the timer |
| Stack | vertical, max 4 (oldest dropped), newest nearest the top-center anchor pushing older down; identical message+variant re-raises restart instead of stacking |
| Dismiss | X button on every toast (`toast.dismiss` i18n label) |
| Motion | enter 200ms ease-out slide-down/fade, exit 150ms ease-in fade; reduced-motion → near-zero duration (not `none`, removal listens for `animationend`) |
| Z-index | z-toast (50) |

### 11.9 SettingsToggle

Implementation: `components/ui.tsx → SettingsToggle`.

| Property | Value |
|---|---|
| Size | 32×20, thumb 16px |
| CSS class | `.settings-toggle` / `.settings-toggle.on` |
| Role | `role="switch"` with `aria-checked` |
| Variants | default, `busy` (`.is-busy`, `aria-busy`, disabled) |
| Background | neutral accent when on (not green); theme-specific override in `theme-overrides.css` |

Every boolean on/off control in Settings and editor sheets **must** use
`SettingsToggle`. Inline `<button role="switch">` with manual class
assembly is prohibited.

### 11.10 SegmentedControl

Implementation: `components/ui.tsx → SegmentedControl<T>`.

| Property | Value |
|---|---|
| CSS class | `.settings-segment` / `.settings-segment-item.active` |
| Roles | `radiogroup` (default), `group`, or `tablist` |
| Item roles | `radio` / none / `tab` — derived from container role |
| Generic | `<T extends string>` for type-safe value/onChange |
| Options | `readonly { value: T; label: ReactNode; id?: string; controls?: string }[]` — label accepts JSX (e.g. count badge) |

Tablist callers supply stable option `id` and `controls` values to connect
each tab to its panel through `aria-controls` and the panel's
`aria-labelledby`. These identifiers must not depend on translated labels.
Import and Remote Hosts preserve these links when switching tabs or language.

Every multi-option selector rendered as a row of equal buttons **must** use
`SegmentedControl`. Inline `<div className="settings-segment">` with manual
button loops is prohibited.

### 11.11 Checkbox

Implementation: `components/ui.tsx → Checkbox`.

| Property | Value |
|---|---|
| CSS classes | `.ui-checkbox` (label), `.ds-checkbox` (native input) |
| Anatomy | `<label> → <input type="checkbox"> + <span>{label}</span>` |
| Props | Extends `InputHTMLAttributes` (minus `type` and `ref`) + `label: ReactNode`, `indeterminate?: boolean` |
| Paint | 18px rounded square, 8px label gap, token-based checked fill and checkmark; mixed state uses a dash |
| Interaction | Native label activation and Space toggling, visible keyboard focus, whole-label disabled treatment; native paint in forced-colors mode |

Every standalone labeled checkbox **must** use `Checkbox`. Inline
`<label><input type="checkbox"/>…</label>` is prohibited.

### 11.11a SettingsDisclosure

Implementation: `components/settings/SettingsDisclosure.tsx`.

Use native `<details>` / `<summary>` for low-frequency settings, with one
localized title and a decorative chevron. It accepts native details attributes,
children and `className`; `open` can seed or update the native state. Collapsed
content stays mounted to retain drafts but is not keyboard-reachable. The
shared summary has a minimum 44px row, token-based hover/focus treatment and
reduced-motion-compatible chevron feedback. Errors, progress and approvals
must remain outside optional disclosures.

### 11.11b CheckboxGroup

Implementation: `components/ui.tsx → CheckboxGroup<T>`.

| Property | Value |
|---|---|
| CSS class | `.ui-checkbox-group` (container), items use `Checkbox` |
| Generic | `<T extends string>` for type-safe values/onChange |
| Props | `values: T[]`, `onChange(values: T[])`, `options: { value: T; label: ReactNode }[]`, `label`, `disabled`, `minSelected` |
| Minimum selection | `minSelected` (default 0) prevents unchecking below a threshold |

Use `CheckboxGroup` when a set of options maps to an array of selected
values (e.g. voice languages). For independent boolean fields with
heterogeneous state shapes, use individual `Checkbox` components.

### 11.12 SettingsMenuSelect

Implementation: `components/settings/SettingsMenuSelect.tsx`.

| Property | Value |
|---|---|
| Trigger | Button showing the current label, `IconChevronDown` trailing |
| Popup | `AnchoredMenu` — portaled, keyboard-navigable, current-value checkmark |
| Props | `value`, `options: { id, label, disabled? }[]`, `onChange(id)`, `label`, `disabled`, `busy`, `fullWidth` |

Every dropdown / option-list in Settings **must** use `SettingsMenuSelect`
instead of the native `Select` (`<select>`) component. Native `Select`
is reserved for non-Settings contexts where OS-level rendering is acceptable.

Appearance pickers use the scaled `--ds-settings-picker-height` metric.
`SettingsMenuSelect` triggers keep `--ds-field-height` so they align with
adjacent form inputs; dense surfaces may override that metric locally.


## 12. State patterns

### 12.1 Interactive states

| State | Feedback |
|---|---|
| Default | Shared controls are bare with neutral ink |
| Hover | One opaque `--ds-bg-hover` fill, or `--ds-bg-hover-strong` for a nested control on a selected row |
| Keyboard focus | Solid 2px `--ds-focus` outline, 2px offset. Menu rows use the hover fill. |
| Disabled | Opacity 0.55 for text controls and 0.4 for icon buttons |
| Loading | Existing state indicator with reduced-motion support |

### 12.2 Semantic states

| Semantic | Indicator | Color |
|---|---|---|
| Success | icon ✓ or green dot | success token |
| Error | icon ✗ or red dot + inline message | error token |
| Warning | icon ⚠ or amber dot | warning token |
| Running | spinner (neutral) + pulsing border-left | accent token |
| Pending | dimmed + clock icon | muted token |
| Denied | red outline + "Denied" label | error token |

### 12.3 Streaming indicator

- Running agent: transcript working feedback + subtle pulse on the left border of the latest assistant message; the topbar remains free of a duplicate status dot
- Completed: spinner replaced by success icon for 2s, then fades
- Error: spinner replaced by error icon, persistent until dismissed

## 13. Content density rules

| Rule | Application |
|---|---|
| **Base padding 8px (space-2)** | Default inner padding for list items, form groups |
| **Message gap 10px** | Between chat message rows — denser WorkBuddy-like transcript |
| **Section gap 16px (space-4)** | Between distinct UI sections (destination pages, settings groups, page-level blocks) |
| **Panel gap 0px** | Panels touch edge-to-edge with border-subtle separator — no gutters |
| **Compact list rows 28px height** | Sidebar session items, settings list rows |
| **Sidebar rhythm 1px / 2px / 8px** | Sidebar lists: 1px between rows, 2px from a group header or section label to its first row, 8px after an expanded project group and between sidebar sections (1px when the preceding group is collapsed) |
| **Button rows 32px height** | Standard buttons |
| **Never exceed 24px vertical gap** | Even for "breathing room" — this is a workstation |
| **Max content width 760px default** | Chat band is user-resizable (min 560px); user plates stay compact |

## 14. Do / Don't

### Do

- Use semantic tokens (`text-primary`, `bg-secondary`) — never raw hex in component code
- Use `font-mono` for all code, file paths, tool arguments, terminal output
- Provide visible focus rings on every interactive element
- Test contrast ratios: **4.5:1 minimum** for normal text, 3:1 for large text
- Keep motion under 300ms and respect `prefers-reduced-motion`
- Collapse long content by default (tool results, long messages) — see [09-interaction-patterns.md](09-interaction-patterns.md) §4
- Use Lucide/Heroicons SVG icons — never emoji as UI affordances
- Use compact padding and tight spacing — developer density, not consumer spacing
- First launch follows the system theme (see §Theme switching); dark is the primary design target
- Use shared primitives from `components/ui.tsx` (`Button`, `Badge`, `SettingsToggle`, `SegmentedControl`, `Checkbox`, `Input`, `Textarea`, `Select`, `Field`, `Panel`, `HelpIcon`, `TooltipButton`) — never reimplement them inline
- Use `SettingsMenuSelect` for all Settings dropdowns — never native `<select>` inside Settings

### Don't

- Don't hardcode `#181818` or any hex value in component JSX — use tokens
- Don't use emoji as icon substitutes (🚀, ✅, ❌ are text, not UI icons)
- Don't add decorative gradients, glass-morphism, or neon effects
- Don't use `z-index` values outside the defined layers
- Don't animate for decoration — motion is feedback only
- Don't set `font-size: 16px` as base — 14px is the workstation default
- Don't use large hero images or marketing-style empty states
- Don't apply rounded corners to full-width panels (sidebar, topbar)
- Don't use `border-radius: 0` on buttons and inputs (use `radius-sm` minimum)
- Don't show raw API keys in any UI surface
- Don't write inline `<button role="switch">`, `<div className="settings-segment">`, or `<label><input type="checkbox">` — use the corresponding shared component
- Don't use native `Select` (`<select>`) in Settings pages — use `SettingsMenuSelect`

## 15. Acceptance criteria

1. All color tokens defined as CSS custom properties with Tailwind `@theme` mapping
2. Dark and light themes preserve the ink hierarchy, text legibility and keyboard focus cues
3. `system` theme follows `prefers-color-scheme` without white-flash on dark startup
4. Typography uses the bundled Geist UI default and system monospace stack
5. Base font size is 14px; no component defaults to 16px body text
6. Keyboard focus is visible through the selection-blue outline or a menu-row fill
7. All motion respects `prefers-reduced-motion: reduce`
7b. Boot shows the branded startup splash until ready, then exits smoothly
8. No raw hex color values in React component source (only token references)
9. Z-index usage confined to defined layers (no arbitrary values)
10. Layout shell metrics (topbar, sidebar, composer) match spec values in CSS
11. Icon components use Lucide/Heroicons SVG — no emoji icon affordances
12. Spacing values use the defined scale (no arbitrary pixel values in component code)
13. Stream updates do not retrigger destination/shell enter motion or a
    backdrop-filter repaint behind the composer
14. Expanded sidebar session titles, project/group titles, and empty-state copy
    use the 13px compact token with 28px session/project rows and 26px navigation rows

Stage Manager (macOS only): host re-asserts min bounds while collapsed (permanent watchdog). The watchdog and temporary recovery pin are macOS-only; Windows/Linux bounds recovery stays at the normal window layer so switching to another app never leaves PI-Desktop above it (D447).

## Destination pages

- **Project archive**: the D066 Codex index table (search / expand / actions)
  is embedded in Settings with no duplicate page title or outer page padding;
  the earlier standalone Projects destination and card grid (D042) are
  superseded by D133. Per D267 the destination is composed exactly like the
  agent capability pages (D257): one toolbar (sort segment, search, primary
  action) and one index whose
  Pinned / All projects / Archived groups are plain section header lines
  carrying the only counts on the page. Per D455 it stays one column with no
  side-by-side
  pane, and the index is an inset grouped list in the iOS sense: each row reads
  left to right as identity (glyph, name, status tag, path) and right to left as
  detail (session count, last active, disclosure indicator), and the selected
  row is the header of the card that opens under it — so the detail repeats no
  name, path, or tag. It has no hero block, no decorative gradient, and no
  page-level counter run
- **Settings**: centered modal up to 1024 × 712px with an 18px radius,
  shared 44px titlebar, a 212px primary-surface navigation rail, and a thin
  vertical divider. The content has 16px gutters, flat setting rows with thin
  separators, visible muted descriptions and right-aligned compact controls.
  Navigation groups use inset dividers; selected rows use a neutral gray fill.
  Theme uses system/light/dark icon segments, retaining the plugin-theme menu.
- **Inline import workbenches**: model configuration, external skills, and
  external MCP scans live in Models, Skills, and MCP respectively. Each page
  exposes an explicit scan action and an inline selection workbench; opening a
  workbench never scans automatically. Skills and MCP imports follow the
  selected global/project scope. Settings has no session-import destination;
  plugins retain session ingestion through their existing API.
- Light destination cards use white elevated plates (not flat gray fills)

The composer toolbar uses 14px labels, 6px trigger insets and 2px gaps
between adjacent controls. Its add button opens file attachment, slash-command
browsing and an installed-plugin submenu. The submenu filters installed plugins,
uses the existing global plugin enable/disable operations, and links to plugin
management. The context ring uses the shared black tooltip to show the used
context percentage. Supported Fast-mode protocols expose the session switch directly, without a
separate model opt-in.

All composer picker cards (folder, mode, permission, model and side menus)
share 266px width, 6px card padding, 16px corners, an opaque elevated surface,
the same panel border and menu shadow. Rows share 28px minimum height,
4px × 10px padding, 8px corners and 14px/20px text; headings use 13px/18px
text and rules use 4px × 10px margins. These shared rules live together in
`session-controls.css`. Descriptions add an 18px line without changing the
horizontal inset.

The composer folder picker is a 266px text-only menu with 6px card padding,
16px corners and 28px rows (4px × 10px row padding). No folder appears first,
then a separator and a muted Recently used heading above the project list.
Open folder and Clone Git project remain available below the list. The current
workspace branch, when available, appears as a muted footer value. Selection
uses a trailing blue check; the list has no search field or leading folder
icons. Arrow keys navigate both project rows and actions.

The conversation surface has no width-drag handles, resize hit regions or
resize keyboard stops. Its content, composer and prose bands continue to use
the saved chat width preference and shrink to the available pane width.
