import { test } from 'node:test';
import assert from 'node:assert/strict';
import { localInputToISO, isoToLocalInput, parseISOField } from './datetime';

// The admin's browser is two hours ahead of UTC (like the store owner's).
process.env.TZ = 'Africa/Cairo';

test('a time typed in the browser is stored as that moment in UTC', () => {
  assert.equal(localInputToISO('2026-12-01T07:07'), '2026-12-01T05:07:00.000Z');
});

test('an empty date box stays empty', () => {
  assert.equal(localInputToISO(''), '');
});

test('a stored UTC time is shown back in the browser time', () => {
  assert.equal(isoToLocalInput('2026-12-01T05:07:00.000Z'), '2026-12-01T07:07');
});

test('round trip keeps the same moment', () => {
  assert.equal(localInputToISO(isoToLocalInput('2026-06-15T21:30:00.000Z')), '2026-06-15T21:30:00.000Z');
});

test('the server refuses a time without a timezone instead of guessing', () => {
  assert.equal(parseISOField('2026-12-01T07:07'), undefined);
});

test('the server accepts a full UTC time', () => {
  assert.equal(parseISOField('2026-12-01T05:07:00.000Z'), '2026-12-01T05:07:00.000Z');
});

test('the server treats an empty value as no date', () => {
  assert.equal(parseISOField(''), null);
});
