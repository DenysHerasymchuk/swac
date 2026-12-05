import { AlignmentType, Document, LevelFormat, Packer, Paragraph, TabStopType } from 'docx';
import { A4, FONT, headerBlock, ruledHeading, run } from './docx-common.js';
import { headingFor, type CvDoc, type Section } from './cvdoc.js';

const MARGIN = 720; // 36 pt
const BODY_INDENT = 216; // 10.8 pt
const RIGHT_TAB = A4.width - 2 * MARGIN - BODY_INDENT; // tab positions count from the left margin
const body = { left: BODY_INDENT, right: BODY_INDENT };

const para = (children: ReturnType<typeof run>[], o: { before?: number; after?: number; tab?: boolean } = {}) =>
  new Paragraph({
    indent: body,
    spacing: { before: o.before ?? 0, after: o.after ?? 0, line: 240 },
    tabStops: o.tab ? [{ type: TabStopType.RIGHT, position: RIGHT_TAB }] : undefined,
    children,
  });

const bullet = (text: string) =>
  new Paragraph({
    numbering: { reference: 'bullets', level: 0 },
    spacing: { before: 0, after: 20, line: 240 },
    children: [run(text)],
  });

function sectionBody(s: Section): Paragraph[] {
  switch (s.type) {
    case 'summary':
      return [para([run(s.text)])];
    case 'experience':
      return s.entries.flatMap((e, i) => [
        para([run(e.title, { size: 22, bold: true }), run('\t' + e.dates, { size: 22 })], { tab: true, before: i ? 80 : 0 }),
        para([run(e.org, { size: 20, italics: true }), run(e.location ? '\t' + e.location : '', { size: 20, italics: true })], { tab: true }),
        ...e.bullets.map(bullet),
      ]);
    case 'projects':
      return s.entries.flatMap((e) => [
        para([run(e.name, { bold: true }), run(`: ${e.tagline}`), ...(e.meta.length ? [run(' | ' + e.meta.join(' | '))] : [])], { before: 60 }),
        ...e.bullets.map(bullet),
      ]);
    case 'education':
      return s.entries.flatMap((e, i) => [
        para([run(e.institution, { size: 22, bold: true }), run('\t' + e.place, { size: 22 })], { tab: true, before: i ? 90 : 0 }),
        para([run(e.qualification, { size: 20, italics: true }), run('\t' + e.dates, { size: 20, italics: true })], { tab: true }),
        ...(e.text ? [para([run(e.text, { size: 20 })])] : []),
      ]);
    case 'certifications':
      return s.entries.flatMap((e) => [
        para([run(e.name, { bold: true }), run(` | ${e.detail}\t${e.date}`)], { tab: true }),
        ...(e.link ? [para([run(`Verify: ${e.link}`, { size: 20 })])] : []),
      ]);
    case 'skills':
      return s.groups.map((g) => para([run(g.label, { bold: true }), run(`: ${g.items}`)], { after: 10 }));
  }
}

export async function renderCv(doc: CvDoc): Promise<Buffer> {
  const children: Paragraph[] = [...headerBlock(doc)];
  doc.sections.forEach((s, i) => {
    children.push(ruledHeading(headingFor(s.type), { size: 26, before: i === 0 ? 150 : 150, after: 90 }));
    children.push(...sectionBody(s));
  });
  const d = new Document({
    creator: doc.name,
    title: doc.title,
    styles: { default: { document: { run: { font: FONT, size: 21, language: { value: doc.language } } } } },
    numbering: {
      config: [
        {
          reference: 'bullets',
          levels: [
            {
              level: 0,
              format: LevelFormat.BULLET,
              text: '•',
              alignment: AlignmentType.LEFT,
              style: { paragraph: { indent: { left: BODY_INDENT + 288, hanging: 216 } }, run: { font: FONT } },
            },
          ],
        },
      ],
    },
    sections: [
      {
        properties: { page: { size: { width: A4.width, height: A4.height }, margin: { top: MARGIN, bottom: MARGIN, left: MARGIN, right: MARGIN } } },
        children,
      },
    ],
  });
  return Packer.toBuffer(d);
}
