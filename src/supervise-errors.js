/**
 * Why a supervise request failed, read from the error it threw.
 *
 * Kept out of index.js so it can be tested without starting the server.
 */

/** RingCentral no longer has the session: the call is over. */
export function isTerminalSessionError(err) {
  const message = err?.message || '';
  return message.includes('CMN-102') || message.includes('sessionId] is not found') || message.includes('failed (404)');
}

/**
 * The call ended before the bridge could start listening: hung up before it
 * was answered, a wrong number, or ended while supervision was still being
 * retried. There was nothing to transcribe and nothing is broken, so the CRM
 * is answered 410 rather than 500 and no alert is raised (1 Dec 2026: every
 * "start call transcript failed" alert that day was a call nobody answered).
 */
export function callEndedBeforeListening(err) {
  const message = err?.message || '';
  return isTerminalSessionError(err) || message.includes('Supervision stopped locally') || message.includes('no longer supervisable');
}
