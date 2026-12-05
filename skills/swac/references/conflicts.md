# Conflicts and rulings

Where two sources clash, or a source clashes with a good real-world CV, swac applies the ruling below. Every ruling can be overridden per user in the profile (`preferences:` block) or by saying so during the checkpoint step. The report lists any override it applied.

## 1. Skills: grouped lines vs "about five"

- **Clash.** Indeed advises including only around five skills, or you look unfocused. Other guidance and real CVs show skills as grouped plain-text lines (languages, frameworks, tools, practices) and warn against bars and percentages.
- **Sources.** For "about five": Indeed, "How To Tailor a Resume To a Job". For grouped lines and plain text: Indeed ATS resume format guide; the writing guidelines ("prove it or cut it").
- **Ruling.** Skills are grouped plain-text lines, with the skills the posting asks for listed first in each group. "About five" applies to the headline skills named in the summary and subtitle line, not to the whole skills section. A skill appears only if it is proven somewhere in a bullet, project or certificate, or the user explicitly keeps it.
- **Why.** Grouped lines parse cleanly and give the ATS more honest keyword evidence; a short headline keeps the human skim focused. Both sources are advice-site opinion, so neither is enforced as a hard cap, except the stuffing guard (more than 45 skills triggers it).
- **Override.** `preferences.skills: flat | grouped | top5` or "show only five skills" at the checkpoint.

## 2. Section order by level

- **Clash.** The National Careers Service says education can follow the introduction for early-career candidates and work history can lead for experienced ones. A strong real CV may lead with Summary, then Experience, then Projects, then Education even when the candidate is still studying.
- **Sources.** National Careers Service, "How to write a CV" (education history section); the priorities guidance ("strongest evidence for this job goes first, re-check the order for every application").
- **Ruling.** The order follows the user's level and, within it, the strongest evidence for this posting:
  - **Early career, no relevant job yet:** Summary, Education, Projects, Experience (volunteering and student jobs in Experience), Certifications, Skills.
  - **Junior or student with relevant experience (default):** Summary, Experience, Projects, Education, Certifications, Skills.
  - **Mid:** Summary, Experience, Projects (if they add proof), Education, Certifications, Skills.
  - **Senior:** Summary, Experience (last 10 to 12 years in full bullets, older roles compressed to key roles or the biggest accomplishment), Education, Certifications, Skills; projects only when they prove a missing requirement.
  Reverse chronological order applies inside every section at every level.
- **Why.** Level decides the default; the posting decides the exceptions (a cloud posting may pull a certificate up). The experience thresholds in the ATS check scale with level so a senior CV is not graded on junior numbers.
- **Override.** `preferences.section_order: [...]` or "put Education first".

## 3. Font size: 10.5 pt default, never below 10

- **Clash.** The National Careers Service says use a clear font such as Arial, Times New Roman or Calibri at size 11 or bigger. The reference CV and letter files are set at roughly 10 pt to hold one page.
- **Sources.** National Careers Service, "How to write a CV" (11 pt or bigger); the reference documents (about 10 pt, Liberation Serif, a Times New Roman-metric font).
- **Ruling.** Body text defaults to **10.5 pt** in Liberation Serif. The renderer may step down to 10 pt to keep a one-page CV on one page, and never below **10 pt**. The 11 pt guidance is noted in the report when the body is under 11, but it is **not enforced**.
- **Why.** The font-size advice is government-careers-service opinion with no parser evidence behind it (fonts and parsing are unverified, see `evidence.md`). Readability at 10 to 10.5 pt in a serif face is good on A4, and forcing 11 pt would push content to a second page, which is the bigger recruiter-skim cost for juniors. The CV and letter use the same font, as the guidance requires.
- **Override.** `preferences.font_size: 11` (the renderer then trims content or allows a second page for senior profiles).

## 4. Length: one page default, senior up to two, lint fails at 3

- **Clash.** One guideline says a second page is fine only if the content adds value and justifies the skill set; students with minimal experience do not need two pages; a claim that "two pages are better" comes from a CV-writing company study. The ATS rubric gives full length points up to 2 pages and caps the score at 30 above 4.
- **Sources.** The writing guidelines on resume length; ResumeGo (2018, vendor); the ATS rubric (`q.length`, `parse.file-basics`, knockout above 4 pages).
- **Ruling.**
  - **One A4 page** is the default for early-career, junior and mid profiles.
  - **Senior** profiles may use **two pages**, only if the second page adds proof for this posting.
  - The check **fails (blocker) at 3 pages or more** and the knockout (score cap 30) applies above 4 pages.
  - The reviewer flags a second page that is less than a third full.
- **Why.** One page is the strongest default for a skim reader; the vendor claim for two pages is not used as a reason to add length. A hard fail at 3 stops long exhaustive CVs, which the guidance names as the main failure of experienced candidates ("adding everything").
- **Override.** `preferences.max_pages: 2` for non-senior profiles; the 3-page failure cannot be disabled.

## 5. Letter: 300 to 400 words, one page

- **Clash.** An earlier request asked for a classic full page of about 350 to 400 words. The guidance says three to five paragraphs and about one side of A4. The reference letter runs about 330 words in five short paragraphs on one page.
- **Sources.** National Careers Service, "How to write a cover letter" (same font and size as the CV); the writing guidelines on the four-part letter and the three-part opening; the reference letter.
- **Ruling.** The cover letter is **300 to 400 words**, **3 to 5 paragraphs**, on **one A4 page**, in the same font and size as the CV. If it does not fit, the text is cut, not the font shrunk below the CV's size. The four parts stay: opening (role, company, one proof, one word from the posting), proof, fit (a specific fact about the company), close.
- **Why.** The word range satisfies both asks and always fits one side with the standard header block; a fixed font keeps the CV and letter looking like one person's documents.
- **Override.** `preferences.letter_words: [min, max]` within 250 to 450; one page remains fixed.

## 6. The ATS score is an estimate

- **Clash.** A single number invites people to treat it as the employer's verdict, and the same CV can behave differently in different systems.
- **Sources.** Workday perspective (AI not designed to auto-reject); Jobscan tutorial (a checker mimics but does not produce the ATS score); Enhancv recruiter survey (opinion).
- **Ruling.** Every report says "estimate", states that no public weights exist and real systems differ, labels the `quality` category as "what a human skims, not the ATS", and presents knockouts as a simulation of "never seen" and employer knockout questions. swac never blocks sending a CV on score alone; only parse-level blockers (unreadable file, missing contact details, 3+ pages) block delivery.
- **Why.** Honest framing keeps the user's decisions theirs and avoids teaching a myth.
- **Override.** None for the wording. `preferences.min_score` can set a personal target that only triggers a warning.
