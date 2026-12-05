---
name: swac
description: Use when the user wants to apply for a job and needs a tailored CV or cover letter, a speculative application to a company, a CV checked against a job posting or ATS, or a design review of a CV and letter. Also for /swac commands.
---

# swac

## Overview
Builds a tailored CV and cover letter for one job from the user's profile, renders DOCX and PDF in one design, scores ATS readability, and has a reviewer check the pages. **Facts come only from the profile. You choose order, emphasis and wording; you never add a claim.**

Paths: `swac config` shows the profile path and the settings in force; `swac path --company <c> --role <r>` prints the folder of one application. With no config the profile is `./profile.yaml` (else `~/.swac/profile.yaml`) and everything is saved in `./<company>-<role>/` in the current folder. A config (`~/.swac/config.yaml`, or `./swac.yaml` in a folder) changes folder, file names, formats and defaults; `swac init` writes one. CLI: `node ${CLAUDE_PLUGIN_ROOT}/dist/swac.mjs <command>` (`--help` lists commands). One application = one folder: the CV and letter (PDF and DOCX) at the top, working files in `notes/` (posting, company, match, selection, letter text), review output in `review/`. All reference files are in `references/`; open one only when its step needs it.

## When to use
- One go: `/swac:combo` runs steps 1 to 9 for one posting, link or company name.
- "Tailor my CV for this posting", "write a cover letter for X", "apply to company Y with no posting", "is my CV ATS-safe", "review my CV and letter".
- Not for interview prep, offers or follow-up emails (parked in `references/interview-roadmap.md`).

## Steps
| Step | Do | Read |
|---|---|---|
| 1 Onboard (once) | No profile: import an existing CV with `swac import <file>` or interview the user. Confirm level (early, mid, senior). | `profile-schema.md` |
| 2 Analyze | Posting by paste, URL or company name only. A URL that fails or shows a login wall (LinkedIn nearly always, also Indeed and Glassdoor): do not retry it and do not guess the posting from the title. A LinkedIn `/jobs/view/<id>/` link often answers 301 to a country host (for example `be.linkedin.com/jobs/view/<title>-at-<company>-<id>`): follow that redirect once by hand, the guest page holds the posting text. Still blocked: check for a browser tool (Claude in Chrome `mcp__claude-in-chrome__*`, or the built-in browser; load it with ToolSearch): open the link in the user's own logged-in browser, read the page text, and close nothing else. No browser tool: take the job title and company from the link, web-search them to find the same posting on the company's careers page or its ATS (Greenhouse, Lever, Workable, Ashby, Teamtailor) and read that. Nothing found: ask the user to open the posting, select all, copy and paste it. Company name only (search the web for what they build, values, news). Write `notes/posting.md` in the application folder: a first line `Source: <url or "pasted"> (<how it was read: direct, redirect, browser, search on <site>, pasted>), <date>`, then title, must-haves, nice-to-haves, keywords as spelled, how the team works, language. Write `notes/company.md` next to it: what the company does, size, values, news, one fact per line, each ending with its source (site and URL, for example the company site, LinkedIn, Glassdoor, a news article). No source, no line. The letter's company sentence may only use a line from this file. Output language = posting language. End `notes/posting.md` with these lines (comma lists, `!` after a core skill): `must:`, `nice:`, `titles:`, `education:`, `certs:`, `technical: yes/no`. `swac check` reads them; see `templates/postings/cloud-engineer.md`. | |
| 3 Match | Map every requirement to proof in the profile. List gaps with what to say; write `notes/match.md`. | `rubric.md` |
| 4 Checkpoint | Show order, summary, kept and cut lines with reasons, skills groups, letter hook with its exact company sentence (the user can cut it). Wait for OK. Skip only when the user says "just do it". | `conflicts.md` |
| 5 Render CV | Write `notes/selection.json`, run the humanize pass on the summary and bullets (finish it before rendering), then `swac render cv --selection notes/selection.json --company <c> --role <r>`. | `rubric.md`, `design-spec.md`, `humanize.md` |
| 6 Render letter | Write the text, run the humanize pass (finish it before rendering), add the company logo when you can (find the site's header logo, apple-touch-icon or favicon link, save it as PNG to `notes/logo.png`; no logo found: ask the user for one, or skip), then `swac render letter --letter notes/letter.json --company <c> --role <r>`; the render picks up `notes/logo.png` by itself and puts it top left. No posting: speculative application. | `cover-letter.md`, `design-spec.md`, `humanize.md` |
| 7 Check | `swac check <cv.pdf> --posting notes/posting.md`. Fix knockouts and major issues. | `ats-rules.md` |
| 8 Review | `swac review-prep <folder>`, launch agent `swac-reviewer` on the folder, fix blockers, re-render, re-review (max 2 rounds). No subagent tool: run the checklist in `agents/swac-reviewer.md` yourself on the page images. Save `review/review.md`. | |
| 9 Deliver | Give the folder path, ATS estimate, review result and the three biggest cuts or changes. | |

## Hard rules
<!-- rules:start -->
- A bullet, skill, number or date must exist in the profile. A posting keyword the profile does not support goes into `match.md` as a gap, never onto the page.
- Mirror the posting's words only where they are true.
- Each project and certificate without a proof link: ask the user for one (repo, verify URL, demo).
- The ATS score is an estimate. Never add keywords to raise it.
- Blockers from the reviewer are fixed before delivery. If a blocker remains after 2 rounds, say so in the delivery message.
- The letter mentions the company in one short sentence at most: what they make, tied to the user. No statistics, no customer lists, never describe their own product back to them.
- Every piece of prose goes through the humanize pass last, after the swac rules (`references/humanize.md`). swac rules win on any conflict; facts never change in that pass.
<!-- rules:end -->

## Common mistakes
| Excuse | Reality |
|---|---|
| "The posting asks for Kubernetes, one line won't hurt" | It is a claim the user must defend in an interview. Put it in gaps. |
| "The user said just do it, so skip the review" | "Just do it" skips the checkpoint only. Check and review always run. |
| "Letter needs to fill the page" | 300 to 400 words, one page. Cut, don't pad. |
| "Reuse last application's selection" | Selection is per posting. Redo steps 2 to 4. |

## Red flags
You are about to write a number the profile lacks; the CV is longer than one page for an early or mid profile; the letter header differs from the CV header; you skipped step 8.
