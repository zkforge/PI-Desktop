/** Real CSS cascade probe; fixture classes use the built app's complete stylesheet. */
// 8-bit sRGB paint from the built-in palettes.
const DEFAULT_RGBA = {
  light: {
    rail: [252, 252, 251, 255],
    search: [255, 255, 255, 255],
    active: [236, 235, 232, 255],
    knob: [255, 255, 255, 255],
    composer: [255, 255, 255, 255],
    pluginSearch: [243, 243, 242, 255],
    capabilitySearch: [243, 243, 242, 255],
    scrim: [0, 0, 0, 102],
    modalVeil: [0, 0, 0, 102],
    toolRow: [243, 243, 242, 255],
    toolRowPlain: [243, 243, 242, 255],
    toolRowError: [243, 243, 242, 255],
    codeHead: [243, 243, 242, 255],
    mermaidCanvas: [252, 252, 251, 255],
    thinkingCode: [241, 241, 240, 255],
    sendDisabled: [0, 0, 0, 0],
    kbd: [236, 235, 232, 255],
    asktoolCard: [255, 255, 255, 255],
    asktoolOption: [236, 235, 232, 255],
    dockMask: [0, 0, 0, 0],
    pluginFocus: [255, 255, 255, 255],
    capabilityFocus: [255, 255, 255, 255],
    canvas: [252, 252, 251, 255],
    menu: [255, 255, 255, 255],
    menuRow: [0, 0, 0, 0],
    sharedButton: [0, 0, 0, 0],
  },
  dark: {
    rail: [17, 17, 17, 255],
    search: [34, 34, 34, 255],
    active: [53, 53, 53, 255],
    knob: [20, 20, 20, 255],
    composer: [34, 34, 34, 255],
    pluginSearch: [30, 30, 30, 255],
    capabilitySearch: [30, 30, 30, 255],
    scrim: [0, 0, 0, 140],
    modalVeil: [0, 0, 0, 140],
    toolRow: [30, 30, 30, 255],
    toolRowPlain: [0, 0, 0, 0],
    toolRowError: [198, 71, 71, 18],
    codeHead: [30, 30, 30, 255],
    mermaidCanvas: [20, 20, 20, 255],
    thinkingCode: [53, 51, 47, 255],
    sendDisabled: [0, 0, 0, 0],
    kbd: [53, 53, 53, 255],
    asktoolCard: [34, 34, 34, 255],
    asktoolOption: [53, 53, 53, 255],
    dockMask: [0, 0, 0, 0],
    pluginFocus: [34, 34, 34, 255],
    capabilityFocus: [34, 34, 34, 255],
    canvas: [20, 20, 20, 255],
    menu: [34, 34, 34, 255],
    menuRow: [0, 0, 0, 0],
    sharedButton: [0, 0, 0, 0],
  },
};
const DEFAULT_SHADOWS = {
  light: {
    knob: "rgba(0, 0, 0, 0.04) 0px 1px 2px 0px",
    composer: "rgba(0, 0, 0, 0.06) 0px 8px 24px 0px",
    asktoolCard: "rgba(0, 0, 0, 0.06) 0px 8px 24px 0px",
    menu: "rgba(0, 0, 0, 0.08) 0px 1px 3px 0px, rgba(0, 0, 0, 0.12) 0px 8px 20px 0px, rgba(0, 0, 0, 0.06) 0px 16px 32px 0px",
  },
  dark: {
    knob: "rgba(0, 0, 0, 0.4) 0px 1px 2px 0px",
    composer: "rgba(0, 0, 0, 0.4) 0px 1px 2px 0px",
    asktoolCard: "rgba(0, 0, 0, 0.4) 0px 1px 2px 0px",
    menu: "rgba(0, 0, 0, 0.4) 0px 1px 3px 0px, rgba(0, 0, 0, 0.3) 0px 8px 20px 0px, rgba(0, 0, 0, 0.2) 0px 16px 32px 0px",
  },
};
const DEFAULT_FOCUS = { light: "rgb(75, 118, 206)", dark: "rgb(120, 155, 227)" };
const DEFAULT_KBD_INK = { light: [111, 111, 106, 255], dark: [181, 181, 173, 255] };
const DEFAULT_HOVER = { light: [240, 240, 238, 255], dark: [48, 48, 48, 255] };
/**
 * Surface entries are `[selector, token]` for a surface the token fills,
 * `[selector, token, "ink"]` when the token paints the element's text colour, or
 * `[selector, null, "pinned"]` for a surface whose built-in paint is pinned but
 * which is not token-driven: the tool-row cascade, where light keeps its own
 * lighter tile over the plain and error variants.
 *
 * The batch migrated in issue #341 (prose ink, code-card chrome, scrims, tool
 * output, disabled send chip) is listed here so a contributed theme has to move
 * each one. The one-dark-pro / one-light Shiki plate is deliberately absent: it
 * belongs to the Shiki theme, not to a CSS token.
 */
