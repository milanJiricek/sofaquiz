import { DEFAULT_LANGUAGE } from './config.js';

const STRINGS = {
  en: {
    'status.starting': 'Starting…',
    'status.waiting': 'Waiting for the phone',
    'status.connected': 'Phone connected',
    'status.disconnected': 'Phone disconnected',
    'status.error': 'Error',
    'status.standalone': 'Outside Cast',
    'lobby.code': 'Game code',
    'hint.join': 'Join from your phone',
    'hint.standalone': 'Opened outside Google Cast',
    'hint.unknownMessage': 'Unknown message: {type}',
  },
  cs: {
    'status.starting': 'Startuji…',
    'status.waiting': 'Čekám na telefon',
    'status.connected': 'Telefon připojen',
    'status.disconnected': 'Telefon odpojen',
    'status.error': 'Chyba',
    'status.standalone': 'Mimo Cast',
    'lobby.code': 'Kód hry',
    'hint.join': 'Připojte se z telefonu',
    'hint.standalone': 'Otevřeno mimo Google Cast',
    'hint.unknownMessage': 'Neznámá zpráva: {type}',
  },
};

/**
 * Translations with a switchable language. The view re-renders on `onChange`, so a `lang`
 * field on any message from the phone is enough to switch the whole screen.
 */
export class I18n {
  /** @param {string} [language] */
  constructor(language = DEFAULT_LANGUAGE) {
    this._language = DEFAULT_LANGUAGE;
    this._listeners = new Set();
    this.setLanguage(language);
  }

  get language() {
    return this._language;
  }

  /**
   * Switches the language; unknown or malformed codes are ignored so a typo on the sender
   * never blanks the TV.
   * @param {unknown} code  ISO 639-1 code, e.g. "cs"; "cs-CZ" is accepted too.
   * @returns {boolean} whether the language changed
   */
  setLanguage(code) {
    const normalized = I18n.normalize(code);
    if (!normalized || normalized === this._language) {
      return false;
    }
    this._language = normalized;
    this._listeners.forEach((listener) => listener(normalized));
    return true;
  }

  /**
   * @param {string} key
   * @param {Record<string, string | number>} [params]  `{name}` placeholders
   */
  t(key, params = {}) {
    const table = STRINGS[this._language] || STRINGS[DEFAULT_LANGUAGE];
    const template = table[key] || STRINGS[DEFAULT_LANGUAGE][key] || key;
    return template.replace(/\{(\w+)\}/g, (_, name) => (name in params ? String(params[name]) : `{${name}}`));
  }

  /** @param {(language: string) => void} listener */
  onChange(listener) {
    this._listeners.add(listener);
    return () => this._listeners.delete(listener);
  }

  /** @returns {string | null} a supported language code or null */
  static normalize(code) {
    if (typeof code !== 'string') {
      return null;
    }
    const short = code.trim().toLowerCase().slice(0, 2);
    return Object.prototype.hasOwnProperty.call(STRINGS, short) ? short : null;
  }
}
