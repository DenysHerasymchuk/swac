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

swac пише резюме та супровідний лист під одну вакансію. Дайте йому текст вакансії, посилання або просто назву компанії. Він читає вакансію, вибирає з вашого профілю те, що для неї важливе, і зупиняється, щоб ви схвалили план, перш ніж щось писати.

Потім він збирає обидва документи у DOCX і PDF в одному фіксованому макеті, оцінює їх так, як це робить система відстеження кандидатів (ATS), а рецензент перевіряє верстку. Він використовує лише факти з вашого профілю, тож нічого не вигадується. Редаговані шаблони для вигаданого John Pork лежать у [`templates/`](../templates/), якщо хочете зробити власний стиль.

## <img src="https://api.iconify.design/octicon/rocket-24.svg?color=%232F81F7" width="22" height="22" alt="Початок роботи"> Початок роботи

Потрібно:

- **Node.js 20 або новіший**, щоб запускати готовий CLI
- **LibreOffice**, щоб перетворювати DOCX на PDF
- **poppler-utils** (`pdftotext`, `pdftoppm`, `pdffonts`), для ATS-перевірки та перевірки дизайну
- **Liberation Serif**, шрифт шаблону (на більшості систем іде разом із LibreOffice)

### 📦 Встановіть залежності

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

Потім один раз виконайте `/swac:onboard`, щоб створити профіль, і `/swac:combo` з текстом вакансії (резюме й лист за один раз).

### 🧩 Codex

```sh
npx skills add DenysHerasymchuk/swac
```

Або скопіюйте `skills/swac` у `~/.codex/skills/swac` і вкажіть його у своєму `AGENTS.md` (див. `AGENTS.md` у цьому репозиторії).

### ⚙️ Налаштування (необов'язково)

Без конфігу swac зберігає кожну заявку в окремій теці поточної
директорії, наприклад `./swac-cloud-junior-cloud-engineer/`. Щоб
зберігати деінде, виконайте:

```sh
swac init           # global: ~/.swac/config.yaml
swac init --local   # this folder only: ./swac.yaml
swac config         # show what swac will use here
```

Ці команди використовують команду `swac`, див. [Лише CLI](#-лише-cli) нижче.

Конфіг задає теку виводу та її структуру, імена файлів, формати,
які залишати, розташування профілю та типові значення. `./swac.yaml`
перекриває глобальний. Дивіться `templates/config.example.yaml`.

### 💻 Лише CLI

Склонуйте репозиторій і один раз підключіть команду (збірка вже лежить у `dist/`):

```sh
git clone https://github.com/DenysHerasymchuk/swac
cd swac && npm link
```

Потім, з будь-якої теки:

```sh
swac import my-cv.pdf --out profile.yaml
swac render cv --company Acme --role Dev
swac render letter --letter my-letter.json --company Acme --role Dev
swac check acme-dev/John-Pork-CV.pdf --posting acme-dev/notes/posting.md
swac --help
```

Скопіюйте `templates/cover-letter/letter.example.json` у `my-letter.json` і змініть текст, щоб почати лист.

`npm unlink -g swac` знову прибирає команду.

## <img src="https://api.iconify.design/octicon/terminal-24.svg?color=%232F81F7" width="22" height="22" alt="Команди"> Команди

| Команда               | Що робить                                                                 |
| :-------------------- | :--------------------------------------------------------------------------- |
| `/swac:combo`         | Резюме й супровідний лист під одну вакансію, посилання чи компанію за один раз |
| `/swac:onboard`       | Створює профіль з інтерв'ю або наявного резюме                      |
| `/swac:analyze`       | Витягує обов'язкові вимоги, ключові слова й факти про компанію, потім звіт про відповідність         |
| `/swac:cv`            | Адаптоване резюме (DOCX, PDF, текст)                                                |
| `/swac:cover-letter`  | Супровідний лист у тому ж дизайні, також для заявок без вакансії           |
| `/swac:check`         | Оцінка ATS і перевірка верстки для будь-якого резюме в PDF чи DOCX                    |
| `/swac:review`        | Перевірка дизайну й узгодженості пари резюме та листа                 |

## <img src="https://api.iconify.design/octicon/workflow-24.svg?color=%232F81F7" width="22" height="22" alt="Як це працює"> Як це працює

<p align="center">
  <img src="../assets/how-it-works.png" alt="схема swac: вакансія, аналіз, відповідність, ваше схвалення, рендер, перевірка, одна тека" width="100%">
</p>

Дайте swac вакансію, посилання або просто назву компанії. Він прочитає вакансію і звірить її з фактами у вашому `profile.yaml`. Перш ніж щось писати, він покаже план: з чого почне, що відкине і де у вашому профілі бракує підтвердження. Ви схвалюєте план або змінюєте його, і тоді swac пише резюме та супровідний лист, робить із кожного DOCX і PDF та перевіряє їх. Перевірка дає оцінку в стилі ATS, тестує верстку, а агент-рецензент читає результат. Усе для однієї заявки лежить в одній теці.

Усередині swac це інструмент командного рядка на Node і TypeScript, зібраний в `dist/swac.mjs`. Навички кажуть Claude, що робити на кожному кроці, а інструмент виконує те, що має бути точним: DOCX через бібліотеку `docx`, PDF через LibreOffice у headless-режимі, зображення сторінок і текст через poppler. Ваш профіль це YAML-файл поза плагіном (`./profile.yaml` або `~/.swac/profile.yaml`), тож оновлення його не зачіпають. Схема в `skills/swac/references/profile-schema.md`, правила верстки в `skills/swac/references/design-spec.md`.

## <img src="https://api.iconify.design/octicon/git-pull-request-24.svg?color=%232F81F7" width="22" height="22" alt="Внесок"> Внесок

Issues і pull requests вітаються. Почніть із [CONTRIBUTING.md](../CONTRIBUTING.md): там налаштування, перевірки перед pull request і правила (лише вигадані дані в прикладах, і swac ніколи не вигадує факти).

## <img src="https://api.iconify.design/octicon/law-24.svg?color=%232F81F7" width="22" height="22" alt="Ліцензія"> Ліцензія

Йоу, цей репозиторій під [ліцензією MIT](../LICENSE), розважайтеся, банда.

<p align="center">
  <img src="https://media3.giphy.com/media/v1.Y2lkPTc5MGI3NjExc3lmOXRkZzV3NXIyaWV1d2I0czFoODEwd3VhNWszMmVhZ294cXJmaSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9cw/DH1Au7j1gCGxGOkvUm/giphy.gif" alt="cat" width="280">
</p>
