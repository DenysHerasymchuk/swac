# Cover letter rules

The letter is the second half of one application. It proves one thing the CV only states, shows why this company, and asks for the next step. Layout is in `design-spec.md`; facts come from `~/.swac/profile.yaml` only.

Sources: National Careers Service, "How to write a cover letter" (https://nationalcareers.service.gov.uk/careers-advice/covering-letter), "The STAR method" (https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method); Harvard OCS, "Harvard Compiled Resumes and Cover Letters" (https://www.eeducationgroup.com/wp-content/uploads/2023/11/Harvard-Compiled-Resumes-and-Cover-letters-PDF.pdf); Indeed, "How To Tailor a Resume To a Job" (https://www.indeed.com/career-advice/resumes-cover-letters/how-to-tailor-a-resume-to-a-job). Evidence tags: [fact] = the source states it as guidance, [opinion] = house convention, [vendor] = commercial study, soft guidance only.

## 1. Purpose and fit with the CV
- One letter per application, written for that posting and that company. [fact: NCS, Indeed]
- The letter adds what the CV cannot: one proof told in a sentence or two, why this company, why now.
- It never repeats the CV line by line. It points at one or two CV items and adds the "so what".
- Same font family and size as the CV, and the same header block (name, headline, contact). [fact: NCS, Harvard OCS]
- Names, dates, numbers and skills must match the CV exactly. [rule: consistency]

## 2. Shape
- 3 to 5 paragraphs, about one side of A4. [fact: NCS]
- Body length 300 to 400 words (swac ruling, see `conflicts.md`); under 300 reads thin, over 400 spills past one page.
- Greeting and closing are not counted in the 300 to 400.
- No bullet lists, no tables, plain paragraphs. Real text, nothing in header or footer (ATS).

## 3. Four zones
| Zone | Paragraph | Job | Must contain |
|---|---|---|---|
| Opening | 1 | Say who, what role, and one proof | Role + company, one proof from the CV, one word from the ad |
| Proof | 2 (3) | Tie three or four skills from the ad to one real example each | Ad must-haves in the ad's words, numbers, STAR-shaped examples |
| Fit | 3 or 4 | Why this company | At most one short sentence about the company (what the product is, no numbers, no customer lists), tied to something you did or want to learn | Skip the company sentence when the user gave no research and the posting names no product |
| Close | last | Ask for the next step | Availability or notice period, language level if the ad asks, "CV attached", thanks |

Short letters (3 paragraphs) merge Proof and Fit; long ones (5) split Proof into two.

## 4. Opening formula
Build the first sentence from three parts: (1) role + company, (2) one proof from your CV, (3) one word from the posting. [fact: NCS covering-letter guidance; formula as taught in the source notes]

- Weak: "I am writing to apply for the position of intern. I am very passionate and a hard worker."
- Strong (fictional): "I am applying as a data intern at Brightwave Analytics. I built a sales dashboard with 3 teammates in SQL and Python, the two tools your posting names first."
- Test: could this opening be sent to any company? If yes, rewrite it.
- The posting asked for certain words; the first line should say them too. Mirror the ad's spelling, only where true. [fact: Indeed, NCS]

## 5. Proof paragraph
- Pick the 3 or 4 must-haves from the posting; give each one real example, in one sentence, with a number where possible. [fact: NCS "match skills to the ad"]
- Use STAR as a shape, not as labels: situation and task in one clause, action in the middle, result last. Keep the scene short (in the source's sample answers only 35 to 40 percent of the words set the scene; spend the rest on action and result). [fact: NCS STAR page; word share is a swac measurement]
- Numbers come from the profile: scale, money, time saved, rank, other people's results, trust given (the six proof types in `rubric.md`).
- Example (fictional): "In a 4-person team project I built the booking API in Java and Spring Boot with 14 endpoints, and presented it to a jury of three developers who graded it 17 out of 20."
- Soft skills are shown through the story, never claimed ("I am a team player" is banned).
- Language line: state the level on the CEFR scale, not an adjective: "I speak English at C1 and have working Dutch." Mother tongue: just say it.

## 6. Fit paragraph: research once, use three times
- Research the company once (website, careers page, news, a product page). Use it for the interview questions and for choosing which example to tell. In the letter it shrinks to one short sentence at most. [fact: NCS interview tips "research the company"]
- The company sentence names what they make, in your words, and links it to you: "Your AI moderator is the kind of product I want to learn to build." Never describe their product back to them, never quote their site, never use funding, customer counts or other statistics: they know their own numbers, and it reads like you stalked them.
- Connect the fact to something you did or want to learn; one sentence each.
- If no posting exists, this paragraph carries most of the weight.

## 7. Close
- State when you can start, or your notice period; mention the language level if the ad asks for one.
- "My CV is attached." and a short thanks or a direct ask ("I would be glad to hear whether ...").
- No pressure, no begging, no "I look forward to hearing from you at your earliest convenience".

## 8. Greeting and sign-off
| Situation | Greeting | Closing |
|---|---|---|
| Contact person known | `Dear Ms Peeters,` / `Dear Mr Janssen,` (title + surname; avoid guessing gender: use `Dear Alex Peeters,` when unsure) | `Yours sincerely,` |
| Name unknown | `Dear Hiring Manager,` | `Yours faithfully,` |
| Team or company address (common for speculative letters, friendly tone) | `Dear Brightwave team,` | `Kind regards,` |
Rule of thumb (British convention, source: NCS): sincerely with a name, faithfully without. The team greeting with "Kind regards" is the reference style for modern tech companies. Never mix: `Dear Ms Peeters` + `Yours faithfully` fails the review.

## 9. Subject line
- A line under the recipient block, in small caps with a rule below (see `design-spec.md`).
- With a posting: `Application: Junior Data Analyst at Brightwave Analytics` (add the ad reference if there is one).
- Without a posting: `Speculative application: <Role> internship in <City>`.
- Keep it under one line.

## 10. Speculative application variant (company only, no posting)
- Input: company name only. Research the company's work, tech and team, then infer plausible roles from the careers page; name the role you want.
- Subject: `Speculative application: Data Engineering Internship in Antwerp`.
- Opening: "I am writing to ask whether Brightwave has room for a data engineering intern: a student who works in Python." One proof from the CV follows.
- Proof paragraphs connect your strongest examples to the company's real work (what they build, for whom), not to an ad that does not exist.
- Fit paragraph: name the specific step you want to learn (for example, going from a working concept to something a client relies on weekly).
- Close: ask whether an internship or junior role is possible, say when you can start, "My CV is attached."
- Address: use the recruitment or department line as the recipient (company, team, city); greeting `Dear <Company> team,` unless a named contact exists.

## 11. Tone
- Plain English, active voice, first person singular, short sentences (20 words max is the target, 30 hard cap).
- Confident but concrete: facts and numbers instead of adjectives.
- Same name, headline and dates as LinkedIn, GitHub and the CV. [vendor: CareerBuilder 2018, 70 percent of employers check online]

## 12. Never write
- "I am passionate", "hard worker", "team player", "fast learner", "good communicator", "works well under pressure", "I believe I would be a great fit".
- "I am writing to apply for the position of ..." as the first words with nothing behind it.
- Anything you cannot defend in an interview. Free tailoring is allowed; inventing facts is not. Recommend a proof link (repo, certificate verify URL, demo) for each strong claim.
- Age, date of birth, marital status, nationality, street address.
- Salary demands (unless the ad asks), complaints about a past employer, apologies for missing experience.

## 12a. Company logo
- Preferred: the recipient's logo at the top left, in the line of the date. Take it from the company's own site (header logo, apple-touch-icon or favicon), save it as a PNG at `notes/logo.png`; `swac render letter` uses that file automatically, or pass `--logo <png>`.
- No usable logo: ask the user once, then render without it. Never draw or guess a logo.

## 13. Signature
- Typed name in bold under the closing is enough. A scanned signature is optional: transparent PNG, placed under the name (see `design-spec.md`). If none is supplied, reserve no space.

## 14. Final checklist (reviewer and generator)
1. One A4 page, 300 to 400 words, 3 to 5 paragraphs.
2. Header block identical to the CV; same font; same facts and spelling.
3. Greeting and closing match (sincerely/faithfully/kind regards rule).
4. Opening names role + company, one real proof, one word from the ad.
5. 3 or 4 ad must-haves each answered with one example, at least half with a number.
6. At most one short sentence about the company: what they make, tied to you. No statistics, no recap of their product, no praise.
7. Language level in CEFR form if relevant; availability or notice stated.
8. Close asks for the next step and says the CV is attached.
9. No banned phrases (section 12); no filler words.
10. Read it aloud, read it backwards, spell-check on, let someone else read it. [fact: NCS, Harvard OCS: spelling and grammar is the top mistake]
