// -----------------------------------------------------------------------------
// Monthly price calendar.
//
// Wekiwi's "indexed" offer follows the wholesale market month by month: the
// kWh price of a month is published for that month. The user types the prices
// of their contract in the configuration, one `YYYY-MM=price` entry per month
// (euros per kWh, tax included or not, as on their invoice), separated by
// semicolons or new lines. A decimal comma is accepted: `2026-03=0,1523`.
// -----------------------------------------------------------------------------

const ENTRY_REGEX = /^(\d{4})-(0[1-9]|1[0-2])\s*[=:]\s*(\d+(?:[.,]\d+)?)$/;

/** Calendar key of a date: `YYYY-MM`, in the local time of the container. */
export function monthKey(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

/** Calendar key of the month following the one of `date`. */
export function nextMonthKey(date) {
  return monthKey(new Date(date.getFullYear(), date.getMonth() + 1, 1));
}

/**
 * Parse the text of the configuration.
 * @param {unknown} text
 * @returns {{ prices: Map<string, number>, errors: string[] }} the valid
 * entries (the last one wins for a repeated month) and the rejected ones
 */
export function parseCalendar(text) {
  const prices = new Map();
  const errors = [];
  for (const raw of String(text ?? '').split(/[;\n]+/)) {
    const entry = raw.trim();
    if (entry === '') {
      continue;
    }
    const match = ENTRY_REGEX.exec(entry);
    if (!match) {
      errors.push(entry);
      continue;
    }
    prices.set(`${match[1]}-${match[2]}`, Number(match[3].replace(',', '.')));
  }
  return { prices, errors };
}

/**
 * Price of the month of `date` and of the next one, `null` when the calendar
 * has no entry for it.
 */
export function pricesAt(prices, date) {
  const current = monthKey(date);
  const next = nextMonthKey(date);
  return {
    month: current,
    price: prices.get(current) ?? null,
    nextMonth: next,
    nextPrice: prices.get(next) ?? null,
  };
}
