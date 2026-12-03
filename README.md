# RAIV-Lab Website

Static GitHub Pages site for Robotics and AI Vision Lab at Kumoh National Institute of Technology.

## Pages

- `index.html`
- `people.html`
- `research.html` - research cards, papers, code, and video links
- `projects.html` - funded projects with Korean/English content
- `publications.html`
- `album.html`
- `news.html`
- `contact.html`
- `join.html`
- `calendar.html` - internal page linked from the faculty calendar icon

## Editing Content

Editable lab content lives in `data/site.js`:

- institution, lab, navigation, and page titles
- recruiting status and messages
- research cards, links, images, and YouTube URLs
- people
- publications
- news
- albums
- Join page Korean/English copy
- funded project Korean/English copy and images
- homepage support and collaboration logos (`homePartners`), grouped independently from project logos
- contact information and map URL

The HTML files provide page structure. The renderer files in `scripts/` read `data/site.js` and fill repeated content into elements marked with `data-render`.

Research cards support `links`, optional `imageSrc`, and optional `youtubeHref` fields. Add a real YouTube URL to `youtubeHref` and the Research page will show an inline player preview plus a YouTube icon link.

Add funded projects to the `fundedProjects` array in `data/site.js`. Each entry accepts `imageSrc`, `imageAlt`, and matching `korean` / `english` objects. Inside each language object, `heading`, `role`, `period`, `fundingSource`, `program`, and `title` are supported; missing optional fields are omitted automatically. Projects are displayed automatically from the earliest start period to the latest, using `YYYY.MM - YYYY.MM` (or `YYYY - YYYY`) values from `period`.

To add news articles to a funded project, add their URLs to its optional `newsLinks` array. Each URL displays a separate News icon in both languages; the icons wrap onto another line when needed.

Each funded project also accepts a `partnerLogos` array. Add up to seven entries with the institution's `name`, the logo file's `src`, and the institution homepage's `href`, for example:

```javascript
partnerLogos: [
  { name: "Institution name", src: "assets/partners/institution-logo.png", href: "https://example.com" },
],
```

Replace the example name and path with the actual institution and image file. Logos appear in a single row on the right side of the card footer, aligned with the news icons on the left, in both languages. On narrow screens the footer scrolls horizontally instead of wrapping. Image proportions are preserved, and hovering or keyboard focus immediately displays the institution name. Clicking a logo with an `href` opens the institution homepage in a new tab; logos without an `href` remain unlinked. Empty lists show no logo area; entries missing a name or source are skipped, and only the first seven valid entries are displayed.

Homepage logos are configured separately in `homePartners`. Each group's `rows` contains one array per intended row. Move a logo entry between these arrays to change its row, or add another array to start a new row. The collaboration group currently separates universities/research institutions from companies. On narrow screens each configured row may wrap further, but separate rows never merge. Homepage logos are images only, with no links or hover labels; use `name` and `src` for each entry.

## Code Structure

- `data/site.js` - single source of editable site content
- `scripts/core.js` - shared DOM helpers
- `scripts/media.js` - YouTube URL, thumbnail, and embed helpers
- `scripts/render-global.js` - header, page titles, home hero, shared headings
- `scripts/render-projects.js` - Research cards and video playback
- `scripts/render-people.js` - faculty and student cards
- `scripts/render-publications.js` - publication list and year filters
- `scripts/render-news.js` - home/news timelines
- `scripts/render-pages.js` - funded Projects, albums, calendar, recruiting, Join, Contact
- `scripts/main.js` - renderer bootstrap and navigation behavior
- `styles.css` - CSS import manifest
- `styles/` - split CSS by foundation, home, components, pages, and responsive rules
- `tests/site-structure.test.js` - structural regression checks for content, renderers, and layout selectors
- `tests/projects-page.test.js` - funded-project data, page split, language toggle, and optional-field checks

`script.js` remains as a thin compatibility loader for older cached pages. New pages load the split files directly.

## Logo Assets

Logo source assets are normalized into:

- `assets/logo-wordmark.png`
- `assets/logo-lockup-wide.png`
- `assets/logo-symbol.png`
- `assets/logo-lockup-square.png`

The original Korean-named folders can be kept as source files. The `assets/` filenames are ASCII so GitHub Pages paths stay simple.

## Local Preview

Run a local server from this folder:

```powershell
python -m http.server 8000 --bind 127.0.0.1
```

Then open:

```text
http://127.0.0.1:8000/
```

Opening `index.html` directly can work for this no-build site, but the local server matches GitHub Pages behavior more closely.

## Verification

Use the bundled Node runtime or any local Node install:

```powershell
node --check data\site.js
node --check scripts\core.js
node --check scripts\media.js
node --check scripts\render-global.js
node --check scripts\render-projects.js
node --check scripts\render-people.js
node --check scripts\render-publications.js
node --check scripts\render-news.js
node --check scripts\render-pages.js
node --check scripts\main.js
node --check script.js
node tests\projects-page.test.js
node tests\site-structure.test.js
```

## Deployment

Commit these files to a GitHub repository named like `username.github.io` or enable GitHub Pages for this folder. Keep `.nojekyll` in the root so GitHub Pages serves the static files directly.
