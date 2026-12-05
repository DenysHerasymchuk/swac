---
description: Build or update the swac profile (~/.swac/profile.yaml) from an interview or an existing CV
---
Follow the swac skill, step "Onboard". Ask for an existing CV (PDF or DOCX) first; if given, run `node ${CLAUDE_PLUGIN_ROOT}/dist/swac.mjs import <file>` and review the draft with the user. Otherwise interview section by section using `skills/swac/references/profile-schema.md`. Write the result to `~/.swac/profile.yaml`. Never invent facts. Recommend a proof link for each project and certificate.
