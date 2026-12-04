/**
 * Message protocol between the phone (sender) and this page, on the custom namespace.
 *
 * Every message is a JSON object with a `type` and an optional `lang` ("en" | "cs") that
 * switches the UI language. The sender side lives in `TvMessageDto` in the app.
 *
 *   { type: "lobby", code: "ABC123", joinUrl: "https://…", lang: "cs" }   game code + QR
 *   { type: "text",  text: "…", lang: "en" }                               plain text
 *   { type: "lang",  lang: "en" }                                          only switch language
 *
 * `parseMessage` validates the raw payload and returns a normalized message so the rest of
 * the page never touches untrusted shapes.
 */

export const MessageType = Object.freeze({
  LOBBY: 'lobby',
  TEXT: 'text',
  LANG: 'lang',
});

/**
 * @typedef {{ type: 'lobby', code: string, joinUrl: string | null, lang: string | null }} LobbyMessage
 * @typedef {{ type: 'text', text: string, lang: string | null }} TextMessage
 * @typedef {{ type: 'lang', lang: string | null }} LangMessage
 * @typedef {LobbyMessage | TextMessage | LangMessage} Message
 * @typedef {{ ok: true, message: Message } | { ok: false, error: string, raw: unknown }} ParseResult
 */

/**
 * @param {unknown} raw  the decoded JSON payload from the sender
 * @returns {ParseResult}
 */
export function parseMessage(raw) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) {
    return failure('message is not an object', raw);
  }
  const data = /** @type {Record<string, unknown>} */ (raw);
  const lang = optionalString(data.lang);

  switch (data.type) {
    case MessageType.LOBBY: {
      const code = optionalString(data.code);
      if (!code) {
        return failure('lobby message without a code', raw);
      }
      return success({ type: MessageType.LOBBY, code, joinUrl: optionalString(data.joinUrl), lang });
    }
    case MessageType.TEXT: {
      const text = optionalString(data.text);
      if (text === null) {
        return failure('text message without text', raw);
      }
      return success({ type: MessageType.TEXT, text, lang });
    }
    case MessageType.LANG:
      return success({ type: MessageType.LANG, lang });
    default:
      return failure(`unknown message type "${String(data.type)}"`, raw);
  }
}

/** @returns {string | null} the trimmed string, or null when absent or not a string */
function optionalString(value) {
  return typeof value === 'string' ? value.trim() : null;
}

function success(message) {
  return { ok: true, message };
}

function failure(error, raw) {
  return { ok: false, error, raw };
}
