/** Fully resolved text for one cover letter. Header fields are copied from the CV so both match exactly. */
export interface LetterDoc {
  name: string;
  headline: string;
  contact: string[];
  title: string;
  language: string;
  date: string; // "4 December 2026"
  logoPath?: string; // optional recipient logo (PNG), top-left
  recipient: string[]; // company, team, city and country
  subject: string; // "Application: Role at Company" / "Speculative application: Role in City"
  greeting: string; // "Dear Ms Peeters,"
  paragraphs: string[];
  closing: string; // "Kind regards,"
  signaturePath?: string; // optional transparent PNG under the name
}

export function wordCount(d: LetterDoc): number {
  return d.paragraphs.join(' ').split(/\s+/).filter(Boolean).length;
}
