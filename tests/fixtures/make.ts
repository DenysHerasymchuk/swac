// Builds seeded-bad CV/letter fixtures in a directory. Fictional data only (John Pork).
import { execFileSync } from 'node:child_process';
import { copyFileSync, writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Document, Footer, Header, ImageRun, Packer, Paragraph } from 'docx';
import JSZip from 'jszip';
import { loadProfile } from '../../src/profile/load.js';
import { cvFromProfile } from '../../src/render/cvdoc.js';
import { renderCv } from '../../src/render/docx-cv.js';
import { renderLetter } from '../../src/render/docx-letter.js';
import { A4, FONT, ruledHeading, run } from '../../src/render/docx-common.js';
import type { LetterDoc } from '../../src/render/letterdoc.js';

const ROOT = join(import.meta.dirname, '../..');
export const PROFILE = join(ROOT, 'templates/profile.example.yaml');
export const CV_PDF = 'John-Pork-CV.pdf';
export const LETTER_PDF = 'John-Pork-Cover-Letter-SWAC-Cloud.pdf';

const patch = async (buf: Buffer, fn: (xml: string) => string) => {
  const zip = await JSZip.loadAsync(buf);
  zip.file('word/document.xml', fn(await zip.file('word/document.xml')!.async('string')));
  return zip.generateAsync({ type: 'nodebuffer' });
};

/** Pages of exact-height filler lines (14 pt each), optionally ending page 1 with a heading. */
const filler = async (lines: number, heading?: string, header?: string) =>
  Packer.toBuffer(
    new Document({
      creator: 'John Pork', title: 'John Pork - CV',
      styles: { default: { document: { run: { font: FONT, size: 21 } } } },
      sections: [{
        properties: { page: { size: A4, margin: { top: 720, bottom: 720, left: 720, right: 720 } } },
        headers: header ? { default: new Header({ children: [new Paragraph({ children: [run(header)] })] }) } : undefined,
        footers: header ? { default: new Footer({ children: [new Paragraph({ children: [run('')] })] }) } : undefined,
        children: [
          ...Array.from({ length: lines }, (_, i) => new Paragraph({ spacing: { line: 280, lineRule: 'exact' }, indent: { left: 216 }, children: [run(`Line ${i + 1} of filler text`)] })),
          ...(heading ? [ruledHeading(heading, { size: 26, before: 0, after: 0 }), new Paragraph({ spacing: { line: 240 }, children: [run('Next section starts on the following page and takes two lines of text to show the heading was left alone at the page bottom.')] })] : []),
        ],
      }],
    }),
  );

export async function makeFixtures(dir: string): Promise<void> {
  const profile = loadProfile(PROFILE);
  const cv = cvFromProfile(profile);
  const good = await renderCv(cv);
  const docx: Record<string, Buffer> = {};
  docx['John-Pork-CV'] = good;
  // 1 misaligned date: the tab stop of the first dated line (2nd right tab: education qualification line) moves about 22 pt
  let seen = 0;
  docx['misaligned-date-CV'] = await patch(good, (x) => x.replace(/w:pos="10250"/g, (m) => (++seen === 2 ? 'w:pos="9800"' : m)));
  // 2 font below 10 pt: body 9 pt
  docx['small-font-CV'] = await patch(good, (x) => x.replaceAll('<w:sz w:val="21"/>', '<w:sz w:val="18"/>').replaceAll('<w:sz w:val="20"/>', '<w:sz w:val="18"/>'));
  // 3 text box with contact details
  docx['textbox-CV'] = await patch(good, (x) => x.replace('<w:body>', '<w:body><w:p><w:r><w:pict xmlns:v="urn:schemas-microsoft-com:vml"><v:shape style="width:200pt;height:20pt"><v:textbox><w:txbxContent><w:p><w:r><w:t>john.pork@example.com</w:t></w:r></w:p></w:txbxContent></v:textbox></v:shape></w:pict></w:r></w:p>'));
  // 4 contact in a Word header
  docx['header-CV'] = await filler(10, undefined, 'John Pork | john.pork@example.com | +00 000 000 000');
  // 5 three pages
  docx['three-pages-CV'] = await filler(120);
  // 6 heading as the last line of page 1 (53 lines x 14 pt + 20 pt heading leaves 8 pt)
  docx['orphan-heading-CV'] = await filler(53, 'Skills');
  // 7 CV without email, 8 keyword-stuffed CV (React on 10 extra lines)
  const noMail = { ...cv, contact: cv.contact.filter((c) => !c.includes('@')) };
  docx['no-email-CV'] = await renderCv(noMail);
  const stuffed = structuredClone(cv);
  const proj = stuffed.sections.find((s) => s.type === 'projects');
  if (proj?.type === 'projects') proj.entries[0].bullets.push(...Array.from({ length: 10 }, (_, i) => `Built React component ${i + 1} with React hooks`));
  docx['stuffed-CV'] = await renderCv(stuffed);

  const letter: LetterDoc = JSON.parse(readFileSync(join(ROOT, 'templates/cover-letter/letter.example.json'), 'utf8'));
  delete letter.logoPath;
  docx['John-Pork-Cover-Letter-SWAC-Cloud'] = await renderLetter(letter);
  // 9 letter header mismatch: different separator and phone
  docx['Mismatch-Letter-Cover-Letter'] = await renderLetter({ ...letter, headline: letter.headline.replaceAll(' | ', ' / '), contact: letter.contact.map((c) => c.replace('000 000 000', '111 111 111')) });

  const files = Object.entries(docx).map(([n, b]) => { const f = join(dir, `${n}.docx`); writeFileSync(f, b); return f; });
  // own profile dir: parallel test files must not share soffice's profile lock
  execFileSync('soffice', [`-env:UserInstallation=file://${dir}/lo-profile`, '--headless', '--convert-to', 'pdf', '--outdir', dir, ...files], { stdio: 'ignore' });
  // image-only PDF (scanned): rasterise the good CV
  execFileSync('pdftoppm', ['-r', '60', '-png', '-singlefile', join(dir, CV_PDF), join(dir, 'scan')]);
  const png = readFileSync(join(dir, 'scan.png'));
  const scan = new Document({
    sections: [{ properties: { page: { margin: { top: 0, bottom: 0, left: 0, right: 0 } } }, children: [new Paragraph({ children: [new ImageRun({ type: 'png', data: png, transformation: { width: 793, height: 1122 } })] })] }],
  });
  writeFileSync(join(dir, 'scanned-CV.docx'), await Packer.toBuffer(scan));
  execFileSync('soffice', [`-env:UserInstallation=file://${dir}/lo-profile`, '--headless', '--convert-to', 'pdf', '--outdir', dir, join(dir, 'scanned-CV.docx')], { stdio: 'ignore' });
  copyFileSync(join(ROOT, 'templates/postings/web-developer.md'), join(dir, 'posting-web.md'));
}
