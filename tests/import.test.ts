import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { parse } from 'yaml';
import { importCv, projectHead } from '../src/import/import.js';
import { loadProfile } from '../src/profile/load.js';
import { cvFromProfile } from '../src/render/cvdoc.js';
import { renderCv } from '../src/render/docx-cv.js';

const want = loadProfile('templates/profile.example.yaml');

/** The facts a CV carries; bullets are compared loosely because import keeps one "what" per bullet. */
function facts(p: ReturnType<typeof loadProfile> | Awaited<ReturnType<typeof importCv>>['profile']) {
  return {
    id: p.identity,
    seeds: p.summary?.seeds,
    exp: p.experience!.map((e) => [e.kind, e.title, e.org, e.location, e.start, e.end, e.bullets.length]),
    proj: p.projects!.map((x) => [x.name, x.tagline, x.role, x.start, x.end, x.stack, x.link, x.bullets.length]),
    edu: p.education!.map((e) => [e.qualification, e.school, e.city, e.country, e.start, e.end, !!e.expected, e.courses]),
    cert: p.certifications!.map((c) => [c.name, c.issuer, c.date, c.used_in, c.verify_url]),
    skills: p.skills,
    langs: p.languages!.map((l) => [l.name, l.level, l.label]),
  };
}

test('PDF import reproduces the key facts of the example profile', async () => {
  const { profile } = await importCv('templates/cv/John-Pork-CV.pdf');
  assert.deepEqual(facts(profile), facts(want));
});

test('DOCX import gives the same facts as the PDF', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'swac-import-'));
  const docx = join(dir, 'cv.docx');
  writeFileSync(docx, await renderCv(cvFromProfile(want)));
  const { profile } = await importCv(docx);
  assert.deepEqual(facts(profile), facts(want));
});

test('draft YAML loads as a profile and flags what it could not know', async () => {
  const { yaml } = await importCv('templates/cv/John-Pork-CV.pdf');
  const dir = mkdtempSync(join(tmpdir(), 'swac-import-'));
  writeFileSync(join(dir, 'p.yaml'), yaml);
  assert.equal(loadProfile(join(dir, 'p.yaml')).identity.email, 'john.pork@example.com');
  assert.match(yaml, /# TODO/); // e.g. bullets without a number would be flagged; name caps flagged
  assert.equal(parse(yaml).preferences, undefined); // level is never guessed
});

test('a non-CV file is rejected', async () => {
  const f = join(mkdtempSync(join(tmpdir(), 'swac-import-')), 'x.txt');
  writeFileSync(f, 'hello');
  await assert.rejects(importCv(f), /unsupported file/);
});

test('project header parts are classified by content, not by position', () => {
  const todos: { path: (string | number)[]; note: string }[] = [];
  const a = projectHead('Demo Shop: small web shop | Main developer, team project, Apr - May 2026 | React, Node.js, PostgreSQL, Docker | GitHub', 0, todos);
  assert.deepEqual([a.role, a.start, a.end, a.stack], ['Main developer, team project', '2026-04', '2026-05', ['React', 'Node.js', 'PostgreSQL', 'Docker']]);
  assert.equal(a.link, undefined);
  const b = projectHead('Trail Notes: note app for hikers | Admin-side developer, 3-day hackathon | React, Vite, Framer Motion', 1, todos);
  assert.deepEqual([b.role, b.stack], ['Admin-side developer, 3-day hackathon', ['React', 'Vite', 'Framer Motion']]);
  const c = projectHead('Club Site: student club website | React, TypeScript, Vite | GitHub', 2, todos);
  assert.deepEqual([c.role, c.stack], [undefined, ['React', 'TypeScript', 'Vite']]);
  assert.equal(todos.filter((t) => /proof link/.test(t.note)).length, 3);
});
