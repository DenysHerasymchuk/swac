import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import JSZip from 'jszip';
import { STANDARD_HEADINGS } from '../ats/lexicon.js';

export type Kind = 'cv' | 'letter';
export interface LayoutResult { id: string; ok: boolean; message: string }
interface Word { x0: number; y0: number; x1: number; y1: number; t: string }
interface Row { y: number; words: Word[]; text: string; x0: number; x1: number }
interface Page { w: number; h: number; rows: Row[]; words: Word[] }

const MARGIN: Record<Kind, number> = { cv: 36, letter: 54 };
const TOL = 3; // margin tolerance, pt (design-spec 5.4)
const BOX = 1.107; // Liberation Serif line box / font size (design-spec measuring notes)
const DATE_END = /((?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (?:19|20)\d{2}(?: - (?:(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.? (?:19|20)\d{2}|present))?(?: \([^)]*\))?)$/i;
const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 64e6 });
const HEADINGS = new Set(Object.keys(STANDARD_HEADINGS).map((h) => h.replace(/\s/g, '')));
// small caps are split into words by pdftotext ("S KILLS"), so compare without spaces
const isHeading = (t: string) => HEADINGS.has(t.toLowerCase().replace(/[:.\s]+/g, ''));
const norm = (s: string) => s.normalize('NFKC').replace(/\s+/g, ' ').trim();

export function readPages(pdf: string): Page[] {
  const xml = run('pdftotext', ['-bbox-layout', pdf, '-']);
  return xml.split('<page ').slice(1).map((pg) => {
    const w = Number(/width="([\d.]+)"/.exec(pg)![1]), h = Number(/height="([\d.]+)"/.exec(pg)![1]);
    const un = (s: string) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    const words = [...pg.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g)]
      .map((m) => ({ x0: +m[1], y0: +m[2], x1: +m[3], y1: +m[4], t: un(m[5]) }));
    // rows by baseline: same row when the bottoms are within 2 pt
    const rows: Row[] = [];
    for (const wd of [...words].sort((a, b) => a.y1 - b.y1 || a.x0 - b.x0)) {
      const r = rows.find((q) => Math.abs(q.y - wd.y1) <= 2);
      if (r) r.words.push(wd); else rows.push({ y: wd.y1, words: [wd], text: '', x0: 0, x1: 0 });
    }
    for (const r of rows) {
      r.words.sort((a, b) => a.x0 - b.x0);
      r.text = norm(r.words.map((x) => x.t).join(' '));
      r.x0 = r.words[0].x0; r.x1 = Math.max(...r.words.map((x) => x.x1));
    }
    rows.sort((a, b) => a.y - b.y);
    return { w, h, rows, words };
  });
}

