# Multi-page Munkavédelem Center Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the one-page site with a 13-page static site (home, service browser, 9 service pages, references, contact) in a signage/technical-document visual style.

**Architecture:** Hand-written HTML pages in the repo root share one `style.css` and one `script.js`. The header, footer and mobile call bar are identical blocks copied into every page; only `aria-current` changes. All copy comes from `index.html` at commit 0e70b0b (`git show 0e70b0b:index.html`).

**Tech Stack:** HTML5, CSS (custom properties, grid), vanilla JS (menu toggle only), Google Fonts. Verification uses a bash script (`tests/check.sh`) because the machine has no Node or Python.

**Spec:** `docs/superpowers/specs/2026-12-14-multipage-site-design.md`

## Global Constraints
- `lang="hu"`, UTF-8. Every page has a unique `<title>` and `<meta name="description">`.
- Copy is verbatim from 0e70b0b with typos fixed only. Use "Észszerűbb" and never "Ésszerűbb".
- Client links are kept exactly as in 0e70b0b (`target="_blank" rel="noopener"`).
- Phones: +36-20-954-1018 and +36-20-665-3685 (`tel:+36209541018`, `tel:+36206653685`). Fax: +36-26-301-658 and +36-26-310-446. Email: info@munkavedelemcenter.hu.
- Menu on every page: Kezdőlap · Szolgáltatások · Referenciák · Kapcsolat, plus the phone. The current page gets `aria-current="page"`; on a service page, the Szolgáltatások item does.
- Photo slots: `<div class="photo" role="img" aria-label="Fotó helye: …">` with a fixed aspect ratio, ready to swap for an `<img>`.
- No generic AI look (see the spec's anti-goals). Use flat colour, sharp corners and the type pairing chosen in Task 2.

## Review Focus
- A narrow phone (320px): long Hungarian words ("Telepengedélyek", "Munkaegészségügyi") must not overflow. check.sh verifies `hyphens:auto` / `overflow-wrap` exist in the CSS; inspect visually at 320px.
- No JavaScript: the menu must still be reachable. The nav is visible by default and JS adds the collapsed state (check.sh greps for the `js` class pattern).
- Keyboard use: a skip link and visible focus styles on every page (check.sh checks for the skip link and `:focus-visible`).
- A broken internal link between 13 hand-copied pages. check.sh resolves every local `href`.
- Opening a page straight from disk (file://). Links must be relative, with no leading `/`. check.sh rejects `href="/`.

---

### Task 1: Check script, retire the old one-page files

**Files:**
- Create: `tests/check.sh`
- Delete: old `index.html`, `style.css` and `script.js` contents (rewritten in later tasks)

**Produces:** `bash tests/check.sh`, which prints `FAIL: …` lines and exits 1 on any failure, or prints `OK` and exits 0.

- [ ] Write check.sh with these checks: all 13 pages exist; each has `<title>`, a meta description, the skip link and all 4 menu hrefs; every local `href` resolves to a file; no `href="/`; no "Ésszerűbb" anywhere and "Észszerűbb" in `tuzvedelem.html`; each service page contains its first sentence from 0e70b0b; `referenciak.html` has 30 `<li>`; style.css contains `:focus-visible` and `overflow-wrap`.
- [ ] Run it: expect FAIL, because the pages are missing.
- [ ] Commit.

### Task 2: Design system (style.css, script.js, page shell)

Run the frontend-design skill to fix the exact palette, fonts and components before writing the CSS.

**Produces:** CSS classes the pages use: `.site-header`, `.nav`, `.wrap`, `.photo`, `.btn`, `.btn--signal`, `.register` (service index list), `.register__item`, `.tag` (code label such as MV-01), `.crumbs`, `.prose`, `.ticks`, `.callbar` and `.site-footer`, plus the shell HTML (head, header, footer, callbar) copied into each page.

- [ ] Write style.css and script.js (menu toggle and `document.documentElement.classList.add('js')`).
- [ ] Commit.

### Task 3: Home page — `index.html`
Hero (brand, welcome lead, Call and Kapcsolat buttons), about block (texts from 0e70b0b lines 76–80), a compact register of the 9 services, 6–8 featured references with a link to all, and a contact band.

### Task 4: Service browser — `szolgaltatasok.html`
A full register of the 9 services, each with code, title, teaser (its first sentence or list) and link.

Codes: MV-01 munkavedelem, TV-02 tuzvedelem, KV-03 kornyezetvedelem, ÉV-04 erintesvedelem, VV-05 villamvedelem, ME-06 munkaegeszsegugy, OK-07 oktatas, TF-08 tanfolyamok, EN-09 engedelyek.

### Task 5: Nine service pages
Each page has crumbs, code and title, a photo slot, the full text with lists and quote (no `<details>`), a CTA ("Bízza ránk …!" where the original has one), and an "Other services" list. Fix "Ésszerűbb" → "Észszerűbb".

### Task 6: References and contact — `referenciak.html`, `kapcsolat.html`

### Task 7: Verify
- [ ] `bash tests/check.sh` → `OK`.
- [ ] Serve locally (PowerShell HttpListener, see memory) and inspect at 320px, 768px and 1280px. Fix what's broken.
- [ ] Commit.
