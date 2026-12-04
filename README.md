# A11y Club — Défi CGI, Nuit de l'Info 2026

> Un **roguelike pédagogique** type Balatro où **chaque carte est un critère WCAG réel**. Tu construis des mains de poker à partir de critères d'accessibilité, tu combats des *Boss Blinds* qui simulent de vraies failles d'audit, et tu finis par retenir les WCAG parce que tu les as *joués*.

**Démo** : https://a11y-club.vercel.app
**Repo** : *lien GitHub à ajouter*

---

## Défi CGI — Guide pour le jury (lecture : 3 min)

### Projet principal + intégration du défi casino

Notre projet principal pour la Nuit de l'Info 2026 est **Le Musée des Réussites de l'Humanité 2006–2046** (sujet national). A11y Club est la **salle « web ouvert à toutes et tous »** de ce musée : la seule exposition où l'on apprend l'accessibilité en jouant.

Le défi CGI « All in sur l'expérience utilisateur » est intégré ici : **l'exposition interactive EST la mécanique casino**. Le brief CGI liste *« Un système de TCG sur le thème du contenu du site »*, *« Un système de jetons qui récompense l'engagement »*, *« Une IA qui bluffe, conseille »*, *« Une roue qui personnalise »*. On réalise les quatre, intégrés en un seul deckbuilder pédagogique cohérent.

