import type { Profile, Level } from '../profile/types.js';
import { bulletText, monthYear, range } from './fmt.js';

/** Fully resolved text for one CV. The agent may edit it; the renderer only lays it out. */
export interface CvDoc {
  name: string;
  headline: string;
  contact: string[]; // joined with " | "
  title: string; // PDF/DOCX metadata title
  language: string;
  sections: Section[];
}

export type Section =
  | { type: 'summary'; text: string }
  | { type: 'experience'; entries: { title: string; dates: string; org: string; location?: string; bullets: string[] }[] }
  | { type: 'projects'; entries: { name: string; tagline: string; meta: string[]; bullets: string[] }[] }
  | { type: 'education'; entries: { institution: string; place: string; qualification: string; dates: string; text?: string }[] }
  | { type: 'certifications'; entries: { name: string; detail: string; date: string; link?: string }[] }
  | { type: 'skills'; groups: { label: string; items: string }[] };

const ORDER: Record<Level, string[]> = {
  early: ['summary', 'education', 'projects', 'experience', 'certifications', 'skills'],
  mid: ['summary', 'experience', 'projects', 'education', 'certifications', 'skills'],
  senior: ['summary', 'experience', 'projects', 'education', 'certifications', 'skills'],
};
const HEADINGS: Record<string, string> = {
  summary: 'Summary', experience: 'Experience', projects: 'Projects', education: 'Education',
  certifications: 'Certifications', skills: 'Skills',
};
export const headingFor = (t: string): string => HEADINGS[t] ?? t;

/** Default CV from the whole profile (the agent normally replaces this with a tailored selection). */
export function cvFromProfile(p: Profile): CvDoc {
  const level = p.preferences?.level ?? 'mid';
  const id = p.identity;
  const sections: Record<string, Section> = {
    summary: { type: 'summary', text: (p.summary?.seeds ?? []).join(' ') },
    experience: {
      type: 'experience',
      entries: p.experience.map((e) => ({
        title: e.title,
        dates: range(e.start, e.end),
        org: e.org,
        location: e.location,
        bullets: e.bullets.map(bulletText),
      })),
    },
    projects: {
      type: 'projects',
      entries: p.projects.map((x) => ({
        name: x.name,
        tagline: x.tagline,
        meta: [
          [x.role, x.start && x.end ? `${monthYear(x.start)} - ${monthYear(x.end)}` : ''].filter(Boolean).join(', '),
          x.stack.join(', '),
          x.link ?? '',
        ].filter(Boolean),
        bullets: x.bullets.map(bulletText),
      })),
    },
    education: {
      type: 'education',
      entries: p.education.map((e) => ({
        institution: e.school,
        place: [e.city, e.country].filter(Boolean).join(', '),
        qualification: e.qualification,
        dates: range(e.start, e.end, e.expected),
        text: [e.courses?.length ? `Relevant courses: ${e.courses.join(', ')}.` : '', e.note ?? ''].filter(Boolean).join(' ') || undefined,
      })),
    },
    certifications: {
      type: 'certifications',
      entries: p.certifications.map((c) => ({
        name: c.name,
        detail: [c.issuer, c.used_in ? `used in ${c.used_in}` : ''].filter(Boolean).join(' | '),
        link: c.verify_url,
        date: monthYear(c.date),
      })),
    },
    skills: {
      type: 'skills',
      groups: [
        ...p.skills.map((g) => ({ label: g.group, items: g.items.join(', ') })),
        {
          label: 'Spoken languages',
          items: p.languages
            .map((l) => `${l.name} (${[l.level, l.label].filter(Boolean).join(', ')})`)
            .join(', '),
        },
      ],
    },
  };
  return {
    name: id.name,
    headline: id.headline,
    contact: [id.location, id.phone, id.email, ...id.links],
    title: `${id.name} - CV`,
    language: p.preferences?.locale ?? 'en',
    sections: ORDER[level].filter((k) => sections[k] && !(k === 'certifications' && !p.certifications.length)).map((k) => sections[k]),
  };
}
