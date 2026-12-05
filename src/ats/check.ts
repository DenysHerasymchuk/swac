import { ACTION_VERBS, ALIASES, CLICHES, GENERIC_FILENAMES, IMPLIES, SENIORITY, STANDARD_HEADINGS, WEAK_OPENERS, DUTCH_STOP, ENGLISH_STOP } from './lexicon.js';
import type { Extracted } from './extract.js';
import type { Target } from './posting.js';

export interface Issue { id: string; severity: 'critical' | 'major' | 'minor' | 'info'; gain: number; message: string; fix: string }
export interface Report {
  estimate: true; score: number; grade: 'strong' | 'good' | 'fair' | 'weak'; capped: boolean; knockouts: string[];
  categories: Record<'parseability' | 'keywords' | 'relevance' | 'quality', { score: number; max: number }>;
  checks: Record<string, { points: number; max: number }>;
  matched: { skill: string; credit: number; section: string }[]; missing: string[]; stuffing: boolean; language: string;
  issues: Issue[]; seen: string[];
}

type Kind = 'contact' | 'summary' | 'experience' | 'projects' | 'education' | 'certifications' | 'skills' | 'languages' | 'volunteering' | 'other';
const CREDIT: Record<string, number> = { experience: 1, projects: 1, summary: 0.8, skills: 0.6, education: 0.6, other: 0.6 };
const RANK = ['other', 'education', 'skills', 'summary', 'projects', 'experience'];
const MON = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?';
const DATE = new RegExp(`((?:${MON}\\s+)?(?:19|20)\\d{2})\\s*[-–]\\s*((?:${MON}\\s+)?(?:(?:19|20)\\d{2})|present|heden|now)`, 'i');
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matcher = (s: string) => new RegExp(`(?<![\\w+#.])(?:${[s, ...(ALIASES[s] ?? [])].map(esc).join('|')})(?![\\w+#]|\\.\\w)`, 'gi');
const mIdx = (d: string, end: boolean) => {
  if (/present|heden|now/i.test(d)) { const n = new Date(); return n.getFullYear() * 12 + n.getMonth(); }
  const y = Number(/(?:19|20)\d{2}/.exec(d)![0]);
  const m = MONTHS.findIndex((x) => d.toLowerCase().includes(x));
  return y * 12 + (m >= 0 ? m : end ? 11 : 0);
};

