// -----------------------------------------------------------------------------
// Dashboard widget: the Wekiwi prices at a glance. Declarative content (no
// HTML), see the SDK README. Check it with `validateWidgetContent` in the tests.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { priceCalendar } from './devices/priceCalendar.js';
import { pricesAt } from './calendar.js';

const logger = createLogger({ name: 'widgets' });

export const PRICE_STATUS_WIDGET = 'price_status';
const ACTIONS = { REFRESH: 'refresh' };

export const WIDGETS = {
  [PRICE_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${PRICE_STATUS_WIDGET}`);
      const ids = priceCalendar.featureIds(gladys);
      const { month, price } = pricesAt(config.prices, new Date());
      const known = price !== null;
      return {
        // The month only changes once a month, and the tiles below are live.
        ttl_seconds: 3600,
        components: [
          {
            type: 'value',
            label: {
              en: 'Price this month',
              fr: 'Prix du mois',
              de: 'Preis diesen Monat',
              es: 'Precio del mes',
            },
            icon: 'zap',
            device_feature: ids.price,
          },
          {
            type: 'value',
            label: {
              en: 'Next month',
              fr: 'Mois prochain',
              de: 'Nächster Monat',
              es: 'Mes próximo',
            },
            icon: 'calendar',
            device_feature: ids.nextPrice,
          },
          {
            type: 'status',
            items: [
              {
                label: { en: 'Calendar', fr: 'Calendrier', de: 'Kalender', es: 'Calendario' },
                icon: 'calendar',
                value: known
                  ? month
                  : {
                      en: `No price for ${month}`,
                      fr: `Aucun prix pour ${month}`,
                      de: `Kein Preis für ${month}`,
                      es: `Sin precio para ${month}`,
                    },
                color: known ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${PRICE_STATUS_WIDGET}.${actionKey}`);
      if (actionKey !== ACTIONS.REFRESH) {
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      const { price } = await priceCalendar.publish(gladys, config);
      return price === null
        ? {
            en: 'No price for this month in the calendar.',
            fr: 'Aucun prix pour ce mois dans le calendrier.',
            de: 'Kein Preis für diesen Monat im Kalender.',
            es: 'Sin precio para este mes en el calendario.',
          }
        : {
            en: 'Prices updated.',
            fr: 'Prix mis à jour.',
            de: 'Preise aktualisiert.',
            es: 'Precios actualizados.',
          };
    },
  },
};

/** Ask the core to re-pull every widget now (config change, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
