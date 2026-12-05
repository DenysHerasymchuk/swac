# Profile schema (`~/.swac/profile.yaml`)

The master profile holds every fact once. swac selects, orders and rewords facts per application; it never invents facts. The profile lives outside the repo in the user's home folder. Source of truth in code: `src/profile/types.ts` (shape) and `src/profile/load.ts` (what is checked on load). Build a first draft from an existing CV with `swac import <cv.pdf|cv.docx> --out ~/.swac/profile.yaml`; the draft marks everything it could not know with `# TODO`.

Types: `str`, `date` (`YYYY-MM`, or `present` for an end date), `list<...>`, `enum(...)`. R = required, O = optional. A section that has no entries is an empty list (`projects: []`), not left out.

## 1. Top-level layout
```yaml
identity: {...}        # R
preferences: {...}     # O
summary: {...}         # O
experience: [...]      # R (may be empty for early-career profiles)
projects: [...]        # R (may be empty)
education: [...]       # R
certifications: [...]  # R (may be empty)
skills: [...]          # R
languages: [...]       # R
```

## 2. identity
| Field | Type | Req | Notes |
|---|---|---|---|
| name | str | R | Title case, as it appears on every document |
| headline | str | R | The bold line under the name, `Role | Status | Top skills`. swac may reword it per posting |
| location | str | R | `City, Country` only; never a street |
| phone | str | R | International format |
| email | str | R | Plain, professional address |
| links | list<str> | O | `linkedin.com/in/...`, `github.com/...`, portfolio; at least one recommended |

Rules: no age, date of birth, marital status, nationality, street address or photo. Phone and email are required (ATS knockouts). Order of the contact line on the CV: location, phone, email, then the links.

## 3. preferences
| Field | Type | Req | Notes |
|---|---|---|---|
| level | enum(early, mid, senior) | O | Default `mid`. Early: education right after the summary; mid and senior: experience first. Senior: last 10 to 12 years detailed, older roles one line |
| locale | str | O | `en`, `nl`; sets the document language |
| page | enum(A4, Letter) | O | Default A4 |
| pages_max | int | O | 1 default, 2 only for senior |

## 4. summary
```yaml
summary:
  seeds: [str]   # short sentences the 2 to 3 sentence summary is built from: who you are, one proof, what you want
```

## 5. experience (jobs, internships, student jobs, volunteering)
| Field | Type | Req | Notes |
|---|---|---|---|
| kind | enum(job, internship, student-job, volunteer) | R | Used for sorting; volunteer entries are left out of the ATS "months of experience" |
| title | str | R | Full job title (ATS needs complete titles) |
| org | str | R | Full company name |
| location | str | O | `City, Country` |
| start | date | R | `YYYY-MM` |
| end | date | R | `YYYY-MM` or `present` |
| bullets | list<bullet> | R | See below |

`bullet`:
```yaml
what: str     # R  what you did, starts with an action verb
how: str      # O  tools or method
impact: str   # O  result, ideally a number and a time span
proof: enum(scale, money, time, rank, others, trust)   # O  which of the six kinds of proof the number is
```
swac joins the parts as `what how; impact`. Rule: at least 40 percent of bullets carry a number; every bullet starts with an action verb; avoid "responsible for". Newest entry first.

## 6. projects
| Field | Type | Req | Notes |
|---|---|---|---|
| name | str | R | Product name |
| tagline | str | R | What it is, in one clause |
| role | str | O | `Main developer, team of 3` |
| start, end | date | O | `YYYY-MM` |
| stack | list<str> | R | Exact technology names as postings spell them |
| link | str | O | Repo or demo URL; strongly recommended |
| bullets | list<bullet> | R | 1 or 2 per project when rendered |
Checklist from the rules: product name, role and team, dates, external validation (jury, grade, users), links.

## 7. education
| Field | Type | Req | Notes |
|---|---|---|---|
| qualification | str | R | Full name in plain English, no abbreviations |
| school | str | R | Full school name |
| city | str | R | |
| country | str | O | |
| start, end | date | R | End may be an expected date |
| expected | bool | O | If true, render `(expected)` |
| courses | list<str> | O | Courses that can match a posting |
| note | str | O | Teamwork format, grade, exchange programme |

## 8. certifications
| Field | Type | Req | Notes |
|---|---|---|---|
| name | str | R | |
| issuer | str | R | |
| date | date | R | `YYYY-MM` |
| level | enum(completion, graded, proctored, used_in_project) | R | Ladder from weak to strong |
| used_in | str | O | Name of the project where it was applied |
| verify_url | str | O | Strongly recommended; printed under the certificate |
| expires | date | O | Check expiry (some cloud certificates last 3 years) |
Rule: keep certificates at `proctored` or `used_in_project`; keep lower ones only if the posting asks for them.

## 9. skills
```yaml
- group: str        # R  e.g. Languages, Frameworks and libraries, Databases and tools, Practices
  items: [str]      # R  exact spelling, e.g. Node.js
```
Rules: "prove it or cut it": every skill should show up in a bullet, project stack or course; swac lists skills it cannot match to evidence in the match report. No levels, bars or percentages. Groups render as plain text lines, the ones that match the posting first.

