# Design spec: CV and cover letter

Visual spec used by the renderer (`docx-cv.ts`, `docx-letter.ts`) and by the reviewer agent. All values were measured from two reference PDFs (one CV, one cover letter) produced in LibreOffice Writer, using `pdfinfo`, `pdffonts`, `pdftotext -bbox-layout` and `pdftocairo -svg`. Only layout values are recorded here, never content. Examples use the fictional persona John Pork.

Measuring notes: `pdftotext -bbox-layout` reports a line box of about 1.107 x font size for Liberation Serif, so font size = box height / 1.107. Coordinates are in points (pt) from the top-left of the page; 1 pt = 0.3528 mm.

## 1. Shared

| Item | Value |
|---|---|
| Page | A4, 595.3 x 841.9 pt (210 x 297 mm), portrait, 1 page |
| Font family | Liberation Serif only (regular, bold, italic). All three embedded in the PDF. No other font, no font fallback |
| Colour | Pure black text and rules, no colour, no shading, no icons, no photo |
| Alignment | Left, ragged right, no justification; header block centered |
| Language of the file | Document language set to the language of the text (needed for spell-check and ATS) |
| Structure | One column, real text, no tables, no text boxes, nothing in the Word header or footer |

## 2. CV (measured)

### 2.1 Page and grid
- Left and right page margin: 36.0 pt (12.7 mm, 0.5 in). Heading rule runs x 36.0 to 559.25 (width 523.25 pt).
- Top margin: first line box begins at y 37.1 pt (about 36 pt / 12.7 mm).
- Body text is indented 10.8 pt (3.8 mm) from the margin: body starts at x 46.9, and right-aligned items end at about x 548.5. Headings sit at the margin (x 36.1) and their rule spans the full margin width, so the heading looks "outdented" by 10.8 pt relative to the body.
- Bottom: last line ends at about y 804, so the effective bottom margin is about 38 pt. Content must stay above y 806.

### 2.2 Header block (centered)
| Line | Style | Size | Notes |
|---|---|---|---|
| Name | Small caps, regular | caps 26 pt (box 28.8), lowercase letters rendered as small caps at about 80 % | `John Pork` shows as J large + OHN small, P large + ORK small. Name in title case in the source text |
| Subtitle (headline) | Bold | 11.5 pt (box 12.7) | `Role | Level or status | Top three skills` with ` | ` separators (spaces around the pipe) |
| Contact line | Regular | 10 pt (box 11.1) | `City, Country | +00 000 000 000 | email | linkedin.com/in/handle | github.com/handle`, separators ` | `. Wraps naturally onto a second line, which is also centered. Plain text, no hyperlinks styling |
Line pitch: name to subtitle 30.3 pt, subtitle to contact 15.2 pt, contact lines 11.5 pt apart. Gap from the last contact line to the first heading is 7.6 pt.

### 2.3 Section headings
- Text in small caps, regular weight (not bold), 13 pt (box 14.4), title case in source (`Summary`, `Experience`, `Projects`, `Education`, `Certifications`, `Skills`).
- Heading text left-aligned at the margin (x 36.1).
- Rule: single line under the heading, 0.75 pt black, x 36.0 to 559.25, drawn as a paragraph bottom border, about 1.7 pt below the heading box.
- Space before a heading: 7.6 pt of clear gap after the previous block. First body line starts 4.5 pt below the rule.
- Section order in the reference: Summary, Experience, Projects, Education, Certifications, Skills. Standard heading words only (ATS).

### 2.4 Body text
- Regular 10.5 pt (box 11.6), single line spacing, line pitch 12.1 pt.
- Summary: one paragraph, 2 to 3 sentences, 3 lines at the reference width, starts at x 46.9.

### 2.5 Entry header (experience, education)
- Line 1: title in bold 11 pt (box 12.2), left at x 46.9. Dates right-aligned, regular 11 pt, ending at x 548.5, format `Mon YYYY - Mon YYYY` or `Mon YYYY - Present (6 months)` (hyphen with spaces, English month abbreviations, same format everywhere).
- Line 2: organisation in italic 10 pt (box 11.1) at x 46.9, location right-aligned italic ending at x 548.5, format `City, Country` and optional `(Hybrid)`.
- Line 1 to line 2 pitch 12.6 pt; line 2 to the first bullet pitch 12.6 pt.
- Education entry: bold institution + right-aligned city; italic qualification + right-aligned dates (`Sep 2024 - Jul 2028 (expected)`); then one regular 10 pt paragraph (`Relevant courses: ...`) at x 46.9, line pitch 11.5 pt. Gap between two education entries 4.4 pt.

