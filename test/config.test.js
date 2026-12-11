import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';
import { monthKey, nextMonthKey, parseCalendar, pricesAt } from '../src/calendar.js';

test('normalizeConfig returns an empty calendar by default', () => {
  const config = normalizeConfig();
  assert.equal(config.price_calendar, DEFAULT_CONFIG.price_calendar);
  assert.equal(config.prices.size, 0);
  assert.deepEqual(config.calendarErrors, []);
});

test('parseCalendar reads semicolons, new lines and decimal commas', () => {
  const { prices, errors } = parseCalendar('2026-01=0.15;2026-02 = 0,14\n2026-03:0.13;');
  assert.deepEqual(
    [...prices],
    [
      ['2026-01', 0.15],
      ['2026-02', 0.14],
      ['2026-03', 0.13],
    ],
  );
  assert.deepEqual(errors, []);
});

test('parseCalendar reports the invalid entries and keeps the valid ones', () => {
  const { prices, errors } = parseCalendar('2026-13=0.1;abc;2026-04=0.2;2026-04=0.3');
  assert.deepEqual(errors, ['2026-13=0.1', 'abc']);
  assert.equal(prices.get('2026-04'), 0.3, 'the last entry of a month wins');
});

test('normalizeConfig keeps the parse result next to the text', () => {
  const config = normalizeConfig({ price_calendar: '2026-01=0.15;oops' });
  assert.equal(config.prices.get('2026-01'), 0.15);
  assert.deepEqual(config.calendarErrors, ['oops']);
});

test('month keys roll over the year', () => {
  assert.equal(monthKey(new Date(2026, 11, 31)), '2026-12');
  assert.equal(nextMonthKey(new Date(2026, 11, 31)), '2027-01');
});

test('pricesAt returns null for a month missing from the calendar', () => {
  const { prices } = parseCalendar('2026-12=0.2');
  assert.deepEqual(pricesAt(prices, new Date(2026, 11, 10)), {
    month: '2026-12',
    price: 0.2,
    nextMonth: '2027-01',
    nextPrice: null,
  });
});
