# VREVIUM — Innovation & Vision

A fast, dependency-free static website for **VREVIUM**. Built with semantic HTML, one CSS file, and vanilla JavaScript. Ready to deploy on GitHub Pages.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home: hero, typed animation, mission & vision, focus areas, manifesto, CTA |
| `about.html` | Studio story, founders Rajat K. Swain and Bhushan, core focus, principles |
| `services.html` | Roadmap: development phases shown as a timeline |
| `contact.html` | Contact form UI and GitHub channel |
| `style.css` | Design system, themes, layouts, responsive rules, animations |
| `script.js` | Theme engine, local clock, typing effect, scroll reveals, mobile nav, form validation |
| `assets/logo.png` | Brand logo used for social preview images |

## Theme behaviour

- The site uses the visitor's **local time**:
  - **18:00–05:59** → dark mode
  - **06:00–17:59** → light mode
- A small inline script in each page applies the theme before paint, avoiding a flash.
- The engine sets `data-theme` on `<html>` and a matching `light-mode`/`dark-mode` class on `<body>` for component-level theme hooks.
- The nav toggle saves a manual override in `localStorage` under `vrevium-theme`.
- The footer's **Return to automatic** button clears the override and hands control back to the clock.
- The theme is re-checked once a minute while a page stays open, and when the tab becomes visible again.

## Local preview

No build step is required. Open `index.html` directly, or serve the folder:

```bash
# Python
python -m http.server 4173

# Node (if installed)
npx serve .
```

Then visit `http://localhost:4173`.

## Deploy to GitHub Pages

1. Push the files to the repository's `main` branch.
2. In the repository, go to **Settings → Pages**.
3. Set **Source** to **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Save. The site publishes at `https://vrevium.github.io/`.

The repository name `vrevium.github.io` is a GitHub user site, so it will be served at the root URL.

## Customisation notes

### Contact form

The form is UI-only by default and explicitly says so. To receive submissions:

1. Create a form endpoint (for example [Formspree](https://formspree.io/)).
2. Open `script.js` and set:

```js
const FORM_ENDPOINT = "https://formspree.io/f/your-id";
```

3. Update or remove the preview note in `contact.html` (`.form-foot-note`) once the endpoint is live.

With an endpoint set, the form sends `FormData` via `fetch()` and shows a real success state. No backend code is required.

### GitHub links

All organization links point to `https://github.com/vrevium`. Search for `github.com/vrevium` and update if the handle changes.

### Fonts

Loaded from Google Fonts:
- **Syne** — display / headlines
- **Manrope** — body copy
- **IBM Plex Mono** — labels, metadata, technical details

### Brand asset

`assets/logo.png` is referenced by the Open Graph and Twitter meta tags as the social preview image. Replace that file to update link previews. The mark used inside the site is an inline SVG so it can inherit the current theme colors.

### SEO files

`robots.txt` and `sitemap.xml` reference the production URL. Update both if the site moves to a different domain or repository path.

### Theme colors

All colors live in CSS custom properties at the top of `style.css` under `:root` and `[data-theme="dark"]`.

The footer wordmark uses a layered underglow: `.brand-text-base` draws the static outline and `.brand-text-sweep` paints an animated gradient across the bottom half only. Tune it with `--brand-text-outline`, `--brand-glow-color`, and `--brand-glow-shadow` in the `:root` and `[data-theme="dark"]` token blocks. The sweep is disabled and pinned to a static center glow when `prefers-reduced-motion` is enabled.

## Accessibility & performance

- Semantic landmarks, skip link, visible focus states
- Keyboard-accessible navigation, theme control, and form validation
- Respects `prefers-reduced-motion`
- No frameworks, no build tooling, no runtime dependencies
- The only image asset is the brand logo, used for the touch icon and social previews
- Responsive from 320px upward

---

© VREVIUM · Innovation & Vision
