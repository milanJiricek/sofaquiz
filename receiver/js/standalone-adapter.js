/**
 * Fallback for a plain browser (desktop preview, smart-TV browser, screen mirroring).
 * The lobby is described in the URL hash so the same page works without a Cast session:
 *
 *   index.html#c=ABC123&j=https://sofaquiz.app/join/ABC123&l=cs
 *
 * @param {string} hash  `location.hash`, with or without the leading "#"
 * @returns {{ code: string | null, joinUrl: string | null, lang: string | null }}
 */
export function readStandaloneParams(hash) {
  const params = new URLSearchParams(hash.replace(/^#/, ''));
  const code = params.get('c');
  return {
    code: code ? code.trim().toUpperCase() : null,
    joinUrl: params.get('j'),
    lang: params.get('l'),
  };
}
