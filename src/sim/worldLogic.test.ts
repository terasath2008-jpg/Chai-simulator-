import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BENCH_SEATS,
  DEFAULT_SHOP_NAME,
  INTERACTABLES_CATALOG,
  applyInteractAction,
  canServeCustomerWithItem,
  collectPaymentFromCustomer,
  computeProximityGlow,
  createInitialCustomers,
  findPlacementSurfaceAt,
  fitFontSizeToWidth,
  getAreaInfo,
  getGroundHeightAt,
  resolvePlayerMovement,
  resolveShopName,
  serveWaitingCustomer,
  stepCustomers,
  toDevanagariSignText,
} from './worldLogic';

test('resolveShopName defaults to Apna Chai Stall when blank', () => {
  assert.equal(resolveShopName(''), DEFAULT_SHOP_NAME);
  assert.equal(resolveShopName('   \t\n '), DEFAULT_SHOP_NAME);
  assert.equal(resolveShopName('  Raju   Chai   Tapri '), 'Raju Chai Tapri');
});

test('toDevanagariSignText generates clean Hindi script for shop names', () => {
  assert.equal(toDevanagariSignText('Apna Chai Stall'), 'अपना चाय स्टॉल');
  const custom = toDevanagariSignText('Sharma Chai Corner');
  assert.ok(custom.includes('शर्मा') && custom.includes('चाय') && custom.includes('कॉर्नर'));
});

test('fitFontSizeToWidth shrinks oversized shop names to fit inside board margins', () => {
  const fitted = fitFontSizeToWidth((px) => px * 14, 420, 72, 24);
  assert.ok(fitted <= 30, `Expected font <= 30px, got ${fitted}`);
  assert.ok(fitted >= 24);
});

test('open walkway from street front along wall into dark kitchen corner has zero blocking objects', () => {
  const waypoints: Array<[number, number]> = [
    [1.26, 4.30], // Street spawn lane
    [1.26, 2.20], // Past outside benches/table
    [1.26, 1.30], // Through open front entrance (right of counter)
    [1.26, 0.25], // Along inner right wall
    [0.35, -0.35], // Across stall walkway
    [-1.10, -0.45], // Right up to gas stove / kadhai / patila in kitchen corner
  ];

  let curX = waypoints[0][0];
  let curZ = waypoints[0][1];

  for (let i = 1; i < waypoints.length; i++) {
    const [targetX, targetZ] = waypoints[i];
    const steps = 12;
    for (let s = 1; s <= steps; s++) {
      const nx = curX + ((targetX - curX) * s) / steps;
      const nz = curZ + ((targetZ - curZ) * s) / steps;
      const moved = resolvePlayerMovement(curX, curZ, nx, nz);
      assert.ok(
        Math.hypot(moved.x - nx, moved.z - nz) < 0.02,
        `Blocked at waypoint ${i} step ${s}: desired (${nx.toFixed(2)}, ${nz.toFixed(2)}) -> (${moved.x.toFixed(2)}, ${moved.z.toFixed(2)})`,
      );
      curX = moved.x;
      curZ = moved.z;
    }
  }
});

test('player can walk freely along expanded bazaar street outside the stall', () => {
  let x = -8.5;
  const z = 5.2;
  for (let step = 0; step < 30; step++) {
    const desiredX = x + 0.55;
    const moved = resolvePlayerMovement(x, z, desiredX, z);
    assert.ok(Math.abs(moved.x - desiredX) < 0.02);
    x = moved.x;
  }
  assert.ok(x > 7.5);
});

test('collision blocks walking straight through front counter or kitchen stove', () => {
  const counterBlocked = resolvePlayerMovement(-0.5, 2.0, -0.5, 1.25);
  assert.ok(counterBlocked.z >= 1.56 + 0.22);

  const stoveBlocked = resolvePlayerMovement(-1.1, -0.4, -1.1, -1.25);
  assert.ok(stoveBlocked.z >= -0.84 + 0.22);
});

