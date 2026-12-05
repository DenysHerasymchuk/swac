# Evidence register

Every claim behind a swac rule carries one label, and swac treats it accordingly.

Labels:
- **fact**: the vendor's own documentation of its own product.
- **vendor claim**: marketing, blog or self-reported numbers.
- **opinion**: advice sites, small surveys, commercial guides.
- **myth**: widely repeated, contradicted by primary sources.
- **unverified**: no primary source found.

Treatment:
- **enforce**: the check affects the score or blocks delivery.
- **advise**: shown as guidance with the label, never blocks.
- **ignore**: not used.

Vendor and opinion material is soft guidance only. Do not present it as a rule.

## Parsing

| Claim | Label | Source | Treatment |
|---|---|---|---|
| Parse failures come from graphics/photos/word art, image-only uploads, tables, headers and footers, name or contact in header/footer/text box, columns, spaces between letters, no clear sections | fact | Greenhouse support, "Unsuccessful resume parse" (updated Mar 2026): https://support.greenhouse.io/hc/en-us/articles/200989175-Unsuccessful-resume-parse | enforce (parseability checks) |
| Files over 2.5 MB cannot be parsed | fact | same Greenhouse page | advise at 2.5 MB (info issue); hard limit stays 5 MB |
| Company names without identifiers (Inc., Ltd) and incomplete job titles can fail | fact | same Greenhouse page | enforce lightly (company name and full title per entry) |
| Failed parses are partial and fields get corrected by hand | fact | same Greenhouse page | advise (explains why a low parse is not instant rejection) |
| At least 15 % of CVs use columns; ML column detection raised well-rendered CVs from 62 % to 90 % on about 700 CVs | vendor claim | Textkernel, "Improving extraction from column resumes": https://textkernel.com/learn-support/blog/improving-extraction-from-column-resumes | advise (columns are risky on some systems, handled well by others; swac still keeps 4 points on reading order) |
| Personio uses Textkernel and converts CVs to plain text first, which can hurt some layouts | unverified (fetch blocked, 403, search summary only) | Personio help: https://support.personio.de/hc/en-us/articles/360010193018 | ignore |
| Workday accepts DOC, DOCX, HTM, HTML, PDF, RTF, TXT | fact | Workday admin guide, "Candidate Skills Match": https://doc.workday.com/admin-guide/en-us/human-capital-management/recruiting/candidates/candidate-skills-match/bmj1604095304483.html | advise (both PDF and DOCX are fine) |
| No page read says PDF is worse than DOCX; image-only PDFs fail | fact (absence plus Greenhouse) | Workday guide, Greenhouse | enforce only the image-only failure |
| Fonts and icons instead of words hurt parsing | unverified (no primary source) | none | advise only; keep real text and plain fonts as a cautious default |
| Photo is customary in the Netherlands, not required, increasingly expected | opinion | Randstad, "foto op je cv": https://www.randstad.nl/ontwikkelen/solliciteren/cv-foto | advise (never deduct for a normal photo) |
| Belgian photo norm | unverified | none | ignore |

## Ranking and rejection

| Claim | Label | Source | Treatment |
|---|---|---|---|
| Workday's skills match compares skills on the application with the requisition (Strong / Good / Fair / Low), weighs required skills more, ignores recency, duration of skill use and total years | fact | Workday admin guide (see above); the page (2023) says the feature will be retired | enforce (required skills weigh more; years and recency kept out of `kw.*`) |
| Workday scores are Low / Unable to Score when the CV or requisition is not in English | fact | Workday admin guide | advise (match CV language to the posting language) |
| Workday says its AI "is not designed to automatically reject candidates" | vendor claim | Workday, "AI in Hiring: Debunking the Top Misconceptions" (Apr 2026): https://www.workday.com/en-us/perspectives/hr/debunking-ai-in-hiring-misconceptions.html | advise (supports the simulation framing of knockouts) |
| 92 % of 25 US recruiters said their systems do not auto-reject for formatting; a low score can sink a candidate in high-volume roles | opinion (tiny sample, commercial interest, search summary only) | Enhancv: https://enhancv.com/blog/does-ats-reject-resumes/ | advise |
| Knockouts are employer-configured (work authorisation, licence, location); they are form questions, not CV parsing | opinion | same Enhancv survey | advise |
| Greenhouse has no hidden score | opinion (third-party blog, search summary only; no Greenhouse statement found) | Enhancv: https://enhancv.com/blog/how-does-greenhouse-work/ | ignore |
| **An ATS auto-rejects any CV with the wrong format** | **myth** | contradicted by Workday perspective and the recruiter survey | ignore; never state it as a rule |
| Recruiters search and rank by keywords from the requisition | unverified (no primary source for how recruiters search) | none | advise (keyword coverage is still the practical lever) |

## Checkers versus real systems

