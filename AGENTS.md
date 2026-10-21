# Passation

PWA React pour noter, d'une main, ce qui se dit à la crèche au dépôt et à la récupération d'un bébé : biberons, selles, sommeil. Puis relire la journée d'un coup d'œil, et la copier en texte pour l'autre parent.

## La contrainte qui juge tout

Une passation de 2 minutes, debout, un bébé dans un bras, parfois en plein soleil devant la crèche. Tout choix se juge à ça. Une fonctionnalité qui n'aide pas cette passation sort.

- Saisie en 1 ou 2 taps : Biberon puis quantité, Selle puis type, Sommeil en un tap (début, puis « Réveil »).
- Cibles tactiles d'au moins 56 px, actions dans la zone du pouce en bas d'écran.
- Un seul thème clair à fort contraste. Pas de mode sombre en v1.

## Périmètre v1

Trois écrans au maximum : **Maintenant** (« Depuis le dernier... » et saisie), **Journée** (frise éditable, intervalle moyen entre biberons), **Résumé** (texte lisible à voix haute, « Copier en texte », prénom optionnel).

**Hors périmètre, à ne pas proposer** : comptes, synchro multi-appareils, dictée vocale, notifications, courbes de croissance, plusieurs enfants, partage avec la crèche, backend, Airtable.

**Méthode** : petites tranches livrables, validées une à une par Odilon. Avant tout ajout non demandé, le dire et attendre. Si une hypothèse est faible, le dire.

## Décisions prises

Toutes le 2026-10-21, avec Odilon.

- **Selle** : trois valeurs rangées par consistance, Liquide, Molle, Moulée (`liquide`, `molle`, `moulee`). Jamais « normale », qui sous-entend une norme.
- **Sommeil, pas sieste** : un seul type couvre les siestes et la nuit, qu'on raconte aussi au dépôt du matin. Aucune distinction nuit/sieste dans l'app.
- **La journée commence à minuit.** Un sommeil commencé la veille et qui déborde sur aujourd'hui en fait partie (« hier 20h10 à 7h05 »).
- **Interrupteur Maison | Crèche**, qui reste dans sa position. Il fixe la `source` des saisies. En Maison, la saisie vaut « maintenant » et un bandeau propose environ 5 s Annuler et les pastilles « il y a 15 / 30 / 60 min ». En Crèche, l'heure est demandée avant d'enregistrer, et un sommeil se saisit avec début et fin d'un coup.
- **Champs d'heure vides à l'ouverture**, bouton Enregistrer grisé tant qu'ils ne sont pas remplis, pour ne jamais enregistrer une valeur pré-remplie par erreur.
- **Biberon de quantité inconnue** : `quantite: null`, bouton « ? ».
- **L'export CSV n'a pas de bouton en v1**, seulement la fonction testée.
- **Le résumé copié n'indique pas la source** (maison ou crèche), pour garder le texte court.
- **Ouvrir un panneau ferme le bandeau** de la saisie précédente : empilés, les deux poussent les gros boutons hors de l'écran.
- **La saisie reste collée en bas** de l'écran Maintenant. Quand un panneau s'ouvre, c'est « Depuis le dernier... » qui rétrécit et défile.
- **« Depuis le dernier... »** : une ligne par type, la durée en gros (« il y a 2 h 10 », « dort depuis 45 min », « réveil il y a 1 h 20 »), l'heure exacte en dessous. Rafraîchi chaque minute et au retour au premier plan (`useMaintenant`).
- **Trois onglets en bas**, l'app s'ouvre toujours sur Maintenant. La saisie n'existe que sur Maintenant.
- **Frise de la Journée** : aujourd'hui seulement (depuis minuit, nuit d'hier comprise). Toucher une ligne ouvre l'édition, pré-remplie puisqu'on corrige une saisie existante (`edition.js`). Un sommeil terminé ne peut pas redevenir en cours. Supprimer demande un second tap.
- **Prénom** : clé `ps-prenom`, saisi sur l'écran Résumé.

## Données et confidentialité

Les données concernent un mineur.

- **Local-first** : tout reste sur l'appareil, en localStorage. Aucun serveur, aucun traceur, aucun CDN, polices système.
- Ne collecter que ce qui est affiché. Le prénom est optionnel, dans sa propre clé, et ne figure jamais dans un événement ni dans l'export.
- Clés préfixées `ps-`. `ps-evenements` porte la collection, `ps-device-id` l'identifiant d'appareil, `ps-source` la position de l'interrupteur, `ps-prenom` le prénom.
- **Rétention 7 jours, appliquée à la lecture seulement** (`evenementsConserves`). Jamais d'écriture destructive depuis un effet.
- L'export CSV n'inclut l'identifiant d'appareil que sur demande explicite (`avecDeviceId`).
- Sur iOS, l'app doit être installée sur l'écran d'accueil : dans un simple onglet Safari, le stockage peut être effacé après 7 jours sans visite.