Points d'entrée recommandés pour le jury :
1. [`/musee`](https://a11y-club.vercel.app/musee) — frise WCAG 2008 → 2046 qui situe le Club dans le musée
2. [`/salon`](https://a11y-club.vercel.app/salon) — le jeu principal, bouton **Démarrer une run** (tutoriel 4 panneaux auto)
3. [`/recommandation`](https://a11y-club.vercel.app/recommandation) — octogone de compétences + 3 prochains sujets WCAG classés par l'IA

### Mécanique casino retenue et sa valeur

Un **deckbuilder type Balatro** mappé sur la grammaire WCAG :

| Élément Balatro | Correspondance A11y Club | Valeur pédagogique |
|---|---|---|
| **Deck 52 cartes** | 52 critères WCAG 2.2 réels (1.4.3 Contrast, 2.1.1 Keyboard, 3.3.2 Labels, 4.1.2 Name/Role/Value…) | L'étudiant *manipule* les critères au lieu de les lire |
| **4 suits** (♠♥♦♣) | 4 principes WCAG : ♦ Perceivable · ♣ Operable · ♥ Understandable · ♠ Robust | Internalisation naturelle de la taxonomie WCAG |
| **Poker hands** (paire, suite, couleur…) | Patterns d'audit : *Paire* = 2 critères de même principe, *Couleur* = spécialisation sur un principe, *Full House* = couverture principale + secondaire | Apprend à combiner les critères par stratégie |
| **Blinds** (Small, Big, Boss) | Audits à passer : landing, formulaire, puis Boss avec twist a11y | Simule la progression d'un audit réel |
| **Boss Blinds twist** | Une vraie faille d'a11y qui débuffe le deck (ex: *The Opaque* → Robust désactivé = app sans HTML sémantique) | **L'étudiant apprend pourquoi ce critère compte en subissant son absence** |
| **Jokers** | Mentors/outils a11y (Lighthouse Hero, axe DevTools, Léonie Watson, Deque Partner…) | Noms réels de la communauté a11y, renforcent la culture du domaine |
| **Shop entre antes** | Choix stratégique de jokers | Enseigne qu'un audit se construit avec les bons outils |
| **Score chips × mult** | Progression mesurable | Boucle d'engagement propre, sans FOMO ni dark pattern |

### Comment l'IA intervient

- **Modèle** : Anthropic Claude via `@anthropic-ai/sdk`
  - `claude-haiku-4-5` pour latence (roue, cartes des modes bonus)
  - `claude-sonnet-4-6` pour raisonnement (Boss Blinds, bluff)
- **Côté serveur uniquement** : clé dans `.env.local`, jamais exposée au client. Tous les appels passent par les routes `/api/ai/{boss,roue,cartes,bluff,croupier}/route.ts`.
- **Simone, la croupière IA** (`components/game/SimoneCoach.tsx`) : réagit en direct aux événements du Salon (greet, reveal, win, lose) via `/api/ai/croupier` et parle dans un panneau `aria-live="polite"` — c'est le signe le plus visible de l'IA au cœur du jeu principal.
- **`<AISourceBadge>`** (`components/a11y/AISourceBadge.tsx`) : indicateur unifié *IA en direct* / *Repli hors-ligne* affiché sur chaque table qui parle à Claude. Transparence totale sur ce qui est généré.
- **Prompt caching activé** (`cache_control: { type: "ephemeral" }`) sur le system prompt.
- **IA génère les Boss Blinds à chaque run** (`/api/ai/boss`) : nouveau twist a11y, nouvelle leçon, à chaque nouvelle partie → rejouabilité réelle, pas scriptée.
- **Fallback JSON systématique** (`data/fallback.json` + `lib/game/blinds.ts > FALLBACK_BOSS_TWISTS`) : si l'API Claude tombe pendant la démo du jury, l'app bascule sans faille. Indicateur `SOURCE · AI | FALLBACK` visible.
- **IA explicable** : chaque sortie IA est accompagnée du critère WCAG qu'elle encode et de la leçon pédagogique, affichée au joueur après défaite.

### Pourquoi ça respecte strictement les règles CGI

| Règle du brief | Preuve |
|---|---|
| ✅ Intégrée au projet principal | L'application **EST** la mécanique casino. Zéro séparation. |
| ✅ Vraie valeur à l'utilisateur | L'utilisateur ressort avec une maîtrise active des 4 principes WCAG et de ~20 critères joués. Checklist exportable en Markdown sur `/leaderboard`. |
| ✅ Mécanique casino exploitée | Poker + roguelike + deckbuilder + shop + jetons = 5 mécaniques combinées et détournées. |
| ✅ Composante IA bien pensée | IA génère les Boss Blinds (contenu principal) + les cartes/bluff des modes bonus. Pas décoratif. |
| ✅ Aucun argent réel | Jetons = monnaie interne de shop uniquement. Mention « jeu responsable » sur chaque page. |
| ✅ « Pas une machine à sous dans un coin » | La mécanique est **le** produit. Le gameplay enseigne littéralement l'accessibilité. |

### Accessibilité — l'app enseigne l'a11y, donc elle EST exemplaire

- **WCAG 2.2 niveau AA** visé sur toutes les surfaces publiques.
- **Clavier intégral** : skip link, focus-visible pink (`#ef1c4f`), Tab entre les cartes, Enter pour jouer, bouton Aide `?` toujours accessible.
- **`aria-live="polite"`** sur chaque résultat : score final de la main, reveal du blind battu, verdict bluff, mouvement wallet.
- **`prefers-reduced-motion: reduce`** respecté : card-flip 3D, lévitation des cartes sélectionnées, confettis Konami, tout se réduit à un fade.
- **Contrastes AA** : palette eleven-step zone-ramp + pink `#ef1c4f` (ratio 6.9:1 sur fond zone-0) + purple `#6d57c6`.
- **Bilingue FR/EN** avec toggle persistant (localStorage) et attribut `lang` HTML mis à jour dynamiquement.
- **Mention « jeu responsable »** en pied de chaque page : aucun argent, aucune mécanique addictive, bouton **STOP · reset wallet** toujours visible.

### Modes bonus (autres mécaniques casino/IA)

En plus du gameplay principal, le header donne accès à trois **modes bonus** qui démontrent d'autres mécaniques casino détournées et autant d'intégrations IA, pour renforcer le critère *Mécanique casino* et *Composante IA* :

- [`/roue`](https://a11y-club.vercel.app/roue) — **Roue d'orientation** : l'IA pondère 6 topics WCAG selon le profil utilisateur et affiche les cotes.
- [`/cartes`](https://a11y-club.vercel.app/cartes) — **Cartes de révision** : chaque carte flip révèle un principe WCAG généré par l'IA, exportable en checklist.
- [`/bluff`](https://a11y-club.vercel.app/bluff) — **Table de bluff** : l'IA croupier annonce une affirmation Vrai/Faux. L'utilisateur mise, l'IA explique avec source WCAG.

### Références casino (bonus +1 point par référence)

1. **Nom « A11y Club »** : jeu de mots entre `a11y` (abréviation standard d'*accessibility*) et le *club de jeu*.
2. **Direction visuelle Balatro-like** : cartes paper laminées, chips bleus × mult pink, Joker slots avec bordure gold.
3. **Favicon jeton** (`app/icon.svg`) : cercle pink pointillé, `A11` au centre.
4. **Easter egg Konami** : ↑ ↑ ↓ ↓ ← → ← → B A → **JACKPOT + 50 jetons** (overlay + confettis, respect `reduced-motion`).
5. **Page 404 « Rien ne va plus »** avec hatch cross × ∞ sur Zone 0.
6. **Loader « Les jeux sont faits… »** (`app/loading.tsx`).
7. **« 777 » pink** caché dans le footer persistent.
8. **Vocabulaire casino filé** partout : *poser une sheet*, *faites vos jeux*, *stop*, *reset wallet*, blind badges, *ante*.
9. **Curseur caret pink + scrollbar purple** : les surfaces browser héritent du thème casino.
10. **Noms de Jokers** inspirés de la communauté a11y réelle : *Lighthouse Hero*, *axe DevTools*, *Léonie Watson*, *Deque Partner*, *WCAG Triple-A*, *WAVE Report*, *JAWS Overload*, *Focus Ring*.
11. **Simone, la croupière** (sprite pixel-art 16×16) commente chaque main jouée sur le Salon — la figure du *croupier de casino* littéralement intégrée au jeu principal.
12. **Fond de table différencié par salle** (`app/fond-contraste.css`) : salon = violet, roue = teal profond, cartes = indigo, bluff = oxblood — chaque *room* du casino a son tapis.

### Palette & branding

- **Pink** `#ef1c4f` : accent primaire, action principale, cote gagnante
- **Purple** `#6d57c6` : accent secondaire, actions tertiaires, suit Operable
- **Gold** `#f5c94b` : scores et récompenses (cashout, jokers)
- **Dark violet felt** (radial gradient `#1c1330` → `#050309`) : fond de table

### Tableau des critères de notation → où c'est traité

| Critère | Preuve dans le projet |
|---|---|
| **Pertinence** | Le jeu enseigne littéralement WCAG via le gameplay. Chaque carte, Joker et Boss Blind est ancré sur un critère ou un principe réel. |
| **Intégration** | Un seul monde visuel (Balatro-like pink/purple), un seul deck, un seul wallet partagé, les 4 tables + leaderboard sous `/app/*`. |
| **Mécanique casino** | Poker + roguelike + deckbuilder + shop + jetons combinés. Les modes bonus ajoutent roue, cartes flip, bluff. |
| **Composante IA** | `/api/ai/boss` génère les Boss Blinds par Claude Sonnet, avec fallback JSON. Modes bonus `/api/ai/{roue,cartes,bluff}` idem. |
| **Qualité expérience** | Direction visuelle committée via skill impeccable (seed `2add38de23524588`). Tutoriel 4-panneaux automatique. Animations 3D cartes. |
| **Qualité technique** | TypeScript strict, Next.js 16 App Router, Zustand persist, prompt caching, séparation front/API, zéro clé en front. |
| **Bonus casino** | 10 easter eggs listés ci-dessus. |
| **Bonus démo** | Déployé sur Vercel, lien en haut de ce README. |

---

## Lancement local

```bash
cd a11y-club/
npm install
cp .env.example .env.local
# → remplir ANTHROPIC_API_KEY (optionnel — sans clé, l'app bascule sur le fallback JSON)
npm run dev
# → http://localhost:3000
```

Parcours recommandé :
1. `/` — landing avec les 4 cartes en éventail
2. `/salon` — tutorial 4-panneaux → Démarrer une run → jouer
3. Battre Small Blind puis Big Blind → arriver au shop → acheter un Joker → ante 2
4. Perdre contre un Boss Blind pour voir la leçon WCAG
5. `/leaderboard` → voir son top 10, exporter en Markdown
6. Essayer les modes bonus : `/roue`, `/cartes`, `/bluff`
7. Code Konami : ↑ ↑ ↓ ↓ ← → ← → B A

## Modèle de mail (jury)

```
À : defiCGI.nuitdelinfo@gmail.com
Objet : Défi CGI — A11y Club — [nom de l'équipe]

Bonjour,

Notre équipe a tenté le défi CGI « All in sur l'expérience utilisateur » avec le projet « A11y Club ».

- Démo en ligne : https://a11y-club.vercel.app
- Code : [lien GitHub ou zip joint]
- Guide : voir README.md du repo (section « Défi CGI — Guide pour le jury »)

Résumé :
- Projet complet en roguelike type Balatro, où chaque carte est un critère WCAG 2.2 réel
- 4 suits = 4 principes WCAG (Perceivable, Operable, Understandable, Robust)
- Mécaniques combinées : poker, deckbuilder, shop, jetons, blinds progressifs
- IA Anthropic Claude (Haiku + Sonnet), côté serveur, prompt caching, fallback JSON
- Boss Blinds générés par l'IA avec leçon WCAG expliquée après défaite
- 10 easter eggs casino listés dans le README
- Accessible WCAG AA, aria-live, prefers-reduced-motion, bilingue FR/EN
- Jeu responsable : aucun argent, bouton stop toujours visible, aucun dark pattern
- 3 modes bonus (roue IA, cartes flip IA, bluff IA) pour démontrer d'autres mécaniques

Point d'entrée recommandé pour le jury : https://a11y-club.vercel.app/salon
(le tutoriel s'ouvre automatiquement, 4 panneaux pour comprendre le gameplay en 30 sec)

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

- `PRODUCT.md` — vérité produit
- `CLAUDE.md` — conventions pour Claude Code
- `defi.md` — brief officiel CGI
- `.impeccable/surfaces/` — direction contract (seed `2add38de23524588`, world zone-sheets + Balatro overlay)
- `lib/game/` — moteur de jeu (types, deck, scoring, jokers, blinds, run, leaderboard)
- `components/game/` — UI du jeu (PlayCard, ScoreMeter, JokerRack, BlindGate, RunTable, Tutorial)
