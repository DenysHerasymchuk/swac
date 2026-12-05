import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';

const json = (p) => JSON.parse(readFileSync(p, 'utf8'));

test('manifests are valid JSON with equal versions', () => {
  const v = [
    json('package.json').version,
    json('.claude-plugin/plugin.json').version,
    json('.claude-plugin/marketplace.json').plugins[0].version,
    json('.codex-plugin/plugin.json').version,
  ];
  assert.equal(new Set(v).size, 1, `versions differ: ${v}`);
  assert.ok(json('.agents/plugins/marketplace.json').plugins.length > 0);
});

test('codex manifest points at the skills folder', () => {
  const m = json('.codex-plugin/plugin.json');
  assert.equal(m.skills, './skills/');
  assert.ok(existsSync('skills'));
});

test('every skill has name matching its folder and a "Use when" description', () => {
  for (const dir of readdirSync('skills', { withFileTypes: true }).filter((d) => d.isDirectory())) {
    const text = readFileSync(`skills/${dir.name}/SKILL.md`, 'utf8');
    const fm = /^---\n([\s\S]*?)\n---/.exec(text)?.[1] ?? '';
    assert.equal(/^name:\s*(.+)$/m.exec(fm)?.[1].trim(), dir.name, `${dir.name}: name`);
    assert.match(fm, /^description:\s*Use when/m, `${dir.name}: description must start with "Use when"`);
  }
});

test('every command has a matching swac-* skill', () => {
  for (const f of readdirSync('commands').filter((f) => f.endsWith('.md'))) {
    const name = f.replace(/\.md$/, '');
    assert.ok(existsSync(`skills/swac-${name}/SKILL.md`), `commands/${f} has no skills/swac-${name}`);
  }
});
