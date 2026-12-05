# swac for Codex and other agents

Read `skills/swac/SKILL.md` first and follow it. Reference rules are in `skills/swac/references/`. Deterministic work (render, check) is done by `node dist/swac.mjs <command>`.

Rules for any agent working in this repository:
- Keep all example data fictional (demo persona: John Pork). Never add real personal data.
- Do not invent facts about a user's profile when tailoring. Ask, or recommend adding proof.
- Reviewer step: if no subagent tool exists, perform the checklist in `agents/swac-reviewer.md` yourself on the rendered page images.

## swac rules (kept identical to the Hard rules in `skills/swac/SKILL.md`; `node scripts/check-rule-copies.js` enforces it)
<!-- rules:start -->
- A bullet, skill, number or date must exist in the profile. A posting keyword the profile does not support goes into `match.md` as a gap, never onto the page.
- Mirror the posting's words only where they are true.
- Each project and certificate without a proof link: ask the user for one (repo, verify URL, demo).
- The ATS score is an estimate. Never add keywords to raise it.
- Blockers from the reviewer are fixed before delivery. If a blocker remains after 2 rounds, say so in the delivery message.
- The letter mentions the company in one short sentence at most: what they make, tied to the user. No statistics, no customer lists, never describe their own product back to them.
- Every piece of prose goes through the humanize pass last, after the swac rules (`references/humanize.md`). swac rules win on any conflict; facts never change in that pass.
<!-- rules:end -->
