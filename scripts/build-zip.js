// Claude.ai skill upload: a zip with one top-level folder "swac/" holding SKILL.md, references and dist/swac.mjs.
import { cpSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

if (!existsSync('dist/swac.mjs')) throw new Error('dist/swac.mjs missing: run `npm run build` first');
const out = resolve('dist/swac-skill.zip');
const stage = mkdtempSync(join(tmpdir(), 'swac-zip-'));
try {
  cpSync('skills/swac', join(stage, 'swac'), { recursive: true });
  cpSync('dist/swac.mjs', join(stage, 'swac/dist/swac.mjs'));
  rmSync(out, { force: true });
  execFileSync('zip', ['-r', '-q', out, 'swac'], { cwd: stage });
  console.log(`wrote ${out}`);
} finally {
  rmSync(stage, { recursive: true, force: true });
}
