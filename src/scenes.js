// -----------------------------------------------------------------------------
// Scene actions, declared in the manifest `scene_actions` and registered by
// index.js with `gladys.onSceneAction(key, ...)`. The trigger side
// (`price_changed`) is fired by src/devices/priceCalendar.js.
//
// A scene action never fires a scene event itself: a scene bound to it would
// loop through the integration.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { priceCalendar } from './devices/priceCalendar.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Re-read the calendar and publish the prices now, resolving the price of
  // the month (-1 when the calendar has no entry for it) for the next actions.
  async refresh_prices(gladys, { config }) {
    logger.info('Scene action refresh_prices');
    const { month, price } = await priceCalendar.publish(gladys, config);
    return { month, price: price ?? -1 };
  },
};