test('getGroundHeightAt returns raised plinth inside stall and 0 on street', () => {
  assert.ok(getGroundHeightAt(0, 0) > 0.05);
  assert.ok(getGroundHeightAt(-1.2, -1.0) > 0.05);
  assert.equal(getGroundHeightAt(0, 3.8), 0);
  assert.equal(getGroundHeightAt(4.5, 2.5), 0);
});

test('getAreaInfo reports expected zone labels across the scene', () => {
  assert.equal(getAreaInfo(0.9, 4.1).name, 'Bazaar Street');
  assert.equal(getAreaInfo(-0.2, 2.1).name, 'Outside Seating');
  assert.equal(getAreaInfo(-0.4, 0.65).name, 'Counter Area');
  assert.equal(getAreaInfo(-1.0, -0.45).name, 'Kitchen Corner');
  assert.equal(getAreaInfo(1.1, -0.45).name, 'Sink & Matka Corner');
  assert.equal(getAreaInfo(1.25, 0.7).name, 'Stall Walkway');
});

test('computeProximityGlow intensifies near stove and counter', () => {
  const far = computeProximityGlow(1.0, 4.2);
  assert.equal(far.stoveGlow, 0);
  assert.equal(far.counterGlow, 0);

  const nearStove = computeProximityGlow(-1.1, -0.55);
  assert.ok(nearStove.stoveGlow > 0.6);

  const nearCounter = computeProximityGlow(-0.4, 1.85);
  assert.ok(nearCounter.counterGlow > 0.7);
});

test('pickup, surface placement, wall switch, and cup count behave properly', () => {
  const tumbler = INTERACTABLES_CATALOG.find((item) => item.id === 'chai_tumbler_1')!;
  const stove = INTERACTABLES_CATALOG.find((item) => item.id === 'gas_stove')!;
  const wallSwitch = INTERACTABLES_CATALOG.find((item) => item.id === 'wall_switch')!;

  const cups = INTERACTABLES_CATALOG.filter((item) => item.isCup);
  assert.ok(cups.length >= 10, `Expected >= 10 cups on counter & shelf, got ${cups.length}`);

  const pick = applyInteractAction({ heldItemId: null }, tumbler, null);
  assert.equal(pick.action, 'picked');
  assert.equal(pick.nextState.heldItemId, 'chai_tumbler_1');

  const tableSurface = findPlacementSurfaceAt(-0.25, 2.38);
  assert.ok(tableSurface && tableSurface.id === 'table');

  const place = applyInteractAction(pick.nextState, null, tableSurface);
  assert.equal(place.action, 'placed_surface');
  assert.equal(place.nextState.heldItemId, null);

  const toggleStove = applyInteractAction({ heldItemId: null }, stove, null);
  assert.equal(toggleStove.action, 'toggled_stove');

  const toggleSwitch = applyInteractAction({ heldItemId: null }, wallSwitch, null);
  assert.equal(toggleSwitch.action, 'toggled_bulb');
});

test('customer serve, payment collection, and bench seating lifecycle work cleanly', () => {
  const customers = createInitialCustomers();
  assert.ok(BENCH_SEATS.length >= 6);
  const waiting = customers.find((c) => c.state === 'waiting_order')!;
  assert.ok(waiting);

  // Must match order item
  assert.equal(
    canServeCustomerWithItem(waiting, 'samosa_plate', false, { samosas: 1, biscuits: 0 }),
    true,
  );
  assert.equal(
    canServeCustomerWithItem(waiting, 'samosa_plate', false, { samosas: 0, biscuits: 0 }),
    false,
  );

  const price = serveWaitingCustomer(waiting);
  assert.equal(price, waiting.orderPrice);
  assert.equal(waiting.state, 'paying');

  const collected = collectPaymentFromCustomer(waiting, customers, 1);
  assert.equal(collected, price);
  assert.equal(waiting.state, 'walking_to_seat');
  assert.ok(waiting.seatId !== null);

  // Step walking_to_seat until seated on bench
  let seed = 2;
  for (let i = 0; i < 40; i++) {
    seed = stepCustomers(customers, 0.25, seed).seedCounter;
    if (waiting.state === 'seated') break;
  }
  assert.equal(waiting.state, 'seated');
});