| Claim | Label | Source | Treatment |
|---|---|---|---|
| Jobscan match-rate priority: hard skills, then education (only if the posting asks for an advanced degree), job title, soft skills, other keywords; word count and measurable results are not in the match rate; 75 %+ is Jobscan's own target | vendor claim | Jobscan tutorial: https://www.jobscan.co/jobscan-tutorial | advise (keyword priority explanation to users); no numeric weights published |
| Checkers cover searchability (contact, headings) and formatting (fonts, size, colour, margins, images) | vendor claim | same Jobscan page | ignore for scoring |
| 3.5x interview rate for an exact title match | vendor claim (Jobscan's own data, unverified) | Jobscan | ignore |
| A checker scores one CV against one posting; a real ATS mostly parses, stores and lets people search | opinion (author synthesis of the sources above) | research note | advise (basis for the "estimate" framing) |
| A skill shown in a job or project earns more credit than one in a bare list | **opinion**: swac's own skim model, not a documented ATS feature; Workday states only similarity and required-skill weighting | research note, Workday admin guide | advise; keep the credit table (1.0 / 0.8 / 0.6 / 0.5) but label it as a model |
| Dutch/Belgian structure: personal details, profile (max five lines per Randstad), work experience, education, skills | opinion | Randstad; YoungCapital "cv-onderdelen" (search summary only): https://www.youngcapital.nl/sollicitatietips/cv/cv-onderdelen | advise (matches the standard headings list) |
| Textkernel parses Dutch including Flemish and is used in Bullhorn/Connexys; Benelux share not verified | vendor claim (search summary only) | Bullhorn knowledge base: https://kb.bullhorn.com/connexys/Content/Topics/English/FieldsthatcanbeparsedwithTextkernel.html | ignore |

## Writing and layout guidance (soft guidance, never enforced as fact)

| Claim | Label | Source | Treatment |
|---|---|---|---|
| Recruiters spend about 7 seconds on a first look | vendor claim (company eye-tracking study, 2018) | Ladders eye-tracking study | advise only; "rough guide" |
| Recruiters spend about 80 % of their time on six items: name, current title and company, previous title and company, current dates, previous dates, education | vendor claim / opinion (small study, 30 recruiters, 2012) | TheLadders eye-tracking study | advise (design hint: make those six easy to find) |
| 75 % of qualified job seekers are rejected by an ATS due to readability issues | vendor claim, unaudited | Indeed, "How to Write an ATS Resume": https://au.indeed.com/career-advice/resumes-cover-letters/ats-resume-template | advise only; do not repeat the number as fact |
| "Two pages are better" | vendor claim (study by a CV-writing company, 2018) | ResumeGo | ignore as a reason to add length; length rule comes from the guidance that a second page must add value |
| 70 % of employers check you online and 57 % of those found a reason not to hire | vendor claim (2018 survey of over 1,000 hiring managers) | CareerBuilder / Harris Poll | advise (consistency of name, headline and dates across CV, letter, LinkedIn, GitHub) |
| Employers seek on new graduates: problem-solving 88.3 %, teamwork 81.0 %, written communication 77.1 %, initiative 73.7 % | opinion (survey of 237 US employers, 2025) | NACE Job Outlook 2025 | advise (soft skills need proof, not claims) |
| Spelling and grammar errors are the first of the top resume mistakes | opinion (university careers office guidance) | Harvard Office of Career Services | enforce lightly (typo pass in lint) |
| Skip skill bars and percentages; use plain text and group skills | opinion (advice site) | Indeed ATS resume format guide: https://au.indeed.com/career-advice/resumes-cover-letters/ats-resume-format | enforce (no bars, no logos in the generator) |
| Use headings the ATS can recognise; incorporate posting keywords; keep a simple format | opinion (advice site) | Indeed ATS resume format guide | enforce (standard headings, keyword coverage) |
| An ATS scans for skills, job titles and certifications | opinion | Indeed, "How to Write an ATS Resume" | advise |
| Include around five skills only | opinion | Indeed, "How To Tailor a Resume To a Job" | advise only; see `conflicts.md` ruling 1 |
| Use a clear font such as Arial, Times New Roman or Calibri at size 11 or bigger | opinion (government careers service) | National Careers Service, "How to write a CV": https://nationalcareers.service.gov.uk/careers-advice/cv-sections | advise only; see `conflicts.md` ruling 3 |

## NOT verified

- The Lever page (JavaScript shell) and Personio (HTTP 403) were not read. iCIMS, SmartRecruiters, Taleo, Teamtailor, Recruitee, Daxtra, RChilli and Affinda were not covered at all.
- Fonts, icons, PDF versus DOCX behaviour.
- How recruiters actually search an ATS.
- The Belgian photo norm.
- Textkernel's market share in the Benelux.
- The recruiter survey and Jobscan's 3.5x figure are commercial and unaudited.

When a user asks about any item here, say it is unverified. Do not fill the gap with a confident claim.