## 10. languages
```yaml
- name: str     # R
  level: str    # R  CEFR (A1 to C2) or native; free words like "working knowledge" are accepted but not scored
  label: str    # O  rendered after the level, e.g. "upper-intermediate"
  proof: str    # O  exam and score, study language, work use (kept in the profile, not rendered)
```
Spoken languages render as the last skills line: `English (B2, upper-intermediate)`.

## 11. Checked on load today
`loadProfile` fails when a top-level key from section 1 marked R is missing, or when `identity.name`, `headline`, `location`, `phone` or `email` is empty. Dates in `experience` and `education` must be `YYYY-MM` or `present`; the renderer fails with the offending value otherwise. Everything else is a convention the agent follows:
1. No forbidden personal fields (age, birth date, marital status, nationality, street address).
2. Sort each list newest first.
3. Dates render as `Mon YYYY - Mon YYYY`, in English month names, the same everywhere.
4. Free tailoring is allowed; swac never writes a fact that is not in the profile. Recommend a proof link (repo, certificate verify URL, demo) for every strong claim.

Not implemented yet, kept out of the schema on purpose: skill-to-proof references, per-bullet source links, `evidence_interests` (hobbies kept as proof of a skill), `summary` slots (who, proof, goal), signature path in the profile.

## 12. Full example (fictional persona)
This block is the same file as `templates/profile.example.yaml`; a test keeps them equal.

```yaml
# swac profile: fictional demo persona. Copy to ~/.swac/profile.yaml and replace with your own facts.
identity:
  name: John Pork
  headline: Software Developer | Applied Computer Science student | React, TypeScript, Node.js
  location: Springfield, Examplestan
  phone: "+00 000 000 000"
  email: john.pork@example.com
  links:
    - linkedin.com/in/johnpork
    - github.com/johnpork

preferences:
  level: early # early | mid | senior
  locale: en
  page: A4
  pages_max: 1

summary:
  seeds:
    - Applied Computer Science student who builds full-stack web apps with React, TypeScript and PostgreSQL.
    - Volunteer IT lead for a student club of 120 members.
    - Looking for a software developer internship or junior role.

experience:
  - kind: volunteer # job | internship | student-job | volunteer
    title: IT Lead & Web Developer (volunteer)
    org: Example Student Club
    location: Springfield, Examplestan
    start: 2026-01
    end: present
    bullets:
      - what: Ran the club's website, member accounts and internal tools
        how: used by all 5 board members, with hand-over guides for the next board
        impact: no downtime during 2 event seasons
        proof: trust
      - what: Automated event sign-ups and member exports
        how: with a small Node.js script
        impact: saved about 4 hours per event; 30 new members joined through the website
        proof: time

projects:
  - name: Demo Shop
    tagline: small web shop with admin dashboard
    role: Main developer, team of 3
    start: 2025-09
    end: 2025-12
    stack: [React, TypeScript, Node.js, PostgreSQL, Docker]
    link: github.com/johnpork/demo-shop
    bullets:
      - what: Built the product catalogue and admin dashboard
        how: with a REST API of 12 endpoints and PostgreSQL
        impact: demoed to a jury of 3 developers, graded 16/20
        proof: others
  - name: Trail Notes
    tagline: note-taking app for hikers
    role: Solo developer
    start: 2026-02
    end: 2026-03
    stack: [React, Vite, Framer Motion]
    link: github.com/johnpork/trail-notes
    bullets:
      - what: Developed an offline-first React app
        how: with file-based routing and a dark/light theme that remembers the choice
        impact: 150 installs in the first month
        proof: scale

education:
  - qualification: Bachelor in Applied Computer Science
    school: Example University of Applied Sciences
    city: Springfield
    country: Examplestan
    start: 2024-09
    end: 2027-06
    expected: true
    courses: [Java OOP and design patterns, REST API design and testing, Relational databases and SQL, Linux and shell scripting, Docker, CI/CD with GitHub Actions]
    note: Worked in Scrum teams, using Jira for sprint planning and code review.

certifications:
  - name: React Basics
    issuer: Example Online Academy
    date: 2026-08
    level: used_in_project # completion | graded | proctored | used_in_project
    used_in: Trail Notes
    verify_url: example.com/verify/react-basics-0001

skills:
  - group: Languages
    items: [JavaScript, TypeScript, Python, SQL, Java, HTML/CSS, Bash]
  - group: Frameworks and libraries
    items: [React, React Router, Node.js, Express, Framer Motion]
  - group: Databases and tools
    items: [PostgreSQL, Docker, Git, GitHub Actions (CI/CD), Linux, Jira, Vite]
  - group: Practices
    items: [REST APIs, OOP and design patterns, API testing, Agile/Scrum, code review]

languages:
  - name: Examplish
    level: native
  - name: English
    level: B2
    label: upper-intermediate
    proof: Cambridge B2 First, 2025
  - name: Dutch
    level: working knowledge
```
