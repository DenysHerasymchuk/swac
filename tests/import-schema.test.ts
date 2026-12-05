import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const example = readFileSync('templates/profile.example.yaml', 'utf8');
const doc = readFileSync('skills/swac/references/profile-schema.md', 'utf8');

test('schema doc embeds the example profile unchanged', () => {
  const block = /## 12\. Full example[\s\S]*?```yaml\n([\s\S]*?)```/.exec(doc)?.[1];
  assert.deepEqual(parse(block!), parse(example));
});

// keys allowed by src/profile/types.ts; an unknown key in the example means types.ts and the example drifted
const KEYS: Record<string, string[]> = {
  top: ['identity', 'preferences', 'summary', 'experience', 'projects', 'education', 'certifications', 'skills', 'languages'],
  identity: ['name', 'headline', 'location', 'phone', 'email', 'links'],
  preferences: ['level', 'locale', 'page', 'pages_max'],
  experience: ['kind', 'title', 'org', 'location', 'start', 'end', 'bullets'],
  projects: ['name', 'tagline', 'role', 'start', 'end', 'stack', 'link', 'bullets'],
  education: ['qualification', 'school', 'city', 'country', 'start', 'end', 'expected', 'courses', 'note'],
  certifications: ['name', 'issuer', 'date', 'level', 'used_in', 'verify_url', 'expires'],
  skills: ['group', 'items'],
  languages: ['name', 'level', 'label', 'proof'],
  bullet: ['what', 'how', 'impact', 'proof'],
};
test('example profile only uses keys that types.ts knows', () => {
  const p = parse(example);
  const only = (o: object, k: string) => assert.deepEqual(Object.keys(o).filter((x) => !KEYS[k].includes(x)), [], `unknown key in ${k}`);
  only(p, 'top');
  only(p.identity, 'identity');
  only(p.preferences, 'preferences');
  for (const sec of ['experience', 'projects', 'education', 'certifications', 'skills', 'languages'])
    for (const e of p[sec]) { only(e, sec); for (const b of e.bullets ?? []) only(b, 'bullet'); }
});
