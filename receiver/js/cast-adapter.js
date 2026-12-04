import { CAST_USER_AGENT_TOKEN, NAMESPACE } from './config.js';

/** @returns {boolean} true on a Cast device with the CAF receiver SDK loaded */
export function isCastEnvironment(globalScope = globalThis) {
  const ua = globalScope.navigator ? globalScope.navigator.userAgent : '';
  const cast = /** @type {any} */ (globalScope).cast;
  return ua.indexOf(CAST_USER_AGENT_TOKEN) !== -1 && Boolean(cast && cast.framework && cast.framework.CastReceiverContext);
}

/**
 * Wires the Cast Application Framework to the app: custom-namespace messages and the
 * session lifecycle. The receiver never plays media, so the idle timeout is disabled or the
 * platform would close the page after a few minutes.
 *
 * @param {import('./app.js').ReceiverApp} app
 */
export function startCastReceiver(app) {
  const cast = /** @type {any} */ (globalThis).cast;
  const context = cast.framework.CastReceiverContext.getInstance();
  const EventType = cast.framework.system.EventType;

  context.addCustomMessageListener(NAMESPACE, (event) => app.handleMessage(event.data));

  context.addEventListener(EventType.READY, () => app.onReady());
  context.addEventListener(EventType.SENDER_CONNECTED, (event) => app.onSenderConnected(event.senderId));
  context.addEventListener(EventType.SENDER_DISCONNECTED, (event) => app.onSenderDisconnected(event.senderId));
  context.addEventListener(EventType.ERROR, (event) => app.onError(event.data || event));
  context.addEventListener(EventType.SHUTDOWN, () => console.log('[SofaQuiz] shutdown'));

  const options = new cast.framework.CastReceiverOptions();
  options.disableIdleTimeout = true;
  options.customNamespaces = { [NAMESPACE]: cast.framework.system.MessageType.JSON };
  context.start(options);
}