### 2.6 Bullets
- Glyph: `•` (U+2022), regular, at x 50.5; text starts at x 61.3; wrapped lines start at x 61.3 (hanging indent 10.8 pt from the glyph, 14.4 pt from the body edge).
- Bullet text 10.5 pt, line pitch 12.1 pt, 1 pt extra between bullets (bullet pitch 13.1 pt).
- Each bullet is one or two lines (max 2 at this width, about 130 characters per line).

### 2.7 Projects
- Header line (regular 10.5 pt, no right-aligned tab): **Bold project name** + `:` + ` tagline` + ` | role, team, dates` (optional) + ` | stack` + ` | link text`, separators ` | `. Wraps onto a second line when long.
- Then one or two bullets (same bullet style as 2.6).
- 3 pt extra space before each project header (header-to-header pitch is bullet end + 3.5 pt).

### 2.8 Certifications
- One line, 10.5 pt: **Bold name** + ` | issuer, platform` + ` | used in <project>`, with the date right-aligned (regular) ending at x 548.6, format `Mon YYYY`. Expiry, when relevant, goes after the date in the same format (`Mar 2026, valid to Mar 2029`).

### 2.9 Skills
- Grouped lines, no table, no bars, no percentages, no logos. Format: **Bold group label** + `:` + ` item, item, item` at 10.5 pt, line pitch 12.6 pt, starts at x 46.9, wraps without hanging indent.
- Reference groups: Languages, Frameworks and libraries, Databases and tools, Practices, Spoken languages (CEFR level, e.g. `English (B2, upper-intermediate)`, mother tongue stated as `(native)`).

### 2.10 Length
- 1 page. Total 480 to 520 words at the reference density. Line count of the reference page: about 65.

## 3. Cover letter (measured)

### 3.1 Page and grid
- Left and right margin: 54.0 pt (19.05 mm, 0.75 in). Text width 487.2 pt (x 54.0 to 541.25).
- Body: Liberation Serif regular 11 pt (box 12.2), line pitch 14.4 pt, left-aligned, no indent.
- Note: the letter body is 11 pt while the CV body is 10.5 pt. Font family is identical; the reviewer accepts 10.5 to 11 pt for both, never below 10 pt.

### 3.2 Header zone (top of page)
1. Optional recipient logo: top-left at (53.9, 54.3), 81 x 19.5 pt (bitmap 332 x 81 px scaled to 24.4 %). Skipped when the user supplies no logo.
2. Date: right-aligned, ending at x 541.3, top at y 63.7, format `D Month YYYY` (e.g. `4 December 2026`), regular 11 pt.
3. Sender header block directly below, identical to the CV header (name small caps 26 pt, bold subtitle 11.5 pt, contact lines 10 pt, centered, same separators and order). Name box top at y 95.0 in the reference; contact lines end at y 163.1. Text must be character-identical to the CV header.

### 3.3 Recipient block
- Three lines, left at x 54.0, regular 11 pt, line pitch 14.4 pt: company, department or team (`Recruitment, AI Engineering`), city and country. Begins 19.7 pt below the header block (y 182.8 in the reference).
- Gap to the subject line: 19 pt.

### 3.4 Subject line
- Small caps, regular, 13 pt (box 14.4), x 54.0, one line; text pattern `Speculative application: <Role> in <City>` or `Application: <Role> at <Company>` (with reference number from the ad when present).
- Rule under it: 0.75 pt black, x 54.0 to 541.25, paragraph bottom border, about 1.5 pt below the box (y 258.8 in the reference).
- Gap from rule to greeting: 15.9 pt.

### 3.5 Greeting, paragraphs, closing
- Greeting line (regular 11 pt): `Dear Ms Peeters,` / `Dear <Company> team,`. Paragraph gap after greeting: 8 pt of space (greeting line to first paragraph pitch 22.4 pt).
- Body paragraphs: 11 pt, line pitch 14.4 pt, 8 pt (about 8.0 to 8.6) space after each paragraph (paragraph block pitch is lines x 14.4 + 8). Reference: 5 paragraphs of 3, 5, 4, 4 and 1 lines, about 330 words.
- Closing: `Kind regards,` / `Yours sincerely,` / `Yours faithfully,` regular 11 pt, 8 pt after the previous paragraph, then the sender name in **bold** 11 pt on the next line (pitch 18.4 pt from the closing, which includes a 4 pt gap).
- Signature slot (optional): a transparent PNG placed directly below the name at left x 53.9, top y 614.7, 75 x 42 pt (bitmap 313 x 174 px at 23.9 %). If no signature is supplied, no empty space is reserved.
- The page ends with at least 100 pt of empty space at the bottom (reference ends at y 656 of 842); never fill the page edge to edge.

### 3.6 Length
- 1 page A4, 5 paragraphs max, 300 to 400 words in the body (see `cover-letter.md`).

