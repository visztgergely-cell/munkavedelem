# Design notes (frontend-design pass, 2026-12-14)

## Subject
A Hungarian safety consultancy (munkavédelem, tűzvédelem, környezetvédelem) for small and medium-sized business owners. The site's main job is to show a business owner which obligation applies to them and get them to call.

## Tokens
| Name | Hex | Source / role |
|---|---|---|
| paper | #F6F7F5 | cool painted-wall white, page background (deliberately not cream) |
| ink | #1D2B24 | body text, dark signage green-black |
| signal green | #237F52 | RAL 6032 safety green: plates, links, structure |
| warning yellow | #F7B500 | RAL 1003: call button, warning notice, warning signs |
| fire red | #A72920 | RAL 3001: fire-equipment sign only |
| mandatory blue | #1C5A97 | RAL 5005: mandatory-action signs only |

Red and blue appear **only inside pictograms**; the page itself is green, ink and yellow.

## Type
Overpass is a single family based on Highway Gothic, the US road-sign lettering. Headings use weight 800 with tight leading, and body text uses 400 at 1.0625rem/1.6. Phone numbers use tabular figures. There are no all-caps labels and no monospace.

## The one bold thing
**Safety-sign language.** Each service is shown by a pictogram in its real ISO 7010 sign family:
- **Mandatory (blue circle):** munkavédelem (helmet), oktatás (read the manual), tanfolyamok (instructor).
- **Fire equipment (red square):** tűzvédelem (flame).
- **Safe condition (green square):** környezetvédelem (leaf), munkaegészségügy (first-aid cross), engedélyek (document with tick).
- **Warning (yellow triangle):** érintésvédelem (electricity), villámvédelem (storm).

Page heads are sign plates: a solid colour with a white inset rim and a sign-like corner radius. Everything else stays quiet: white surfaces, left-aligned text, no shadows and no gradients.

## Revised against generic defaults
- Dropped the "MV-01"-style codes and 01–09 numbering: the services are not a sequence.
- Dropped the monospace report labels and the "→" appended to links (template tells).
- Dropped hairline-and-zero-radius broadsheet styling. Plates use real signs' rounded corners and white rim instead.
- Motion: only user-triggered (tile hover/press, menu). No scroll reveals.
