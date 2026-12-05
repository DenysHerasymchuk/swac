<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="../assets/banner.png">
    <img src="../assets/banner-light.png" alt="swac" width="640">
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
  <a href="../README.md">English</a> &nbsp;·&nbsp; <a href="README.uk.md">Українська</a> &nbsp;·&nbsp; <a href="README.nl.md">Nederlands</a>
</p>

swac schrijft een CV en een motivatiebrief voor één vacature. Geef het een vacaturetekst, een link of alleen een bedrijfsnaam. Het leest de vacature, kiest uit je profiel wat daarvoor het zwaarst weegt, en stopt zodat jij het plan kunt goedkeuren voordat er iets wordt geschreven.

Daarna bouwt het beide documenten als DOCX en PDF in één vaste opmaak, beoordeelt ze zoals een applicant tracking system (ATS) dat doet, en laat een reviewer de layout controleren. Het gebruikt alleen feiten uit je eigen profiel, dus er wordt niets verzonnen. Bewerkbare sjablonen voor het fictieve personage John Pork staan in [`templates/`](../templates/) als je een eigen stijl wilt maken.

## <img src="https://api.iconify.design/octicon/rocket-24.svg?color=%232F81F7" width="22" height="22" alt="Aan de slag"> Aan de slag

Je hebt nodig:

- **Node.js 20 of nieuwer**, om de meegeleverde CLI te draaien
- **LibreOffice**, om DOCX naar PDF om te zetten
- **poppler-utils** (`pdftotext`, `pdftoppm`, `pdffonts`), voor de ATS-check en de designcontrole
- **Liberation Serif**, het lettertype van het sjabloon (zit op de meeste systemen bij LibreOffice)

### 📦 Installeer de vereisten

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

Gebruik daarna één keer `/swac:onboard` om je profiel op te bouwen, en `/swac:combo` met een vacaturetekst (CV en brief in één keer).

### 🧩 Codex

```sh
npx skills add DenysHerasymchuk/swac
```

Of kopieer `skills/swac` naar `~/.codex/skills/swac` en verwijs in je `AGENTS.md` ernaar (zie `AGENTS.md` in deze repo).

### ⚙️ Configuratie (optioneel)

Zonder config bewaart swac elke sollicitatie in een eigen map in de
huidige map, zoals `./swac-cloud-junior-cloud-engineer/`. Wil je het
ergens anders bewaren, voer dan uit:

```sh
swac init           # global: ~/.swac/config.yaml
swac init --local   # this folder only: ./swac.yaml
swac config         # show what swac will use here
```

Deze gebruiken het commando `swac`, zie [Alleen CLI](#-alleen-cli) hieronder.

De config bepaalt de uitvoermap en de indeling ervan, bestandsnamen,
welke formaten bewaard blijven, de plek van je profiel en de
standaardwaarden. Een `./swac.yaml` gaat voor op de globale. Zie
`templates/config.example.yaml`.

### 💻 Alleen CLI

Clone de repo en koppel het commando één keer (de bundel staat al in `dist/`):

```sh
git clone https://github.com/DenysHerasymchuk/swac
cd swac && npm link
```

Daarna, vanuit elke map:

```sh
swac import my-cv.pdf --out profile.yaml
swac render cv --company Acme --role Dev
swac render letter --letter my-letter.json --company Acme --role Dev
swac check acme-dev/John-Pork-CV.pdf --posting acme-dev/notes/posting.md
swac --help
```

Kopieer `templates/cover-letter/letter.example.json` naar `my-letter.json` en pas de tekst aan om een brief te beginnen.

`npm unlink -g swac` haalt het commando weer weg.

## <img src="https://api.iconify.design/octicon/terminal-24.svg?color=%232F81F7" width="22" height="22" alt="Commando's"> Commando's

| Commando               | Wat het doet                                                                 |
| :-------------------- | :--------------------------------------------------------------------------- |
| `/swac:combo`         | CV en motivatiebrief voor één vacature, link of bedrijf in één keer |
| `/swac:onboard`       | Bouwt je profiel op uit een interview of een bestaand CV                      |
| `/swac:analyze`       | Haalt harde eisen, trefwoorden en bedrijfsfeiten eruit, daarna een matchrapport         |
| `/swac:cv`            | CV op maat (DOCX, PDF, tekst)                                                |
| `/swac:cover-letter`  | Motivatiebrief in hetzelfde ontwerp, ook voor open sollicitaties           |
| `/swac:check`         | ATS-scoreschatting en layoutcontrole voor elk CV als PDF of DOCX                    |
| `/swac:review`        | Visuele design- en consistentiecontrole van een CV met bijbehorende brief                 |

## <img src="https://api.iconify.design/octicon/workflow-24.svg?color=%232F81F7" width="22" height="22" alt="Hoe het werkt"> Hoe het werkt

<p align="center">
  <img src="../assets/how-it-works.png" alt="swac-stroom: vacature, analyse, match, jij keurt goed, renderen, controleren, één map" width="100%">
</p>

Geef swac een vacature, een link of alleen een bedrijfsnaam. Het leest de vacature en legt die naast de feiten in je `profile.yaml`. Voordat er iets geschreven wordt, laat het een plan zien: waarmee het opent, wat het schrapt en waar je profiel gaten heeft. Jij keurt het plan goed of past het aan. Daarna schrijft swac het CV en de brief, maakt van elk een DOCX en een PDF en controleert ze. De controle geeft een ATS-score, test de opmaak en laat een reviewer-agent het resultaat lezen. Alles voor één sollicitatie komt in één map.

Onder de motorkap is swac een command-line-tool in Node en TypeScript, gebundeld in `dist/swac.mjs`. De skills vertellen Claude wat het bij elke stap moet doen, en de tool doet de delen die exact moeten zijn: DOCX via de `docx`-bibliotheek, PDF via LibreOffice in headless-modus, en paginabeelden en tekst via poppler. Je profiel is een YAML-bestand buiten de plugin (`./profile.yaml` of `~/.swac/profile.yaml`), dus updates raken het nooit. Schema in `skills/swac/references/profile-schema.md`, opmaakregels in `skills/swac/references/design-spec.md`.

## <img src="https://api.iconify.design/octicon/git-pull-request-24.svg?color=%232F81F7" width="22" height="22" alt="Bijdragen"> Bijdragen

Issues en pull requests zijn welkom. Begin met [CONTRIBUTING.md](../CONTRIBUTING.md): daar staan de setup, de controles voor een pull request en de regels (alleen fictieve voorbeelddata, en swac verzint nooit feiten).

## <img src="https://api.iconify.design/octicon/law-24.svg?color=%232F81F7" width="22" height="22" alt="Licentie"> Licentie

Yo, deze repo valt onder de [MIT-licentie](../LICENSE), veel plezier, gang.

<p align="center">
  <img src="https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExc3lmOXRkZzV3NXIyaWV1d2I0czFoODEwd3VhNWszMmVhZ294cXJmaSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/DH1Au7j1gCGxGOkvUm/giphy.gif" alt="cat" width="280">
</p>
