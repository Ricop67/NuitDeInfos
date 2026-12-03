# CLAUDE.md — A11y Club (Défi CGI, Nuit de l'Info 2026)

Ce fichier est chargé automatiquement par Claude Code pour comprendre le projet. Il reste court et à jour.

## Produit en une phrase

Un jeu d'apprentissage bilingue (FR/EN) qui enseigne l'accessibilité web (WCAG 2.2) via des mécaniques de casino détournées pédagogiquement, pour étudiants info et devs juniors.

## Stack

- **Next.js 15** (App Router) + **TypeScript** — full-stack, un seul repo
- **Tailwind CSS v4** + **shadcn/ui** (primitives Radix accessibles) — styling + composants
- **Framer Motion** — animations avec respect natif de `prefers-reduced-motion`
- **Zustand** — state global léger (wallet de jetons, toggle langue)
- **Claude API** (`@anthropic-ai/sdk`) — `claude-haiku-4-5` pour la latence (roue, cartes), `claude-sonnet-4-6` pour le raisonnement (bluff). Prompt caching activé sur le system prompt.
- **Vercel** — déploiement continu, preview URL par PR, bonus démo acquis
- **next-intl** (ou équivalent) — bilingue FR/EN

## Scripts npm

| Script | Rôle |
|---|---|
| `npm run dev` | dev local sur `http://localhost:3000` |
| `npm run build` | build de prod |
| `npm run start` | serveur de prod local |
| `npm run lint` | ESLint + a11y plugin |
| `npm run typecheck` | `tsc --noEmit` |

## Règles non négociables

1. **Clé Claude côté serveur uniquement.** Elle vit dans `.env.local` (jamais commit, jamais lue depuis un `"use client"`). Tous les appels passent par les routes `/api/ai/*`. Vérif avant de pusher : `grep -r "sk-ant" .next/static` doit être vide.
2. **`.env.local` gitignoré.** Vérifier `.gitignore` avant chaque push.
3. **Aucun dark pattern.** Pas de timer FOMO, pas de « encore un tour ! », pas de notification de relance, bouton stop visible partout, aucune mise à perdre.
4. **L'app enseigne l'a11y donc elle doit être exemplaire.** Clavier intégral, `aria-live` sur résultats, respect `prefers-reduced-motion`, contrastes AA, Lighthouse accessibilité ≥ 95. Un défaut d'a11y dans la démo = projet mort.
5. **Fallback JSON systématique.** Tout appel IA côté serveur a un fallback dans `data/fallback.json`. Si l'API Claude tombe en démo, le jury ne doit pas s'en apercevoir.

## Conventions

- Arbo `/app/(casino)/{salon,roue,cartes,bluff}/page.tsx` pour le hub et les 4 tables.
- `/app/api/ai/{roue,cartes,bluff}/route.ts` pour les appels Claude.
- `/components/casino/*` pour les composants métier, `/components/a11y/*` pour les utilitaires accessibilité (AnnouncerLive, MotionGuard, SoundToggle).
- `/lib/ai/*` wrappers Anthropic, `/lib/casino/*` logique métier (probas, wallet).
- Tous les textes utilisateur passent par les fichiers de traduction FR/EN. Pas de string en dur dans un composant.
- Un composant par fichier, nommage PascalCase.

## Workflow design — `/impeccable`

Toutes les décisions visuelles passent par le skill impeccable :
1. `/impeccable new-work` pour poser `DESIGN.md` et le monde visuel
2. Lire `reference/craft-floor.md` du skill **avant chaque edit UI**
3. `impeccable shot <page>` après chaque passe pour vérifier le rendu
4. `/impeccable polish` et `/impeccable audit` avant le rendu final 8h

## Références

- `PRODUCT.md` — vérité produit (ne pas la contredire)
- `defi.md` — brief officiel CGI
- `plan.md` — notes stratégiques de l'équipe
- `~/.claude/plans/tranquil-painting-neumann.md` — plan d'implémentation approuvé

## Deadline

**4 décembre 2026, 8h01**. Mail à envoyer à `defiCGI.nuitdelinfo@gmail.com` avec : lien démo, guide jury (où est la mécanique, quelle IA, liste des easter eggs), lien git ou zip.
