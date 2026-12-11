// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user in Gladys from the
// `config_schema` of `gladys-assistant-integration.json`. The SDK fetches it
// (`gladys.getConfig()`) and notifies every change (`gladys.onConfigUpdated()`).
// -----------------------------------------------------------------------------

import { parseCalendar } from './calendar.js';

// Defaults: they MUST stay consistent with the `default` values declared in the
// `config_schema` of the manifest.
export const DEFAULT_CONFIG = {
  price_calendar: '',
};

/**
 * Merge the user config with the defaults, and parse the price calendar.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  const price_calendar = String(raw.price_calendar ?? DEFAULT_CONFIG.price_calendar);
  const { prices, errors } = parseCalendar(price_calendar);
  return { ...DEFAULT_CONFIG, ...raw, price_calendar, prices, calendarErrors: errors };
}
