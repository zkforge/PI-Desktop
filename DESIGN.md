# Claude Code Desktop Design System (DESIGN.md)

## 1. Visual Philosophy & Core Aesthetic

- **Style**: High-Precision Minimalist Desktop Workspace.
- **Principle**: Build an interface that stays calm and legible across hours of coding and reading. Default controls are bare (no fill, no border, no shadow); visual structure emerges from subtle opaque neutral surfaces, 1px hairline borders, typographic ink hierarchy, and disciplined whitespace.
- **Chromatic Restraint**: ~98% of the interface is neutral warm-gray ink and paper-light/charcoal surfaces. Use **one** primary accent color (`--ccd-accent` blue) strictly to signify active selection, focus rings, links, and progress rings. Never use color changes to imply visual hierarchy where ink contrast or spacing suffices.
- **Opaque Surface Ladder**: State fills (`hover`, `selected`, `track`) are opaque equivalents of `canvas + 5%–10%` neutral shift—never semi-transparent washes that look inconsistent over different layers.
- **No Decoration**: Zero gradients, zero glassmorphism blur, zero neon glows, zero bounce/translate animations, and zero purely decorative icons.

---

## 2. Color Tokens (Light & Dark)

Light and dark modes share the exact same **relational model**, not a naive color inversion:
- **Light mode**: Card (`#FFFFFF`) is brightest → Canvas (`#FCFCFB`) → Sidebar (`#FCFCFB` / `#FBFBFA`) → Recessed interactive states step **darker** (`hover` → `selected` → `hover-strong`).
- **Dark mode**: Sidebar (`#111111`) is deepest → Canvas (`#141414`) → Card (`#222222`) → Interactive states step **lighter** (`hover` → `selected` → `hover-strong`) because elevation on dark surfaces reads by catching more light.

### Surfaces & Interactive States

| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| `--ccd-canvas` | `#fcfcfb` | `#141414` | Main workspace & conversation background |
| `--ccd-sidebar` | `#fcfcfb` | `#111111` | Left navigation & session sidebar (optional `#fbfbfa` in light for subtle split) |
| `--ccd-card` | `#ffffff` | `#222222` | Elevated surfaces: Composer input, floating panels, menus, dialogs |
| `--ccd-track` | `#f3f3f2` | `#1e1e1e` | Segmented control tracks, subtle recessed badges |
| `--ccd-hover` | `#f0f0ee` | `#303030` | Default hover / open-menu trigger fill (~5% step from canvas) |
| `--ccd-selected` | `#ecebe8` | `#353535` | Active sidebar row / selected pill fill |
| `--ccd-hover-strong` | `#e1e0dd` | `#484848` | Hover fill for a button sitting **inside** an already-filled (`selected`) row |

### Borders & Hairlines (Always `1px`)

| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| `--ccd-border-soft` | `#ebebe9` | `#303030` | Menu internal separators, bare search-field underline |
| `--ccd-border` | `#e3e3e1` | `#383838` | Default card outlines, code/table cards, blockquote bar |
| `--ccd-border-strong` | `#e0e0df` | `#484848` | Stronger interactive borders, secondary controls |
| `--ccd-panel-border` | `#d7d7d6` | `#484848` | Floating right-side panels and dropdown menu cards |
| `--ccd-composer-border` | `#c8c8c8` | `#383838` | Composer input outline (focus darkens/lightens existing 1px border without adding an outer ring) |
| `--ccd-table-head-line` | `#d9d9d8` | `#484848` | Table header bottom divider (strongest structural line in transcript) |

### Typography & Ink

| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| `--ccd-text-strong` | `#000000` | `#ffffff` | Chosen control values (active model name), header icon ink |
| `--ccd-text` | `#1f1f1d` | `#e8e8e6` | Primary body prose, active navigation rows, titles |
| `--ccd-text-nav` | `#4a4a47` | `#b5b5ad` | Inactive sidebar navigation / session rows |
| `--ccd-text-secondary` | `#6f6f6a` | `#b5b5ad` | Secondary labels, blockquote text, timestamps, metadata |
| `--ccd-text-muted` | `#8f8f8a` | `#999991` | Tertiary captions, subtle descriptions, scrollbar thumb |
| `--ccd-text-placeholder` | `#89877f` | `#999991` | Input & search placeholders |
| `--ccd-text-archived` | `#a0a09b` | `#82807c` | Archived / muted session titles |

### Accent, Semantic & Markdown Tokens

| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| `--ccd-accent` | `#4b76ce` | `#789be3` | Sole emphasis color: selected checkmarks, focus rings, context ring arc |
| `--ccd-link` | `#2b61b5` | `#86b0e8` | Transcript hyperlinks (always underlined at rest) |
| `--ccd-link-underline` | `#a7badd` | `#4a5c76` | Soft persistent link underline |
| `--ccd-inline-code-text` | `#a8322d` | `#f0918a` | Inline `code` ink |
| `--ccd-inline-code-fill` | `#f1f1f0` | `#35332f` | Inline `code` fill |
| `--ccd-inline-code-border` | `#e2e2e0` | `#454239` | Inline `code` 1px border |
| `--ccd-danger` | `#d33838` | `#d33838` | Destructive dialog primary button (hover `#e94343`) |
| `--ccd-menu-danger` | `#c04742` | `#c04742` | Destructive menu row hover fill (with `#ffffff` text) |
| `--ccd-diff-added` | `#508c48` | `#7cbd72` | Added lines / positive delta |
| `--ccd-diff-removed` | `#b33156` | `#e08fae` | Removed lines / negative delta |
| `--ccd-effort-max` | `#8c73c9` | `#a48ede` | Maximum reasoning-effort indicator |

### Context Breakdown Data Palette (7 Categorical Hues)

Used exclusively in the context-window breakdown bar and legend swatches to keep categories visually distinct from the neutral UI:
- **MCP**: `#2a78d8` (dark `#5b9ae8`) · **System Tools**: `#e96a33` (dark `#f0885a`) · **System Prompt**: `#1ead7c` (dark `#43c79b`) · **Skills**: `#eda105` (dark `#f0b93c`) · **Memory**: `#ea7ca4` (dark `#ef93b5`) · **Messages**: `#8b6fd4` (dark `#a58fe6`) · **Auto-Compact Buffer**: `#c2c0b8` (dark `#5f5b53`) · **Free Track**: `#eeeeee` (dark `#3f3f3b`).

---

## 3. Typography System

- **Font Families** *(No serif fonts — pure humanist geometric sans + system monospace)*:
  - `--ccd-font-ui`: `'Geist', -apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif`
  - `--ccd-font-code`: `ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, monospace`

- **Type Scale & Weights**:
  - **Empty-Session Greeting / Headline**: `20px`, weight `400`, line-height `25px` *(quiet scale; never bold)*
  - **Transcript Headings**: `H1: 19px`, `H2: 16px`, `H3: 15px`, weight `600`, tight vertical margin `8px 0 6px`
  - **Body Prose & Input**: `14px`, weight `400`, line-height `20px` (input text line: `24px`), paragraph gap `10px`
  - **Secondary UI & Menu Rows**: `13px`, weight `400`, line-height `20px`
  - **Status Bar Chips & Controls**: `12px`, weight `400` (`600` reserved strictly for chosen values like active model name)
  - **Code Block**: `13px`, line-height `1.5`, monospace
  - **Numeric Readouts**: Always apply `font-variant-numeric: tabular-nums` so token counts, percentages, and timers never jitter.

- **Selection Without Bolding**: Selected rows in menus and sidebars stay at weight `400`; distinguish them through stronger ink (`--ccd-text` / `--ccd-text-strong`) and/or a trailing `--ccd-accent` checkmark.

---

## 4. Elevation & Shadows

