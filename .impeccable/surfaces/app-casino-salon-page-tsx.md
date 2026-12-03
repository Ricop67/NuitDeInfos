---
version: 1
slug: "app-casino-salon-page-tsx"
primary_target: "app/(casino)/salon/page.tsx"
related_targets: ["app/page.tsx","app/(casino)/roue/page.tsx","app/(casino)/cartes/page.tsx","app/(casino)/bluff/page.tsx"]
---

# Surface brief — A11y Club (Salon + landing)

**Scope.** The landing (`/`) and the Salon (`/salon`) plus the four tables (`/roue`, `/cartes`, `/bluff`, and the embedded wallet). One visual world across all of them.

**Visitor mode.** Experience. The work itself leads from the first viewport; the Salon and its tables are the product, not a marketing shell around it.

**Audience / job / action.** CS students (BUT, licence, école d'ing) and junior developers who have heard of WCAG but never worked with it seriously. They arrive from a shared link, 15–45 min, one tab among many. Primary job: understand the big WCAG moves well enough to apply them on their next project. Primary action on this surface: *lay a sheet* — enter the Salon and play at least one round at one table.

**Proof / content.** Real WCAG 2.2 criteria (1.4.3 Contrast, 2.1.1 Keyboard, 1.1.1 Non-text content, 2.4.7 Focus Visible, 2.3.3 Animation from Interactions, 3.3.2 Labels or Instructions, 2.5.3 Label in Name). Real contrast ratios as the measuring stick. Four bluff claims pre-authored with sources. Six wheel topics. Five review cards. Bilingual FR/EN.

**Constraints.** 8-hour night build. Team of 4+. Clé Anthropic server-side only. Fallback JSON on API failure. WCAG 2.2 AA on the app itself. No dark patterns. No real money.

## Direction contract

**THESIS.** Accessibility is not a checklist — it is a tonal ramp you learn to read. A11y Club turns WCAG into a working zone system: criteria are translucent sheets laid over a backlit eleven-step ramp, each one marked with its stop-delta (how far it is from passing). Where two criteria conflict they cross-hatch, and a bet lays a sheet. Refuses the tapis-vert casino felt, chip stacks, playing-card iconography, the same-size icon-heading-text card grid, the hero-metric template, kickers above headings, any sticker of "casino" pasted onto a generic learning page.

**OWN-WORLD.** Ground is tonal: backlit neutrals snapped to an eleven-step zone ramp (Zone 0 through Zone X), never the same cream-ground AI-generated "warm page". One accent only — dichroic magenta — reserved for filtration numbers, the live cursor, and the active bet; never for decoration. Type: tracked condensed caps for legends (`A11Y CLUB · ZONE VI · +2 1/3`), tabular mono with real 1/3 and 2/3 glyphs for every number and criterion code (JetBrains Mono or Berkeley Mono self-hosted), prose in a workhorse sans at measure 65–75ch. Translucent sheets overlap at slight angles (2–4°), each squared internally. Cross-hatching at 90° where two sheets' claims collide. Dotted outline = "held back" (a criterion the user has opted out of practicing). Hosted images sit in a two-step mask, never hatched. Browser surfaces themed from the ramp and magenta. No gradients, no glass, no soft drop shadows, no icon-tile grids, no monospace-as-costume (mono stays on numbers and criterion codes). Raises carried in: (1) **charged emptiness** from ikebana — unfilled tonal regions are structural, never filler; (2) **unmixed saturation** from the 80s toy catalogue — the magenta is hard-edged, no gradient fade; (3) **imperfection as data** from the ice-press — any a11y violation in user-pasted input shows inline as an unretouched red-crayon margin mark, never silently corrected.

**STORY.** A junior dev lands and sees a real working zone sheet: a page that reads its own contrast ratios, highlights its own conflicts, invites them to lay a sheet on a WCAG claim. They understand in under 10 seconds that accessibility has measurable tones (zones 0–X) and that criteria stack like exposure records. They believe they can read this field because it is rigorous but legible — no colors to decode, just tonal weight. They tap "Poser une sheet", enter the Salon, play a round at the Bluff Table, walk away with a magenta-marked checklist to apply on their own next project.

**FIRST VIEWPORT.** A full-viewport eleven-step zone ramp running horizontal across the surface, from Zone 0 (deepest) at top-left to Zone X (brightest) at bottom-right. One translucent sheet tipped 3° over it, carrying the brand lockup top-left (`A11Y CLUB` in tracked condensed caps, `L'accessibilité se lit comme un zone system` as the one-line thesis), a tabular mono column of five WCAG criteria with their stop-delta and a hatch density marker, and bottom-right the primary action — a magenta chip reading **Poser une sheet — entrer au Salon** — a real link to `/salon`. Scrolling reveals a second sheet below, tipped the other way, with one row of its criteria cross-hatched against the first sheet's. No kicker, no logo wall, no hero-metric template. Primary action is unmistakable in magenta on a Zone VII ground; everything else is tonal.

**FORM.** Zone sheets / exposure record (catalog world `operate-b-exposure-record-zone-sheets`), won both axes against my assigned #3 "screen reader as instrument" among seven grounded directions ordered: 1 Diff viewer as page, 2 Editor theme casino, 3 Screen reader instrument *[assigned]*, 4 DevTools as casino, 5 WCAG courthouse, 6 WASP zine, 7 MDN × Sullivan. seed: 2add38de23524588

**FINISH.** unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Memorable moment

Laying a sheet at the Bluff Table: the user ticks a chip of jetons, the sheet slides into place with slight overshoot, and if the bet collides with another sheet (an a11y antipattern) the two cross-hatch in real time. The reveal is the hatch pattern thickening or clearing as the croupier's verdict lands.

## Unresolved decisions

- Exact mono face (JetBrains Mono vs. Berkeley Mono vs. Commit Mono) — pick during build after shot test.
- Whether the roue adopts the same sheet grammar or stays a dial (lean: stays a dial, because the wheel's rotation is its signature; the dial face itself is a zone wedge).
- Fonts hosting : self-host via `impeccable font-fetch` if time permits; else next/font with a Google Fonts face that matches.
