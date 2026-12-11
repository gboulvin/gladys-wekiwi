import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { priceCalendar, resetLastPrice } from '../src/devices/priceCalendar.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const declarationOf = (list, key) => manifest[list].find((entry) => entry.key === key);
const keysOf = (list) => (list ?? []).map((entry) => entry.key);

test('price_changed data only carries declared keys, with valid filter values', async () => {
  resetLastPrice();
  const gladys = createFakeGladys();
  const config = normalizeConfig({ price_calendar: '2026-11=0.15;2026-12=0.12' });
  await priceCalendar.onPoll(gladys, config, new Date(2026, 10, 30));
  await priceCalendar.onPoll(gladys, config, new Date(2026, 11, 1));
  const [{ data }] = gladys.fake.sceneEvents;
  const trigger = declarationOf('scene_triggers', 'price_changed');
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [key, value] of Object.entries(data)) {
    assert.ok(declared.includes(key), `data.${key} is not declared, the core would drop it`);
    assert.ok(value === null || typeof value !== 'object');
  }
  const options = trigger.fields.find((f) => f.key === 'direction').options;
  assert.ok(options.some((o) => o.value === data.direction));
});

test('refresh_prices publishes the prices and returns the declared outputs', async () => {
  const gladys = createFakeGladys();
  const month = new Date();
  const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, '0')}`;
  const config = normalizeConfig({ price_calendar: `${key}=0.2` });
  const outputs = await SCENE_ACTIONS.refresh_prices(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { month: key, price: 0.2 });
  const declared = keysOf(declarationOf('scene_actions', 'refresh_prices').outputs);
  for (const name of Object.keys(outputs)) assert.ok(declared.includes(name));
  assert.equal(gladys.fake.lastState(priceCalendar.featureIds(gladys).price), 0.2);
});

test('refresh_prices answers -1 when the month has no price, and fires no event', async () => {
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_prices(gladys, {
    fields: {},
    config: normalizeConfig(),
  });
  assert.equal(outputs.price, -1);
  assert.equal(gladys.fake.sceneEvents.length, 0);
});
