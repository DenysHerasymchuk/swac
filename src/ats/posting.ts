export interface Target {
  must: { skill: string; weight: number }[];
  nice: string[];
  certs: string[];
  titles: string[];
  education: string[];
  technical: boolean;
}

const list = (v: string) => v.split(/[,;]/).map((s) => s.trim()).filter(Boolean);

/** Reads lines like `must: React!, TypeScript` from posting.md. A trailing `!` gives weight 3. */
export function parsePosting(text: string): Target {
  const get = (key: string) =>
    text.split('\n').filter((l) => new RegExp(`^\\s*[-*]?\\s*${key}\\s*:`, 'i').test(l)).flatMap((l) => list(l.slice(l.indexOf(':') + 1)));
  const must = get('must').map((s) => ({ skill: s.replace(/!$/, '').toLowerCase(), weight: s.endsWith('!') ? 3 : 1 }));
  if (!must.length) throw new Error('posting needs a "must:" line (comma-separated must-have skills)');
  const lower = (k: string) => get(k).map((s) => s.toLowerCase());
  return { must, nice: lower('nice'), certs: lower('certs'), titles: lower('titles'), education: lower('education'), technical: !/^\s*technical\s*:\s*no/im.test(text) };
}
