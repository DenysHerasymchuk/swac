import { before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { headerCompare, layoutCheck, type LayoutResult } from '../src/review/layout.js';
import { CV_PDF, LETTER_PDF, makeFixtures } from './fixtures/make.js';

let dir: string;
before(async () => { dir = mkdtempSync(join(tmpdir(), 'swac-fx-')); await makeFixtures(dir); }, { timeout: 120000 });

const failing = (rs: LayoutResult[]) => rs.filter((r) => !r.ok).map((r) => r.id);
const cv = (name: string, extra: object = {}) => layoutCheck({ pdf: join(dir, `${name}.pdf`), docx: join(dir, `${name}.docx`), kind: 'cv', ...extra });

describe('layout: good documents pass', () => {
  it('John Pork CV', async () => assert.deepEqual(failing(await cv('John-Pork-CV')), []));
  it('John Pork letter', async () => assert.deepEqual(failing(await layoutCheck({ pdf: join(dir, LETTER_PDF), docx: join(dir, LETTER_PDF.replace('.pdf', '.docx')), kind: 'letter' })), []));
  it('CV and letter headers match', () => assert.deepEqual(failing(headerCompare(join(dir, CV_PDF), join(dir, LETTER_PDF))), []));
});

describe('layout: seeded-bad fixtures fail', () => {
  it('misaligned date', async () => assert.ok(failing(await cv('misaligned-date-CV')).includes('dates-right-edge')));
  it('font below 10 pt', async () => assert.ok(failing(await cv('small-font-CV')).includes('min-font-size')));
  it('text box', async () => assert.ok(failing(await cv('textbox-CV')).includes('no-header-footer-tables-textboxes')));
  it('contact in a Word header', async () => assert.ok(failing(await cv('header-CV')).includes('no-header-footer-tables-textboxes')));
  it('three pages', async () => assert.ok(failing(await cv('three-pages-CV', { pagesMax: 2 })).includes('pages')));
  it('heading as last line of a page', async () => assert.ok(failing(await cv('orphan-heading-CV', { pagesMax: 2 })).includes('heading-last-line')));
  it('letter header mismatch', () => {
    const f = failing(headerCompare(join(dir, CV_PDF), join(dir, 'Mismatch-Letter-Cover-Letter.pdf')));
    assert.ok(f.includes('header-match'));
  });
});
