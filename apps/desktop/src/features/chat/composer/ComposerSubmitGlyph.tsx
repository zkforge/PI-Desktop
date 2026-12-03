/** Generic return and stop glyphs; button semantics belong to the toolbar. */
export function ComposerSubmitGlyph({ stop = false }: { stop?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-composer-glyph={stop ? "stop" : "send"}>
      {stop ? <><circle cx="8" cy="8" r="6" /><rect x="5.5" y="5.5" width="5" height="5" rx=".5" fill="currentColor" stroke="none" /></> : <path d="M13 3.5v5a2 2 0 0 1-2 2H3m3-3-3 3 3 3" />}
    </svg>
  );
}
