const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2026-06" -> "Jun 2026"; "present" -> "Present". One format everywhere (design-spec 2.5). */
export function monthYear(v: string): string {
  if (v.toLowerCase() === 'present') return 'Present';
  const m = /^(\d{4})-(\d{2})$/.exec(v);
  if (!m) throw new Error(`date "${v}" must be YYYY-MM or "present"`);
  return `${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}

export function range(start: string, end: string, expected = false): string {
  return `${monthYear(start)} - ${monthYear(end)}${expected ? ' (expected)' : ''}`;
}

/** One bullet sentence from WIT parts: "what how; impact". */
export function bulletText(b: { what: string; how?: string; impact?: string }): string {
  const head = [b.what, b.how].filter(Boolean).join(' ');
  return b.impact ? `${head}; ${b.impact}` : head;
}