const surfaces = {
  canvas: ["body", "--ds-bg-primary"],
  menu: [".context-menu", "--ds-bg-elevated-opaque"],
  menuRow: [".context-menu-item", null, "pinned"],
  sharedButton: [".btn-primary", null, "pinned"],
  rail: [".settings-nav", "--ds-settings-rail-bg"],
  search: [".settings-search", "--ds-settings-field-bg"],
  active: [".settings-nav-item.active", "--ds-settings-nav-active"],
  knob: [".settings-toggle-thumb", "--ds-switch-knob-on"],
  composer: [".composer-shell > .composer-input-wrap", "--ds-bg-elevated-primary"],
  pluginSearch: [".plugins-search", "--ds-field-inset-bg"],
  capabilitySearch: [".agent-capability-search-wrap", "--ds-field-inset-bg"],
  scrim: [".overlay", "--ds-scrim"],
  modalVeil: [".plugins-modal-backdrop", "--ds-modal-veil"],
  toolRow: [".tool-row-content", "--ds-tool-row-bg"],
  toolRowPlain: [".tool-block.is-plain .tool-row-content", null, "pinned"],
  toolRowError: [".tool-row-content.is-error", null, "pinned"],
  codeHead: [".code-block-head", "--ds-code-head-bg"],
  mermaidCanvas: [".mermaid-block-body", "--ds-mermaid-canvas"],
  thinkingCode: [".thinking-prose code", "--ds-thinking-code-bg"],
  sendDisabled: [".send-btn:disabled", "--ds-send-disabled-bg"],
  kbd: [".prose-chat kbd", "--ds-prose-kbd-fg", "ink"],
  asktoolCard: [".composer-stack > .asktool-card", "--ds-bg-composer"],
  asktoolOption: [".asktool-option", "--ds-tile-deep"],
  // D624: the dock paints no backing band at all - the transcript masks its own
  // paint out across the Composer reserve - so this surface is pinned to
  // "paints nothing" instead of following a token.
  dockMask: [".composer-dock-docked", null, "pinned"],
};

