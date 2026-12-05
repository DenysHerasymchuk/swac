<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner.png">
    <img src="assets/banner-light.png" alt="swac" width="640">
  </picture>
</p>
<p align="center"><em>You bring the facts. It brings the fit.</em></p>
<p align="center">
  <img src="https://img.shields.io/badge/Node.js-20+-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js 20+">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/esbuild-FFCF00?logo=esbuild&logoColor=black" alt="esbuild">
  <img src="https://img.shields.io/badge/docx-2B579A?logo=microsoftword&logoColor=white" alt="docx">
  <img src="https://img.shields.io/badge/LibreOffice-18A303?logo=libreoffice&logoColor=white" alt="LibreOffice">
  <br>
  <img src="https://img.shields.io/badge/Claude%20Code-plugin-D97757?logo=anthropic&logoColor=white" alt="Claude Code plugin">
  <img src="https://img.shields.io/badge/Codex-skill-000000?logo=openai&logoColor=white" alt="Codex skill">
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT">
</p>
<p align="center">
  <a href="README.md">English</a> &nbsp;·&nbsp; <a href="i18n/README.uk.md">Українська</a> &nbsp;·&nbsp; <a href="i18n/README.nl.md">Nederlands</a>
</p>

SWAC writes a CV and a cover letter for one job. Give it a posting, a link or just a company name. It reads the job, picks what in your profile matters most for it, and stops so you can approve the plan before anything is written.

Then it builds both documents as DOCX and PDF in one fixed layout, scores them the way an applicant tracking system would, and has a reviewer check the layout. It only uses facts from your own profile, so nothing gets invented. Editable templates are in [`templates/`](templates/) in case you want to make your own style.

## <img src="https://api.iconify.design/octicon/rocket-24.svg?color=%232F81F7" width="22" height="22" alt="Getting started"> Getting started

You need:

- **Node.js 20 or newer**, to run the bundled CLI
- **LibreOffice**, to turn DOCX into PDF
- **poppler-utils** (`pdftotext`, `pdftoppm`, `pdffonts`), for the ATS check and the design review
- **Liberation Serif**, the font of the template (ships with LibreOffice on most systems)

### 📦 Install the requirements

```sh
# Ubuntu
sudo apt install nodejs npm libreoffice-writer \
  poppler-utils fonts-liberation2

# Fedora
sudo dnf install nodejs libreoffice-writer \
  poppler-utils liberation-serif-fonts

# macOS
brew install node poppler
brew install --cask libreoffice font-liberation

# Windows
winget install OpenJS.NodeJS.LTS TheDocumentFoundation.LibreOffice
choco install poppler
```

### 🤖 Claude Code

```sh
/plugin marketplace add DenysHerasymchuk/swac
/plugin install swac@swac
```

Then use `/swac:onboard` once to build your profile, and `/swac:combo` with a posting (CV and letter in one go).

### 🧩 Codex

```sh
npx skills add DenysHerasymchuk/swac
```

Or copy `skills/swac` into `~/.codex/skills/swac` and point your `AGENTS.md` at it (see `AGENTS.md` in this repo).

### ⚙️ Configuration (optional)

With no config, swac saves each application in its own folder in the
current directory, like `./swac-cloud-junior-cloud-engineer/`. To save
somewhere else, run:

```sh
swac init           # global: ~/.swac/config.yaml
swac init --local   # this folder only: ./swac.yaml
swac config         # show what swac will use here
```

These use the `swac` command, see [CLI only](#-cli-only) below.

The config sets the output folder and its layout, file names, the
formats to keep, the profile location and defaults. A `./swac.yaml`
overrides the global one. See `templates/config.example.yaml`.

### 💻 CLI only

Clone the repo and link the command once (the bundle is already in `dist/`):

```sh
git clone https://github.com/DenysHerasymchuk/swac
cd swac && npm link
```

Then, from any folder:

```sh
swac import my-cv.pdf --out profile.yaml
swac render cv --company Acme --role Dev
swac render letter --letter my-letter.json --company Acme --role Dev
swac check acme-dev/John-Pork-CV.pdf --posting acme-dev/notes/posting.md
swac --help
```

Copy `templates/cover-letter/letter.example.json` to `my-letter.json` and change the text to start a letter.

`npm unlink -g swac` removes the command again.

## <img src="https://api.iconify.design/octicon/terminal-24.svg?color=%232F81F7" width="22" height="22" alt="Commands"> Commands

| Command               | What it does                                                                 |
| :-------------------- | :--------------------------------------------------------------------------- |
| `/swac:combo`         | CV and cover letter for one job, link or company in one go (runs the steps below) |
| `/swac:onboard`       | Builds your profile from an interview or an existing CV                      |
| `/swac:analyze`       | Extracts must-haves, keywords and company facts, then a match report         |
| `/swac:cv`            | Tailored CV (DOCX, PDF, text)                                                |
| `/swac:cover-letter`  | Cover letter in the same design, also for speculative applications           |
| `/swac:check`         | ATS score estimate and layout lint for any CV PDF or DOCX                    |
| `/swac:review`        | Visual design and consistency review of a CV and letter pair                 |

## <img src="https://api.iconify.design/octicon/workflow-24.svg?color=%232F81F7" width="22" height="22" alt="How it works"> How it works

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/how-it-works.png">
    <img src="assets/how-it-works-light.png" alt="swac flow in five steps: analyze, match, approve, render, check, then one folder per application" width="100%">
  </picture>
</p>

swac is a Node and TypeScript command line tool, bundled into one file (`dist/swac.mjs`). The skills tell Claude what to do at each step. The tool does the parts that have to be exact: DOCX through the `docx` library, PDF through LibreOffice in headless mode, and page images and text through poppler for the checks.

Your facts live in one YAML file (`./profile.yaml`, or `~/.swac/profile.yaml`) outside the plugin, so updates never touch your data. Schema in `skills/swac/references/profile-schema.md`.

The template is one column of real text with standard headings and nothing in headers, footers or text boxes, so parsers read it cleanly. Details in `skills/swac/references/design-spec.md`. Section order follows your level: education first early in a career, experience first later, and for seniors only the last 10 to 12 years in detail.

Each application gets its own folder. The CV and the letter (PDF and DOCX) sit at the top, working files go in `notes/` and the review output in `review/`.

## <img src="https://api.iconify.design/octicon/git-pull-request-24.svg?color=%232F81F7" width="22" height="22" alt="Contributing"> Contributing

Issues and pull requests are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md): it covers setup, the checks to run before a pull request, and the rules (fictional example data only, and swac never invents facts).

## <img src="https://api.iconify.design/octicon/law-24.svg?color=%232F81F7" width="22" height="22" alt="License"> License

Yo, this repo is under the [MIT license](LICENSE), have fun gang.

<img src="https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExc3lmOXRkZzV3NXIyaWV1d2I0czFoODEwd3VhNWszMmVhZ294cXJmaSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/DH1Au7j1gCGxGOkvUm/giphy.gif" alt="cat" width="280">