## 4. DOCX implementation hints (`docx` library)

- Page: `size: { width: 11906, height: 16838 }` twips (A4). Margins CV: `left/right: 720` (36 pt), `top: 720`, `bottom: 720`. Margins letter: `left/right: 1080` (54 pt), `top: 1080`.
- Default run font `Liberation Serif`; set `font: { ascii, hAnsi, cs, eastAsia }` so LibreOffice and Word both pick it. Sizes are half-points: 10 pt = `size: 20`, 10.5 pt = `21`, 11 pt = `22`, 11.5 pt = `23`, 13 pt = `26`.
- Small caps: run property `smallCaps: true` on the whole string written in title case (`Summary`, `John Pork`). For the name, make the first letter of each word a larger run (`size: 52`, 26 pt) and the rest `smallCaps` at `size: 42` is not needed: set the whole run to `size: 52` with `smallCaps: true`; Word/LibreOffice renders lowercase as small caps at about 80 %.
- Heading rule: paragraph `border: { bottom: { style: BorderStyle.SINGLE, size: 6, space: 1, color: "000000" } }` (`size` is eighth-points: 6 = 0.75 pt). `spacing: { before: 150, after: 90 }` (7.5 pt before, 4.5 pt after, twips = 20 x pt).
- Body indent 10.8 pt on the CV: `indent: { left: 216, right: 216 }` (216 twips = 10.8 pt) on every non-heading paragraph. Headings have no indent.
- Right-aligned dates and locations: one paragraph with a right tab stop at the right edge of the indented body, `tabStops: [{ type: TabStopType.RIGHT, position: 10250 }]` for the CV (tab positions count from the left page margin, so the right edge of the indented body is 11906 - 2 x 720 - 216 = 10250), then `\t` between left text and right text. Never use a table or spaces. Letter has no right tab except the date line, which uses `alignment: AlignmentType.RIGHT`.
- Bullets: do not type `•`. Use a numbering level with `LevelFormat.BULLET`, text `•`, `indent: { left: 288, hanging: 216 }` relative to the body indent (glyph at 50.5, text at 61.3). Numbering gives real list structure that ATS parsers read as bullets.
- Subtitle and contact line: centered paragraphs; contact line is one paragraph, let Word wrap it. Use plain text separators ` | ` with normal spaces; no hyperlink style (the hyperlink colour would break the black-only rule).
- Spacing: `spacing: { line: 240, lineRule: "auto" }` (single). Add `before: 60` (3 pt) on project header paragraphs and `after: 160` (8 pt) on letter paragraphs.
- Metadata: set `title` (`John Pork - CV`), `creator` (`John Pork`), `language`. PDF export via LibreOffice (`soffice --headless --convert-to pdf`) keeps the metadata and embeds Liberation Serif.
- File names: `John-Pork-CV.pdf`, `John-Pork-Cover-Letter-<Company>.pdf`; file under 2.5 MB.

## 5. Reviewer checklist (visual)

Pass or fail each line. The deterministic checks (1 to 9) run in `swac check --layout`; the rest are for the reviewer agent working from the page PNGs.

1. Page count is 1 (CV and letter). Senior two-page CV is allowed only when the profile sets `page_limit: 2`.
2. `pdffonts` shows Liberation Serif regular, bold and italic only, all embedded.
3. Smallest font is at least 10 pt; body 10.5 to 11 pt.
4. CV margins 36 pt, letter margins 54 pt (tolerance 3 pt), measured from the text bounding boxes.
5. Nothing in the header or footer band, no text boxes, no tables.
6. Right-aligned dates and locations share the baseline with their left text and end at the same x on every entry (tolerance 2 pt).
7. No heading sits as the last line of the page; no line overflows the right margin.
8. Header block text is identical between CV and letter (name, subtitle, contact line), same order and separators.
9. File name matches the pattern; PDF title and author are set; size under 2.5 MB.
10. Heading style is the same everywhere: small caps, same size, same rule, same spacing.
11. Bullets are 1 or 2 lines, with hanging indent and no widows (no last line with a single short word).
12. Date format is the same everywhere (`Mon YYYY - Mon YYYY`), months in the same language.
13. Spacing rhythm is even: same gap between entries, no cramped or loose section, white space at the page bottom of the letter.
14. Summary or letter facts match the profile; names, dates and numbers are the same in both documents.
15. The top third of the CV shows name, headline and contact, current role and dates, and education in the first scan (eye-tracking priority; source: TheLadders 2012, vendor study, soft guidance).
16. No typos, no double words, ad keywords spelled exactly as in the posting.

Evidence tags: items 1 to 9 are layout facts of the reference (measured); 15 is a vendor study; the 11 pt minimum recommended by the National Careers Service is not enforced (see `conflicts.md`).
