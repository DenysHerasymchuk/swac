import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { formatLayout, headerCompare, layoutCheck, type Kind, type LayoutResult } from './layout.js';

/** Renders page images and text for the reviewer and writes layout.md. Returns every result. */
export async function reviewPrep(folder: string, pagesMax = 1): Promise<LayoutResult[]> {
  const files = readdirSync(folder);
  const find = (re: RegExp) => files.find((f) => re.test(f));
  const found: { kind: Kind; name: string; pdf: string; docx?: string }[] = [];
  const cv = find(/cv\.pdf$/i), letter = find(/(cover-?letter[^/]*|letter)\.pdf$/i);
  if (cv) found.push({ kind: 'cv', name: 'cv', pdf: join(folder, cv) });
  if (letter) found.push({ kind: 'letter', name: 'letter', pdf: join(folder, letter) });
  if (!found.length) throw new Error(`no CV or cover letter PDF in ${folder}`);
  const report: string[] = [];
  const all: LayoutResult[] = [];
  for (const f of found) {
    const docx = f.pdf.replace(/\.pdf$/, '.docx');
    f.docx = existsSync(docx) ? docx : undefined;
    execFileSync('pdftoppm', ['-r', '110', '-png', f.pdf, join(folder, f.name)]);
    writeFileSync(join(folder, `${f.name}.txt`), execFileSync('pdftotext', ['-layout', f.pdf, '-'], { encoding: 'utf8' }));
    const rs = await layoutCheck({ pdf: f.pdf, docx: f.docx, kind: f.kind, pagesMax });
    all.push(...rs);
    report.push(formatLayout(f.name, rs));
  }
  if (found.length === 2) {
    const rs = headerCompare(found[0].pdf, found[1].pdf);
    all.push(...rs);
    report.push(formatLayout('header (CV vs letter)', rs));
  }
  writeFileSync(join(folder, 'layout.md'), '# Layout check\n\n```\n' + report.join('\n\n') + '\n```\n');
  console.log(report.join('\n\n'));
  return all;
}
