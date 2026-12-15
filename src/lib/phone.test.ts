import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cleanPhone, saudiMobile } from './phone';

test('Saudi numbers come out the same however they are typed', () => {
  for (const typed of ['0500000000', '500000000', '050 000 0000', '٠٥٠٠٠٠٠٠٠٠', '966500000000', '+966500000000', '00966500000000', '+966 0500000000']) {
    assert.equal(saudiMobile(typed), '+966500000000', typed);
  }
});

test('other numbers are refused', () => {
  for (const typed of ['', '   ', '01021825555', '+201021825555', '0112345678', '05000', '05000000001']) {
    assert.equal(saudiMobile(typed), null, typed);
  }
});

test('numbers saved with the extra zero are repaired', () => {
  assert.equal(cleanPhone('+966 0500000000'), '+966500000000');
  assert.equal(cleanPhone('+966 500000000'), '+966500000000');
  assert.equal(cleanPhone('0500000000'), '0500000000');
  assert.equal(cleanPhone(''), '');
});
