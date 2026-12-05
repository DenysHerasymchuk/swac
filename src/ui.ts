/** Brand colors for terminal output. Plain text when piped, with NO_COLOR, or on a dumb terminal. */
const on = () => !process.env.NO_COLOR && process.env.TERM !== 'dumb' && (Boolean(process.stdout.isTTY) || Boolean(process.env.FORCE_COLOR));
const wrap = (open: string, close: string) => (s: string) => (on() ? `\x1b[${open}m${s}\x1b[${close}m` : s);

export const bold = wrap('1', '22');
export const dim = wrap('2', '22');
export const white = wrap('97', '39');
export const blue = wrap('38;2;43;59;255', '39'); // brand blue #2b3bff
export const sand = wrap('38;2;230;219;172', '39'); // brand sand #e6dbac
export const badge = wrap('1;97;48;2;43;59;255', '0'); // white on brand blue

/** The "initialized" panel: logo badge, then what was set up and what to do next. */
export function initPanel(rows: { config: string; output: string; profile: string; profileFound: boolean }): string {
  const row = (label: string, value: string) => `  ${dim(label.padEnd(8))}${value}`;
  return [
    '',
    `  ${badge(' swac ')} ${blue(bold('✓✓'))} ${bold(white('initialized'))}`,
    '',
    row('config', sand(rows.config)),
    row('output', white(rows.output)),
    row('profile', rows.profileFound ? `${white(rows.profile)} ${blue('✓')}` : `${white(rows.profile)} ${dim('(not found yet)')}`),
    '',
    `  ${dim('next')}    ${rows.profileFound ? `${bold('/swac:analyze')} with a posting` : `${bold('/swac:onboard')} to build your profile, or ${bold('swac import <your-cv.pdf>')}`}`,
    '',
  ].join('\n');
}
