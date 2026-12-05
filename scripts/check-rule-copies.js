import { readFileSync } from 'node:fs';

const block = (p) => {
  const t = readFileSync(p, 'utf8');
  const a = t.indexOf('<!-- rules:start -->');
  const b = t.indexOf('<!-- rules:end -->');
  if (a < 0 || b < a) throw new Error(`${p}: missing rules:start/rules:end markers`);
  return t.slice(a, b).trim();
};
if (block('skills/swac/SKILL.md') !== block('AGENTS.md')) {
  console.error('AGENTS.md rules block differs from skills/swac/SKILL.md. Copy the block between the rules markers.');
  process.exit(1);
}
console.log('rule copies ok');
