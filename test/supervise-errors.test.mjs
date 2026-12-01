import assert from 'node:assert/strict';
import { test } from 'node:test';

import { callEndedBeforeListening, isTerminalSessionError } from '../src/supervise-errors.js';

// The messages below are the ones the bridge sent the CRM on 1 Dec 2026.
const notFound = new Error(
  'RC API POST /restapi/v1.0/account/~/telephony/sessions/s-a03242106c5f8z1a23227d27bzf438a20000/supervise failed (404): {\n "errors" : [\n {\n "errorCode" : "CMN-102",\n "message" : "Resource for parameter [sessionId] is not found"\n }\n ]\n}',
);
const stoppedLocally = new Error('Supervision stopped locally for session=s-a03242106c5f8z1a23204dd86zddf6240000');
const noLongerSupervisable = new Error(
  'RingCentral party is no longer supervisable session=s-1 party=p-1 status=Disconnected',
);

test('a session RingCentral no longer has is a call that ended', () => {
  assert.equal(isTerminalSessionError(notFound), true);
  assert.equal(callEndedBeforeListening(notFound), true);
});

test('a call that ended while supervision was being retried is a call that ended', () => {
  assert.equal(callEndedBeforeListening(stoppedLocally), true);
  assert.equal(callEndedBeforeListening(noLongerSupervisable), true);
});

test('a real fault is not mistaken for a call that ended', () => {
  for (const err of [
    new Error('RC API POST /restapi/v1.0/account/~/telephony/sessions/s-1/supervise failed (401): token expired'),
    new Error('RC API POST /restapi/v1.0/account/~/telephony/sessions/s-1/supervise failed (500): internal'),
    new Error("TAS-119 Can't reach deviceId"),
    new Error('Supervision retry exhausted for session=s-1'),
    new Error('fetch failed'),
  ]) {
    assert.equal(callEndedBeforeListening(err), false, err.message);
  }
  assert.equal(callEndedBeforeListening(undefined), false);
});