async function docxParts(docx: string) {
  const zip = await JSZip.loadAsync(readFileSync(docx));
  const doc = (await zip.file('word/document.xml')?.async('string')) ?? '';
  let hf = '';
  for (const n of Object.keys(zip.files).filter((n) => /word\/(header|footer)\d*\.xml$/.test(n)))
    hf += [...(await zip.file(n)!.async('string')).matchAll(/<w:t[^>]*>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('');
  return { header: hf.trim(), tables: (doc.match(/<w:tbl>/g) ?? []).length, boxes: (doc.match(/<w:txbxContent>/g) ?? []).length };
}

export interface Options { pdf: string; kind: Kind; docx?: string; pagesMax?: number }

export async function layoutCheck(o: Options): Promise<LayoutResult[]> {
  const out: LayoutResult[] = [];
  const add = (id: string, ok: boolean, message: string) => out.push({ id, ok, message });
  const pages = readPages(o.pdf);
  const m = MARGIN[o.kind], max = o.kind === 'letter' ? 1 : (o.pagesMax ?? 1);
  const info = run('pdfinfo', [o.pdf]);

  add('pages', pages.length <= max, `${pages.length} page(s), allowed ${max}`);

  const fonts = run('pdffonts', [o.pdf]).split('\n').slice(2).filter(Boolean);
  const bad = fonts.filter((l) => !/^[A-Z]{6}\+LiberationSerif(-Bold|-Italic|-BoldItalic)?\s/.test(l) || !/\s(yes|no)\s+(yes|no)\s+(yes|no)\s+\d+\s+\d+\s*$/.exec(l)?.[1]?.startsWith('yes'));
  add('fonts', fonts.length > 0 && bad.length === 0, bad.length ? `not embedded Liberation Serif: ${bad.map((l) => l.split(/\s+/)[0]).join(', ')}` : `${fonts.length} font(s), all embedded Liberation Serif`);

  const all = pages.flatMap((p) => p.words);
  const minSize = Math.min(...all.map((w) => (w.y1 - w.y0) / BOX));
  add('min-font-size', minSize >= 9.7, `smallest text about ${minSize.toFixed(1)} pt, minimum 10 pt`);

  const left = Math.min(...all.map((w) => w.x0)), top = Math.min(...all.map((w) => w.y0));
  const bad4: string[] = [];
  if (Math.abs(left - m) > TOL) bad4.push(`left edge ${left.toFixed(1)} pt, expected ${m}`);
  for (const [i, p] of pages.entries()) {
    const right = Math.max(...p.words.map((w) => w.x1)), bottom = Math.max(...p.words.map((w) => w.y1));
    if (right > p.w - m + TOL) bad4.push(`page ${i + 1} text reaches ${right.toFixed(1)} pt, right limit ${(p.w - m).toFixed(1)}`);
    if (bottom > p.h - 36 + TOL) bad4.push(`page ${i + 1} text reaches ${bottom.toFixed(1)} pt from the top, bottom limit ${p.h - 36}`);
  }
  if (top < 36 - TOL) bad4.push(`top edge ${top.toFixed(1)} pt, expected at least 36`);
  add('margins', bad4.length === 0, bad4.join('; ') || `margins ${m} pt (tolerance ${TOL} pt)`);

  if (o.docx) {
    const d = await docxParts(o.docx);
    const bits = [d.header && 'text in a Word header or footer', d.tables && `${d.tables} table(s)`, d.boxes && `${d.boxes} text box(es)`].filter(Boolean);
    add('no-header-footer-tables-textboxes', bits.length === 0, bits.length ? `found ${bits.join(', ')}` : 'DOCX has no header, footer, table or text box content');
  }

  if (o.kind === 'cv') {
    const dated = pages.flatMap((p) => p.rows).map((r) => ({ r, d: DATE_END.exec(r.text) })).filter((x) => x.d);
    const alone = dated.filter((x) => x.d![1].length >= x.r.text.length - 1);
    const rights = dated.map((x) => x.r.x1);
    const spread = rights.length ? Math.max(...rights) - Math.min(...rights) : 0;
    add('dates-baseline', alone.length === 0, alone.length ? `date alone on its line: "${alone[0].r.text}"` : `${dated.length} date(s) share a baseline with their text`);
    add('dates-right-edge', spread <= 2, `${dated.length} right-aligned date(s), right edges differ by ${spread.toFixed(1)} pt (limit 2)`);
  } else {
    const date = pages[0].rows.slice(0, 3).find((r) => /^\d{1,2} [A-Za-z]+ \d{4}$/.test(r.text));
    add('letter-date', !!date && Math.abs(date.x1 - (pages[0].w - m)) <= 2, date ? `date right edge ${date.x1.toFixed(1)} pt, expected ${(pages[0].w - m).toFixed(1)}` : 'no "D Month YYYY" date near the top');
  }

  const lastRows = pages.map((p) => p.rows[p.rows.length - 1]?.text ?? '');
  const orphan = lastRows.findIndex((t) => isHeading(t));
  add('heading-last-line', orphan < 0, orphan < 0 ? 'no heading ends a page' : `heading "${lastRows[orphan]}" is the last line of page ${orphan + 1}`);

  const file = basename(o.pdf);
  const okName = o.kind === 'cv' ? /^[A-Z][A-Za-z]+(-[A-Z][A-Za-z]+)+-CV\.(pdf|docx)$/.test(file) : /^[A-Z][A-Za-z]+(-[A-Z][A-Za-z]+)+-Cover-Letter(-[\w-]+)?\.(pdf|docx)$/.test(file);
  add('file-name', okName, `"${file}" ${okName ? 'matches' : 'should look like'} ${o.kind === 'cv' ? 'Firstname-Lastname-CV.pdf' : 'Firstname-Lastname-Cover-Letter-Company.pdf'}`);
  const title = /^Title:\s*(.+)$/m.exec(info)?.[1], author = /^Author:\s*(.+)$/m.exec(info)?.[1];
  add('pdf-metadata', !!title && !!author, `title ${title ? 'set' : 'missing'}, author ${author ? 'set' : 'missing'}`);
  const kb = statSync(o.pdf).size / 1024;
  add('file-size', kb < 2560, `${kb.toFixed(0)} KB (limit 2560 KB)`);
  return out;
}

/** Header block = name, headline, contact line. Same text and same type size in CV and letter (design-spec 5.8). */
export function headerCompare(cvPdf: string, letterPdf: string): LayoutResult[] {
  const block = (pdf: string, anchor?: string) => {
    const rows = readPages(pdf)[0].rows;
    const i = anchor ? rows.findIndex((r) => r.text === anchor) : 0;
    if (i < 0) return undefined;
    let j = i + 1;
    while (j < rows.length && j < i + 4 && !isHeading(rows[j].text) && rows[j].y - rows[j - 1].y < 20) j++;
    return rows.slice(i, j);
  };
  const cv = block(cvPdf), letter = cv && block(letterPdf, cv[0].text);
  if (!cv || !letter) return [{ id: 'header-match', ok: false, message: `CV name line "${cv?.[0].text}" not found in the letter` }];
  const a = cv.map((r) => r.text).join(' | '), b = letter.map((r) => r.text).join(' | ');
  const size = (r: Row) => Math.max(...r.words.map((w) => w.y1 - w.y0)) / BOX;
  const sizeDiff = Math.max(...cv.slice(0, 3).map((r, k) => Math.abs(size(r) - size(letter[k] ?? r))));
  return [
    { id: 'header-match', ok: a === b, message: a === b ? 'CV and letter share the same header text' : `header differs. CV: "${a}" Letter: "${b}"` },
    { id: 'header-size', ok: sizeDiff <= 0.4, message: `header type sizes differ by up to ${sizeDiff.toFixed(1)} pt (limit 0.4)` },
  ];
}

export function formatLayout(title: string, rs: LayoutResult[]): string {
  const fails = rs.filter((r) => !r.ok).length;
  return [`${title}: ${fails ? `${fails} FAIL` : 'PASS'}`, ...rs.map((r) => `  [${r.ok ? 'pass' : 'FAIL'}] ${r.id}: ${r.message}`)].join('\n');
}