### Schéma d'un événement

```js
{ id, type: 'biberon' | 'selle' | 'sommeil', timestamp, fin?, quantite?, selleType?, source: 'maison' | 'creche', deviceId }
```

Un sommeil sans `fin` est en cours. Il n'y en a qu'un à la fois.

## Architecture

- `src/domaine/` : logique pure, sans React ni stockage. Chaque fonction prend `maintenant` en paramètre, pour être testable sans horloge simulée. Toute règle métier vit ici, avec son test.
- `src/hooks/useLocalCollection.js` : repris de naïko, `[items, { add, update, remove }]`. **Deux composants qui le montent sur la même clé ne se voient pas** : la collection est montée une seule fois, en haut de l'app, et descendue en props.
- **Annuler, c'est écrire l'inverse** (`annulation.js`), jamais retenir une écriture pendant 5 s.
- Les dates se décalent avec `setDate`, jamais en soustrayant 24 h, pour les nuits de changement d'heure.

## Textes visibles

- Tutoiement.
- Pas de tirets longs (—) : préférer le point ou la virgule. Phrases courtes.
- **Aucune comparaison à une norme, aucun percentile, aucune interprétation des données** (jamais « ton bébé mange peu »). Les chiffres sont factuels.
- Pas de disclaimer médical.
- Heures à la française, comme on les dit : `8h10`. Durées : `45 min`, `2 h`, `2 h 05`.

## Icônes

`@phosphor-icons/react`. Graisse `regular` par défaut, `bold` pour l'onglet actif, `light` pour les onglets inactifs.

## Commandes

```bash
npm run dev            # serveur de dev
npx vitest run         # tests une fois (npm test lance le mode watch)
npm run build          # build de production dans dist/
```

Les tests doivent passer quel que soit le fuseau de la machine : les dates de test passent par `at(jour, h, m)` dans `src/test/dates.js`, en heure locale.

## Déploiement

- PWA par `vite-plugin-pwa` (mise à jour automatique). Le service worker ne met en cache que les fichiers de l'app, jamais les données.
- Icône : le « biberon base de données », `public/icon.svg`, bleu canard `#13799B` sur crème `#F7F6F1`, dessin tenu dans le cercle central de 80 %. Les PNG (180, 192, 512) en sont tirés par rendu Chromium.
- En ligne sur **https://passation.pages.dev** depuis le 2026-10-21. Projet Cloudflare Pages classique `passation`, créé avec `--force` pour éviter la bascule automatique de wrangler vers Workers (ne plus passer `--force`). Déploiement par `npm run deploy` (wrangler en `npx`, rien d'installé). `public/_headers` pose une CSP qui interdit toute connexion hors du site.
- Code sur GitHub, dépôt privé `odiloncorby-creator/passation` (remote `origin`, SSH). Le dépôt ne contient que le code, jamais de données.
- **L'adresse ne doit jamais changer** : le stockage local est lié à elle. Changer d'adresse, c'est repartir d'une app vide.

## À suivre

Points ouverts au 2026-10-21. Les retirer une fois tranchés, et reporter la décision plus haut.

- **Hors ligne à la crèche (prioritaire)** : le 2026-10-21, l'app ne s'est pas ouverte sans réseau. Le service worker fonctionne dans Chromium, coupé du réseau, sur le site en ligne. Piste principale, non confirmée : l'app installée sur l'iPhone n'avait jamais été lancée avec du réseau, ou elle a été ouverte dans Safari. En attente des réponses d'Odilon (icône ou Safari, déjà lancée avant, ce qui s'affichait). Proposés, pas encore validés : un signe « Prête hors ligne » dans l'app, un test sous WebKit avec Playwright.
- **CSP de `public/_headers`** : ajoutée sans avoir été annoncée. À garder ou à retirer, selon Odilon.
- **Rien n'a été testé sur un vrai iPhone** : roue des heures, copie du résumé, usage d'une main, lisibilité au soleil, icône sur l'écran d'accueil.
- **Hypothèses faibles signalées, non tranchées** : la frise ne montre qu'aujourd'hui. La source n'apparaît pas dans la frise. Toucher l'onglet Journée ne ferme pas l'édition. Le mode Crèche ne permet pas de saisir un sommeil en cours. L'interrupteur reste dans sa position d'une ouverture à l'autre. L'icône Baby pour Selle. Les libellés « dort depuis » et « réveil il y a ». « moins d'une minute » passe sur deux lignes.
