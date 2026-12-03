# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js 15 (App Router) + TypeScript + Tailwind CSS v4 + shadcn/ui (Radix primitives) + Framer Motion + Zustand + Claude API (`@anthropic-ai/sdk`), déploiement Vercel. Choisi pour : clé Claude côté serveur via route handlers, accessibilité native des primitives Radix, respect natif de `prefers-reduced-motion` dans Framer Motion, deploy en 2 min pour sécuriser le bonus démo du jury, écosystème suffisamment complet pour tenir en 8h de dev.

## Users

**Primaire — étudiants en informatique (BUT, licence, école d'ing) et développeurs juniors** qui entendent parler des WCAG et de l'accessibilité web sans jamais s'y être vraiment collés. Situation typique : ils tombent sur l'app via un lien partagé (Discord, LinkedIn, atelier d'école), ils ont 15 à 45 minutes, ils veulent comprendre *concrètement* et repartir avec quelque chose d'utilisable sur leur prochain projet. Ils savent coder mais ne se sentent pas légitimes sur l'a11y — l'app doit démystifier, pas assommer.

## Product Purpose

Rendre l'accessibilité web (WCAG 2.2, bonnes pratiques ergonomiques) **apprenable en moins d'une heure** grâce à des mécaniques de casino détournées pédagogiquement. L'utilisateur mise ses jetons sur des affirmations a11y vraies/fausses, un croupier IA explique, des cartes révèlent les principes clés adaptés à son niveau, et une roue d'orientation personnalise le parcours. Succès : l'utilisateur ressort avec (1) une compréhension mesurée des principes clés, (2) une checklist a11y personnalisée exportable à appliquer sur son propre site, (3) l'envie de *réellement* appliquer ça demain.

## Positioning

**Ce n'est pas un cours, ce n'est pas un linter — c'est un jeu d'apprentissage.** Le mécanisme différenciant : parier avant de savoir. Quand l'utilisateur mise ses jetons sur une affirmation (« Tous les boutons doivent avoir un attribut `aria-label` — Vrai ou Faux ? ») il prend position *avant* la réponse, ce qui force un engagement actif et ancre la correction mieux qu'une lecture passive. Les autres mécaniques (roue d'orientation IA, cartes de révision, wallet de jetons) servent cette boucle : la roue dispatche, les cartes révisent, les jetons mesurent la progression. Aucun outil WCAG existant ne monétise l'engagement de cette façon sans argent réel.

## Operating Context

- **Session** : 15–45 min, en un ou deux passages, mobile ou desktop, souvent un onglet parmi d'autres.
- **Entrée** : lien partagé → landing bilingue → onboarding court (profil 2–3 clics) → Salon.
- **Boucle** : Salon (hub) → une des 4 tables → retour Salon → nouvelle table ou sortie avec checklist.
- **Sortie** : page bilan personnalisé + checklist a11y exportable (copie dans presse-papier ou téléchargement `.md`).
- **Contexte de rendu jury** : démo en ligne Vercel accessible le 4 déc avant 8h01, mail à `defiCGI.nuitdelinfo@gmail.com` avec guide jury + GIF 30s + lien démo + liste des easter eggs.

## Capabilities and Constraints

**Capacités**
- 4 mécaniques casino intégrées en une seule boucle d'apprentissage : **Roue d'orientation** (dispatch IA pondéré), **Table de Bluff** (pari Vrai/Faux avec croupier IA), **Cartes de révision** (contenu IA adaptatif au niveau), **Wallet de jetons** (progression + déblocage de contenu).
- IA server-side (routes `/api/ai/*`) : pondère les cotes de la roue avec justification courte, génère le contenu des cartes adapté au niveau utilisateur, anime le croupier du bluff avec sources WCAG citées.
- **Fallback JSON** (~30 entrées par mécanique) si l'API Claude tombe pendant la démo.
- Interface **bilingue FR/EN** avec toggle persistant (localStorage).
- **Checklist a11y exportable** à la fin du parcours.
- Déploiement Vercel avec preview URL par push.

**Contraintes**
- **Aucun argent réel, aucune valeur monétaire, aucun dark pattern addictif** (consigne CGI + éthique produit).
- Projet construit en **8h de nuit** (3 déc 16h39 → 4 déc 8h01) par une équipe de 4+.
- **Clé Claude côté serveur uniquement**, jamais dans le bundle client.
- Livrable : zip ou lien git + mail jury avec guide d'utilisation + lien démo en ligne.

## Brand Commitments

- **Nom** : *A11y Club* — jeu de mots assumé entre « a11y » (abréviation standard d'*accessibility*) et « club de jeu / cercle ». Reconnaissable par la communauté dev, mystérieux pour les autres : l'app explique le nom elle-même sur la landing.
- **Ton** : ludique mais crédible. On parle de WCAG 2.2, on cite les critères (ex : « 1.4.3 Contrast »), on ne fait pas du gaming cheap. Pas de « LEVEL UP!!! » criard.
- **Mention « jeu responsable »** explicite en pied de chaque page : aucun argent réel, aucune mécanique addictive, bouton stop toujours accessible. Cette mention est non négociable — elle protège le projet du reproche « vous enseignez l'éthique UX en faisant du dark pattern ».

## Evidence on Hand

- `defi.md` — brief officiel du défi CGI Nuit de l'Info 2026, consignes et critères de notation.
- `plan.md` — notes stratégiques existantes de l'équipe sur comment gagner le défi (angle accessibilité, easter eggs, fallback IA…).
- `~/.claude/plans/tranquil-painting-neumann.md` — plan d'implémentation approuvé.
- **Absents** : pas de logo, pas de charte graphique préexistante, pas de testimonials, pas de benchmarks publiés. Tout le visuel et la preuve seront produits pendant la nuit — à ne pas fabriquer artificiellement (pas de faux chiffres d'utilisateurs, pas de fausses citations CGI, pas de logo CGI copié sans autorisation).

## Product Principles

1. **La mécanique casino sert l'accessibilité, jamais l'inverse.** Si une feature de jeu ne rend pas un principe WCAG plus clair, on la coupe. C'est la ligne rouge qui empêche le projet de devenir une roue décorative posée sur un cours.
2. **L'app est elle-même l'exemple AA.** Elle enseigne l'accessibilité donc elle doit être exemplaire : clavier intégral, `aria-live` sur tous les résultats, respect `prefers-reduced-motion`, contrastes AA vérifiés, Lighthouse accessibilité ≥ 95 sur la landing et le Salon. Un seul défaut d'accessibilité dans la démo = projet mort.
3. **L'IA est explicable.** Chaque sortie de l'IA (cote de roue, verdict bluff, carte révélée) est accompagnée d'un « pourquoi » court et d'une référence WCAG quand c'est pertinent. Pas de boîte noire ; le jury doit comprendre d'un coup d'œil pourquoi l'IA n'est pas décorative.
4. **Pas de dark pattern.** Pas de timer FOMO, pas de « encore un tour ! », pas de notification de relance, pas de mise à perdre, bouton stop visible partout. La mention « jeu responsable » est appliquée, pas juste écrite.
5. **La démo passe le jury à 8h.** Chaque choix technique privilégie la fiabilité en démo plutôt que la nouveauté : fallback JSON si Claude tombe, Vercel preview URL, pas de dépendance exotique non testée, pas de feature flag en « presque fini ».

## Accessibility & Inclusion

- **Standard cible** : **WCAG 2.2 niveau AA** sur toutes les surfaces publiques (landing, Salon, les 4 tables, bilan).
- **Clavier intégral** : focus visible contrasté, raccourcis annoncés (Space lance la roue, Enter valide, Tab navigue entre les cartes). Pas de piège à focus.
- **Lecteurs d'écran** : `aria-live="polite"` sur résultats roue / cartes retournées / verdict bluff ; libellés explicites, pas d'icon-only sans `aria-label`.
- **Mouvement** : `prefers-reduced-motion: reduce` respecté — fade seul, pas de rotation de roue continue ni de retournement 3D.
- **Son** : muet par défaut, toggle persistant, aucun son auto-déclenché.
- **Contrastes** : palette tapis vert vérifiée sur axe DevTools ; tout texte principal ≥ 4.5:1, texte large ≥ 3:1.
- **Langue** : attribut `lang` correct selon le toggle FR/EN ; le toggle lui-même est annoncé aux lecteurs d'écran.
- **Mention « jeu responsable »** : visible en pied de page, non masquée.
