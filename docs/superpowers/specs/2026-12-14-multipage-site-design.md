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

## Content source
All texts, the 9 services, 30 references and the contact details come from `index.html` at commit 0e70b0b, which already holds the cleaned, verbatim text. Open content items carry over unchanged and are still flagged to the owner: "Ésszerűbb"/"Észszerűbb", the outdated OMMF/legal references, possibly dead client links, and the missing photos.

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
- White and light-grey base, with **deep safety green** as the main colour (headers, links, icons) and a **warm amber** accent used only on call-to-action buttons.
- One modern sans-serif font family from Google Fonts (e.g. "Inter" or "Manrope"), with large, readable body text.
- Each service gets a simple line icon (inline SVG) so the cards read at a glance without photos.
- Photo slots are clearly marked placeholders until the owner supplies real images.

## Left to the builder
Exact shades, spacing, icon drawings, card teaser wording (taken from each service's first sentence), and which 6–8 references to feature on the homepage.
