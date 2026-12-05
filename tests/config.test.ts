import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { applicationDir, fill, loadConfig, resolveProfile } from '../src/config/config.js';

const sandbox = () => {
  const root = mkdtempSync(join(tmpdir(), 'swac-cfg-'));
  const home = join(root, 'home');
  const cwd = join(root, 'work');
  mkdirSync(home);
  mkdirSync(cwd);
  process.env.SWAC_HOME = home;
  return { home, cwd };
};

test('no config: folder per application in the current dir', () => {
  const { cwd } = sandbox();
  const { config, sources } = loadConfig(cwd);
  assert.equal(sources.length, 0);
  assert.equal(applicationDir(config, { company: 'SWAC Cloud', role: 'Junior Cloud Engineer' }, cwd), join(cwd, 'swac-cloud-junior-cloud-engineer'));
});

test('local swac.yaml overrides the global config', () => {
  const { home, cwd } = sandbox();
  writeFileSync(join(home, 'config.yaml'), 'output:\n  dir: /archive\n  layout: "{company}"\n');
  writeFileSync(join(cwd, 'swac.yaml'), 'output:\n  layout: "{year}/{company}-{role}"\n');
  const { config } = loadConfig(cwd);
  assert.equal(config.output.dir, '/archive');
  assert.match(applicationDir(config, { company: 'Acme', role: 'Dev', date: new Date('2026-12-05') }, cwd), /\/archive\/2026\/acme-dev$/);
});

test('tokens: lowercase slugs, case-keeping variants, unknown token fails', () => {
  assert.equal(fill('{Name}-Cover-Letter-{Company}', { name: 'John Pork', company: 'SWAC Cloud' }), 'John-Pork-Cover-Letter-SWAC-Cloud');
  assert.equal(fill('{company}-{role}', { company: 'A&B Ltd.', role: '' }), 'a-b-ltd');
  assert.throws(() => fill('{nope}', {}), /unknown token/);
});

test('profile: config path, then ./profile.yaml, then ~/.swac', () => {
  const { home, cwd } = sandbox();
  const { config } = loadConfig(cwd);
  assert.equal(resolveProfile(config, cwd), join(home, 'profile.yaml'));
  writeFileSync(join(cwd, 'profile.yaml'), 'x: 1\n');
  assert.equal(resolveProfile(config, cwd), join(cwd, 'profile.yaml'));
  assert.equal(resolveProfile({ ...config, profile: '~/p.yaml' }, cwd).endsWith('/p.yaml'), true);
});
