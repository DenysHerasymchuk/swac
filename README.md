<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/banner.png">
    <img src="assets/banner-light.png" alt="swac" width="640">
  </picture>
</p>
<p align="center">
  <img src="https://img.shields.io/badge/Node.js-20+-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js 20+">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/esbuild-FFCF00?logo=esbuild&logoColor=black" alt="esbuild">
  <img src="https://img.shields.io/badge/docx-2B579A?logo=microsoftword&logoColor=white" alt="docx">
  <img src="https://img.shields.io/badge/LibreOffice-18A303?logo=libreoffice&logoColor=white" alt="LibreOffice">
  <br>
  <img src="https://img.shields.io/badge/Claude%20Code-plugin-D97757?logo=anthropic&logoColor=white" alt="Claude Code plugin">
  <img src="https://img.shields.io/badge/Codex-skill-000000?logo=openai&logoColor=white" alt="Codex skill">
  <img src="https://img.shields.io/badge/Claude.ai-skill-D97757?logo=anthropic&logoColor=white" alt="Claude.ai skill">
  <img src="https://img.shields.io/badge/License-MIT-blue" alt="MIT">
</p>

Skill and plugin that writes a tailored CV and cover letter for one specific job posting or company, and checks them like an applicant tracking system would before you send anything. The CV and the letter come in one fixed style; finished examples for the fictional persona John Pork are in [`examples/`](examples/).

## <img src="https://api.iconify.design/octicon/rocket-24.svg?color=%232F81F7" width="22" height="22" alt="Getting started"> Getting started

You need:

- **Node.js 20 or newer**, to run the bundled CLI
- **LibreOffice**, to turn DOCX into PDF
- **poppler-utils** (`pdftotext`, `pdftoppm`, `pdffonts`), for the ATS check and the design review
- **Liberation Serif**, the font of the template (ships with LibreOffice on most systems)

### 📦 Install the requirements

```sh
# Fedora
sudo dnf install nodejs libreoffice-writer \
  poppler-utils liberation-serif-fonts

# Debian / Ubuntu
sudo apt install nodejs npm libreoffice-writer \
  poppler-utils fonts-liberation2

# macOS
brew install node poppler
brew install --cask libreoffice font-liberation

# Windows
winget install OpenJS.NodeJS.LTS TheDocumentFoundation.LibreOffice
choco install poppler
```

On older Debian or Ubuntu, `node -v` can be below 20. Get a newer Node with [nvm](https://github.com/nvm-sh/nvm). Check everything is in place:

```sh
node -v && soffice --version && pdftotext -v
```

### 🤖 Claude Code

```sh
/plugin marketplace add <your-org>/swac
/plugin install swac@swac
```

Then use `/swac:onboard` once to build your profile, and `/swac:analyze` with a posting.

### 🧩 Codex

```sh
npx skills add <your-org>/swac
```

Or copy `skills/swac` into `~/.codex/skills/swac` and point your `AGENTS.md` at it (see `AGENTS.md` in this repo).

### ☁️ Claude.ai and Claude Desktop

Zip `skills/swac` and upload it under Settings, Skills. The design check runs as a self-review of the page images there.

### ⚙️ Configuration (optional)

With no config, swac saves each application in its own folder in the
current directory, like `./swac-cloud-junior-cloud-engineer/`. To save
somewhere else, run:

```sh
node dist/swac.mjs init           # global: ~/.swac/config.yaml
node dist/swac.mjs init --local   # this folder only: ./swac.yaml
node dist/swac.mjs config         # show what swac will use here
```

The config sets the output folder and its layout, file names, the
formats to keep, the profile location and defaults. A `./swac.yaml`
overrides the global one. See `templates/config.example.yaml`.

### 💻 CLI only

```sh
node dist/swac.mjs --help
```

## <img src="https://api.iconify.design/octicon/terminal-24.svg?color=%232F81F7" width="22" height="22" alt="Commands"> Commands

| Command               | What it does                                                                 |
| :-------------------- | :--------------------------------------------------------------------------- |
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
    <img src="assets/how-it-works-light.png" alt="swac flow: posting, analyze, match, you approve, render, check, one folder" width="100%">
  </picture>
</p>

- **Profile**: your own YAML file (`./profile.yaml`, or `~/.swac/profile.yaml`), outside the plugin, so updates never overwrite your data. Schema in `skills/swac/references/profile-schema.md`.
- **Template**: one column, real text, standard headings, nothing in headers, footers or text boxes. Details in `skills/swac/references/design-spec.md`.
- **Levels**: section order adapts to your level (education first early in a career, experience first later, only the last 10 to 12 years in detail for seniors).

## Contributing

Open an issue or a pull request. Keep example data fictional: the demo profile is *John Pork*, and no real personal data belongs in this repository.

## License

Yo, this repo is under the MIT license, have fun gang.

In plain words: use it, copy it, change it, sell what you make with it, in personal or commercial projects, no need to ask. The only thing we ask is that you keep the copyright and license notice in copies of the code. It comes as is, with no warranty, so check your CV before you send it. Full text in [LICENSE](LICENSE).
