import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { PRICE_STATUS_WIDGET, WIDGETS } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const gladys = createFakeGladys();
const widget = WIDGETS[PRICE_STATUS_WIDGET];
const now = new Date();
const key = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
const known = normalizeConfig({ price_calendar: `${key}=0.2` });
const getContent = (config) =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

test('the content is rendered exactly as sent, with and without a price', async () => {
  assert.deepEqual(validateWidgetContent(await getContent(known)), []);
  assert.deepEqual(validateWidgetContent(await getContent(normalizeConfig())), []);
});

test('a missing price shows a warning', async () => {
  const content = await getContent(normalizeConfig());
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].color, 'warning');
});

test('the live tiles reference features the integration publishes', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, known).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent(known)).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));
});

test('the refresh button is handled and answers a short toast', async () => {
  const buttons = (await getContent(known)).components.filter((c) => c.type === 'button');
  assert.equal(buttons.length, 1);
  const message = await widget.action(gladys, { actionKey: buttons[0].action.key, config: known });
  assert.ok(message.en.length <= 200);
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', config: known }), /Unknown/);
});