Use micro-shadows **only** on cards and overlays that physically float above the canvas. Never use heavy drop shadows or colored glows.

| Token | Light | Dark | Usage |
| --- | --- | --- | --- |
| `--ccd-shadow-card` | `0 1px 2px rgb(0 0 0 / 4%)` | `0 1px 2px rgb(0 0 0 / 40%)` | Subtle cards, small elevated surfaces |
| `--ccd-shadow-segment` | `0 1px 2px rgb(0 0 0 / 8%)` | `0 1px 2px rgb(0 0 0 / 50%)` | Active thumb inside segmented controls |
| `--ccd-composer-shadow` | `0 8px 24px rgb(0 0 0 / 6%)` | `0 1px 2px rgb(0 0 0 / 40%)` | Composer input surface |
| `--ccd-panel-shadow` | `0 1px 3px rgb(0 0 0 / 4%), 0 5px 14px rgb(0 0 0 / 8%)` | `0 1px 2px rgb(0 0 0 / 35%), 0 4px 10px rgb(0 0 0 / 35%)` | Floating right-side panels (Files / Terminal / Browser) |
| `--ccd-menu-shadow` | `0 1px 3px rgb(0 0 0 / 8%), 0 8px 20px rgb(0 0 0 / 12%), 0 16px 32px rgb(0 0 0 / 6%)` | `0 1px 3px rgb(0 0 0 / 40%), 0 8px 20px rgb(0 0 0 / 30%), 0 16px 32px rgb(0 0 0 / 20%)` | Dropdown menus, popovers |
| `--ccd-dialog-shadow` | `0 12px 24px rgb(0 0 0 / 16%), 0 2px 6px rgb(0 0 0 / 8%)` | `0 12px 24px rgb(0 0 0 / 40%), 0 2px 6px rgb(0 0 0 / 25%)` | Modal dialogs (over flat `rgba(0,0,0,0.4)` / `0.55` backdrop without blur) |

---

## 5. Layout, Geometry & Height-Driven Radii

### Core Geometric Rules
1. **Radius follows height, not component family**: A large radius on a short chip turns it into a pill. Scale border-radius strictly with box height:
   - Composer input surface (`≥ 42px` tall): `13px`
   - Floating panels, popovers, dialogs, menus: `12px`
   - Navigation rows, session rows, standard buttons (`26px–32px`): `8px`
   - Compact chips (`20px`), menu rows (`24px`), code blocks, markdown tables, send button (`24px`): `6px`
   - Color swatches (`10px`): `3px` · Progress bars (`4px`): `2px`
2. **Visual box follows content; row height belongs to layout**: A `28px` status bar holds `20px`-tall chips (`6px` radius, `6px–7px` horizontal padding) vertically centered—never stretch visible chips to fill the full `28px` row.
3. **Uniform Rhythm**: Every group and sibling control inside a toolbar shares one spacing constant (`--ccd-cluster-gap: 6px`).
4. **Hit Target Separation**: Compact glyphs (`14px`–`16px`) sit inside larger invisible hit boxes (`20px` in status bars, `24px` inside Composer, `28px` in window headers).

### Key Layout Dimensions

| Element | Dimension |
| --- | --- |
| Sidebar width / inline padding | `264px` / `10px` |
| Sidebar nav row / gap | `26px` height / `1px` gap |
| Sidebar session row / trailing `⋮` box | `28px` height / `20px` box (`6px` radius) |
| Composer max-width / min-height / padding | `770px` / `42px` / `8px 14px` |
| Composer internal action buttons (`+`, voice, send) | `24px × 24px` (`6px` radius, `16px` glyph) |
| Status bar row / chip height / cluster gap | `28px` / `20px` / `6px` |
| Conversation header action buttons / gap | `28px` (compact `24px`) / `2px` gap / `16px` glyph |
| Right panel inset / tile gap / header strip | `8px` inset / `12px` gap / `32px` header |
| File tree row / filter field | `24px` row / `26px` field (`8px` radius) |
| Menu row / two-line permission row | `24px` / `40px` (`14px` title + `12px` muted description) |
| Scrollbar track / thumb | `6px` track / `4px` rounded gray thumb (auto-hide `0.8s` after scroll) |

