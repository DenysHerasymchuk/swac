import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import JSZip from 'jszip';

export interface Extracted {
  fileName: string;
  format: 'pdf' | 'docx';
  bytes: number;
  pages: number;
  lines: string[]; // normalised reading order
  words: number;
  multiColumn: boolean;
  contactInHeaderFooter: boolean;
  tables: number;
  textBoxes: number;
  images: number;
  scanned: boolean;
}

const BULLETS = /^[•▪●–*➤]\s+/;
export function normalise(text: string): string[] {
  return text
    .normalize('NFKC')
    .replace(/\f/g, '\n')
    .split('\n')
    .map((l) => l.trim().replace(BULLETS, '- ').replace(/[ \t]+/g, ' '))
    .filter(Boolean);
}

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE = /(?:\+|00)?\d[\d\s./-]{7,}\d/;

function pdf(file: string): Extracted {
  const run = (cmd: string, args: string[]) => execFileSync(cmd, args, { encoding: 'utf8', maxBuffer: 64e6 });
  const info = run('pdfinfo', [file]);
  const pages = Number(/Pages:\s+(\d+)/.exec(info)?.[1] ?? 1);
  const lines = normalise(run('pdftotext', ['-layout', file, '-']));
  const bbox = run('pdftotext', ['-bbox-layout', file, '-']);
  let multiColumn = false;
  let bandText = '';
  let bodyText = '';
  for (const pg of bbox.split('<page ').slice(1)) {
    const [w, h] = [/width="([\d.]+)"/.exec(pg), /height="([\d.]+)"/.exec(pg)].map((m) => Number(m?.[1]));
    const ls = [...pg.matchAll(/<line xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([\s\S]*?)<\/line>/g)].map((m) => ({
      x0: +m[1], y0: +m[2], x1: +m[3], y1: +m[4], text: [...m[5].matchAll(/>([^<]*)<\/word>/g)].map((x) => x[1]).join(' '),
    }));
    for (const l of ls) (l.y0 < h * 0.07 || l.y1 > h * 0.93 ? (bandText += ' ' + l.text) : (bodyText += ' ' + l.text));
    const body = ls.filter((l) => l.y0 > h * 0.18);
    for (let x = w * 0.25; x < w * 0.75 && !multiColumn; x += 2) {
      let end = x;
      while (end < w * 0.75 && !body.some((l) => l.x0 < end && l.x1 > end)) end += 1;
      if (end - x >= 18) {
        const cover = (side: (l: (typeof ls)[0]) => boolean) => body.filter(side).reduce((s, l) => s + (l.y1 - l.y0), 0) / h;
        if (cover((l) => l.x1 <= x) >= 0.4 && cover((l) => l.x0 >= end) >= 0.4) multiColumn = true;
      }
      x = end;
    }
  }
  const images = run('pdfimages', ['-list', file]).split('\n').slice(2).filter(Boolean).length;
  const words = lines.join(' ').split(/\s+/).filter(Boolean).length;
  const contactInHeaderFooter =
    (EMAIL.test(bandText) && !EMAIL.test(bodyText)) || (PHONE.test(bandText) && !PHONE.test(bodyText));
  const scanned = words < 40 || (images >= pages && words / pages < 25);
  return { fileName: basename(file), format: 'pdf', bytes: statSync(file).size, pages, lines, words, multiColumn, contactInHeaderFooter, tables: 0, textBoxes: 0, images, scanned };
}

async function docx(file: string): Promise<Extracted> {
  const zip = await JSZip.loadAsync(readFileSync(file));
  const doc = (await zip.file('word/document.xml')?.async('string')) ?? '';
  if (!doc) throw new Error('not a DOCX: word/document.xml missing');
  const para = (xml: string) => [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map((p) => [...p[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>|<w:tab\/>/g)].map((t) => t[1] ?? ' ').join(''));
  const boxes = [...doc.matchAll(/<w:txbxContent>[\s\S]*?<\/w:txbxContent>/g)].map((m) => m[0]);
  const bodyXml = boxes.reduce((x, b) => x.replace(b, ''), doc);
  const lines = normalise([...para(bodyXml), ...boxes.flatMap(para)].join('\n'));
  let hf = '';
  for (const n of Object.keys(zip.files).filter((n) => /word\/(header|footer)\d*\.xml$/.test(n))) hf += para((await zip.file(n)!.async('string'))).join(' ');
  const body = lines.join(' ');
  const app = (await zip.file('docProps/app.xml')?.async('string')) ?? '';
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    fileName: basename(file), format: 'docx', bytes: statSync(file).size,
    pages: Number(/<Pages>(\d+)<\/Pages>/.exec(app)?.[1]) || Math.max(1, Math.ceil(words / 500)),
    lines, words,
    multiColumn: /<w:cols [^>]*w:num="([2-9])"/.test(doc),
    contactInHeaderFooter: (EMAIL.test(hf) && !EMAIL.test(body)) || (PHONE.test(hf) && !PHONE.test(body)),
    tables: (doc.match(/<w:tbl>/g) ?? []).length, textBoxes: boxes.length,
    images: (doc.match(/<w:drawing>/g) ?? []).length - boxes.length, scanned: false,
  };
}

export async function extract(file: string): Promise<Extracted> {
  const head = readFileSync(file).subarray(0, 4).toString('latin1');
  if (head.startsWith('%PDF')) return pdf(file);
  if (head.startsWith('PK')) return docx(file);
  throw new Error('unsupported file: only PDF and DOCX');
}
