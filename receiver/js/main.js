import { ReceiverApp } from './app.js';
import { isCastEnvironment, startCastReceiver } from './cast-adapter.js';
import { I18n } from './i18n.js';
import { renderQrSvg } from './qr.js';
import { readStandaloneParams } from './standalone-adapter.js';
import { ReceiverView } from './view.js';

/** Composition root: builds the pieces and picks the transport for this environment. */
function main() {
  const i18n = new I18n();
  const view = new ReceiverView(document, i18n, renderQrSvg);
  const app = new ReceiverApp(view, i18n);

  if (isCastEnvironment()) {
    try {
      startCastReceiver(app);
      return;
    } catch (error) {
      console.error('[SofaQuiz] Cast receiver failed to start', error);
      app.onStandalone(error && error.message ? error.message : String(error), readStandaloneParams(location.hash));
      return;
    }
  }

  app.onStandalone('not a Cast device', readStandaloneParams(location.hash));
  window.addEventListener('hashchange', () => app.onStandalone('hash changed', readStandaloneParams(location.hash)));
}

main();
