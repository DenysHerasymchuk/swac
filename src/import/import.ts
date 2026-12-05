import { Document } from 'yaml';
import { STANDARD_HEADINGS } from '../ats/lexicon.js';
import type { Profile } from '../profile/types.js';
import { readRaw } from './read.js';

const MON = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONRE = '(?:jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec)[a-z]*\\.?';
const DATE = new RegExp(`((?:${MONRE}\\s+)?(?:19|20)\\d{2})\\s*[-–]\\s*((?:${MONRE}\\s+)?(?:19|20)\\d{2}|present|heden|now)(\\s*\\(expected\\))?`, 'i');
const SINGLE = new RegExp(`^(?:${MONRE}\\s+)?(?:19|20)\\d{2}$`, 'i');
const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE = /\+?\d[\d ()./-]{7,}\d/;
const LINK = /(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z]{2,})+\/[^\s|,]+/i;
const CEFR = /^(A1|A2|B1|B2|C1|C2|native)$/i;

type Todo = { path: (string | number)[]; note: string };

/** "Sep 2024" -> "2024-09"; "Present" -> "present". A bare year gets month 01 (start) or 12 (end) and a TODO. */
function ym(v: string, end: boolean, path: (string | number)[], todos: Todo[]): string {
  if (/present|heden|now/i.test(v)) return 'present';
  const y = /(?:19|20)\d{2}/.exec(v)![0];
  const m = MON.findIndex((x) => v.toLowerCase().includes(x));
  if (m < 0) todos.push({ path, note: `only the year was on the CV: confirm the month` });
  return `${y}-${String(m >= 0 ? m + 1 : end ? 12 : 1).padStart(2, '0')}`;
}

