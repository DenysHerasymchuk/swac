# ATS check: swac's spec

swac runs a deterministic check on every rendered CV (PDF or DOCX) and reports what an applicant tracking system (ATS) would plausibly read, match and miss, and what a recruiter skimming afterwards would notice. Same input gives the same report: no LLM, no network.

## Honesty framing

- The result is an **estimate**. No ATS vendor publishes its weights, and swac cannot compare against a live Workday, Greenhouse, Lever, iCIMS, SmartRecruiters or Taleo. Accuracy is defined by swac's own fixture set, not by an employer verdict.
- Real systems mostly parse, store and let people search and filter. Some rank (Workday's skills match). Automatic rejection for formatting is rare (see `evidence.md`). A low score is a diagnostic, not a prediction of rejection.
- Every report says "estimate" and says that no public weights exist.
- The `quality` category models what a human skims after the ATS. It is not an ATS feature and must be labelled that way in the report.
- Years of experience and recency stay out of the keyword category. Workday's published match ignores recency, duration of skill use and total years.

## Pipeline

```
check({ file, fileName, role|posting })
  1 validate   file type by magic bytes, size, page count
  2 extract    text lines in ATS reading order + layout signals
  3 parse      language, sections, contact, experience, education, skills
  4 match      keyword hits with evidence, implied skills, stuffing guard
  5 score      four categories, knockouts, issues, grade
```

Every stage is a pure function with unit tests. A two-page CV must finish in under 1.5 seconds.

### 1 Validate

- PDF starts with `%PDF`; DOCX is a zip containing `word/document.xml`. Anything else is rejected.
- Hard limits: file size 5 MB, 4 pages. Over either limit is a knockout.
- Soft limit: over 2.5 MB gives an info issue (`info.file-size`, gain 0), because Greenhouse cannot parse files larger than 2.5 MB.
- The target role or posting must exist.

### 2 Extract

**PDF**
- Read text items with position (x, y), font size and font name (bold detected from the font name).
- Group items into lines by y, tolerance about 0.4 x font size.
- Reading order is what a simple ATS does: top to bottom, left to right across the full page width. This deliberately interleaves two columns, as many (not all) parsers do.
- **Multi-column detection** per page: look for a vertical gutter, an x band at least 18 pt wide that no line crosses, with substantial text on both sides over at least 40 % of the page height. If found, set `multiColumn`.
- **Header/footer band**: top 7 % and bottom 7 % of each page. If the email or phone appears only inside these bands, set `contactInHeaderFooter` (many parsers drop headers and footers).
- **Scanned**: fewer than 40 words in total, or every page that holds an image has fewer than 25 words. The last page is ignored when the pages before it hold at least 40 words (a short last page with an icon is not a scan). Result: `scanned`.
- **Images**: count image paint operations. The count is information only (detail of `parse.text-readable`). A normal photo never costs points. Points are lost only when images replace text or hold the contact details.

**DOCX**
- Read `word/document.xml` in body order. Each paragraph is a line. Bold comes from `w:b`, size from `w:sz`.
- Tables (`w:tbl`) are recorded as `tables`; cells are read row by row, left to right.
- Text boxes (`w:txbxContent`, `wps:txbx`) are recorded as `textBoxes` and read **last**, as many parsers do. `textBoxStart` marks their first line.
- Header and footer parts (`word/header*.xml`, `word/footer*.xml`) are **not** part of the text. If contact details exist only there, set `contactInHeaderFooter`.
- Page count: `docProps/app.xml` `<Pages>` when present, otherwise words / 500.

**Normalisation** (both formats): NFKC; ligatures resolved (ﬁ becomes fi); bullets (•, ▪, ●, –, *, ➤) become `- `; runs of spaces collapsed; line breaks kept.

### 3 Parse

- **Language**: count stopword hits from the lexicon (English vs Dutch) over the whole text. `unknown` when both are under 2 % of words. Mixed CVs take the larger. Language only selects word lists; both languages score the same.
- **Sections**: a line is a heading when its normalised text (lowercase, trailing colon or punctuation removed, at most 5 words) matches the headings list, **or** it is short (at most 4 words), alone on its line and visually distinct (bold, larger font or ALL CAPS). The second kind is a section with `standardHeading: false` and a kind guessed by fuzzy match (`kind: 'other'` when nothing fits). Text before the first heading is `contact`, plus `summary` if it contains sentences. Text-box content never has a standard heading and never continues the last body section.
- **Unrecognised sections**: a real parser does not fill fields from a section it cannot recognise. Sections with `standardHeading: false` (except the text above the first heading) keep their guessed kind for display, but their skills count as `other` evidence, and their entries, study fields, headline and projects do not count for `rel.*`. The issue names the heading. The `quality` checks still read them, because a recruiter does.
- **Contact**: email (RFC-like regex); phone (Belgian, Dutch and international formats: `+32`, `04xx`, `0x`, `+31`, with spaces, dots or slashes); LinkedIn URL; GitHub URL; other URL; location (a line with a known city, or a postcode pattern `\b[1-9]\d{3}\b` followed by a word). Name: the first line of the document in the largest font that is 2 to 4 capitalised words and not a heading.
- **Dates**: ranges such as `Sep 2023 – Jun 2024`, `09/2023 - 06/2024`, `2023 - heden`, `sept. 2023 – present`, `2021–2024`, `jan '24`. Month names come from the lexicon (English and Dutch). "Now" words come from the lexicon (`present`, `heden`, ...). A year-only start counts as month 1; a year-only end counts as month 12 (conservative).
- **Experience entries** (inside experience and volunteering sections): a new entry starts at a line containing a date range, or at a bold short line followed by one. The line with a known role word (developer, engineer, analyst, intern, stagiair, medewerker, ...) is the title; the other non-date line is the company. Accepted splits: "Title at Company", "Title – Company", "Title | Company", "Title, Company". Entry `kind`: `internship` if the line has intern / stage / stagiair; `student-job` if it has student / studentenjob / jobstudent; `volunteer` when it sits in a volunteering section. Bullets are the lines up to the next entry.
- **Education entries**: degree words (bachelor, master, graduaat, professionele bachelor, BSc, MSc, ASO, TSO, secundair, diploma), field, school (university, hogeschool, college, school, academie, ...), dates.
- **totalExperienceMonths**: the union of experience date ranges (overlaps counted once), internships included, volunteer entries excluded.

### 4 Match

- Build skill matchers once per process from the skills list: label plus aliases, case-insensitive, word boundaries that treat `+`, `#` and `.` as part of the token, so `c++`, `c#`, `.net` and `node.js` match as whole tokens. A skill marked ambiguous needs a context word on the same line.
- For each skill of the target (must-have, nice-to-have, certifications, soft skills) find all occurrences and the kind of section each sits in.
- **Evidence order** (best section wins): experience > projects > summary > skills > education > other. Unrecognised sections always count as `other`.
- **Titles** are compared without seniority words. Compounds and spaced spellings are equal ("servicedeskmedewerker" = "servicedesk medewerker"). A title matches without "medewerker" ("Stagiair servicedesk").
- **implies**: if "react" is found and the target wants "javascript" which is not found, javascript counts as `implied: true` at half credit (0.5).
- **Stuffing guard**: `stuffing: true` when any single keyword appears on more than max(8, words / 60) lines (swac counts lines, not raw hits, so "React, React Router" is one mention), **or** the skills section has more than 45 items, **or** more than 70 % of the posting's distinct skills appear only in the skills section. Effects: keyword score x 0.6, `q.tone` gets 0, and the skills list does not count as words for `q.length`. The issues state what triggered it. A keyword-counting ATS may reward stuffing, but a recruiter rejects it.

## Scoring (100 points)

| Category | Max | Checks (id: points) |
|---|---|---|
| parseability | 20 | `parse.text-readable` 5 (0 if scanned; 3 with spaced-out letters, meaning 4 or more single letters in a row such as "J O H N") · `parse.reading-order` 4 (0 if `multiColumn`) · `parse.standard-headings` 4 (experience, education and skills all found with standard headings: 4; 2 of 3: 2; otherwise 0) · `parse.contact-in-body` 3 · `parse.no-tables-textboxes` 3 · `parse.file-basics` 1 (at most 2 pages; a sensible file name that is not "cv.pdf" or "document1.docx"; the name contains a person's name, or "cv"/"resume" plus a name) |
| keywords | 40 | `kw.must` 30 = 30 x Σ(credit x weight) / Σ(weight) over the must-haves · `kw.nice` 7, same formula over the nice-to-haves · `kw.certs` 3 (any matching certification: 3, otherwise 0; targets with no certifications give 3) · credit by evidence: experience or projects 1.0, summary 0.8, skills, education or other 0.6, implied 0.5 · all keyword points x 0.6 when `stuffing` |
| relevance | 20 | `rel.title` 8 (a target title or close variant in an experience entry title: 8; in the summary or headline: 4) · `rel.experience` 6 (months of relevant experience including internships and relevant projects: at least 12 gives 6, at least 6 gives 4, at least 1 month or at least 2 relevant projects gives 2) · `rel.education` 4 (study field matches the target's education fields) · `rel.projects` 2 (a projects section using at least 3 must/nice skills) |
| quality | 20 | `q.quantified` 5 (share of experience and project bullets containing a number, %, € or a time span: at least 40 % gives 5, at least 20 % gives 3, above 0 gives 1) · `q.action-verbs` 4 (share of bullets starting with an action verb, English or Dutch list: at least 60 % gives 4, at least 30 % gives 2) · `q.length` 3 (300 to 900 words and at most 2 pages: 3; 200 to 1200 words: 1) · `q.dates` 3 (every experience and education entry has dates; one consistent format; no end before start; no future start) · `q.tone` 2 (no first person in bullets, no clichés from the lexicon, no weak openers, no keyword stuffing) · `q.links` 2 (LinkedIn 1, GitHub or portfolio 1; for non-technical targets a portfolio is optional and LinkedIn counts 2) · `q.summary` 1 |

- Thresholds are tuned for juniors, not seniors. For mid and senior profiles the experience thresholds scale up (swac sets them per level; see `conflicts.md` ruling 2).
- Partial points exist only inside a check where the table says so; otherwise a check is all or nothing.
- Quality points describe what a human skims. Say so in the report.

### Knockouts (simulation)

The score is capped at **30** and the knockouts are shown first when: no email; no phone; scanned or unreadable file; more than 4 pages (or the file is over 5 MB).

Frame knockouts as a simulation. Real systems rarely auto-reject. The cap models "the recruiter never sees this CV" (unreadable content) and employer-configured knockout questions, which are form questions and not CV parsing.

### Grades

80 or more: **strong**. 65 or more: **good**. 45 or more: **fair**. Below 45: **weak**.

### Issues

- Every failed or partial check yields an issue with a plain message and a concrete fix. `gain` = max points of the check minus points earned.
- Severity: knockouts are **critical**; gain of 4 or more is **major**; anything else is **minor**.
- Missing must-have skills with weight 3 become one grouped issue: "Add these core skills if you have them: ...". Never advise inventing a skill.
- Info issues have gain 0 and cost nothing. `info.file-size` fires for files over 2.5 MB.
- The report lists the top 8 issues, matched and missing keywords, and the first 40 lines of "what the ATS saw".

## Parse-failure checklist

From the vendor's own failure list for Greenhouse (updated March 2026) plus swac's additions. A CV that avoids all of these parses cleanly almost everywhere.

1. No graphics, photos or word art used in place of text.
2. Never upload an image-only file (scan, screenshot).
3. No tables, no headers or footers holding content ("complex resumes with tables, headers, and footers").
4. Name and contact details in the page body, not in a header, footer or text box.
5. One column. Columns are mixed: some parsers handle them (Textkernel reports at least 15 % of CVs use columns and its column detection lifted well-rendered CVs from 62 % to 90 % on about 700 CVs), but the vendor still lists them as a failure cause.
6. No spaces between letters (swac addition: "J O H N").
7. Clear section headings from the standard list.
8. File under 2.5 MB.
9. Company names with a legal identifier where one exists (Inc., Ltd) and complete job titles (swac checks company name and full title per entry).

## Applying the 12 research recommendations

1. Knockouts are a simulation (Workday perspective, Enhancv): see Knockouts above.
2. Greenhouse's failure list is the parseability checklist, plus spaced-out letters and incomplete titles: see the checklist above.
3. `parse.reading-order` wording: some systems fail on columns, Textkernel-based ones often cope. Keep the 4 points, soften the message.
4. Warn at 2.5 MB, hard limit 5 MB.
5. Photos and graphics: report the image count as info; deduct only when images replace text or hold contact details. A normal photo is not punished (customary in the Netherlands, not required; Belgian norm not verified).
6. Explain keyword priority to users: hard skills first, then title, then soft skills; education only if the role needs a degree (Jobscan tutorial).
7. Label `quality` as "what a human skims, not the ATS".
8. "Skills in context are trusted more" is swac's own skim model, not a documented ATS feature. Keep the credit table, label it as a model.
9. Language note: Workday's match is English-first and scores non-English CVs or requisitions Low. Match the CV language to the posting language.
10. Years and recency stay out of `kw.*`; they live in `rel.experience`.
11. Check company name and full job title per entry.
12. Say "estimate" in every report; state that no public weights exist and real systems differ.

## What swac checks vs what it only advises

| Checked automatically (enforced, affects score or blocks) | Advised only (shown as guidance, never blocks) |
|---|---|
| File type, size (2.5 MB info, 5 MB hard), pages (2 soft, 4 hard) | Whether a photo suits the country |
| Scanned or image-only content | Choice between PDF and DOCX (no source says one is worse; image-only PDFs fail) |
| Columns, tables, text boxes, header/footer contact | Fonts and icons (no primary source; unverified) |
| Email, phone, LinkedIn/GitHub presence | How recruiters search (no primary source; unverified) |
| Standard headings, section recognition | Exact title match rate claims (vendor figure, unaudited) |
| Dates present, consistent, ordered | The 7-second skim, the 75 % rejection figure, two-page claims (vendor or opinion, see `evidence.md`) |
| Must-have and nice-to-have keyword coverage with evidence credit | Employer knockout questions (work authorisation, licence, location) |
| Stuffing guard | Whether to tailor the CV per posting (always advised) |
| Quantified bullets, action verbs, length, tone, links, summary | Proof links for claims (repo, certificate verify URL, demo) |
| File name pattern, company name and full title per entry | Language match between CV and posting |