---

## 6. Iconography System

- **Style**: Crisp monochrome stroke-only icons (`fill: none`, `stroke: currentColor`), `stroke-linecap: round`, `stroke-linejoin: round`.
- **Two Optical Masters** *(avoid blind downscaling)*:
  - `16px` master (`viewBox="0 0 16 16"`): `stroke-width: 1` (or `1.25` for primary action glyphs like send/stop).
  - `20px` master (`viewBox="0 0 20 20"`): `stroke-width: 1.2` (use `vector-effect: non-scaling-stroke` if scaled).
- **Recommended Icon Set**: **Tabler Icons (Outline, MIT)** with stroke reduced to `1.2`–`1.5` and round caps/joins (fallback: Heroicons Outline).
- **Role**: Icons clarify function only. Omit redundant disclosure chevrons or mode icons when text alone is clear (e.g., permission mode chip is text-only). Always mark `<svg aria-hidden="true">` and supply `aria-label` on the button.

---

## 7. Core Component Specifications

### 7.1 Sidebar
- `264px` wide, `10px` horizontal padding. Navigation items stack tightly (`26px` height, `1px` gap) so they read as a cohesive list.
- Session rows (`28px` high, `8px` radius) rely on ink hierarchy: current row uses `--ccd-text` + `--ccd-selected` fill; sibling rows use `--ccd-text-nav`; archived rows use `--ccd-text-archived`.
- Keep session row actions clean: show **one** trailing `⋮` button (`20px × 20px`, `6px` radius) on hover/active, taking `--ccd-hover-strong` when hovered over a selected row. Hide empty workspace groups by default.

### 7.2 Composer & Status Bar
- **Two-part stack**: A floating white Composer card (`max-width: 770px`, `min-height: 42px`, `13px` radius, `1px solid --ccd-composer-border`, `--ccd-composer-shadow`) with a transparent `28px` tool row `4px` below it.
- **Internal controls**: Place `+` (attach/commands) at the bottom-left and voice + send (`24px` boxes, `6px` radius, `16px` thin return-arrow glyph) at the bottom-right, aligned to the last text line; reserve `30px` inline padding on both ends.
- **Focus state**: Darken/strengthen the existing `1px` border only—do not expand layout or add a glowing halo.
- **Status bar (`28px`, single line, `flex-wrap: nowrap`)**: Every control (`mode`, `permission`, `model + effort`, `context ring`) is a bare `20px` chip (`6px` radius) spaced by `6px`. At rest: transparent background, no border. Hover/open: `--ccd-hover`. When narrow, truncate only the model name with an ellipsis—never wrap onto a second line.

### 7.3 Markdown Transcript
- **Prose**: `14px / 20px` line-height, `10px` paragraph spacing, `24px` soft top/bottom edge fade on the scroll viewport.
- **Inline code**: `0.95em`, `--ccd-inline-code-fill`, `1px solid --ccd-inline-code-border`, `--ccd-inline-code-text` (subtle warm red ink).
- **Links**: `--ccd-link` with a persistent soft solid underline (`--ccd-link-underline`), no external-link globe icons.
- **Blockquotes**: `4px` left vertical bar in `--ccd-border`, body text stepped down to `--ccd-text-secondary`.
- **Tables**: `6px` rounded card with `1px solid --ccd-border`, subtle gray header fill (`#efefef` / `#2c2c2a`), and a stronger `1px solid --ccd-table-head-line` directly beneath the header.
- **Code Blocks**: `6px` rounded card, `1px solid --ccd-border`, `13px` monospace, `6px 16px` padding. **No bulky top language header bar**—single-line fences collapse into a sleek single horizontal strip with copy/wrap controls pinned to the top-right.

