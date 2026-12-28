import test from 'node:test';
import assert from 'node:assert/strict';
import { MIN_DAY, MAX_DAY, describe, fromGregorian, fromJalali, isJalaliLeap, parseDate, today } from '../tgcloud/lib/dates.js';
import { card, dayFromButton } from '../tgcloud/lib/card.js';

const both = (text) => describe(parseDate(text)).both;

test('known dates', () => {
  assert.equal(both('2026-12-23'), '2026-12-23 | 1405-10-02');
  assert.equal(both('1404-01-03'), '2025-03-23 | 1404-01-03');
  assert.equal(both('1403-12-30'), '2025-03-20 | 1403-12-30');
  assert.equal(describe(parseDate('2026-12-28')).weekday, 'Monday');
});

test('leap years', () => {
  const leaps = [];
  for (let y = 1370; y <= 1412; y += 1) if (isJalaliLeap(y)) leaps.push(y);
  assert.deepEqual(leaps, [1370, 1375, 1379, 1383, 1387, 1391, 1395, 1399, 1403, 1408, 1412]);
  assert.equal(parseDate('1404-12-30'), null);
});

test('every day in range matches the built-in Persian calendar and converts back', () => {
  const persian = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {
    timeZone: 'UTC', year: 'numeric', month: 'numeric', day: 'numeric',
  });
  const off = [];
  for (let day = MIN_DAY; day <= MAX_DAY; day += 1) {
    const { gregorian, jalali } = describe(day);
    assert.equal(fromGregorian(...gregorian.split('-').map(Number)), day);
    assert.equal(fromJalali(...jalali.split('-').map(Number)), day);
    const p = Object.fromEntries(persian.formatToParts(day * 86400000).map((x) => [x.type, x.value]));
    const expected = `${p.year}-${p.month.padStart(2, '0')}-${p.day.padStart(2, '0')}`;
    if (expected !== jalali) off.push(`${gregorian} ${jalali} ${expected}`);
  }
  assert.deepEqual(off.slice(0, 5), [], `${off.length} days differ`);
});

test('reads typed dates', () => {
  assert.equal(both('۱۴۰۵/۱۰/۰۲'), '2026-12-23 | 1405-10-02');
  assert.equal(both('v2.1 2026-12-23 | 1405-10-02'), '2026-12-23 | 1405-10-02');
  assert.equal(both('1405.10.2'), '2026-12-23 | 1405-10-02');
  for (const bad of ['', undefined, 'hello', '2026-02-30', '1405-13-01', '1405-07-31', '1899-12-31', '2101-01-01', '12026-12-23']) {
    assert.equal(parseDate(bad), null, String(bad));
  }
});

test('today changes at midnight in Tehran', () => {
  assert.equal(describe(today(Date.UTC(2026, 11, 28, 20, 29))).gregorian, '2026-12-28');
  assert.equal(describe(today(Date.UTC(2026, 11, 28, 20, 30))).gregorian, '2026-12-29');
});

test('buttons', () => {
  const day = parseDate('2026-12-23');
  const [[all], [g, j], [prev, now, next]] = card(day).reply_markup.inline_keyboard;
  assert.equal(all.copy_text.text, '2026-12-23 | 1405-10-02');
  assert.equal(g.copy_text.text, '2026-12-23');
  assert.equal(j.copy_text.text, '1405-10-02');
  assert.equal(dayFromButton(prev.callback_data, 0), day - 1);
  assert.equal(dayFromButton(next.callback_data, 0), day + 1);
  assert.equal(dayFromButton(now.callback_data, 42), 42);
  for (const bad of [undefined, '', 'day:', 'day:999999', 'x']) assert.equal(dayFromButton(bad, 0), null);
});
