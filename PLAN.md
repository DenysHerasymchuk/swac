# swac plan

## Goal
Tailored CV and cover letter for one job posting or company, rendered as DOCX and PDF in one design, checked like an ATS would, reviewed by an agent for design and consistency. Works for students, mid-level and senior profiles.

## Decisions
- Distribution: Claude Code plugin, Codex skill, Claude.ai skill (zip), plain CLI.
- Runtime: Node.js 20+, TypeScript bundled with esbuild to one committed `dist/swac.mjs`. DOCX via the `docx` library, PDF via LibreOffice, page images via poppler.
- User data (profile, config) lives outside the plugin folder, by default `~/.swac/`; applications are saved in the current folder unless a config says otherwise.
- Rules decide content and section order; `design-spec.md` decides the look.
- Free tailoring, no fact checking by the tool, but it recommends proof links (repo, certificate verify URL, demo).
- ATS score is an estimate, not an employer verdict.
- Demo persona is fictional (John Pork). No real personal data in the repo.

## Flow
onboard -> analyze posting (+ company research) -> match report -> checkpoint -> render CV + letter -> ATS check -> reviewer loop (max 2 rounds) -> save to `./<company>-<role>/` (or the folder from the config).

## Milestones
1. References: rubric, ATS rules, evidence, conflicts, cover letter, design spec, profile schema (done when the files in `skills/swac/references/` exist).
2. DOCX renderer for CV, matching design spec; PDF via LibreOffice.
3. DOCX renderer for the cover letter, including speculative applications.
4. ATS checker and layout checker with seeded-bad fixtures.
5. Reviewer agent and fix loop.
6. Onboarding from an existing CV (PDF or DOCX).
7. Dry runs: junior, senior, company-only application.

## Roadmap after v1
Interview prep kit, thank-you / offer / rejection emails (material parked in `references/interview-roadmap.md`), more templates.

## Privacy check before every commit
No real names, contact data, employers, schools or project names in tracked files, PDFs or DOCX metadata. Logo SVGs contain only the two logo paths.
