# Portfolio — Ilyass Bazri

Site personnel (FR / EN) : projets présentés avec leur architecture interactive, compétences, parcours et contact.
Construit avec [Astro](https://astro.build) + React (uniquement pour le schéma interactif et la console API), CSS simple.

## Commandes
| Commande | Rôle |
|---|---|
| `npm run dev` | site en local sur http://localhost:4321 |
| `npm run sync` | relit **uniquement** le bloc `site:` en haut des fiches `project-facts/*.md` et met à jour `src/data/*.json` |
| `npm run build` | construit le site puis vérifie les règles (`scripts/check-rules.mjs`) ; s'arrête si une règle est cassée |
| `npm test` | tests du placement des blocs et du lien Big Data |

## Mettre à jour un fait
1. Modifier le bloc `site:` de la fiche dans `project-facts/` (la source unique, partagée avec le CV et LinkedIn).
2. `npm run sync`, puis `npm run dev` pour vérifier.
3. Envoyer sur GitHub : le site se reconstruit et se publie tout seul (`.github/workflows/deploy.yml`).

## Réglages
- Nom d'utilisateur GitHub : `githubUser` dans `project-facts/profile-core.md` (une seule ligne).
- Lien Big Data : `publicFrom` dans `project-facts/big-data-search-analytics.md`. Le site se reconstruit chaque jour, le lien apparaît tout seul à cette date.
