# A11y Club

> Un jeu d'apprentissage bilingue (FR/EN) qui enseigne l'accessibilité web (WCAG 2.2) via des mécaniques de casino détournées pédagogiquement. Pour étudiants info et devs juniors. **Projet Nuit de l'Info 2026 — défi CGI « All in sur l'expérience utilisateur ».**

**Démo** : *lien Vercel à ajouter après deploy*
**Repo** : *lien GitHub à ajouter*

---

## Défi CGI — guide pour le jury

### Où se trouve la fonctionnalité casino + IA

L'application **entière est la fonctionnalité** — le casino n'est pas posé à côté d'un projet, il *est* le projet. Quatre tables organisées autour d'une boucle d'apprentissage :

| Table | Route | Rôle |
|---|---|---|
| **Roue d'orientation** | `/roue` | L'IA pondère six topics WCAG selon le profil et affiche les cotes. Le tirage pointe vers un chapitre à creuser. |
| **Cartes de révision** | `/cartes` | L'IA génère 5 cartes adaptées au niveau. Chaque carte flippée peut être ajoutée à la checklist exportable en Markdown. |
| **Table de bluff** | `/bluff` | L'IA croupier annonce une affirmation Vrai/Faux. L'utilisateur mise ses jetons. Verdict + explication avec source WCAG. |
| **Wallet** | `/wallet` | Jetons (aucune valeur monétaire) + historique. Reset à tout moment. |

### Mécanique casino retenue et sa valeur

Les quatre mécaniques (roue pondérée, cartes révélées, bluff vrai/faux, wallet de jetons) sont **orchestrées autour d'une seule boucle d'apprentissage** : la roue dispatche vers un topic → les cartes révisent avec contenu IA → le bluff teste par le pari → les jetons mesurent la progression. Le bluff est la mécanique la plus pédagogique : **parier avant de savoir force l'engagement actif** et ancre la correction mieux qu'une lecture passive.

### Comment l'IA intervient

- **Modèle** : Anthropic Claude via `@anthropic-ai/sdk`. `claude-haiku-4-5` pour latence (roue, cartes), `claude-sonnet-4-6` pour raisonnement (bluff).
- **Côté serveur uniquement** : clé dans `.env.local`, jamais exposée au client. Tous les appels passent par `/api/ai/{roue,cartes,bluff}/route.ts`.
- **Prompt caching activé** sur le system prompt (`cache_control: { type: "ephemeral" }`) pour la latence et le coût.
- **Fallback JSON systématique** (`data/fallback.json`) : si l'API tombe pendant la démo, l'application bascule sans que le jury s'en aperçoive. L'indicateur `SOURCE · AI | FALLBACK` est visible sur chaque table (transparence).
- **IA explicable** : chaque sortie IA (cote de roue, verdict bluff, carte) est accompagnée d'un « pourquoi » court et d'une référence WCAG quand c'est pertinent. Pas de boîte noire.

### Direction visuelle — le brief

Thème : **ergonomie et accessibilité**. Monde visuel : **zone sheets / exposure record** — l'accessibilité est traitée comme un zone system photographique (zones 0 à X), les critères WCAG sont des feuilles translucides posées sur un ramp backlit, les conflits se rendent en cross-hatching 90°. Un seul accent, dichroïque magenta (`#e71d73`), réservé à l'action primaire, la cote gagnante et les chiffres de filtration. Direction choisie via le skill impeccable (seed `2add38de23524588`, challenger `operate-b-exposure-record-zone-sheets` gagnant sur deux axes contre le grounded `screen reader as instrument`).

### Accessibilité — l'app enseigne l'a11y, donc elle est exemplaire

- **WCAG 2.2 niveau AA** visé sur toutes les surfaces publiques.
- **Clavier intégral** : skip link, focus-visible magenta, Space/Enter sur la roue, Tab entre les cartes, R pour « claim suivant » sur le bluff.
- **`aria-live="polite"`** sur les résultats de roue, les verdicts bluff, les cartes retournées, le wallet balance.
- **`prefers-reduced-motion: reduce`** respecté — rotations de sheets et de roue, flip de cartes, animations de hatch, confettis Konami : tout se réduit à un fade ou s'annule.
- **Contrastes AA vérifiés** : palette eleven-step zone ramp + magenta sur zone 0 pour l'action primaire.
- **Bilingue FR/EN** avec toggle persistant (localStorage) et attribut `lang` HTML mis à jour.
- **Mention « jeu responsable »** en pied de chaque page. Bouton **STOP · reset wallet** toujours accessible. Aucun dark pattern, aucun timer FOMO, pas de « encore un tour ».

### Easter eggs casino (bonus défi CGI)

Chaque point au jury pour une référence casino supplémentaire — voici la liste pour qu'ils les trouvent toutes :

