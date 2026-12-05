import { existsSync, mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { rmSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';
import { stringify } from 'yaml';
import { applicationDir, fileBase, GLOBAL_CONFIG, loadConfig, LOCAL_CONFIG, resolveProfile, type Config } from './config/config.js';
import { initPanel } from './ui.js';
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
  init [--local] [--dir <path>] [--profile <path>] [--layout <tpl>] [--yes]    write a config (global, or ./swac.yaml with --local)
  config                                                                       show the settings swac will use here
  path --company <c> --role <r>                                                folder for one application
  render cv [--profile <yaml>] [--selection <json>] (--out <dir> | --company <c> --role <r>) [--name <base>]
  render letter --letter <json> (--out <dir> | --company <c> --role <r>) [--logo <png>] [--signature <png>]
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

/** Target folder: --out wins, else the config layout from --company and --role. */
function targetDir(rest: string[], config: Config, who: string): string {
  const out = arg(rest, '--out');
  if (out) return resolve(out);
  const company = arg(rest, '--company'), role = arg(rest, '--role');
  if (!company || !role) throw new Error('give --out <dir>, or --company and --role');
  return applicationDir(config, { company, role, name: who });
}

/** Drop the formats the config does not keep (always keeps at least one). */
function keepFormats(dir: string, base: string, config: Config): string {
  const keep: string[] = config.formats.length ? config.formats : ['pdf'];
  for (const ext of ['pdf', 'docx'] as const) if (!keep.includes(ext)) rmSync(join(dir, `${base}.${ext}`), { force: true });
  return keep.map((e) => `${base}.${e}`).join(' and ');
}

async function init(rest: string[]): Promise<void> {
  const local = rest.includes('--local');
  const target = local ? LOCAL_CONFIG(process.cwd()) : GLOBAL_CONFIG();
  if (existsSync(target)) throw new Error(`${target} already exists; edit it by hand`);
  const ask = async (q: string, def: string, flag: string): Promise<string> => {
    const given = arg(rest, flag);
    if (given !== undefined) return given;
    if (rest.includes('--yes') || !process.stdin.isTTY) return def;
    const rl = createInterface({ input: process.stdin, output: process.stdout });
    const a = (await rl.question(`${q} [${def}]: `)).trim();
    rl.close();
    return a || def;
  };
  const dir = await ask('Folder for your applications', '.', '--dir');
  const layout = await ask('Subfolder per application', '{company}-{role}', '--layout');
  const profile = await ask('Path to your profile (empty = auto)', '', '--profile');
  const cfg = { ...(profile ? { profile } : {}), output: { dir, layout }, names: { cv: '{Name}-CV', letter: '{Name}-Cover-Letter-{Company}' }, formats: ['pdf', 'docx'], defaults: { checkpoint: true } };
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, stringify(cfg));
  const { config } = loadConfig();
  const profilePath = resolveProfile(config);
  console.log(initPanel({ config: target, output: `${config.output.dir}/${config.output.layout}`, profile: profilePath, profileFound: existsSync(profilePath) }));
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
  if (cmd === 'init') return init([sub, ...rest].filter(Boolean) as string[]);
  if (cmd === 'config') {
    const { config, sources } = loadConfig();
    console.log(JSON.stringify({ sources: sources.length ? sources : ['(none: built-in defaults)'], profile: resolveProfile(config), ...config }, null, 2));
    return;
  }
  if (cmd === 'path') {
    const { config } = loadConfig();
    console.log(targetDir([sub, ...rest].filter(Boolean) as string[], config, ''));
    return;
  }
  if (cmd === 'render' && sub === 'cv') {
    const { config } = loadConfig();
    const profile = arg(rest, '--profile') ?? resolveProfile(config);
    const selection = arg(rest, '--selection');
    if (!selection && !existsSync(profile)) throw new Error(`no profile at ${profile}. Run: swac import <your-cv.pdf> --out profile.yaml (or /swac:onboard)`);
    const loaded = selection ? undefined : loadProfile(profile);
    if (loaded) loaded.preferences = { ...config.defaults, ...loaded.preferences };
    const doc: CvDoc = selection ? JSON.parse(readFileSync(selection, 'utf8')) : cvFromProfile(loaded!);
    const company = arg(rest, '--company') ?? '';
    const dir = targetDir(rest, config, doc.name);
    mkdirSync(dir, { recursive: true });
    const base = arg(rest, '--name') ?? fileBase(config, 'cv', { name: doc.name, company });
    const docx = join(dir, `${base}.docx`);
    writeFileSync(docx, await renderCv(doc));
    toPdf(docx, dir);
    console.log(`wrote ${keepFormats(dir, base, config)} in ${dir}`);
    return;
  }
  if (cmd === 'render' && sub === 'letter') {
    const { config } = loadConfig();
    const file = arg(rest, '--letter');
    if (!file) throw new Error('render letter needs --letter <json>');
    const doc: LetterDoc = JSON.parse(readFileSync(file, 'utf8'));
    doc.signaturePath = arg(rest, '--signature') ?? doc.signaturePath;
    const words = wordCount(doc);
    if (words < 300 || words > 400) console.warn(`warning: letter body is ${words} words (target 300 to 400)`);
    const company = arg(rest, '--company') ?? '';
    const dir = targetDir(rest, config, doc.name);
    // company logo, top left: --logo, else the letter's own path, else notes/logo.png in the application folder
    const auto = join(dir, 'notes', 'logo.png');
    doc.logoPath = arg(rest, '--logo') ?? doc.logoPath ?? (existsSync(auto) ? auto : undefined);
    mkdirSync(dir, { recursive: true });
    const base = arg(rest, '--name') ?? fileBase(config, 'letter', { name: doc.name, company });
    const docx = join(dir, `${base}.docx`);
    writeFileSync(docx, await renderLetter(doc));
    toPdf(docx, dir);
    console.log(`wrote ${keepFormats(dir, base, config)} in ${dir} (${words} words)`);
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
  const missing = e?.code === 'ENOENT' && typeof e.path === 'string' && !e.path.includes('/') && !e.path.includes('\\');
  if (missing) console.error(`${e.path} is not installed. swac needs LibreOffice and poppler-utils: see "Install the requirements" in the README.`);
  else console.error(String(e instanceof Error ? e.message : e));
  process.exit(1);
});
