import { test } from 'node:test';
import assert from 'node:assert/strict';
import { initPanel } from '../src/ui.js';

const rows = { config: '/c/config.yaml', output: './{company}-{role}', profile: '/p/profile.yaml', profileFound: false };

test('init panel is plain text without color (NO_COLOR or piped)', () => {
  process.env.NO_COLOR = '1';
  const out = initPanel(rows);
  assert.doesNotMatch(out, /\x1b\[/);
  assert.match(out, /Config written/);
  assert.match(out, /\/swac:onboard/);
});

test('init panel uses the brand blue when color is on', () => {
  delete process.env.NO_COLOR;
  process.env.FORCE_COLOR = '1';
  const out = initPanel({ ...rows, profileFound: true });
  assert.match(out, /38;2;43;59;255m/);
  assert.match(out, /38;2;63;185;80m/);
  assert.match(out, /\/swac:analyze/);
  delete process.env.FORCE_COLOR;
});
