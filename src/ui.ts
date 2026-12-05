/** Brand colors for terminal output. Plain text when piped, with NO_COLOR, or on a dumb terminal. */
const on = () => !process.env.NO_COLOR && process.env.TERM !== 'dumb' && (Boolean(process.stdout.isTTY) || Boolean(process.env.FORCE_COLOR));
const wrap = (open: string, close: string) => (s: string) => (on() ? `\x1b[${open}m${s}\x1b[${close}m` : s);

export const bold = wrap('1', '22');
export const dim = wrap('2', '22');
export const white = wrap('38;2;255;255;255', '39');
export const blue = wrap('38;2;43;59;255', '39'); // brand blue #2b3bff
export const sand = wrap('38;2;230;219;172', '39'); // brand sand #e6dbac
export const green = wrap('38;2;63;185;80', '39'); // done #3fb950

// "SWAC" in figlet style: S, then two ticks where the W would be, then A and C.
const S = [
  " ::::::::  ",
  ":+:    :+: ",
  "+:+        ",
  "+#++:++#++ ",
  "       +#+ ",
  "#+#    #+# ",
  " ########  ",
];
const TICKS = [
  "       ::    ::",
  "      :+:   :+:",
  "::   :::   :+: ",
  "+#: :++#: :+:  ",
  " +#:+: +#:+:   ",
  "  +#+   +#+    ",
  "   #     #     ",
];
const AC = [
  "     :::      ::::::::",
  "   :+: :+:   :+:    :+:",
  "  +:+   +:+  +:+",
  " +#++:++#++: +#+",
  " +#+     +#+ +#+",
  " #+#     #+# #+#    #+#",
  " ###     ###  ########",
];

const plain = (s: string) => s.replace(/\x1b\[[0-9;]*m/g, '');
/** Center a block of lines as one unit in the terminal (80 columns when unknown). */
const center = (lines: string[]) => {
  const width = Math.max(...lines.map((l) => plain(l).length));
  const pad = ' '.repeat(Math.max(0, Math.floor(((process.stdout.columns || 80) - width) / 2)));
  return lines.map((l) => pad + l);
};
const logo = () => center(S.map((s, i) => `${white(s)}${bold(blue(TICKS[i]))}${white(AC[i])}`));

/** The panel after init: the logo, what was done, what to do next. */
export function initPanel(rows: { config: string; output: string; profile: string; profileFound: boolean }): string {
  const done = (label: string, value: string) => `${green('\u2713')} ${label.padEnd(16)}${value}`;
  const steps = [
    done('Config written', sand(rows.config)),
    done('Output folder', white(rows.output)),
    rows.profileFound ? done('Profile found', white(rows.profile)) : `${dim('\u25cb')} ${'Profile'.padEnd(16)}${white(rows.profile)} ${dim('(not found yet)')}`,
    '',
    `${dim('next')}  ${rows.profileFound ? `${bold('/swac:analyze')} with a posting` : `${bold('/swac:onboard')} to build your profile, or ${bold('swac import <your-cv.pdf>')}`}`,
  ];
  return ['', ...logo(), '', ...center(steps), ''].join('\n');
}
