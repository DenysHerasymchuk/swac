import { readFileSync } from 'node:fs';
import { AlignmentType, Document, ImageRun, Packer, Paragraph, TabStopType } from 'docx';
import { A4, FONT, headerBlock, ruledHeading, run } from './docx-common.js';
import type { LetterDoc } from './letterdoc.js';

const MARGIN = 1080; // 54 pt

/** Image run scaled to a target height in px (96 dpi), keeping the PNG's aspect ratio. */
function pic(path: string, heightPx: number): ImageRun {
  const data = readFileSync(path);
  const w = data.readUInt32BE(16);
  const h = data.readUInt32BE(20);
  return new ImageRun({ type: 'png', data, transformation: { width: Math.round((w / h) * heightPx), height: heightPx } });
}
const TEXT_W = A4.width - 2 * MARGIN;
const p = (text: string, after = 0, before = 0) =>
  new Paragraph({ spacing: { before, after, line: 288 }, children: [run(text, { size: 22 })] }); // 14.4 pt pitch at 11 pt

export async function renderLetter(d: LetterDoc): Promise<Buffer> {
  const top: Paragraph[] = [];
  const dateRun = run(d.date, { size: 22 });
  if (d.logoPath) {
    top.push(
      new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: TEXT_W }],
        spacing: { after: 120 },
        children: [pic(d.logoPath, 26), run('\t' + d.date, { size: 22 })],
      }),
    );
  } else {
    top.push(new Paragraph({ alignment: AlignmentType.RIGHT, spacing: { after: 120 }, children: [dateRun] }));
  }
  const children: Paragraph[] = [
    ...top,
    ...headerBlock(d),
    ...d.recipient.map((l, i) => p(l, 0, i === 0 ? 400 : 0)),
    ruledHeading(d.subject, { size: 26, before: 380, after: 300 }),
    p(d.greeting, 160),
    ...d.paragraphs.map((t) => p(t, 160)),
    p(d.closing, 0, 0),
    new Paragraph({ spacing: { before: 80 }, children: [run(d.name, { size: 22, bold: true })] }),
  ];
  if (d.signaturePath) {
    children.push(
      new Paragraph({ children: [pic(d.signaturePath, 56)] }),
    );
  }
  const doc = new Document({
    creator: d.name,
    title: d.title,
    styles: { default: { document: { run: { font: FONT, size: 22, language: { value: d.language } } } } },
    sections: [{ properties: { page: { size: { width: A4.width, height: A4.height }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } }, children }],
  });
  return Packer.toBuffer(doc);
}
