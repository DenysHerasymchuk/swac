import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import JSZip from 'jszip';

/** Raw CV lines with the original gaps kept: 2+ spaces mark a right-aligned column (dates, locations) and leading spaces mark indent. */
export async function readRaw(file: string): Promise<string[]> {
  const head = readFileSync(file).subarray(0, 4).toString('latin1');
  if (head.startsWith('%PDF')) {
    return execFileSync('pdftotext', ['-layout', file, '-'], { encoding: 'utf8', maxBuffer: 64e6 })
      .normalize('NFKC').replace(/\f/g, '\n').split('\n').map((l) => l.replace(/\s+$/, '')).filter((l) => l.trim());
  }
  if (!head.startsWith('PK')) throw new Error('unsupported file: only PDF and DOCX');
  const zip = await JSZip.loadAsync(readFileSync(file));
  const xml = await zip.file('word/document.xml')?.async('string');
  if (!xml) throw new Error('not a DOCX: word/document.xml missing');
  return [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)]
    .map((p) => {
      const text = [...p[0].matchAll(/<w:t[^>]*>([^<]*)<\/w:t>|<w:tab\/>/g)].map((t) => (t[1] ?? '   ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')).join('');
      return /<w:numPr>/.test(p[0]) ? ` • ${text}` : ` ${text}`; // docx bullets are list numbering, not glyphs
    })
    .map((l) => l.normalize('NFKC').replace(/\s+$/, ''))
    .filter((l) => l.trim());
}