const gap = (l: string) => l.trim().split(/ {2,}|\t/).map((s) => s.trim()).filter(Boolean);
const indent = (l: string) => l.length - l.trimStart().length;
const isBullet = (l: string) => /^\s*[•▪●*➤-]\s+/.test(l);
const unbullet = (l: string) => l.replace(/^\s*[•▪●*➤-]\s+/, '').trim();
const title = (s: string) => s.toLowerCase().replace(/(^|\s)\S/g, (c) => c.toUpperCase());
/** split on a separator but not inside brackets */
const splitOut = (s: string, sep: string) => {
  const out: string[] = []; let d = 0, cur = '';
  for (const ch of s) { if (ch === '(') d++; if (ch === ')') d--; if (ch === sep && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
};

const LINK_LABEL = /^(github|gitlab|bitbucket|demo|live|website|repo|code|link)$/i;
const ROLE = /\b(developer|engineer|designer|analyst|lead|manager|member|solo|team|main|admin|hackathon|project|intern)\b/i;
const PROJ_DATE = new RegExp(`(${MONRE})\\s*[-–]\\s*((?:${MONRE}\\s+)?(?:19|20)\\d{2})`, 'i'); // "Apr - May 2026": month without year on the left

/** One project header "Name: tagline | role, dates | stack | link", in any order after the name: each part is classified by what it looks like. */
export function projectHead(head: string, k: number, todos: Todo[]): Omit<Profile['projects'][0], 'bullets'> {
  const [first, ...rest] = splitOut(head, '|');
  const colon = first.indexOf(': ');
  const p: Omit<Profile['projects'][0], 'bullets'> = { name: colon > 0 ? first.slice(0, colon) : first, tagline: colon > 0 ? first.slice(colon + 2) : '', stack: [] };
  for (const part of rest) {
    const d = DATE.exec(part);
    const m = d ? null : PROJ_DATE.exec(part);
    if (d || m) {
      const [from, to] = d ? [d[1], d[2]] : [`${m![1]} ${/(?:19|20)\d{2}/.exec(m![2])![0]}`, m![2]];
      p.role = part.replace(d ? DATE : PROJ_DATE, '').replace(/[,\s]+$/, '').trim() || undefined;
      p.start = ym(from, false, ['projects', k, 'start'], todos); p.end = ym(to, true, ['projects', k, 'end'], todos);
    } else if (LINK.test(part)) p.link = part;
    else if (LINK_LABEL.test(part)) continue; // a bare label: the TODO below asks for the real link
    else if (ROLE.test(part) && !p.role) p.role = part;
    else if (!p.stack.length) p.stack = splitOut(part, ',');
    else p.role = p.role ?? part;
  }
  if (!p.link) todos.push({ path: ['projects', k, 'name'], note: 'add a proof link (repo or demo)' });
  return p;
}

function bullets(lines: string[]): string[] {
  const out: string[] = []; let bi = -1;
  for (const l of lines) {
    if (isBullet(l)) { out.push(unbullet(l)); bi = indent(l); }
    else if (out.length && (bi < 0 || indent(l) > bi)) out[out.length - 1] += ' ' + l.trim(); // wrapped bullet line
  }
  return out;
}

export async function importCv(file: string): Promise<{ profile: Partial<Profile>; yaml: string; todos: number }> {
  const raw = await readRaw(file);
  const todos: Todo[] = [];
  const secs: { kind: string; lines: string[] }[] = [{ kind: 'contact', lines: [] }];
  for (const l of raw) {
    const norm = l.trim().toLowerCase().replace(/[:.]+$/, '');
    const std = norm.split(' ').length <= 5 ? STANDARD_HEADINGS[norm] : undefined;
    if (std) secs.push({ kind: std, lines: [] }); else secs[secs.length - 1].lines.push(l);
  }
  const lines = (...k: string[]) => secs.filter((s) => k.includes(s.kind)).flatMap((s) => s.lines);

  // identity
  const c = secs[0].lines.map((l) => l.trim());
  const nameRaw = c[0] ?? '';
  const name = nameRaw === nameRaw.toUpperCase() ? title(nameRaw) : nameRaw;
  if (name !== nameRaw) todos.push({ path: ['identity', 'name'], note: 'capitalisation was guessed from ALL CAPS: check it' });
  const hasContact = (s: string) => EMAIL.test(s) || PHONE.test(s) || LINK.test(s) || s.includes(' | ') && /\d/.test(s);
  const headline = c[1] && !hasContact(c[1]) ? c[1] : '';
  const contact = c.slice(headline ? 2 : 1).join(' ');
  const email = EMAIL.exec(contact)?.[0] ?? '';
  const phone = PHONE.exec(contact)?.[0].trim() ?? '';
  const parts = contact.split(/\s*\|\s*/).map((s) => s.trim()).filter(Boolean);
  const links = parts.filter((p) => LINK.test(p) && !EMAIL.test(p));
  const location = parts.find((p) => !EMAIL.test(p) && !PHONE.test(p) && !LINK.test(p)) ?? '';
  if (!headline) todos.push({ path: ['identity', 'headline'], note: 'no headline line found: add one' });

  // experience (+ volunteering)
  const experience: Profile['experience'] = [];
  for (const s of secs.filter((x) => x.kind === 'experience' || x.kind === 'volunteering')) {
    const idx = s.lines.map((l, i) => (DATE.test(l) ? i : -1)).filter((i) => i >= 0);
    idx.forEach((i, n) => {
      const end = idx[n + 1] ?? s.lines.length;
      const d = DATE.exec(s.lines[i])!;
      const [ttl] = gap(s.lines[i].replace(DATE, '  '));
      const [org, location] = gap(s.lines[i + 1] ?? '');
      const k = experience.length;
      const kind = s.kind === 'volunteering' || /volunteer|vrijwillig/i.test(ttl) ? 'volunteer' : /intern|stage|stagiair/i.test(ttl) ? 'internship' : /student/i.test(ttl) ? 'student-job' : 'job';
      const entry = { kind, title: ttl ?? '', org: org ?? '', ...(location ? { location } : {}), start: ym(d[1], false, ['experience', k, 'start'], todos), end: ym(d[2], true, ['experience', k, 'end'], todos), bullets: bullets(s.lines.slice(i + 2, end)).map((what) => ({ what })) } as Profile['experience'][0];
      if (!org) todos.push({ path: ['experience', k, 'title'], note: 'organisation not found: add org' });
      entry.bullets.forEach((b, j) => { if (!/\d/.test(b.what)) todos.push({ path: ['experience', k, 'bullets', j, 'what'], note: 'add a number (size, time saved, result) if true' }); });
      experience.push(entry);
    });
  }

  // projects: header line, wrapped header line, bullets
  const projects: Profile['projects'] = [];
  const pl = lines('projects');
  let cur: { head: string; lines: string[] } | undefined;
  const heads: { head: string; lines: string[] }[] = [];
  let bi = -1;
  for (const l of pl) {
    if (isBullet(l)) { bi = indent(l); cur?.lines.push(l); }
    else if (cur && cur.lines.length && bi >= 0 && indent(l) > bi) cur.lines.push(l); // wrapped bullet
    else if (cur && !cur.lines.length) cur.head += ' ' + l.trim(); // wrapped header
    else { cur = { head: l.trim(), lines: [] }; heads.push(cur); bi = -1; }
  }
  for (const h of heads) {
    const k = projects.length;
    const p: Profile['projects'][0] = { ...projectHead(h.head, k, todos), bullets: bullets(h.lines).map((what) => ({ what })) };
    p.bullets.forEach((b, j) => { if (!/\d/.test(b.what)) todos.push({ path: ['projects', k, 'bullets', j, 'what'], note: 'add a number if true' }); });
    projects.push(p);
  }

  // education: header line (school + place), next line has the dates
  const education: Profile['education'] = [];
  const el = lines('education');
  el.forEach((l, i) => {
    const d = DATE.exec(el[i + 1] ?? '');
    if (!d || DATE.test(l)) return;
    const k = education.length;
    const [school, place = ''] = gap(l);
    const [city, country] = place.split(/,\s*/);
    const [qualification] = gap((el[i + 1]).replace(DATE, '  '));
    const rest: string[] = [];
    for (let j = i + 2; j < el.length && !DATE.test(el[j + 1] ?? ''); j++) rest.push(el[j].trim());
    const text = rest.join(' ');
    const m = /^relevant courses:\s*(.*)$/i.exec(text);
    const body = m ? m[1] : text;
    const cut = m ? body.search(/\.(\s|$)/) : -1;
    const courses = m ? splitOut(cut >= 0 ? body.slice(0, cut) : body, ',') : [];
    const note = (m ? (cut >= 0 ? body.slice(cut + 1) : '') : text).trim();
    education.push({ qualification: qualification ?? '', school, city: city ?? '', ...(country ? { country } : {}), start: ym(d[1], false, ['education', k, 'start'], todos), end: ym(d[2], true, ['education', k, 'end'], todos), ...(d[3] ? { expected: true } : {}), ...(courses.length ? { courses } : {}), ...(note ? { note } : {}) });
  });

  // certifications: "Name | Issuer | used in X    Mon YYYY", optional "Verify: url"
  const certifications: Profile['certifications'] = [];
  const cl = lines('certifications');
  cl.forEach((l, i) => {
    if (/^\s*verify:/i.test(l)) return;
    const [left, date] = gap(l);
    if (!date || !SINGLE.test(date)) return;
    const k = certifications.length;
    const [cname, issuer = '', extra] = splitOut(left, '|');
    const used = /^used in\s+(.+)$/i.exec(extra ?? '')?.[1];
    const verify = /^\s*verify:\s*(\S+)/i.exec(cl[i + 1] ?? '')?.[1];
    certifications.push({ name: cname, issuer, date: ym(date, false, ['certifications', k, 'date'], todos), level: used ? 'used_in_project' : 'completion', ...(used ? { used_in: used } : {}), ...(verify ? { verify_url: verify } : {}) });
    if (!used) todos.push({ path: ['certifications', k, 'level'], note: 'confirm level: completion | graded | proctored | used_in_project' });
    if (!verify) todos.push({ path: ['certifications', k, 'name'], note: 'add verify_url (certificate link)' });
  });

  // skills + spoken languages
  const skills: Profile['skills'] = [];
  const languages: Profile['languages'] = [];
  const addLangs = (text: string) => {
    for (const m of text.matchAll(/([^,()]+?)\s*\(([^)]*)\)/g)) {
      const [first, ...more] = m[2].split(/,\s*/);
      languages.push(CEFR.test(first) ? { name: m[1].trim(), level: first, ...(more.length ? { label: more.join(', ') } : {}) } : { name: m[1].trim(), level: m[2].trim() });
    }
  };
  for (const l of lines('skills')) {
    const t = l.trim(), i = t.indexOf(':');
    if (i < 0 || i > 40) { if (skills.length) skills[skills.length - 1].items.push(...splitOut(t, ',')); continue; }
    const label = t.slice(0, i), rest = t.slice(i + 1).trim();
    if (/^(spoken languages|talen|languages spoken)$/i.test(label)) addLangs(rest); else skills.push({ group: label, items: splitOut(rest, ',') });
  }
  addLangs(lines('languages').map((l) => l.trim()).join(', '));
  languages.forEach((x, k) => { if (!CEFR.test(x.level) && !/native|working|basic|fluent|mother/i.test(x.level)) todos.push({ path: ['languages', k, 'level'], note: 'use a CEFR level (A1 to C2) or native' }); });

  const seeds = lines('summary').map((l) => l.trim()).join(' ').split(/(?<=[.!?])\s+/).filter(Boolean);
  const profile = { identity: { name, headline, location, phone, email, links }, ...(seeds.length ? { summary: { seeds } } : {}), experience, projects, education, certifications, skills, languages } as Partial<Profile>;
  if (!email) todos.push({ path: ['identity', 'email'], note: 'no email found: required' });
  if (!phone) todos.push({ path: ['identity', 'phone'], note: 'no phone found: required' });

  const doc = new Document(profile);
  doc.commentBefore = ' DRAFT profile imported from a CV. Review every line; fix the TODO notes. Nothing here was invented.\n preferences: add "preferences: { level: early | mid | senior }" yourself.';
  let n = 0;
  for (const t of todos) {
    const node = doc.getIn(t.path, true) as { comment?: string } | undefined;
    if (node && typeof node === 'object') { node.comment = ` TODO ${t.note}`; n++; }
  }
  return { profile, yaml: doc.toString({ lineWidth: 0 }), todos: n };
}
