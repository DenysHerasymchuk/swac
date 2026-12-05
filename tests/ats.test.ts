import { before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { check } from '../src/ats/check.js';
import { extract } from '../src/ats/extract.js';
import { parsePosting } from '../src/ats/posting.js';
import { makeFixtures } from './fixtures/make.js';

const ROOT = join(import.meta.dirname, '..');
const web = parsePosting(readFileSync(join(ROOT, 'templates/postings/web-developer.md'), 'utf8'));
const cloud = parsePosting(readFileSync(join(ROOT, 'templates/postings/cloud-engineer.md'), 'utf8'));
let dir: string;
before(async () => { dir = mkdtempSync(join(tmpdir(), 'swac-ats-')); await makeFixtures(dir); }, { timeout: 120000 });
const run = async (file: string, t = web) => check(await extract(join(dir, file)), t);

describe('ats', () => {
  it('John Pork vs matching posting is strong (>= 80)', async () => assert.ok((await run('John-Pork-CV.pdf')).score >= 80));
  it('John Pork vs cloud posting stays honest (45 to 75) and lists the gaps', async () => {
    const r = await run('John-Pork-CV.pdf', cloud);
    assert.ok(r.score >= 45 && r.score <= 75, `score ${r.score}`);
    assert.deepEqual(r.missing.sort(), ['aws', 'kubernetes', 'terraform']);
  });
  it('no email is a knockout, capped at 30', async () => {
    const r = await run('no-email-CV.pdf');
    assert.ok(r.knockouts.some((k) => /email/i.test(k)));
    assert.ok(r.score <= 30);
  });
  it('scanned (image-only) PDF is a knockout, capped at 30', async () => {
    const r = await run('scanned-CV.pdf');
    assert.ok(r.knockouts.some((k) => /scanned/i.test(k)));
    assert.ok(r.score <= 30);
  });
  it('keyword stuffing is flagged', async () => assert.equal((await run('stuffed-CV.pdf')).stuffing, true));
  it('DOCX is read like the PDF', async () => assert.ok((await run('John-Pork-CV.docx')).score >= 80));
});
