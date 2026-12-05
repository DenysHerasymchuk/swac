import { AlignmentType, BorderStyle, Paragraph, TextRun } from 'docx';

export const FONT = { ascii: 'Liberation Serif', hAnsi: 'Liberation Serif', cs: 'Liberation Serif', eastAsia: 'Liberation Serif' };
export const A4 = { width: 11906, height: 16838 };

export const run = (text: string, o: { size?: number; bold?: boolean; italics?: boolean; smallCaps?: boolean } = {}) =>
  new TextRun({ text, font: FONT, size: o.size ?? 21, bold: o.bold, italics: o.italics, smallCaps: o.smallCaps });

const center = (children: TextRun[], after = 0, before = 0) =>
  new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before, after, line: 240 }, children });

/** Centered name / headline / contact block, identical in CV and letter (design-spec 2.2, 3.2). */
export function headerBlock(d: { name: string; headline: string; contact: string[] }): Paragraph[] {
  return [
    center([run(d.name, { size: 52, smallCaps: true })], 0),
    center([run(d.headline, { size: 23, bold: true })], 0, 40),
    center([run(d.contact.join(' | '), { size: 20 })], 0, 20),
  ];
}

/** Small-caps title with a full-width 0.75 pt rule under it (section heading, letter subject). */
export function ruledHeading(text: string, o: { size: number; before: number; after: number }): Paragraph {
  return new Paragraph({
    spacing: { before: o.before, after: o.after, line: 240 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, space: 1, color: '000000' } },
    children: [run(text, { size: o.size, smallCaps: true })],
  });
}
