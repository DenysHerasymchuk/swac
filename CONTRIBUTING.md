# Contributing to swac

Thanks for helping. This page covers setup, the checks to run, and the few rules that keep swac honest.

## Ways to help

- Report a bug or a bad result.
- Add a language: copy `README.md` to `i18n/README.<code>.md`, translate the prose, keep code blocks in English, and add the link to the language line in every README.
- Fix or sharpen a rule in `skills/swac/references/`.
- Suggest or contribute a template change under `templates/`.

## Set up

You need Node.js 20 or newer, LibreOffice and poppler-utils. See "Install the requirements" in the [README](README.md).

```sh
git clone https://github.com/DenysHerasymchuk/swac
cd swac
npm ci
npm run build
npm test
npm link   # optional: gives you the swac command
```

## What is where

| Path | What it holds |
| :--- | :--- |
| `src/` | The CLI: renderers, ATS estimate, layout checker, importer, config |
| `dist/swac.mjs` | The bundled CLI. It is committed, because plugin users get no build step |
| `skills/`, `agents/`, `commands/` | What the AI host reads: the swac skill, its rules and references, the reviewer agent |
| `templates/` | Fictional example profile, config, postings, and the CV and letter templates |
| `assets/` | Logo, banner, diagram |
| `i18n/` | Translated READMEs |
| `tests/` | Tests, run with `npm test` |

## Rules

- **Fictional data only.** The demo persona is John Pork. No real names, phone numbers, emails, employers, schools or projects belong in this repository, including test fixtures and screenshots.
- **swac never invents facts.** Facts come only from the user's profile. A change to the skill text must keep that rule intact.
- **The rules block stays in sync.** The block between `<!-- rules:start -->` and `<!-- rules:end -->` in `skills/swac/SKILL.md` must equal the one in `AGENTS.md`. `npm run check` tells you if it drifts.
- **Plain writing.** Short sentences, active voice, no filler, no dashes used as connectors. Prose that swac produces goes through the humanize pass (`skills/swac/references/humanize.md`).

## Before you open a pull request

1. `npm run build`, and commit the updated `dist/swac.mjs`.
2. `npm run check` passes (versions equal in every manifest, rules block in sync).
3. `npm test` passes.
4. If you changed `README.md`, update the files in `i18n/` too.
5. Say in the pull request what you ran and what you saw.

Commit messages start with a type: `feat:`, `fix:`, `docs:`, `refactor:` or `test:`. One idea per pull request.

## Reporting a bug

Open an issue with the command you ran, what you expected, what happened, your OS, and the output of `node -v` and `soffice --version`. Leave out personal data: replace your name and contact details before pasting a CV.

## License

By contributing you agree that your work is released under the [MIT license](LICENSE).
