import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildExperienceRoadmapPath,
  buildMailtoDraftUrl,
  computePendulumGeometry,
  computeWordmarkSpin,
  createCrowdPedestrians,
  getLoopSeekTime,
  wrapCodeLinesForCanvas,
} from './portfolioLogic';

test('computeWordmarkSpin handles fast acceleration and smooth coast to target angle', () => {
  assert.deepEqual(computeWordmarkSpin(null, 100), {
    angle: 0,
    speed: 0,
    finished: true,
  });

  const spin = {
    from: 0,
    target: 360,
    started: 1000,
    speed: 1.0,
    fastFor: 100,
    coastFor: 520,
  };

  const midFast = computeWordmarkSpin(spin, 1050);
  assert.equal(midFast.angle, 50);
  assert.equal(midFast.speed, 1.0);
  assert.equal(midFast.finished, false);

  const end = computeWordmarkSpin(spin, 1620);
  assert.equal(end.angle, 360);
  assert.equal(end.speed, 0);
  assert.equal(end.finished, true);
});

test('wrapCodeLinesForCanvas wraps long lines at spaces and indents continuation lines', () => {
  const code = 'const aswin = { role: "AI Engineer & Full-Stack Developer" };';
  const lines = wrapCodeLinesForCanvas(code, 24, (str) => str.length);
  assert.ok(lines.length >= 3);
  assert.ok(lines[1].startsWith('  '));
});

test('buildExperienceRoadmapPath generates desktop horizontal and compact vertical cubic curves', () => {
  const pts = [
    { x: 100, y: 120 },
    { x: 300, y: 240 },
    { x: 500, y: 140 },
  ];
  const desktopPath = buildExperienceRoadmapPath(pts, false);
  assert.equal(
    desktopPath,
    'M 100 120 C 200 120, 200 240, 300 240 C 400 240, 400 140, 500 140'
  );

  const compactPath = buildExperienceRoadmapPath(pts, true);
  assert.equal(
    compactPath,
    'M 100 120 C 128 180, 280 180, 300 240 C 328 190, 480 190, 500 140'
  );
});

test('buildMailtoDraftUrl validates fields and encodes subject and body', () => {
  assert.equal(
    buildMailtoDraftUrl({ name: '  ', email: 'test@example.com', project: 'Hello' }),
    ''
  );

  const url = buildMailtoDraftUrl({
    name: 'Priya Nair',
    email: 'priya@acme.io',
    project: 'We need a LangGraph RAG pipeline.',
  });
  assert.ok(url.startsWith('mailto:pranitdeore09@gmail.com?subject=Portfolio%20inquiry&body='));
  assert.ok(decodeURIComponent(url).includes('Name: Priya Nair'));
  assert.ok(decodeURIComponent(url).includes('Email: priya@acme.io'));
  assert.ok(decodeURIComponent(url).includes('We need a LangGraph RAG pipeline.'));
});

test('createCrowdPedestrians generates depth-sorted pedestrians across both layers', () => {
  const cast = createCrowdPedestrians(1440, 420, 310);
  assert.equal(cast.length, 41);
  for (let i = 1; i < cast.length; i++) {
    assert.ok(cast[i].baseline >= cast[i - 1].baseline);
    assert.ok(cast[i].cell >= 0 && cast[i].cell < 105);
    assert.ok(cast[i].layer === 0 || cast[i].layer === 1);
  }
});

test('computePendulumGeometry aligns split ray with badge center across angles', () => {
  const center = computePendulumGeometry(1440, 900, 0);
  assert.equal(center.topX, 720);
  assert.equal(center.bottomX, 720);
  assert.equal(center.badgeX, 720);
  assert.equal(center.topPct, 50);

  const right = computePendulumGeometry(1440, 900, 0.45);
  assert.ok(right.badgeX > right.pivotX);
  assert.ok(right.bottomX > right.topX);
  // Badge center lies directly on the split line from (topX, 0) to (bottomX, H)
  const expectedBadgeXAtY =
    right.topX + ((right.bottomX - right.topX) * right.badgeY) / 900;
  assert.ok(Math.abs(right.badgeX - expectedBadgeXAtY) < 1e-6);

  const left = computePendulumGeometry(1440, 900, -0.45);
  assert.ok(left.badgeX < left.pivotX);
  assert.ok(left.bottomX < left.topX);
});

test('getLoopSeekTime enforces 18s to 120s interval looping', () => {
  assert.equal(getLoopSeekTime(0), 18);
  assert.equal(getLoopSeekTime(17.9), 18);
  assert.equal(getLoopSeekTime(18), null);
  assert.equal(getLoopSeekTime(64.5), null);
  assert.equal(getLoopSeekTime(119.99), null);
  assert.equal(getLoopSeekTime(120), 18);
  assert.equal(getLoopSeekTime(135), 18);
});
