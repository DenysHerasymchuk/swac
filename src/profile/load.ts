import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import type { Profile } from './types.js';

const REQUIRED = ['identity', 'experience', 'projects', 'education', 'certifications', 'skills', 'languages'] as const;

export function loadProfile(path: string): Profile {
  const data = parse(readFileSync(path, 'utf8')) as Partial<Profile>;
  for (const key of REQUIRED) {
    if (data[key] === undefined) throw new Error(`profile: missing "${key}" in ${path}`);
    if (data[key] === null && key !== 'identity') (data as Record<string, unknown>)[key] = []; // blank section = empty list
  }
  const id = data.identity!;
  for (const f of ['name', 'headline', 'location', 'phone', 'email'] as const) {
    if (!id[f]) throw new Error(`profile: identity.${f} is required`);
  }
  return data as Profile;
}
