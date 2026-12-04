/**
 * QR rendering over the `qrcode-generator` global loaded in index.html. Isolated here so the
 * view does not depend on a global and the library can be swapped in one place.
 */

/**
 * @param {string} text
 * @returns {SVGElement | null} null when the library is unavailable or the text does not fit
 */
export function renderQrSvg(text) {
  const factory = /** @type {any} */ (globalThis).qrcode;
  if (typeof factory !== 'function') {
    return null;
  }
  try {
    const qr = factory(0, 'M'); // type 0 = smallest version that fits, error correction M
    qr.addData(text);
    qr.make();
    const markup = qr.createSvgTag({ cellSize: 8, margin: 0, scalable: true });
    const template = document.createElement('template');
    template.innerHTML = markup.trim();
    const svg = template.content.firstElementChild;
    return svg instanceof SVGElement ? svg : null;
  } catch (error) {
    console.warn('[SofaQuiz] QR rendering failed', error);
    return null;
  }
}
