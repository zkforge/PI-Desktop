# ADR 0347: Adopt the CCD visual foundation

- Status: Accepted for local implementation
- Date: 2026-12-02
- Amends: [ADR 0298](0298-remove-bundled-fonts.md) on bundling the default face
- Related: [UI design system](../spec/04-ux/07-ui-design-system.md), [ADR 0083](0083-custom-global-ui-font.md)

## Context

The working-copy owner requested a local CCD-aligned restyle. PI-Desktop's
built-in visual tokens currently describe a Codex-aligned foundation. The
owner's MIT-licensed theme provides the design measurements for the new
foundation, together with the OFL-licensed Geist face.

## Decision

Adopt the CCD-derived palette, type scale, radii, elevation and shared
interaction states in the built-in renderer themes. Keep the existing semantic
token names and theme hooks. Give selection, focus and progress a dedicated
blue token and keep the existing action accent neutral. Bundle Geist as WOFF2
with its license. The saved global UI font stack continues to override the
default through the same Appearance setting.

## Consequences

Existing components consume the updated values in light and dark themes.
Shared controls and overlays use the new surface rules. Follow-on phases own
structural changes to the sidebar, composer, conversation header, transcript
and right panel. Plugin-provided backgrounds and native appearance settings
retain their existing entry points.

## Alternatives

Maintaining a parallel theme would leave shared type, motion, and control
geometry split across stylesheets. Updating the built-in foundation keeps one
default renderer contract.
