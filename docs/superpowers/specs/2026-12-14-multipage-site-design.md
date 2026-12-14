# Munkavédelem Center – new multi-page site (design)

Date: 2026-12-14. Replaces the one-page redesign (commit 0e70b0b, kept in git history).

## Intent
A new, better website for munkavedelemcenter.hu (Fire-Work Safety Kft.). The first version was a single long scrolling page, which was a misunderstanding of what the owner wants. The new site has **several pages** and a **dedicated place to browse the 9 main services**. The texts and services stay the same. Structure, colours and look start fresh.

## Goals
- Visitors find a service quickly and can reach the company in one tap (phone or email) from any page.
- Each service has its own page, with its full text visible. Nothing is hidden behind "Bővebben" toggles.
- The site works well on phones first and looks modern and trustworthy for small and medium-sized business owners.
- Each page has its own title and description, which helps searches such as "tűzvédelmi oktatás".

## Non-goals
- No CMS, backend, contact form or build step. The site is plain files that can be uploaded to any host.
- No new marketing copy. The texts are the old site's own, with typos fixed only.

## Anti-goals
- Another long scroll page with everything on it.
- Reusing the old look (navy/cream/gold, Newsreader serif, numbered 01–09 rows).
- **Looking like a generic AI-built site** (owner's explicit requirement). Avoid: Inter/Roboto-style default fonts, purple or teal gradients, soft rounded cards with a centred icon and three lines of text, glassmorphism, emoji, "hero with a blob", identical section rhythm on every page, and filler copy.

## Content source
All texts, the 9 services, 30 references and the contact details come from `index.html` at commit 0e70b0b, which already holds the cleaned, verbatim text. Owner decisions (2026-12-14):
- Spell it **"Észszerűbb"**, not "Ésszerűbb".
- **Client links stay as they are** for now.
- **Photos**: the owner will send them. Until then each photo has a clearly marked placeholder slot, sized for the final image.
- Still flagged, unchanged: the outdated OMMF/legal references.

## Approaches considered
1. **Hand-written static HTML pages, one shared CSS and JS file (chosen).** There's nothing to install (the machine has no Node or Python), and the files upload anywhere. The trade-off is that the header and footer are copied into every page, so a menu change touches 13 files. That is acceptable at this size.
2. **Static site generator (Eleventy, Hugo).** This gives shared templates, but it needs tooling installed and a build step before each upload, which is more than this site needs.
3. **One HTML file with JavaScript "pages".** It looks multi-page, but search engines and shared links work worse. Rejected.

## Pages (flat, all in the site root)
| File | Content |
|---|---|
| `index.html` | Hero (company name, short welcome line from the old intro, a call button plus a quote button), short "about" block (2008, 25+ years, full service), a grid of the 9 services as cards, a strip of a few reference names with a link to References, and a contact band |
| `szolgaltatasok.html` | **Service browser**: all 9 services as cards (icon, title, one-line teaser, "Részletek →"), linking to each service page |
| `munkavedelem.html`, `tuzvedelem.html`, `kornyezetvedelem.html`, `erintesvedelem.html`, `villamvedelem.html`, `munkaegeszsegugy.html`, `oktatas.html`, `tanfolyamok.html`, `engedelyek.html` | One page per service: title, intro, full text, the service's list, a contact call-to-action, and "Other services" links at the bottom. Breadcrumb: Kezdőlap › Szolgáltatások › X |
| `referenciak.html` | All 30 clients in a clean grid (name, and activity where known). Links are kept where they exist |
| `kapcsolat.html` | Phones (tap to call), fax, email (mailto), company name |

Menu on every page: Kezdőlap · Szolgáltatások · Referenciák · Kapcsolat, plus a phone button. The current page is highlighted. On mobile the menu collapses into a menu button, and a fixed bottom bar offers Call / Email.

## Look (builder's call, stated to owner)
Direction: **safety signage and technical documentation**, the visual world this company actually works in. That means emergency-exit green, the black-and-yellow of warning tape, the ruled grid of an inspection report (jegyzőkönyv), and the numbering of regulations. Rendered with restraint, it should feel like a serious specialist firm, not a template.
- **Colour:** an off-white "paper" base with near-black ink. Signage green (as on exit signs) is the main colour, and signal yellow is used sparingly for one highlight and the call button. Flat colour only, with no gradients.
- **Type:** a condensed industrial grotesk for headings (e.g. Barlow Condensed or Archivo Narrow) and a sturdy, readable sans-serif for body text. Regulation numbers, dates and phone numbers are set in a monospaced or tabular style, like a report.
- **Service browser:** a register or index, not soft icon cards. It is a ruled list or grid with code-like labels (e.g. "MV-01 Munkavédelem"), the teaser and an arrow, and it reacts clearly on hover and tap. Any icons follow pictogram style (thick strokes, square ends), like real safety signs.
- **Layout:** sharp corners, visible rules and hairlines, and an asymmetric grid. Each page type gets its own rhythm.
- **Photos:** framed slots with a "Fotó helye" label until the owner's photos arrive.
The builder uses the frontend-design skill to refine this direction before writing CSS.

## Left to the builder
Exact shades, spacing, icon drawings, card teaser wording (taken from each service's first sentence), and which 6–8 references to feature on the homepage.
