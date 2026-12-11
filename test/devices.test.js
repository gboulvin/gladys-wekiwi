import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import {
  PRICE_CHANGED_TRIGGER,
  priceCalendar,
  resetLastPrice,
} from '../src/devices/priceCalendar.js';
import { normalizeConfig } from '../src/config.js';

const gladys = createFakeGladys();
const config = normalizeConfig({ price_calendar: '2026-11=0.15;2026-12=0.18;2027-01=0.12' });

test('Gladys accepts the discovery payload', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(buildDiscoveredDevices(fresh, config));
  assert.equal(fresh.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, config)) {
    assert.ok(device.features.length > 0);
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(typeof feature.name === 'string' && feature.name.length > 0, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max), `${where}: max`);
      assert.ok(feature.min <= feature.max, `${where}: min must not exceed max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('the device is polled once a minute', () => {
  const device = priceCalendar.buildDevice(gladys, config);
  assert.equal(device.should_poll, true);
  assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
});

test('findBlueprintByDevice routes an external_id to its blueprint', () => {
  const external_id = priceCalendar.deviceExternalId(gladys);
  assert.equal(findBlueprintByDevice(gladys, { external_id }), priceCalendar);
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('onPoll publishes the prices of the current and next months', async () => {
  resetLastPrice();
  const fresh = createFakeGladys();
  await priceCalendar.onPoll(fresh, config, new Date(2026, 10, 15));
  const ids = priceCalendar.featureIds(fresh);
  assert.equal(fresh.fake.lastState(ids.price), 0.15);
  assert.equal(fresh.fake.lastState(ids.nextPrice), 0.18);
  assert.equal(fresh.fake.sceneEvents.length, 0, 'the first poll fires nothing');
});

test('a month without a price publishes nothing', async () => {
  resetLastPrice();
  const fresh = createFakeGladys();
  await priceCalendar.onPoll(fresh, config, new Date(2030, 0, 15));
  assert.equal(fresh.fake.states.length, 0);
});

test('the turn of the month fires price_changed once', async () => {
  resetLastPrice();
  const fresh = createFakeGladys();
  await priceCalendar.onPoll(fresh, config, new Date(2026, 10, 30, 23, 59));
  await priceCalendar.onPoll(fresh, config, new Date(2026, 11, 1, 0, 1));
  await priceCalendar.onPoll(fresh, config, new Date(2026, 11, 1, 0, 2));
  assert.equal(fresh.fake.sceneEvents.length, 1);
  const [event] = fresh.fake.sceneEvents;
  assert.equal(event.key, PRICE_CHANGED_TRIGGER);
  assert.deepEqual(event.data, {
    direction: 'increase',
    price: 0.18,
    previous_price: 0.15,
    month: '2026-12',
  });
  await priceCalendar.onPoll(fresh, config, new Date(2027, 0, 1, 0, 1));
  assert.equal(fresh.fake.sceneEvents.at(-1).data.direction, 'decrease');
});

test('the check_calendar action reports the invalid entries', async () => {
  const bad = normalizeConfig({ price_calendar: '2026-01=0.1;oops' });
  await assert.rejects(priceCalendar.actions.check_calendar(gladys, { config: bad }), /oops/);
  const empty = await priceCalendar.actions.check_calendar(gladys, { config: normalizeConfig() });
  assert.ok(empty.en && empty.fr && empty.de && empty.es);
  const ok = await priceCalendar.actions.check_calendar(gladys, { config });
  assert.match(ok.en, /3 month/);
});
