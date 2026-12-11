// -----------------------------------------------------------------------------
// Device: the Wekiwi monthly price calendar.
//
// Two read-only sensors: the kWh price of the current month and of the next
// one. Gladys polls the device once a minute; the values only change at the
// turn of a month, so the poll is cheap (no network, a Map lookup) and the
// month change is seen within a minute. On that change the `price_changed`
// scene trigger fires.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { pricesAt } from '../calendar.js';

const DEVICE_TYPE = 'price-calendar';
const logger = createLogger({ name: DEVICE_TYPE });

// One calendar per contract: the id is stable, never a label.
const PLATFORM_DEVICE_ID = 'monthly-indexed';

const FEATURE = { PRICE: 'price', NEXT_PRICE: 'next-price' };

// Trigger key, as declared in the manifest `scene_triggers` field.
export const PRICE_CHANGED_TRIGGER = 'price_changed';

// Last price seen by the poll, to detect a change. Memory only: the first
// poll after a start fires nothing.
let lastPrice;

/** Forget the last price seen (tests). */
export function resetLastPrice() {
  lastPrice = undefined;
}

function priceFeature(ids, key, name) {
  return {
    name,
    external_id: ids.feature(key),
    category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
    type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
    unit: DEVICE_FEATURE_UNITS.EURO,
    min: 0,
    max: 10,
    read_only: true,
    has_feedback: false,
    keep_history: true,
  };
}

export const priceCalendar = {
  key: DEVICE_TYPE,

  sceneTriggers: [PRICE_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  featureIds(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return { price: ids.feature(FEATURE.PRICE), nextPrice: ids.feature(FEATURE.NEXT_PRICE) };
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Wekiwi monthly price (€/kWh)',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: [
        priceFeature(ids, FEATURE.PRICE, 'Current month price'),
        priceFeature(ids, FEATURE.NEXT_PRICE, 'Next month price'),
      ],
    };
  },

  // Manifest `actions`: the button of the Configuration screen.
  actions: {
    async check_calendar(gladys, { config }) {
      const { prices, calendarErrors } = config;
      if (calendarErrors.length > 0) {
        throw new Error(`Invalid entries: ${calendarErrors.join(' ; ')}`);
      }
      if (prices.size === 0) {
        return {
          en: 'The calendar is empty: add one YYYY-MM=price entry per month.',
          fr: 'Le calendrier est vide : ajoutez une entrée AAAA-MM=prix par mois.',
          de: 'Der Kalender ist leer: Fügen Sie pro Monat einen Eintrag JJJJ-MM=Preis hinzu.',
          es: 'El calendario está vacío: añada una entrada AAAA-MM=precio por mes.',
        };
      }
      const { month, price } = pricesAt(prices, new Date());
      const shown = price === null ? '–' : price;
      return {
        en: `${prices.size} month(s) read. ${month}: ${shown} €/kWh.`,
        fr: `${prices.size} mois lu(s). ${month} : ${shown} €/kWh.`,
        de: `${prices.size} Monat(e) gelesen. ${month}: ${shown} €/kWh.`,
        es: `${prices.size} mes(es) leído(s). ${month}: ${shown} €/kWh.`,
      };
    },
  },

  /**
   * Publish the prices of the current and next months. Months missing from the
   * calendar publish nothing (a stale value would be worse than none).
   * @returns {Promise<{ month: string, price: number|null, nextPrice: number|null }>}
   */
  async publish(gladys, config, now = new Date()) {
    const at = pricesAt(config.prices, now);
    const ids = priceCalendar.featureIds(gladys);
    const states = [];
    if (at.price !== null) {
      states.push({ device_feature_external_id: ids.price, state: at.price });
    }
    if (at.nextPrice !== null) {
      states.push({ device_feature_external_id: ids.nextPrice, state: at.nextPrice });
    }
    if (states.length > 0) {
      await gladys.publishStates(states);
    }
    return at;
  },

  async onPoll(gladys, config, now = new Date()) {
    const at = await priceCalendar.publish(gladys, config, now);
    if (at.price === null) {
      logger.warn(`No price for ${at.month} in the calendar`);
      return;
    }
    const previous = lastPrice;
    lastPrice = at.price;
    if (previous === undefined || previous === at.price) {
      return;
    }
    logger.info(`Price changed: ${previous} -> ${at.price} (${at.month})`);
    await gladys.publishSceneEvent(PRICE_CHANGED_TRIGGER, {
      direction: at.price > previous ? 'increase' : 'decrease',
      price: at.price,
      previous_price: previous,
      month: at.month,
    });
  },
};
