/** Real CSS cascade probe; fixture classes use the built app's complete stylesheet. */
// Built-in sRGB paint; the settings rail shares the sidebar's opaque fallback.
const DEFAULT_RGBA = {
  light: {
    rail: [245, 244, 240, 255],
    search: [255, 255, 255, 255],
    active: [26, 26, 26, 20],
    knob: [255, 255, 255, 255],
    composer: [255, 255, 255, 255],
    pluginSearch: [239, 238, 233, 255],
    capabilitySearch: [239, 238, 233, 255],
    scrim: [0, 0, 0, 89],
    modalVeil: [0, 0, 0, 89],
    toolRow: [28, 28, 28, 9],
    toolRowPlain: [28, 28, 28, 9],
    toolRowError: [28, 28, 28, 9],
    codeHead: [28, 28, 28, 9],
    mermaidCanvas: [255, 255, 255, 255],
    thinkingCode: [239, 238, 233, 255],
    sendDisabled: [30, 30, 30, 51],
    kbd: [26, 26, 26, 20],
    asktoolCard: [255, 255, 255, 255],
    asktoolOption: [26, 26, 26, 20],
    dockMask: [0, 0, 0, 0],
    pluginFocus: [255, 255, 255, 255],
    capabilityFocus: [255, 255, 255, 255],
  },
  dark: {
    rail: [27, 27, 25, 255],
    search: [43, 43, 40, 255],
    active: [244, 244, 233, 23],
    knob: [31, 30, 28, 255],
    composer: [43, 43, 40, 255],
    pluginSearch: [38, 38, 36, 255],
    capabilitySearch: [38, 38, 36, 255],
    scrim: [0, 0, 0, 140],
    modalVeil: [0, 0, 0, 140],
    toolRow: [227, 227, 227, 9],
    toolRowPlain: [0, 0, 0, 0],
    toolRowError: [255, 99, 99, 18],
    codeHead: [227, 227, 227, 9],
    mermaidCanvas: [43, 43, 41, 255],
    thinkingCode: [38, 38, 36, 255],
    sendDisabled: [240, 240, 235, 51],
    kbd: [244, 244, 233, 23],
    asktoolCard: [43, 43, 40, 255],
    asktoolOption: [244, 244, 233, 23],
    dockMask: [0, 0, 0, 0],
    pluginFocus: [43, 43, 40, 255],
    capabilityFocus: [43, 43, 40, 255],
  },
};
const DEFAULT_SHADOWS = {
  light: {
    knob: "rgba(0, 0, 0, 0.22) 0px 1px 2px 0px",
    composer: "color(srgb 0.121569 0.117647 0.109804 / 0.1) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0.04) 0px 4px 20px 0px",
    asktoolCard: "color(srgb 0.121569 0.117647 0.109804 / 0.1) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0.04) 0px 4px 20px 0px",
  },
  dark: {
    knob: "rgba(0, 0, 0, 0.16) 0px 1px 2px 0px",
    composer: "color(srgb 0.941176 0.937255 0.917647 / 0.11) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0.35) 0px 4px 20px 0px",
    asktoolCard: "color(srgb 0.941176 0.937255 0.917647 / 0.11) 0px 0px 0px 1px inset, rgba(0, 0, 0, 0.35) 0px 4px 20px 0px",
  },
};
/**
 * Surface entries are `[selector, token]` for a surface the token fills,
 * `[selector, token, "ink"]` when the token paints the element's text colour, or
 * `[selector, null, "pinned"]` for a surface whose built-in paint is pinned but
 * which is not token-driven: light uses the regular tool tile for all tool
 * output, while dark leaves the plain and error variants distinct.
 *
 * The batch migrated in issue #341 (prose ink, code-card chrome, scrims, tool
 * output, disabled send chip) is listed here so a contributed theme has to move
 * each one. Code uses paper surfaces with Shiki syntax ink.
 */
const surfaces = {
  rail: [".settings-nav", "--ds-settings-rail-bg"],
  search: [".settings-search", "--ds-settings-field-bg"],
  active: [".settings-nav-item.active", "--ds-settings-nav-active"],
  knob: [".settings-toggle-thumb", "--ds-switch-knob-on"],
  composer: [".composer-shell", "--ds-bg-elevated-primary"],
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
  "--ds-focus": "#ffe89b",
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
    if (!document.querySelector(target).matches(":focus-visible")) failures.push(`${id} did not receive keyboard focus`);
    const ring = getComputedStyle(document.querySelector(selector));
    const ringToken = getComputedStyle(document.documentElement).getPropertyValue("--ds-focus");
    if (
      ring.outlineWidth !== "2px" || ring.outlineStyle !== "solid" ||
      ring.outlineOffset !== "2px" || String(rgba(ring.outlineColor)) !== String(rgba(ringToken))
    ) failures.push(`${id} does not show the shared focus outline`);
    values[id] = sample(selector);
    document.activeElement.blur();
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
    // Stop positions are authored as `calc(100% - <height>px - 16px)`; read how
    // far each one sits above the scrollport's bottom edge.
    const offsets = [...image.matchAll(/calc\(100%((?:\s*[+-]\s*[\d.]+px)+)\)/g)].map((match) =>
      -[...match[1].matchAll(/([+-])\s*([\d.]+)px/g)].reduce(
        (total, [, sign, value]) => total + (sign === "-" ? -1 : 1) * Number(value),
        0,
      ),
    );
    masks.push({ height, image, offsets });
    if (offsets.length !== 2) failures.push(`transcript mask is not a two-stop fade at ${height}px: ${image}`);
    else if (String(offsets) !== String([height + 16, height - 2]))
      failures.push(`transcript mask ignores --composer-dock-height at ${height}px: ${offsets}`);
  }
  if (previous) root.style.setProperty("--composer-dock-height", previous);
  else root.style.removeProperty("--composer-dock-height");
  return { ok: failures.length === 0, theme, custom, dock, masks, failures };
};
