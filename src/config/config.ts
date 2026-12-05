import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { parse } from 'yaml';

export interface Config {
  profile?: string;
  output: { dir: string; layout: string };
  names: { cv: string; letter: string };
  formats: ('pdf' | 'docx')[];
  defaults: { level?: 'early' | 'mid' | 'senior'; locale?: string; page?: 'A4' | 'Letter'; pages_max?: number; checkpoint: boolean };
}

export const DEFAULTS: Config = {
  output: { dir: '.', layout: '{company}-{role}' },
  names: { cv: '{Name}-CV', letter: '{Name}-Cover-Letter-{Company}' },
  formats: ['pdf', 'docx'],
  defaults: { checkpoint: true },
};

export const GLOBAL_CONFIG = () => join(process.env.SWAC_HOME ?? join(homedir(), '.swac'), 'config.yaml');
export const LOCAL_CONFIG = (cwd: string) => join(cwd, 'swac.yaml');

const expand = (p: string, cwd: string) => resolve(cwd, p.replace(/^~(?=$|\/)/, homedir()));

function read(path: string): Partial<Config> {
  if (!existsSync(path)) return {};
  const data = parse(readFileSync(path, 'utf8'));
  return data && typeof data === 'object' ? (data as Partial<Config>) : {};
}

/** Precedence: ./swac.yaml over ~/.swac/config.yaml over built-in defaults (command flags are applied by the caller). */
export function loadConfig(cwd = process.cwd()): { config: Config; sources: string[] } {
  const sources: string[] = [];
  let config: Config = structuredClone(DEFAULTS);
  for (const path of [GLOBAL_CONFIG(), LOCAL_CONFIG(cwd)]) {
    if (!existsSync(path)) continue;
    const c = read(path);
    sources.push(path);
    config = {
      ...config,
      ...(c.profile ? { profile: c.profile } : {}),
      output: { ...config.output, ...c.output },
      names: { ...config.names, ...c.names },
      formats: c.formats ?? config.formats,
      defaults: { ...config.defaults, ...c.defaults },
    };
  }
  return { config, sources };
}

/** Profile: config.profile, else ./profile.yaml, else ~/.swac/profile.yaml. */
export function resolveProfile(config: Config, cwd = process.cwd()): string {
  if (config.profile) return expand(config.profile, cwd);
  const local = join(cwd, 'profile.yaml');
  return existsSync(local) ? local : join(process.env.SWAC_HOME ?? join(homedir(), '.swac'), 'profile.yaml');
}

const words = (s: string) => s.trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');
const lower = (s: string) => words(s).toLowerCase();

export interface Tokens { name?: string; company?: string; role?: string; date?: Date }

/** {company} {role} {name} are lowercase slugs; {Company} {Role} {Name} keep the case. {date} {year} are the day. */
export function fill(template: string, t: Tokens): string {
  const d = t.date ?? new Date();
  const iso = d.toISOString().slice(0, 10);
  const map: Record<string, string> = {
    company: lower(t.company ?? ''), Company: words(t.company ?? ''), role: lower(t.role ?? ''), Role: words(t.role ?? ''),
    name: lower(t.name ?? ''), Name: words(t.name ?? ''), date: iso, year: iso.slice(0, 4),
  };
  return template
    .replace(/\{(\w+)\}/g, (_, k: string) => {
      if (!(k in map)) throw new Error(`unknown token {${k}} in "${template}"`);
      return map[k];
    })
    .replace(/-{2,}/g, '-')
    .replace(/(^|\/)-+|-+(?=\/|$)/g, '$1');
}

/** Folder for one application: <output.dir>/<layout>. No config means ./<company>-<role>. */
export function applicationDir(config: Config, t: Tokens, cwd = process.cwd()): string {
  return join(expand(config.output.dir, cwd), fill(config.output.layout, t));
}

export function fileBase(config: Config, kind: 'cv' | 'letter', t: Tokens): string {
  return fill(config.names[kind], t);
}