### 7.4 Floating Right Panels (Files / Terminal / Browser)
- Each pane is an independent `--ccd-card` (`12px` radius, `1px solid --ccd-panel-border`, `--ccd-panel-shadow`), inset `8px` from edges with `12px` gaps between split tiles. Instant open/close (no sliding drawer animation).
- `32px` header strip (`14px` title in `#52514f` / `--ccd-text`, `26px` compact icon buttons). File tabs highlight the active tab in neutral gray (`#e6e6e6` / `--ccd-selected`, `24px` high, `6px` radius).

### 7.5 Menus, Popovers & Modals
- **Menu Surface**: `--ccd-card`, `12px` radius, `1px solid --ccd-panel-border`, `--ccd-menu-shadow`, `24px` flat rows (`6px` radius, `13px` text). Menus anchored near the bottom always open **upward** with a `4px` gap.
- **Selection**: In light mode, the active item takes **no persistent background fill**—only a trailing `--ccd-accent` checkmark (`✓`). Hover and keyboard navigation share one `--ccd-hover` fill. Destructive rows show red text at rest and invert to `--ccd-menu-danger` fill + `#ffffff` text on hover.
- **Bare Search Field**: Inside searchable menus (Model / Workspace picker), render the search input as a `24px` borderless row with only a full-bleed bottom hairline (`--ccd-border-soft`) and a focused text cursor—no inner box or focus ring.
- **Modals**: `12px` radius, `24px` padding, `16px` title, `14px` body, `32px` footer buttons (`8px` radius), flat non-blurred dark mask.

### 7.6 Context Meter & Breakdown Panel
- **Trigger**: `14px` circular progress ring (`2px` stroke, `--ccd-accent` active arc) centered in a `20px` chip.
- **Popover**: `360px` wide card (`12px` radius, `8px 12px` padding). Collapsed state shows clickable header + `4px` proportional segmented bar (`1px` gap between used categories, `4px` gap before auto-compact buffer). Clicking the header expands category rows (`19px` high, `10px` `3px`-radius color swatch, right-aligned token count + `40px` percentage column) and scrollable detail lists (`max-height: 170px`).

---

## 8. Interaction, Motion & Accessibility

- **Transitions**: Color and background only (`transition: background-color 100ms ease, color 100ms ease`). Zero bounce, scale, or slide-in animations.
- **Focus Ring**: Keyboard focus (`:focus-visible`) draws `2px solid var(--ccd-accent)` with `2px` offset, matching the control's border radius. *(Exceptions: menu rows use fill only; auto-focused menu search inputs rely on the text cursor.)*
- **Disabled State**: Reduce opacity (`0.55` for text controls, `0.4` for icon buttons) rather than swapping to a custom gray color.
- **Responsive Degradation**: When horizontal space tightens, truncate or hide secondary numeric labels first; keep icons and hit boxes at full size.

---

## 9. Component Rules (Do's & Don'ts)

- **DO** keep buttons, chips, and status controls transparent and borderless at rest; reveal a single `--ccd-hover` fill on interaction.
- **DO** match border-radius to element height (`6px` for `20px–24px` rows/chips, `8px` for `28px` rows, `12px–13px` for panels/composer).
- **DO** use `--ccd-hover-strong` for nested action buttons sitting on top of a `--ccd-selected` row.
- **DO** use `tabular-nums` on every counter, percentage, timestamp, and metric.
- **DON'T** introduce serif fonts, decorative gradients, backdrop-filter glassmorphism, or colored glow effects.
- **DON'T** use bold (`600`–`700`) weights to indicate selected rows in sidebars or menus; rely on ink depth and the single `--ccd-accent` blue checkmark.
- **DON'T** stretch `20px` status-bar chips to fill their `28px` parent row, or wrap the status bar onto a second line.
- **DON'T** add bulky top language-header bars to compact fenced code blocks.
