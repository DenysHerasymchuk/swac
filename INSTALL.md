# Install swac

## Requirements

- **Node.js 20 or newer**, to run the bundled CLI
- **LibreOffice**, to turn DOCX into PDF
- **poppler-utils** (`pdftotext`, `pdftoppm`, `pdffonts`), for the ATS check and the design review
- **Liberation Serif**, the font of the template (ships with LibreOffice on most systems)

```sh
# Fedora
sudo dnf install nodejs libreoffice-writer poppler-utils liberation-serif-fonts

# Debian / Ubuntu (check `node -v` is 20 or newer; otherwise use https://github.com/nvm-sh/nvm)
sudo apt install nodejs npm libreoffice-writer poppler-utils fonts-liberation2

# macOS (Homebrew)
brew install node poppler
brew install --cask libreoffice font-liberation

# Windows (winget, then Chocolatey for poppler)
winget install OpenJS.NodeJS.LTS TheDocumentFoundation.LibreOffice
choco install poppler
```

Check everything is in place:

```sh
node -v && soffice --version && pdftotext -v
```

## Install and uninstall per host

| Host | Install | Uninstall |
| :--- | :--- | :--- |
| Claude Code | `/plugin marketplace add <your-org>/swac` then `/plugin install swac@swac` | `/plugin uninstall swac@swac` then `/plugin marketplace remove swac` |
| Codex | `codex plugin marketplace add <your-org>/swac` then `codex plugin add swac@swac` | `codex plugin remove swac@swac` then `codex plugin marketplace remove swac` |
| Any agent that reads skills (`npx skills`) | `npx skills add <your-org>/swac` | `npx skills remove swac` |
| Claude.ai / Claude Desktop | Run `npm run build && npm run zip`, then upload `dist/swac-skill.zip` under Settings, Skills | Settings, Skills, remove `swac` |
| CLI only | Clone the repo, run `node dist/swac.mjs --help` | Delete the clone |

Codex without plugins: copy `skills/` into `~/.codex/skills/` and point your `AGENTS.md` at `skills/swac/SKILL.md` (see `AGENTS.md` in this repo).

Your profile and config live in `~/.swac/` and your applications in the folders you chose (default: the folder you ran swac in). Uninstalling never touches any of them. Delete them by hand if you want them gone.

## Slash commands and skills

Claude Code gets the commands in `commands/` (`/swac:onboard`, `/swac:analyze`, `/swac:cv`, `/swac:cover-letter`, `/swac:check`, `/swac:review`). Codex has no commands folder, so the same six steps also exist as skills named `swac-onboard`, `swac-analyze`, `swac-cv`, `swac-cover-letter`, `swac-check` and `swac-review`.
