import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { loadProfile } from './profile/load.js';
import { cvFromProfile, type CvDoc } from './render/cvdoc.js';
import { renderCv } from './render/docx-cv.js';
import { extract } from './ats/extract.js';
import { check, format } from './ats/check.js';
import { parsePosting } from './ats/posting.js';
import { formatLayout, headerCompare, layoutCheck } from './review/layout.js';
import { reviewPrep } from './review/prep.js';
import { importCv } from './import/import.js';
import { renderLetter } from './render/docx-letter.js';
import { wordCount, type LetterDoc } from './render/letterdoc.js';

const HELP = `swac <command>
  import <cv.pdf|cv.docx> [--out <yaml>]                                       draft profile from an existing CV
  render cv --profile <yaml> [--selection <json>] --out <dir> [--name <base>]   CV as DOCX + PDF
  render letter --letter <json> --out <dir> [--logo <png>] [--signature <png>]    cover letter as DOCX + PDF
  check <cv.pdf|cv.docx> --posting <posting.md> [--json]                       ATS estimate
  check --layout <pdf> [--kind cv|letter] [--docx <docx>] [--pages-max <n>] [--header-of <cv.pdf>]   layout lint, exit 2 on fail
  review-prep <folder> [--pages-max <n>]                                       page images, text and layout report
  --help`;

function arg(args: string[], flag: string): string | undefined {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
}

export function toPdf(docx: string, outDir: string): void {
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', outDir, docx], { stdio: 'ignore' });
}

async function main(argv: string[]): Promise<void> {
  const [cmd, sub, ...rest] = argv;
  if (cmd === 'import') {
    if (!sub) throw new Error('import needs a CV file (PDF or DOCX)');
    const { yaml, todos } = await importCv(sub);
    const out = arg(rest, '--out');
    if (!out) console.log(yaml);
    else {
      if (existsSync(out)) throw new Error(`${out} already exists; choose another --out so no profile is overwritten`);
      mkdirSync(dirname(resolve(out)), { recursive: true });
      writeFileSync(out, yaml);
      console.log(`wrote draft profile ${out} (${todos} TODO notes to resolve)`);
    }
    return;
  }
  if (cmd === 'render' && sub === 'cv') {
    const profile = arg(rest, '--profile');
    const out = arg(rest, '--out');
    if (!profile || !out) throw new Error('render cv needs --profile and --out');
    const selection = arg(rest, '--selection');
    const doc: CvDoc = selection ? JSON.parse(readFileSync(selection, 'utf8')) : cvFromProfile(loadProfile(profile));
    const dir = resolve(out);
    mkdirSync(dir, { recursive: true });
    const base = arg(rest, '--name') ?? `${doc.name.replace(/\s+/g, '-')}-CV`;
    const docx = join(dir, `${base}.docx`);
    writeFileSync(docx, await renderCv(doc));
    toPdf(docx, dir);
    console.log(`wrote ${base}.docx and ${base}.pdf in ${dir}`);
    return;
  }
  if (cmd === 'render' && sub === 'letter') {
    const file = arg(rest, '--letter');
    const out = arg(rest, '--out');
    if (!file || !out) throw new Error('render letter needs --letter and --out');
    const doc: LetterDoc = JSON.parse(readFileSync(file, 'utf8'));
    doc.logoPath = arg(rest, '--logo') ?? doc.logoPath;
    doc.signaturePath = arg(rest, '--signature') ?? doc.signaturePath;
    const words = wordCount(doc);
    if (words < 300 || words > 400) console.warn(`warning: letter body is ${words} words (target 300 to 400)`);
    const dir = resolve(out);
    mkdirSync(dir, { recursive: true });
    const base = arg(rest, '--name') ?? `${doc.name.replace(/\s+/g, '-')}-Cover-Letter`;
    const docx = join(dir, `${base}.docx`);
    writeFileSync(docx, await renderLetter(doc));
    toPdf(docx, dir);
    console.log(`wrote ${base}.docx and ${base}.pdf in ${dir} (${words} words)`);
    return;
  }
  if (cmd === 'check' && (sub === '--layout' || rest.includes('--layout'))) {
    const pdf = sub === '--layout' ? rest[0] : sub;
    if (!pdf) throw new Error('check --layout needs a PDF');
    const kind = (arg(rest, '--kind') ?? (/letter/i.test(pdf) ? 'letter' : 'cv')) as 'cv' | 'letter';
    const rs = await layoutCheck({ pdf, kind, docx: arg(rest, '--docx'), pagesMax: Number(arg(rest, '--pages-max') ?? 1) });
    const cvPdf = arg(rest, '--header-of');
    if (cvPdf) rs.push(...headerCompare(cvPdf, pdf));
    console.log(formatLayout(pdf, rs));
    process.exitCode = rs.some((r) => !r.ok) ? 2 : 0;
    return;
  }
  if (cmd === 'review-prep') {
    if (!sub) throw new Error('review-prep needs a folder');
    const rs = await reviewPrep(resolve(sub), Number(arg(rest, '--pages-max') ?? 1));
    process.exitCode = rs.some((r) => !r.ok) ? 2 : 0;
    return;
  }
  if (cmd === 'check') {
    const posting = arg(rest, '--posting');
    if (!sub || !posting) throw new Error('check needs <file> and --posting <posting.md>');
    const r = check(await extract(sub), parsePosting(readFileSync(posting, 'utf8')));
    console.log(rest.includes('--json') ? JSON.stringify(r, null, 2) : format(r));
    process.exitCode = r.knockouts.length ? 2 : 0;
    return;
  }
  console.log(HELP);
}

main(process.argv.slice(2)).catch((e) => {
  console.error(String(e instanceof Error ? e.message : e));
  process.exit(1);
});
