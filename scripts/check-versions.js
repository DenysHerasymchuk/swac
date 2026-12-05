import { readFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const found = {
  'package.json': read('package.json').version,
  '.claude-plugin/plugin.json': read('.claude-plugin/plugin.json').version,
  '.claude-plugin/marketplace.json': read('.claude-plugin/marketplace.json').plugins[0].version,
  '.codex-plugin/plugin.json': read('.codex-plugin/plugin.json').version,
};
const versions = new Set(Object.values(found));
if (versions.size !== 1) {
  console.error('version mismatch:', found);
  process.exit(1);
}
console.log(`versions ok: ${[...versions][0]}`);
