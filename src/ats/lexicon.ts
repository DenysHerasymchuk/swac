export const STANDARD_HEADINGS: Record<string, string> = {
  summary: 'summary', profile: 'summary', 'professional summary': 'summary', 'about me': 'summary', samenvatting: 'summary', profiel: 'summary',
  experience: 'experience', 'work experience': 'experience', 'professional experience': 'experience', employment: 'experience', werkervaring: 'experience', ervaring: 'experience',
  projects: 'projects', projecten: 'projects',
  education: 'education', opleiding: 'education', opleidingen: 'education',
  certifications: 'certifications', certificates: 'certifications', certificaten: 'certifications',
  skills: 'skills', 'technical skills': 'skills', vaardigheden: 'skills', competenties: 'skills',
  languages: 'languages', talen: 'languages',
  volunteering: 'volunteering', 'volunteer experience': 'volunteering', vrijwilligerswerk: 'volunteering',
};

export const ACTION_VERBS = new Set(
  `achieved analysed analyzed automated azure begeleid beheerd bouwde built coached collaborated configured containerised containerized contributed coordinated created decreased delivered deployed designed developed documented drove enabled engineered established evaluated expanded fixed founded generated grew guided handled identified implemented improved increased integrated introduced launched led maintained managed measured migrated mentored modelled monitored negotiated onderhield ontwikkelde optimised optimized organised organized owned ran reduced refactored replaced researched resolved reviewed saved scaled secured set shipped simplified solved streamlined supported tested trained translated upgraded validated wrote wrote`.split(/\s+/),
);

export const WEAK_OPENERS = ['responsible for', 'worked on', 'helped with', 'duties included', 'assisted with', 'tasked with'];
export const CLICHES = ['team player', 'hard-working', 'hardworking', 'passionate', 'results-driven', 'go-getter', 'self-starter', 'think outside the box', 'detail-oriented', 'dynamic'];
export const SENIORITY = /\b(junior|senior|medior|lead|principal|staff|trainee|intern|stagiair)\b/g;
export const GENERIC_FILENAMES = /^(cv|resume|document\d*|untitled\d*)\.(pdf|docx)$/i;

/** found skill -> skills it implies (half credit) */
export const IMPLIES: Record<string, string[]> = {
  react: ['javascript'], typescript: ['javascript'], 'node.js': ['javascript'], vue: ['javascript'],
  'github actions': ['ci/cd'], jenkins: ['ci/cd'], gitlab: ['git'], github: ['git'], docker: ['containers'], kubernetes: ['containers', 'docker'],
};
export const ALIASES: Record<string, string[]> = {
  javascript: ['js'], typescript: ['ts'], kubernetes: ['k8s'], 'ci/cd': ['ci cd', 'continuous integration'], postgresql: ['postgres'], 'node.js': ['nodejs', 'node'], aws: ['amazon web services'],
};

export const ENGLISH_STOP = ['the', 'and', 'with', 'for', 'of', 'in', 'to', 'a'];
export const DUTCH_STOP = ['de', 'het', 'een', 'en', 'van', 'met', 'voor', 'in'];