1. **Page 404 « Rien ne va plus »** avec hatch ×∞ sur Zone 0 → naviguez vers `/n-importe-quoi`
2. **Loader « Les jeux sont faits… »** (`app/loading.tsx`) → visible lors des transitions de route
3. **Favicon jeton** (`app/icon.svg`) → cercle magenta pointillé, `A11` au centre
4. **Easter egg Konami** : ↑ ↑ ↓ ↓ ← → ← → B A → **JACKPOT + 50 jetons** (overlay magenta + confettis respectant reduced-motion)
5. **Vocabulaire darkroom/exposure-record filé** partout : `BATH · DEV`, `FILTR M+30`, `EXPOSURE 11·0`, `SHEET 01/`, `REC 2026-12-03`, `PAPER WCAG 2.2 AA`, `HATCH ×1`, `CROSS-HATCH 90°`, `HELD BACK`, `STOP Δ`, `DENSITÉ`, `CLAIM 1/4`
6. **« 777 » magenta** caché dans le footer persistent (jeu responsable)
7. **Labels ZONE 0 → ZONE X** visibles en pied du ramp sur la landing et le Salon
8. **Curseur caret magenta** dans tous les inputs, scrollbar thématisée zone-5 sur zone-9, text-selection magenta sur zone-0
9. **Indicateur SOURCE · AI | FALLBACK** honnête sur chaque table (le casino transparent sur ses cotes)
10. **Pointer magenta + centre magenta** sur la Roue, wedges en zones photographiques au lieu de couleurs criardes

### Tableau des critères de notation → où c'est traité

| Critère | Preuve dans le projet |
|---|---|
| Pertinence | L'application entière enseigne l'a11y via le casino — pas de mécanique posée à côté. Boucle unique : roue → cartes → bluff → checklist exportable. |
| Intégration | Un seul monde visuel (zone sheets), un seul wallet partagé (`lib/casino/wallet.ts`), une seule I18n (`lib/i18n.tsx`), les 4 tables sous `/app/(casino)/*`. |
| Mécanique casino | 4 mécaniques détournées pédagogiquement, voir tableau ci-dessus. Le tapis vert est explicitement refusé dans le direction contract. |
| Composante IA | Routes serveur `/api/ai/{roue,cartes,bluff}` avec prompt caching, fallback JSON, modèles différenciés Haiku/Sonnet, sorties explicables. |
| Qualité expérience | Direction `zone sheets` via skill impeccable, type Oswald + Inter + JetBrains Mono, animations avec `prefers-reduced-motion`, responsive mobile. |
| Qualité technique | TypeScript strict, Next.js 16 App Router, Zustand persist, prompt caching Anthropic, séparation front/back/lib, zéro clé en front. |
| Bonus casino | 10 easter eggs listés ci-dessus. |
| Bonus démo | Déployé sur Vercel, lien en haut de ce README. |

---

## Lancement local

```bash
# depuis le dossier a11y-club/
npm install
cp .env.example .env.local
# → remplir ANTHROPIC_API_KEY (optionnel — sans clé, l'app bascule sur le fallback JSON)
npm run dev
# → http://localhost:3000
```

Pages à visiter :
- `/` — landing avec le first viewport (zone ramp + sheet posée)
- `/salon` — hub des 4 tables
- `/roue`, `/cartes`, `/bluff`, `/wallet` — les 4 tables interactives
- `/n-importe-quoi` — la page 404 « Rien ne va plus »
- Puis essayer : ↑ ↑ ↓ ↓ ← → ← → B A

## Modèle de mail (jury)

```
À : defiCGI.nuitdelinfo@gmail.com
Objet : Défi CGI — A11y Club — [nom de l'équipe]

Bonjour,

Notre équipe a tenté le défi CGI « All in sur l'expérience utilisateur » avec le projet « A11y Club ».

- Démo en ligne : [lien Vercel]
- Code : [lien GitHub ou zip joint]
- Guide : voir la section « Défi CGI — guide pour le jury » du README

Résumé :
- Projet complet construit autour du casino + IA (4 tables intégrées, pas un gadget posé à côté)
- Angle : enseigner les WCAG en pariant avant de savoir (apprentissage actif)
- IA Anthropic Claude (Haiku + Sonnet), côté serveur, prompt caching, fallback JSON pour la démo
- 10 easter eggs casino listés dans le README
- Accessible au clavier, aria-live partout, prefers-reduced-motion respecté, bilingue FR/EN
- Jeu responsable : aucun argent, bouton stop toujours visible, aucun dark pattern

Merci pour votre temps,
[Signature]
```

## Scripts

| Script | Rôle |
|---|---|
| `npm run dev` | Dev server `http://localhost:3000` |
| `npm run build` | Build de production |
| `npm run start` | Serveur de prod local |
| `npm run lint` | ESLint |

## Références

- `PRODUCT.md` — vérité produit (ne pas contredire)
- `CLAUDE.md` — conventions pour Claude Code
- `defi.md` — brief officiel CGI
- `.impeccable/surfaces/` — direction contract (zone sheets, seed `2add38de23524588`)
