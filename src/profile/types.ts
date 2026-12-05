export type Level = 'early' | 'mid' | 'senior';
export type ProofType = 'scale' | 'money' | 'time' | 'rank' | 'others' | 'trust';
export type CertLevel = 'completion' | 'graded' | 'proctored' | 'used_in_project';
export type ExperienceKind = 'job' | 'internship' | 'student-job' | 'volunteer';

/** WIT bullet: what you did, how, impact, (timeframe goes in the impact or the entry dates). */
export interface Bullet {
  what: string;
  how?: string;
  impact?: string;
  proof?: ProofType;
}

export interface Experience {
  kind: ExperienceKind;
  title: string;
  org: string;
  location?: string;
  start: string; // YYYY-MM
  end: string; // YYYY-MM | present
  bullets: Bullet[];
}

export interface Project {
  name: string;
  tagline: string;
  role?: string;
  start?: string;
  end?: string;
  stack: string[];
  link?: string;
  bullets: Bullet[];
}

export interface Education {
  qualification: string;
  school: string;
  city: string;
  country?: string;
  start: string;
  end: string;
  expected?: boolean;
  courses?: string[];
  note?: string;
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  level: CertLevel;
  used_in?: string;
  verify_url?: string;
  expires?: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Language {
  name: string;
  level: string;
  label?: string;
  proof?: string;
}

export interface Profile {
  identity: {
    name: string;
    headline: string;
    location: string;
    phone: string;
    email: string;
    links: string[];
  };
  preferences?: { level?: Level; locale?: string; page?: 'A4' | 'Letter'; pages_max?: number };
  summary?: { seeds: string[] };
  experience: Experience[];
  projects: Project[];
  education: Education[];
  certifications: Certification[];
  skills: SkillGroup[];
  languages: Language[];
}