export function check(x: Extracted, t: Target, today = new Date()): Report {
  const issues: Issue[] = [];
  const checks: Report['checks'] = {};
  const put = (id: string, points: number, max: number, message = '', fix = '') => {
    checks[id] = { points, max };
    if (points < max && message) issues.push({ id, severity: max - points >= 4 ? 'major' : 'minor', gain: max - points, message, fix });
  };

  // sections
  const sections: { kind: Kind; heading: string; lines: string[] }[] = [{ kind: 'contact', heading: '', lines: [] }];
  for (const line of x.lines) {
    const norm = line.toLowerCase().replace(/[:.]+$/, '');
    const std = norm.split(' ').length <= 5 ? STANDARD_HEADINGS[norm] : undefined;
    if (std) sections.push({ kind: std as Kind, heading: norm, lines: [] });
    else sections[sections.length - 1].lines.push(line);
  }
  const sec = (k: Kind) => sections.filter((s) => s.kind === k);
  const text = x.lines.join('\n');
  const body = (k: Kind) => sec(k).flatMap((s) => s.lines);

  // language
  const ws = text.toLowerCase().split(/\W+/).filter(Boolean);
  const en = ws.filter((w) => ENGLISH_STOP.includes(w)).length, nl = ws.filter((w) => DUTCH_STOP.includes(w)).length;
  const language = Math.max(en, nl) / Math.max(ws.length, 1) < 0.02 ? 'unknown' : en >= nl ? 'en' : 'nl';

  // knockouts
  const email = /[\w.+-]+@[\w-]+\.[\w.-]+/.test(text);
  const phone = /(?:\+|00)?\d[\d\s./-]{7,}\d/.test(text);
  const knockouts: string[] = [];
  if (!email) knockouts.push('No email address found.');
  if (!phone) knockouts.push('No phone number found.');
  if (x.scanned) knockouts.push('The file looks scanned or unreadable (almost no text).');
  if (x.pages > 4 || x.bytes > 5 * 1024 * 1024) knockouts.push('More than 4 pages or larger than 5 MB.');

  // parseability
  const spaced = /\b(?:[A-Za-z] ){3,}[A-Za-z]\b/.test(text);
  put('parse.text-readable', x.scanned ? 0 : spaced ? 3 : 5, 5, x.scanned ? 'Almost no text could be read.' : 'Letters are spaced apart (like "J O H N").', 'Use normal letter spacing and real text, not an image.');
  put('parse.reading-order', x.multiColumn ? 0 : 4, 4, 'Two columns found. Some parsers read across both columns and mix the lines.', 'Use one column.');
  const found = ['experience', 'education', 'skills'].filter((k) => sec(k as Kind).length).length;
  put('parse.standard-headings', found === 3 ? 4 : found === 2 ? 2 : 0, 4, 'Experience, education or skills heading missing or not standard.', 'Use plain headings: Experience, Education, Skills.');
  put('parse.contact-in-body', x.contactInHeaderFooter || !email || !phone ? 0 : 3, 3, 'Contact details sit in a header or footer, or are missing.', 'Put email and phone in the page body.');
  put('parse.no-tables-textboxes', x.tables || x.textBoxes ? 0 : 3, 3, 'Tables or text boxes found.', 'Use plain paragraphs and tab stops.');
  const nameOk = !GENERIC_FILENAMES.test(x.fileName) && /[A-Za-z]{2,}[-_ ][A-Za-z]{2,}|cv|resume/i.test(x.fileName);
  put('parse.file-basics', x.pages <= 2 && nameOk ? 1 : 0, 1, 'More than 2 pages or generic file name.', 'Name it like Firstname-Lastname-CV.pdf.');
  if (x.bytes > 2.5 * 1024 * 1024) issues.push({ id: 'info.file-size', severity: 'info', gain: 0, message: 'File is over 2.5 MB; Greenhouse cannot parse files that large.', fix: 'Shrink images.' });

  // keywords
  const spans = sections.map((s) => ({ kind: s.kind, text: s.lines.join('\n') }));
  const evidence = (skill: string) => {
    let best = -1, bestKind = '';
    let count = 0;
    for (const s of spans) {
      const n = s.text.split('\n').filter((l) => matcher(skill).test(l)).length; // lines, not raw hits: "React, React Router" is one mention
      if (!n) continue;
      count += n;
      const kind = s.kind === 'contact' ? 'summary' : ['experience', 'projects', 'summary', 'skills', 'education'].includes(s.kind) ? s.kind : 'other';
      if (RANK.indexOf(kind) > best) { best = RANK.indexOf(kind); bestKind = kind; }
    }
    return { kind: bestKind, count };
  };
  const hit = new Map<string, { credit: number; section: string; count: number }>();
  const resolve = (skill: string) => {
    const e = evidence(skill);
    if (e.kind) return { credit: CREDIT[e.kind], section: e.kind, count: e.count };
    for (const [from, tos] of Object.entries(IMPLIES)) if (tos.includes(skill) && evidence(from).kind) return { credit: 0.5, section: `implied by ${from}`, count: 0 };
    return undefined;
  };
  const all = [...t.must.map((m) => m.skill), ...t.nice];
  for (const s of all) { const r = resolve(s); if (r) hit.set(s, r); }
  const skillItems = body('skills').join(' ').split(/[,:]/).length;
  const only = all.filter((s) => hit.get(s)?.section === 'skills').length;
  const stuffing = [...hit.values()].some((h) => h.count > Math.max(8, x.words / 60)) || skillItems > 45 || (all.length > 0 && only / all.length > 0.7);
  const f = stuffing ? 0.6 : 1;
  const sumW = t.must.reduce((s, m) => s + m.weight, 0);
  const must = t.must.reduce((s, m) => s + (hit.get(m.skill)?.credit ?? 0) * m.weight, 0) / sumW;
  const nice = t.nice.length ? t.nice.reduce((s, k) => s + (hit.get(k)?.credit ?? 0), 0) / t.nice.length : 1;
  const missing = t.must.filter((m) => !hit.has(m.skill)).map((m) => m.skill);
  put('kw.must', +(30 * must * f).toFixed(1), 30, missing.length ? `Not found on the CV: ${missing.join(', ')}.` : 'Must-have skills appear only in weak places or stuffing was detected.', 'Add these core skills only if you really have them, in a bullet that shows where you used them.');
  put('kw.nice', +(7 * nice * f).toFixed(1), 7, 'Some nice-to-have skills are missing.', 'Add them where true.');
  const certsOk = !t.certs.length || t.certs.some((c) => evidence(c).kind || new RegExp(esc(c), 'i').test(body('certifications').join(' ')));
  put('kw.certs', certsOk ? +(3 * f).toFixed(1) : 0, 3, 'No matching certification.', 'List relevant certificates with a verify link.');
  if (stuffing) issues.push({ id: 'stuffing', severity: 'major', gain: 0, message: 'Keyword stuffing detected (very repeated keywords, a huge skills list, or skills only in the skills list).', fix: 'Show skills inside bullets and keep the list short.' });

  // relevance
  const exp = sec('experience');
  const expEntries = exp.flatMap((s) => s.lines).filter((l) => DATE.test(l));
  const strip = (s: string) => s.toLowerCase().replace(SENIORITY, '').replace(/\s+/g, '').replace(/[^a-z]/g, '');
  const titleHit = (s: string) => t.titles.some((tt) => strip(s).includes(strip(tt)));
  const titleInExp = expEntries.some((l) => titleHit(l.replace(DATE, '')));
  const titleInTop = titleHit([...sec('contact').flatMap((s) => s.lines), ...body('summary')].join(' '));
  put('rel.title', !t.titles.length || titleInExp ? 8 : titleInTop ? 4 : 0, 8, 'Target job title not found in your experience.', 'Use the posting\'s title wording in your headline if it is true.');
  const skillsAll = [...t.must.map((m) => m.skill), ...t.nice];
  const relevant = (blk: string[]) => skillsAll.some((s) => matcher(s).test(blk.join(' '))) || titleHit(blk.join(' '));
  let months = 0;
  const ranges: [number, number][] = [];
  for (const s of exp) {
    let cur: string[] = [];
    const flush = (lines: string[]) => { const d = lines.map((l) => DATE.exec(l)).find(Boolean); if (d && relevant(lines)) ranges.push([mIdx(d[1], false), mIdx(d[2], true)]); };
    for (const l of s.lines) { if (DATE.test(l)) { flush(cur); cur = [l]; } else cur.push(l); }
    flush(cur);
  }
  ranges.sort((a, b) => a[0] - b[0]);
  let end = -1;
  for (const [a, b] of ranges) { months += Math.max(0, b - Math.max(a, end)) + (a > end ? 0 : 0); end = Math.max(end, b); }
  const projBlocks = sec('projects').flatMap((s) => s.lines.join('\n').split(/\n(?=[^-])/)).filter((b) => relevant([b]));
  put('rel.experience', months >= 12 ? 6 : months >= 6 ? 4 : months >= 1 || projBlocks.length >= 2 ? 2 : 0, 6, 'Little relevant experience visible.', 'Lead with the most relevant roles and projects.');
  put('rel.education', !t.education.length || t.education.some((e) => new RegExp(esc(e), 'i').test(body('education').join(' '))) ? 4 : 0, 4, 'Study field does not match the posting.', 'Mention relevant courses.');
  put('rel.projects', skillsAll.filter((s) => matcher(s).test(body('projects').join(' '))).length >= 3 ? 2 : 0, 2, 'Projects section does not show 3 relevant skills.', 'Name the stack in each project.');

  // quality (what a human skims)
  const bullets = [...exp, ...sec('projects'), ...sec('volunteering')].flatMap((s) => s.lines).filter((l) => l.startsWith('- ')).map((l) => l.slice(2));
  const share = (p: (b: string) => boolean) => (bullets.length ? bullets.filter(p).length / bullets.length : 0);
  const q = share((b) => /\d|%|€|\b(week|month|year)s?\b/i.test(b));
  put('q.quantified', q >= 0.4 ? 5 : q >= 0.2 ? 3 : q > 0 ? 1 : 0, 5, 'Few bullets contain a number.', 'Add the size, time saved or result where true.');
  const av = share((b) => ACTION_VERBS.has(b.split(/\s+/)[0].toLowerCase().replace(/[^a-z]/g, '')));
  put('q.action-verbs', av >= 0.6 ? 4 : av >= 0.3 ? 2 : 0, 4, 'Many bullets do not start with an action verb.', 'Start bullets with Built, Led, Reduced, Automated.');
  const words = stuffing ? x.words - body('skills').join(' ').split(/\s+/).length : x.words;
  put('q.length', words >= 300 && words <= 900 && x.pages <= 2 ? 3 : words >= 200 && words <= 1200 ? 1 : 0, 3, `CV has ${words} words.`, 'Aim for 300 to 900 words.');
  const dated = [...exp, ...sec('education')].flatMap((s) => s.lines).filter((l) => DATE.test(l)).map((l) => DATE.exec(l)!);
  const bad = dated.some((d) => mIdx(d[1], false) > mIdx(d[2], true)) || dated.some((d) => mIdx(d[1], false) > today.getFullYear() * 12 + today.getMonth());
  const styles = new Set(dated.map((d) => (/[a-z]/i.test(d[1]) ? 'mon-year' : 'year')));
  put('q.dates', dated.length && !bad && styles.size === 1 ? 3 : 0, 3, 'Dates missing, inconsistent or out of order.', 'Use one format, like Mon YYYY - Mon YYYY.');
  const lowerBul = bullets.map((b) => b.toLowerCase());
  const toneOk = !stuffing && !lowerBul.some((b) => /\b(i|my|me)\b/.test(b) || WEAK_OPENERS.some((w) => b.startsWith(w))) && !CLICHES.some((c) => text.toLowerCase().includes(c));
  put('q.tone', toneOk ? 2 : 0, 2, 'First person, cliché or weak opener found.', 'Write bullets without "I", and cut clichés.');
  const li = /linkedin\.com/i.test(text), gh = /github\.com|portfolio|\.dev\b/i.test(text);
  put('q.links', t.technical ? (li ? 1 : 0) + (gh ? 1 : 0) : li ? 2 : 0, 2, 'LinkedIn or GitHub link missing.', 'Add profile and proof links.');
  put('q.summary', sec('summary').some((s) => s.lines.join(' ').length > 40) ? 1 : 0, 1, 'No summary.', 'Add 2 to 3 sentences.');

  const sum = (p: string) => Object.entries(checks).filter(([k]) => k.startsWith(p)).reduce((s, [, v]) => s + v.points, 0);
  const cat = (p: string, max: number) => ({ score: +sum(p).toFixed(1), max });
  const categories = { parseability: cat('parse.', 20), keywords: cat('kw.', 40), relevance: cat('rel.', 20), quality: cat('q.', 20) };
  let score = Object.values(categories).reduce((s, c) => s + c.score, 0);
  const capped = knockouts.length > 0 && score > 30;
  if (capped) score = 30;
  score = Math.round(score);
  for (const k of knockouts) issues.unshift({ id: 'knockout', severity: 'critical', gain: 0, message: k, fix: 'Fix this first.' });
  issues.sort((a, b) => (a.severity === 'critical' ? -1 : b.severity === 'critical' ? 1 : b.gain - a.gain));
  return {
    estimate: true, score, grade: score >= 80 ? 'strong' : score >= 65 ? 'good' : score >= 45 ? 'fair' : 'weak', capped, knockouts, categories, checks,
    matched: [...hit].map(([skill, h]) => ({ skill, credit: h.credit, section: h.section })), missing, stuffing, language, issues: issues.slice(0, 8), seen: x.lines.slice(0, 40),
  };
}

export function format(r: Report): string {
  const c = r.categories;
  return [
    `ATS estimate: ${r.score}/100 (${r.grade})${r.capped ? ' (capped at 30 by a knockout)' : ''}`,
    'This is an estimate. No ATS vendor publishes its weights and real systems differ; a low score is a diagnostic, not a rejection.',
    '',
    ...(r.knockouts.length ? ['Knockouts (simulation: the CV may never be seen):', ...r.knockouts.map((k) => `  - ${k}`), ''] : []),
    `parseability ${c.parseability.score}/20 | keywords ${c.keywords.score}/40 | relevance ${c.relevance.score}/20 | quality ${c.quality.score}/20`,
    '(quality models what a human skims after the ATS; it is not an ATS feature)',
    '',
    `Matched: ${r.matched.map((m) => `${m.skill} (${m.section})`).join(', ') || 'none'}`,
    `Missing: ${r.missing.join(', ') || 'none'}`,
    '',
    'Top issues:',
    ...r.issues.map((i) => `  [${i.severity}] ${i.message} Fix: ${i.fix}`),
    '',
    'What the ATS saw (first 40 lines):',
    ...r.seen.map((l) => `  ${l}`),
  ].join('\n');
}
