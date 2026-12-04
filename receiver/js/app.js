import { MessageType, parseMessage } from './protocol.js';

/**
 * The receiver's behaviour, independent of how messages arrive (Cast channel or URL hash):
 * takes raw payloads, validates them and drives the view and the language.
 */
export class ReceiverApp {
  /**
   * @param {import('./view.js').ReceiverView} view
   * @param {import('./i18n.js').I18n} i18n
   */
  constructor(view, i18n) {
    this._view = view;
    this._i18n = i18n;
  }

  /** @param {unknown} raw  decoded JSON from the sender */
  handleMessage(raw) {
    this._view.log('message', raw);
    const result = parseMessage(raw);
    if (!result.ok) {
      this._view.log(`rejected: ${result.error}`);
      const type = raw && typeof raw === 'object' ? /** @type {any} */ (raw).type : undefined;
      this._view.showHint('hint.unknownMessage', { type: type === undefined ? '?' : String(type) });
      return;
    }

    const message = result.message;
    if (message.lang) {
      this._i18n.setLanguage(message.lang);
    }
    switch (message.type) {
      case MessageType.LOBBY:
        this._view.showLobby({ code: message.code, joinUrl: message.joinUrl });
        break;
      case MessageType.TEXT:
        this._view.showText(message.text);
        break;
      case MessageType.LANG:
        break; // language already applied above
    }
  }

  // Connection lifecycle, reported by the transport adapter.

  onReady() {
    this._view.setStatus('status.waiting', 'connected');
    this._view.log('ready');
  }

  onSenderConnected(senderId) {
    this._view.setStatus('status.connected', 'connected');
    this._view.log('sender connected', senderId);
  }

  onSenderDisconnected(senderId) {
    this._view.setStatus('status.disconnected', 'error');
    this._view.log('sender disconnected', senderId);
  }

  onError(detail) {
    this._view.setStatus('status.error', 'error');
    this._view.log('error', detail);
  }

  /** Opened in a plain browser: no Cast session, state comes from the URL instead. */
  onStandalone(reason, params) {
    this._view.setStatus('status.standalone', 'idle');
    this._view.log('standalone', reason);
    if (params.lang) {
      this._i18n.setLanguage(params.lang);
    }
    if (params.code) {
      this._view.showLobby({ code: params.code, joinUrl: params.joinUrl });
    } else {
      this._view.showHint('hint.standalone');
    }
  }
}