const customColors = {
  "--ds-bg-primary": "#26313d",
  "--ds-bg-elevated-opaque": "#383856",
  "--ds-settings-rail-bg": "#243645",
  "--ds-settings-field-bg": "#365476",
  "--ds-settings-nav-active": "#526f82",
  "--ds-switch-knob-on": "#e7ae41",
  "--ds-bg-elevated-primary": "#604679",
  "--ds-bg-composer": "#715667",
  "--ds-field-inset-bg": "#325e53",
  "--ds-field-inset-focus-bg": "#487b65",
  "--ds-scrim": "#2f4a5e",
  "--ds-modal-veil": "#5e3b2f",
  "--ds-tool-row-bg": "#3f5e2f",
  "--ds-code-head-bg": "#5e2f4a",
  "--ds-mermaid-canvas": "#2f5e58",
  "--ds-thinking-code-bg": "#4a2f5e",
  "--ds-send-disabled-bg": "#6b5c2f",
  "--ds-prose-kbd-fg": "#a1b2c3",
  "--ds-tile-deep": "#586166",
};
const canvas = document.createElement("canvas");
canvas.width = canvas.height = 1;
const context = canvas.getContext("2d", { willReadFrequently: true });
function rgba(color) {
  context.clearRect(0, 0, 1, 1);
  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  return [...context.getImageData(0, 0, 1, 1).data];
}
async function settle() {
  await document.fonts.ready;
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  // A running transition can be retargeted when the next state lands, which
  // rejects its `finished` promise, so poll for a page without animations rather
  // than trusting them to settle. Sampling mid-transition used to report a
  // half-way paint as a theme failure.
  const deadline = performance.now() + 2000;
  while (document.getAnimations().length > 0 && performance.now() < deadline) {
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
}
function sample(selector) {
  const element = document.querySelector(selector);
  const style = getComputedStyle(element);
  return {
    color: style.backgroundColor,
    rgba: rgba(style.backgroundColor),
    shadow: style.boxShadow,
    outline: [style.outlineWidth, style.outlineStyle, style.outlineColor, style.outlineOffset],
    ink: style.color,
    inkRgba: rgba(style.color),
  };
}
globalThis.themeSurfacesProbe = async (theme, custom) => {
  document.documentElement.dataset.theme = theme;
  document.querySelector("#custom-theme")?.remove();
  if (custom) {
    const style = document.createElement("style");
    style.id = "custom-theme";
    style.textContent = `:root[data-theme="${theme}"] { ${Object.entries(customColors).map(([name, value]) => `${name}: ${value};`).join(" ")} }`;
    document.head.append(style);
  }
  document.activeElement?.blur();
  await settle();
  const values = Object.fromEntries(Object.entries(surfaces).map(([id, [selector]]) => [id, sample(selector)]));
  const failures = [];
  for (const [id, target, selector] of [
    ["pluginFocus", ".plugins-search", ".plugins-search"],
    ["capabilityFocus", ".agent-capability-search", ".agent-capability-search-wrap"],
  ]) {
    document.querySelector(target).focus();
    await settle();
    if (id === "pluginFocus" && !document.querySelector(target).matches(":focus-visible")) failures.push("plugin search did not receive keyboard focus");
    values[id] = sample(selector);
    document.activeElement.blur();
    await settle();
  }
  if (!custom) {
    for (const id of ["pluginFocus", "capabilityFocus"]) {
      const expected = ["2px", "solid", DEFAULT_FOCUS[theme], "2px"];
      if (String(values[id].outline) !== String(expected)) failures.push(`${id} lost the keyboard focus ring`);
    }
    if (String(values.kbd.inkRgba) !== String(DEFAULT_KBD_INK[theme])) failures.push("keycap ink changed");

    const root = document.documentElement;
    const body = getComputedStyle(document.body);
    if (!body.fontFamily.startsWith("Geist,") || body.fontSize !== "14px" || body.lineHeight !== "20px" ||
        ![...document.fonts].some((font) => font.family === "Geist" && font.status === "loaded")) {
      failures.push("Geist body typography did not load");
    }
    root.style.setProperty("--font-sans", "monospace");
    if (body.fontFamily !== "monospace") failures.push("custom font does not override Geist");
    root.style.removeProperty("--font-sans");
    if (!body.fontFamily.startsWith("Geist,")) failures.push("clearing the custom font does not restore Geist");

    const row = document.querySelector(".context-menu-item");
    row.focus();
    await settle();
    const focusedRow = sample(".context-menu-item");
    if (!row.matches(":focus-visible") || String(focusedRow.rgba) !== String(DEFAULT_HOVER[theme]) ||
        focusedRow.outline[1] !== "none") failures.push("keyboard menu row does not use fill-only focus");
    row.blur();
    await settle();
  }
  if (custom) {
    for (const [id, [, token, channel = "bg"]] of Object.entries(surfaces)) {
      if (channel === "pinned") continue;
      const effectiveToken = id === "composer" && theme === "light" ? "--ds-bg-composer" : token;
      const measured = channel === "ink" ? values[id].inkRgba : values[id].rgba;
      if (String(measured) !== String(rgba(customColors[effectiveToken]))) failures.push(`${id} ignores ${token}`);
    }
    for (const id of ["pluginFocus", "capabilityFocus"]) {
      if (String(values[id].rgba) !== String(rgba(customColors["--ds-field-inset-focus-bg"]))) failures.push(`${id} ignores focus token`);
    }
  }
  if (!custom) {
    for (const [id, value] of Object.entries(values)) {
      if (String(value.rgba) !== String(DEFAULT_RGBA[theme][id])) failures.push(`${id} changed built-in paint`);
      if (value.shadow !== (DEFAULT_SHADOWS[theme][id] ?? "none")) failures.push(`${id} changed built-in shadow`);
    }
  }
  return { ok: failures.length === 0, theme, custom, values, failures,
    elevatedToken: getComputedStyle(document.documentElement).getPropertyValue("--ds-bg-elevated-primary").trim(),
    elevatedRgba: rgba(getComputedStyle(document.documentElement).getPropertyValue("--ds-bg-elevated-primary").trim()) };
};

// D624 replaced the opaque dock band with a mask on the transcript scrollport,
// so this mode asserts the occlusion regression from both ends and needs
// neither the theme-surface table nor the keyboard-focus checks: the dock must
// paint nothing, and `.thread-scroll` must fade its content out across the
// reserve `.thread-content` holds below the Composer's measured height.
globalThis.themeDockMaskProbe = async (theme, custom) => {
  const failures = [];
  const root = document.documentElement;
  const dock = sample(".composer-dock-docked");
  if (dock.rgba[3] !== 0) failures.push("dock paints a backing band again");
  const scroller = document.querySelector(".thread-scroll");
  const previous = root.style.getPropertyValue("--composer-dock-height");
  const masks = [];
  for (const height of [120, 200]) {
    root.style.setProperty("--composer-dock-height", `${height}px`);
    await settle();
    const style = getComputedStyle(scroller);
    const image = style.maskImage !== "none" ? style.maskImage : style.webkitMaskImage;
    // Stop positions are authored as `calc(100% - <height>px - 24px)`; read how
    // far each one sits above the scrollport's bottom edge.
    const offsets = [...image.matchAll(/calc\(100%((?:\s*[+-]\s*[\d.]+px)+)\)/g)].map((match) =>
      -[...match[1].matchAll(/([+-])\s*([\d.]+)px/g)].reduce(
        (total, [, sign, value]) => total + (sign === "-" ? -1 : 1) * Number(value),
        0,
      ),
    );
    masks.push({ height, image, offsets });
    if (offsets.length !== 2) failures.push(`transcript mask is not a two-stop fade at ${height}px: ${image}`);
    // CCD transcript edge: a 24px fade that ends at the composer's top edge.
    else if (String(offsets) !== String([height + 24, height]))
      failures.push(`transcript mask ignores --composer-dock-height at ${height}px: ${offsets}`);
  }
  if (previous) root.style.setProperty("--composer-dock-height", previous);
  else root.style.removeProperty("--composer-dock-height");
  return { ok: failures.length === 0, theme, custom, dock, masks, failures };
};
