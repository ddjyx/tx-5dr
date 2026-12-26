import { test } from 'node:test';
import assert from 'node:assert/strict';
import { isFT8FreeText } from '../src/parser/ft8-free-text';

test('recognizes short FT8 greetings and free text containing a callsign', () => {
  for (const message of [
    'HELLO WORLD', 'TNX QSO 73', 'HAPPY NEW YR', 'MERRY XMAS', 'GOOD LUCK',
    'PSE QSY', 'UR 599', 'TEST 123', 'BA1ABC TNX', '73 DE BA1ABC', 'QSL?', 'I LOVE YOU',
    'GOOD DX', 'tnx73', 'HNY2026', '73', 'ABCDEFGHIJKLM', 'A+B-C.D/E?',
  ]) {
    assert.equal(isFT8FreeText({ message }, 'smart'), true, message);
  }
});

test('excludes protocol traffic, partial decodes, ambiguous tokens and invalid text', () => {
  for (const message of [
    'CQ K1ABC', 'CQ DX K1ABC', 'CQ 999999', 'CQ ABCDEFG', 'K1A W2B 73', 'K1A W2B R-08',
    'K1A W2B RR73', 'K1A W2B -12', 'K1ABC W2XYZ', 'K1A W2B FN42', 'BA1ABC/P',
    'X7K9M2P', 'K1ABC', '... K1ABC', '<...> K1A 73', 'TNX ...', 'ABCDEFGHIJKLMN',
    'HELLO!', 'HELLO\tWORLD', ' ', '123456789',
  ]) {
    assert.equal(isFT8FreeText({ message }, 'smart'), false, message);
  }
});

test('explicit protocol metadata resolves otherwise ambiguous short messages', () => {
  const frame = { message: 'CQ K1ABC', isFreeText: true };
  assert.equal(isFT8FreeText(frame, 'smart'), true);
  assert.equal(isFT8FreeText(frame, 'regex'), false);
  assert.equal(isFT8FreeText({ message: 'TNX73' }, 'protocol'), false);
  assert.equal(isFT8FreeText({ message: 'TNX73', isFreeText: false }, 'smart'), false);
});
