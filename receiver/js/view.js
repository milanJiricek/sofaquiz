/**
 * Renders the static DOM of index.html. Holds the last rendered screen so it can re-render
 * itself in another language without the controller having to remember what is on screen.
 */
export class ReceiverView {
  /**
   * @param {Document} document
   * @param {import('./i18n.js').I18n} i18n
   * @param {(text: string) => (SVGElement | null)} renderQr  returns an <svg> for the text, or null
   */
  constructor(document, i18n, renderQr) {
    this._i18n = i18n;
    this._renderQr = renderQr;
    this._el = {
      status: byId(document, 'status'),
      stage: byId(document, 'stage'),
      lobby: byId(document, 'lobby'),
      qr: byId(document, 'qr'),
      codeLabel: byId(document, 'code-label'),
      code: byId(document, 'code'),
      messageText: byId(document, 'message-text'),
      debug: byId(document, 'debug'),
    };
    this._document = document;

    /** @type {{ key: string, tone: string }} */
    this._status = { key: 'status.starting', tone: 'idle' };
    /** @type {{ kind: 'hint', key: string } | { kind: 'text', text: string } | { kind: 'lobby', code: string, joinUrl: string | null }} */
    this._screen = { kind: 'hint', key: 'hint.join' };

    i18n.onChange((language) => {
      document.documentElement.lang = language;
      this.render();
    });
    this.render();
  }

  /**
   * @param {string} key   translation key, e.g. "status.connected"
   * @param {'idle' | 'connected' | 'error'} [tone]
   */
  setStatus(key, tone = 'idle') {
    this._status = { key, tone };
    this._renderStatus();
  }

  /** Translated hint in the middle of the screen. */
  showHint(key, params) {
    this._screen = { kind: 'hint', key, params };
    this.render();
  }

  /** Free text from the sender, shown as is. */
  showText(text) {
    this._screen = { kind: 'text', text };
    this.render();
  }

  /** @param {{ code: string, joinUrl: string | null }} lobby */
  showLobby(lobby) {
    this._screen = { kind: 'lobby', code: lobby.code, joinUrl: lobby.joinUrl };
    this.render();
  }

  /** Last event in the footer; the same line goes to the console for remote debugging. */
  log(line, data) {
    const text = data === undefined ? line : `${line} ${safeStringify(data)}`;
    console.log('[SofaQuiz]', text);
    this._el.debug.textContent = text;
  }

  render() {
    this._renderStatus();
    const screen = this._screen;
    const isLobby = screen.kind === 'lobby';

    this._el.stage.dataset.screen = screen.kind;
    this._el.lobby.hidden = !isLobby;

    if (isLobby) {
      this._el.codeLabel.textContent = this._i18n.t('lobby.code');
      this._el.code.textContent = screen.code;
      this._renderQrCode(screen.joinUrl);
    } else if (screen.kind === 'text') {
      this._el.messageText.textContent = screen.text;
    } else {
      this._el.messageText.textContent = this._i18n.t(screen.key, screen.params);
    }
  }

  _renderStatus() {
    this._el.status.textContent = this._i18n.t(this._status.key);
    this._el.status.dataset.tone = this._status.tone;
  }

  _renderQrCode(joinUrl) {
    const svg = joinUrl ? this._renderQr(joinUrl) : null;
    this._el.qr.replaceChildren();
    if (svg) {
      this._el.qr.appendChild(svg);
    }
    this._el.qr.hidden = !svg;
  }
}

function byId(document, id) {
  const element = document.getElementById(id);
  if (!element) {
    throw new Error(`Missing element #${id}`);
  }
  return element;
}

function safeStringify(value) {
  try {
    return JSON.stringify(value);
  } catch (_) {
    return String(value);
  }
}
