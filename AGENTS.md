# Passation

PWA React pour noter, d'une main, ce qui se dit à la crèche au dépôt et à la récupération d'un bébé : biberons, selles, sommeil. Puis relire la journée d'un coup d'œil, et la copier en texte pour l'autre parent.

## La contrainte qui juge tout

Une passation de 2 minutes, debout, un bébé dans un bras, parfois en plein soleil devant la crèche. Tout choix se juge à ça. Une fonctionnalité qui n'aide pas cette passation sort.

- Saisie en peu de taps : Biberon puis Confirmer pour la quantité habituelle (sinon Biberon, quantité, Confirmer), Selle puis type, Sommeil en un tap (début, puis « Réveil »).
- Cibles tactiles d'au moins 56 px, actions dans la zone du pouce en bas d'écran.
- Un seul thème clair à fort contraste. Pas de mode sombre en v1.

## Périmètre v1

Un accueil, puis par enfant un module (pour l'instant **Passation**) à deux écrans : **Maintenant** (« Depuis le dernier... » et saisie), **Journée** (frise éditable, intervalle moyen entre biberons, puis en bas le résumé : texte lisible à voix haute, « Copier en texte »). Le prénom est facultatif, dans la fiche de l'enfant.

**Hors périmètre, à ne pas proposer** : comptes, synchro multi-appareils, dictée vocale, notifications, courbes de croissance, partage avec la crèche, backend, Airtable. (« Plusieurs enfants » est sorti du hors-périmètre le 2026-11-03, voir plus bas.)

**Méthode** : petites tranches livrables, validées une à une par Odilon. Avant tout ajout non demandé, le dire et attendre. Si une hypothèse est faible, le dire.

## Décisions prises

Toutes le 2026-10-21, avec Odilon.

- **Selle** : trois valeurs rangées par consistance, Liquide, Molle, Moulée (`liquide`, `molle`, `moulee`). Jamais « normale », qui sous-entend une norme.
- **Sommeil, pas sieste** : un seul type couvre les siestes et la nuit, qu'on raconte aussi au dépôt du matin. Aucune distinction nuit/sieste dans l'app.
- **La journée commence à minuit.** Un sommeil commencé la veille et qui déborde sur aujourd'hui en fait partie (« hier 20h10 à 7h05 »).
- **Biberon de quantité inconnue** : `quantite: null`, bouton « ? ».
- **L'export CSV n'a pas de bouton en v1**, seulement la fonction testée.
- **Le résumé copié n'indique pas la source** (maison ou crèche), pour garder le texte court.
- **Ouvrir un panneau ferme le bandeau** de la saisie précédente : empilés, les deux poussent les gros boutons hors de l'écran.
- **La saisie reste collée en bas** de l'écran Maintenant. Quand un panneau s'ouvre, c'est « Depuis le dernier... » qui rétrécit et défile.
- **« Depuis le dernier... »** : une ligne par type (sauf Selle, retirée le 2026-11-07 avec Odilon : elle sert peu sur cet écran ; les selles restent saisissables, dans la Journée et le résumé), la durée en gros (« il y a 2 h 10 », « dort depuis 45 min », « réveil il y a 1 h 20 »), l'heure exacte en dessous. Rafraîchi chaque minute et au retour au premier plan (`useMaintenant`).
- **Deux onglets en bas** (Maintenant, Journée) dans chaque module. L'app s'ouvre sur l'accueil (voir plus bas). La saisie n'existe que sur Maintenant.
- **Frise de la Journée** : aujourd'hui seulement (depuis minuit, nuit d'hier comprise). Toucher une ligne ouvre l'édition, pré-remplie puisqu'on corrige une saisie existante (`edition.js`). Un sommeil terminé ne peut pas redevenir en cours. Supprimer demande un second tap.
- **Prénom** : dans la fiche de l'enfant (`ps-enfants`), plus sur l'écran Résumé.

### Révision du 2026-11-03 (saisie plus fluide)

Décidée avec Odilon : la saisie à la crèche était trop longue (interrupteur, panneau, heure, Enregistrer).

- **Plus d'interrupteur Maison | Crèche.** Un seul mode. Le champ `source` reste dans le schéma et vaut toujours `maison` pour les nouvelles saisies (les anciennes `creche` restent valides, l'export CSV est inchangé).
- **Deux gros boutons : Biberon et Sommeil.** Selle est optionnelle : un petit lien « Noter une selle ». Le type de selle s'ajoute à un récapitulatif, à « Confirmer » (2026-11-05).
- **Biberon** : l'heure est toujours visible en haut du panneau, « Maintenant » choisi d'office. La quantité s'ajoute à un récapitulatif, rien n'est enregistré avant « Confirmer », quelle que soit l'heure (révisé le 2026-11-05 avec Odilon : sans bouton, on ne sait pas si c'est enregistré. Biberon « maintenant » passe donc à 3 taps). Avec « Maintenant », l'heure est celle du tap sur Confirmer, et le bandeau garde Annuler et la correction d'heure.
- **Sommeil** : « Sommeil » ouvre un panneau avec « Il dort maintenant » (un tap, bandeau), ou « De ... à ... » avec récapitulatif et durée, à confirmer. « De » seul crée un sommeil en cours depuis cette heure. Un sommeil en cours se termine avec « Réveil » en un tap, comme avant.
- **Règle générale** : une heure saisie à la main passe toujours par un récapitulatif à confirmer. Depuis le 2026-11-05, Biberon, Selle, Ventoline et Médicament se confirment toujours, même « maintenant » : sans bouton, on ne sait pas si c'est enregistré. « Il dort maintenant » et « Réveil » restent en un tap : le bouton qui passe de Sommeil à Réveil montre déjà l'enregistrement.
- **Journée et Résumé fusionnés.** La frise, puis « Résumé à copier » en dessous.
- **Sommeil non clôturé** : « Copier en texte » avec un sommeil encore ouvert demande « Copier quand même ? » (la durée copiée serait fausse). Aucun seuil de durée : une nuit est un sommeil comme un autre.
- Panneaux de saisie plafonnés à 58 % de la hauteur, la zone des choix défile, le récapitulatif reste visible. Boutons Biberon / Sommeil réduits quand un panneau est ouvert, pour tenir sur un iPhone SE.

### Design (2026-11-03)

- Fond crème `papier` (#F7F6F1, celui de l'icône), cartes blanches à bord `filet`, coins arrondis (`rounded-2xl`), ombre légère. Toujours un seul thème clair, pas de mode sombre.
- Une couleur par type, utilisée pour le bouton, la pastille d'icône et le point du panneau : Biberon `canard` #0E6A8A, Sommeil `sommeil` #4B3F8F, Selle `selle` #8A5200 (chacune avec sa version `...clair` pour les fonds). Chaque couleur tient au moins 4,5:1 avec du blanc, 6:1 pour le texte secondaire sur le crème.
- Les couleurs sont dans `tailwind.config.js`. `encre` sert au texte, `canard` aux actions (Confirmer, choix sélectionnés, onglet actif).
- « Depuis le dernier... » : une carte par type, pastille d'icône à gauche, durée en gros. La zone de saisie est une feuille blanche aux coins hauts arrondis, collée en bas.
- Un appui enfonce légèrement le bouton (`scale(0.97)`), désactivé pour qui préfère moins de mouvement. Anneau de focus visible.
- Toujours des polices système, aucune ressource externe.

### Enfants, accueil et onboarding (2026-11-03)

Décidés avec Odilon. Le module Médicaments (Ventoline, Doliprane, température) vient après, par tranches.

- **L'app s'ouvre sur l'accueil** (« Qui suit-on ? »), qui remplace « l'app s'ouvre toujours sur Maintenant ». Un gros bouton **Reprendre : enfant · module** ramène au dernier endroit utilisé (`ps-reprise`), pour garder la saisie rapide à la crèche. Il disparaît si l'enfant ou le module n'existe plus.
- **Un enfant = un prénom (facultatif) + les suivis qu'on active** (`ps-enfants`, schéma `{ id, prenom, items, creeLe }`). Un onboarding (première ouverture, « Ajouter un enfant », roue crantée pour modifier) fait choisir les suivis : chaque enfant n'a que ce dont il a besoin. Un suivi désactivé n'apparaît nulle part (boutons, « Depuis le dernier... », résumé).
- **Modules** : Passation (biberon, sommeil, selle) existe. Un tap sur l'enfant ouvre directement un module (voir « Saisie plus rapide », 2026-11-28 : plus d'écran de choix du module). Le catalogue `ITEMS` et `MODULES` est dans `src/domaine/enfants.js`.
- **Migration sans perte** : quelqu'un qui a déjà des saisies ou un prénom devient le premier enfant (`enfant-1`, avec ses saisies). Ses événements ne bougent pas et n'ont toujours pas d'`enfantId`. Seuls les événements des enfants suivants portent `enfantId`.
- **Le prénom vit dans la fiche de l'enfant**, jamais dans un événement ni dans l'export. Sans prénom : « Bébé » pour le premier, « Enfant 2 » ensuite. Le code et le dépôt sont publics : aucun prénom, aucune donnée de santé dedans.
- **Pas de suppression d'enfant pour l'instant** : elle effacerait ses saisies.
- **L'export CSV** ne distingue pas les enfants : à adapter (colonne `enfantId`) avant d'exposer un bouton d'export.

### Module Santé, protocole de crise et Doliprane (2026-11-03)

Décidés avec Odilon, pour un enfant asthmatique : savoir pendant une crise ce qui a été donné et quand. Ponctuel : pas de traitement de fond dans l'app.

- **Module Santé** (`MODULES`, `src/domaine/sante.js`), activable par enfant à l'onboarding. Suivis : **Ventoline** (bouffées), **Médicaments** (voir plus bas), **Température** (degrés). Collection `ps-sante`, toujours avec `enfantId`. Rétention 7 jours, à la lecture.
- **Règle d'or : l'app ne conseille rien et n'interprète rien.** Pas de dose proposée, pas de seuil, pas de « fièvre », « normal », « amélioration », « tu peux redonner », « il faut ». Elle note, soustrait des heures et affiche les chiffres saisis par l'utilisateur. Le PAI et l'ordonnance restent la référence. Les bornes de saisie (température 34 à 43, bouffées 1 à 20, dose 1 à 2000 mg ou 0,1 à 60 ml) écartent une faute de frappe, ce ne sont pas des seuils médicaux.
- **Saisie** : comme Passation. Ventoline, médicaments et température passent toujours par un récapitulatif à « Confirmer », même « maintenant » (2026-11-05). Avec « Maintenant », l'heure est celle du tap sur Confirmer (bandeau Annuler). Prises corrigeables ou supprimables dans la Journée.
- **Depuis la dernière prise** : durée depuis la dernière prise, intervalle avec la précédente, total des **dernières 24 h** (pas depuis minuit : une crise passe minuit).
- **Protocole de crise** (`src/domaine/crise.js`, `ps-protocoles`, un par enfant) : **saisi par Odilon dans l'app, jamais dans le code ni le dépôt** (le site est public). Rien n'est prérempli. Scénarios (4 au plus), chacun des paliers (6 au plus) : « à partir de X min, N bouffées, toutes les Y min » plus une consigne en texte libre affichée telle quelle. Les tests n'utilisent que des chiffres fictifs.
- **Suivi d'une crise** (`ps-crises`) : « Début : scénario » lance un chrono. La carte affiche le temps écoulé, le palier en cours, l'heure prévue de la prochaine prise (dernière prise plus l'intervalle saisi), le palier suivant, les prises. Le palier ne change qu'avec le temps : l'utilisateur met fin à la crise (« Fin de crise », second tap). Une crise garde une copie du protocole au départ, non modifiable pendant la crise.
- **Réglage Doliprane** (remplacé le 2026-11-04 par les médicaments libres, voir plus bas) : saisi par l'utilisateur d'après l'ordonnance. Seule l'unité est obligatoire. Dose habituelle, intervalle minimum (heures) et nombre de prises sur 24 h sont facultatifs et vides au départ. La carte les affiche comme « saisis » (« Intervalle saisi (6 h) : fin à 20h00 », « Maximum saisi atteint »), jamais comme une autorisation.
- **Pas d'alarme** : l'app ne sonne pas (notifications hors périmètre). Utiliser le minuteur du téléphone.
- **Résumé à copier** du module Santé : fait (dernières 24 h, `BlocResumeSante`).
- **À faire** : suivi « après la crise » (N fois par jour pendant N jours).

### Repartir de zéro (2026-11-04)

Décidé avec Odilon, pour reprendre après des jours sans saisie (week-end, oubli).

- **« Repartir de zéro »** en bas de la Journée de Passation, sous le résumé, loin de la saisie. Second tap pour confirmer, puis « Annuler ».
- **On masque, on n'efface pas** (`src/domaine/remise.js`, `ps-remises`, une par enfant : `{ id: enfantId, le, masques: [id] }`). Les saisies existantes disparaissent de « Depuis le dernier... », de la Journée et du résumé ; un sommeil resté ouvert aussi. Elles restent dans le stockage (rétention 7 jours, export CSV inchangé).
- On masque des saisies, pas une période : la nuit notée juste après (« de 20h à 7h ») reste visible.

### Médicaments libres (2026-11-04)

Décidé avec Odilon : pouvoir noter n'importe quel médicament (ceux du PAI, d'autres), pas seulement le Doliprane.

- **Une fiche par médicament** (`src/domaine/medicaments.js`, `ps-medicaments`) : `{ id, enfantId, nom, unite, dose?, intervalleH?, maxPrises?, creeLe }`. Nom et unité obligatoires (mg, ml, gouttes, dose), le reste facultatif et vide au départ, comme l'ancien réglage Doliprane. 8 fiches au plus par enfant. **Aucun nom de médicament dans le code** : tout est saisi dans l'app.
- Le suivi s'appelle `medicament` (« Médicaments ») dans `ITEMS`. L'ancien `doliprane` d'un enfant est lu comme `medicament`.
- **Saisie** : un seul bouton « Médicament ». Avec une seule fiche, il ouvre directement la dose (3 taps avec Confirmer). Avec plusieurs, on choisit d'abord le médicament (4 taps). Accepté pour garder la zone de saisie lisible.
- **Une prise** : `{ type: 'medicament', medicamentId, nom, dose, unite, ... }`. Elle garde une copie du nom : elle reste lisible si la fiche est renommée ou supprimée (second tap pour supprimer une fiche).
- **Une carte par médicament** dans « Depuis la dernière prise », une ligne par médicament dans le résumé (« Médicaments : aucun. » sinon).
- **Migration sans réécriture** : à l'ouverture, l'ancien réglage `ps-doliprane` devient une fiche « Doliprane » (`doliprane-<enfantId>`), une seule fois. Les anciennes prises `doliprane` restent telles quelles et se lisent comme des prises de cette fiche (`normaliserSante`).

### Humeur (2026-11-07, à valider)

Retour d'une maman : les passations à la crèche portent autant sur l'humeur que sur les quantités. Tranche lancée à la demande d'Odilon, choix ci-dessous à valider.

- **Un suivi du module Passation**, `humeur`, à activer dans la fiche de l'enfant (roue crantée). Désactivé pour les enfants existants et à la migration (`ITEMS_PASSATION` reste biberon, sommeil, selle).
- **Quatre mots fixes**, choisis par le parent, jamais interprétés ni rangés : Bonne humeur, Calme, Espiègle, Ronchon (`bonne`, `calme`, `espiegle`, `ronchon`). Tous épicènes, puisque l'app ne connaît pas l'enfant (« Espiègle » plutôt que « Taquin·e »). Un mot par saisie, plusieurs saisies par jour.
- **Saisie** : comme Selle, un petit lien sous les gros boutons (« Noter Selle Humeur »), puis récapitulatif et « Confirmer ». Sans Biberon ni Sommeil, c'est un gros bouton. Pas de carte dans « Depuis le dernier... ».
- **Journée** : dans la frise, corrigeable. **Résumé** : « Humeur : 8h30 (ronchon), 14h00 (calme). ». Pas de ligne quand rien n'est noté (« Humeur : aucune » se lirait comme un jugement).
- Couleur `humeur` #A3345C (6,6:1), icône `Smiley`. Export CSV : colonne `humeur` ajoutée après `source`.
- **Poussée dentaire retirée le 2026-11-08** avec Odilon : un suivi à part complexifiait trop. Elle relève plutôt d'un état observé, comme l'humeur. L'ajouter aux mots de l'humeur reste à décider.

### Bascule de module et validation unique (2026-11-18)

Demandés par Odilon.

- **Bascule Passation | Santé** en haut de l'écran (`EnteteModule`), pour un enfant qui a les deux modules : on change de module sans repasser par l'accueil. Elle met aussi à jour « Reprendre ». Absente pour un enfant à un seul module, et dans les éditeurs (médicament, protocole). Collée en haut de l'écran quand on fait défiler (`sticky`) ; pendant une saisie, la zone du haut rétrécit et elle laisse la place aux boutons.
- **Un seul système de validation**, Passation et Santé : l'heure (« Maintenant » d'office, « il y a 15 min / 30 min / 1 h », « Autre heure »), la valeur, puis le même récapitulatif à « Confirmer » (`Recapitulatif.jsx`). Avec « Maintenant », l'heure est celle du tap sur Confirmer et le bandeau permet Annuler et la correction d'heure.
  - Selle et Humeur gagnent le choix de l'heure (avant : toujours « maintenant »).
  - Température : « Maintenant » se comporte comme les autres (heure du tap, bandeau réglable).
  - Confirmer est toujours `canard`, les choix sélectionnés aussi (bouffées et dose étaient aux couleurs du suivi).
- **Exceptions gardées, en un tap** : « Il dort maintenant » et « Réveil » (décision du 2026-11-05), « Noter N bouffées » pendant une crise. Chacune a un bandeau Annuler.
- Sur iPhone SE, le panneau Selle ou Humeur défile pour atteindre les choix, comme Biberon.

### Saisie plus rapide (2026-11-28)

Décidée avec Odilon : faciliter la prise d'information et sa validation.

- **Plus d'écran « choix du module »** : il répétait l'accueil et la bascule Passation | Santé. Un tap sur l'enfant ouvre le dernier module utilisé pour lui (`ps-derniers-modules`, `moduleAOuvrir`), Passation la première fois ou si ce module a été désactivé. « Reprendre » reste.
- **Quantités du biberon centrées sur le dernier** (`src/domaine/quantites.js`) : 5 valeurs par pas de 30 ml autour du dernier biberon connu de l'enfant (7 jours, « ? » ignoré, arrondi au multiple de 30), tenues entre 30 et 480. Sans biberon connu : 90 à 210. Ce sont des raccourcis de saisie, pas une recommandation. Dans l'édition d'un biberon de la frise, les choix se centrent sur sa quantité.
- **Dernière quantité choisie d'office** : un biberon habituel « maintenant » passe de 3 à 2 taps (Biberon, Confirmer). Révision de la décision du 2026-11-05 : Confirmer et le récapitulatif restent, seule la quantité n'est plus à toucher. Une dernière quantité libre (135) revient dans le champ « Autre ».
- **« ? » à côté du champ libre** (« Autre (ml) | OK | ? ») : six boutons sur une ligne feraient des cibles de 42 px.
- Effet connu : après « Repartir de zéro », les saisies masquées ne comptent plus, les choix reviennent à 90 à 210 jusqu'au biberon suivant.
- **Écartés** : la saisie à la suite (panneau qui reste ouvert après Confirmer, gain d'un tap jugé trop faible), l'ouverture directe de Santé pendant une crise.

### Badge Paris Famille (2026-11-30)

Demandé par Odilon : la crèche fait badger à chaque dépose et récupération, avec un QR code fourni par Paris Famille (PDF téléchargé sur le portail, une planche du même QR répété).

- **Import une fois**, dans la fiche de l'enfant (roue crantée, enfant existant seulement) : « Importer le PDF ». Le PDF est lu sur le téléphone (`src/lib/lireBadgePdf.js`, pdf.js + jsQR, chargés à la demande), seul le texte du QR est gardé. Enregistré dès la lecture, sans Valider. « Remplacer le PDF », « Retirer le badge » (second tap). Un PDF sans QR : « Aucun QR code trouvé dans ce fichier. »
- **Le QR est redessiné** en SVG (`src/domaine/badge.js`, `qrcode-generator`), noir sur blanc avec sa marge, net à toute taille. Vérifié : il se relit à l'identique du PDF.
- **Badger** : bouton QR sur la carte de l'enfant à l'accueil et en haut du module (icône seule, à droite du nom). Plein écran blanc, le QR au plus grand, « Fermer » en bas, retour au même écran. Le bouton n'existe que si un badge est importé.
- **Rien n'est noté** au badge (pas d'heure de dépose ou de récupération) : l'app reste simple.
- **PDF seulement**, pas de capture d'écran.
- Une page web ne règle pas la luminosité : la monter à la main si la badgeuse lit mal.
- Le lecteur PDF (près de 2 Mo) est exclu du cache du service worker : l'import demande du réseau, une fois. Il passe la CSP (pas d'eval, pas de police injectée).
- Le code identifie l'enfant auprès de la Ville : comme le prénom, il reste dans `ps-badges` sur le téléphone, jamais dans le code, le dépôt ni les tests (codes fictifs).

## Données et confidentialité

Les données concernent un mineur.

- **Local-first** : tout reste sur l'appareil, en localStorage. Aucun serveur, aucun traceur, aucun CDN, polices système.
- Ne collecter que ce qui est affiché. Le prénom est optionnel, dans sa propre clé, et ne figure jamais dans un événement ni dans l'export.
- Clés préfixées `ps-`. `ps-enfants` porte les enfants et leurs suivis, `ps-reprise` le dernier endroit ouvert, `ps-derniers-modules` le dernier module ouvert par enfant, `ps-remises` les remises à zéro de Passation, `ps-medicaments` les fiches médicaments (`ps-doliprane` n'est plus lue après la migration), `ps-badges` le badge Paris Famille de chaque enfant (`{ id: enfantId, code, le }`), `ps-evenements` la collection d'événements, `ps-device-id` l'identifiant d'appareil. `ps-source` (ancienne clé de l'interrupteur) et `ps-prenom` (repris une fois à la migration) ne sont plus utilisées.
- **Rétention 7 jours, appliquée à la lecture seulement** (`evenementsConserves`). Jamais d'écriture destructive depuis un effet.
- L'export CSV n'inclut l'identifiant d'appareil que sur demande explicite (`avecDeviceId`).
- Sur iOS, l'app doit être installée sur l'écran d'accueil : dans un simple onglet Safari, le stockage peut être effacé après 7 jours sans visite.

### Schéma d'un événement

```js
{ id, type: 'biberon' | 'selle' | 'sommeil' | 'humeur', timestamp, fin?, quantite?, selleType?, humeur?, source: 'maison' | 'creche' (toujours 'maison' depuis 2026-11-03), deviceId }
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
- Code sur GitHub, dépôt `odilon-uncoded/passation` (remote `origin`, HTTPS, https://github.com/odilon-uncoded/passation). Le dépôt ne contient que le code, jamais de données.
- **L'adresse ne doit jamais changer** : le stockage local est lié à elle. Changer d'adresse, c'est repartir d'une app vide.

## À suivre

Points ouverts au 2026-11-03. Les retirer une fois tranchés, et reporter la décision plus haut.

- **Hors ligne** : résolu, l'app s'ouvre hors ligne une fois lancée une première fois avec du réseau (confirmé par Odilon le 2026-11-03).
- **CSP de `public/_headers`** : ajoutée sans avoir été annoncée. À garder ou à retirer, selon Odilon.
- **iPhone** : résolu, testé sur un vrai iPhone (roue des heures, copie du résumé, usage d'une main, lisibilité au soleil, icône sur l'écran d'accueil), tout fonctionne. App en usage quotidien (confirmé par Odilon le 2026-11-07).
- **Exceptions à la validation unique** : garder « Noter N bouffées » en un tap pendant une crise, ou le faire passer par Confirmer.
- **Humeur, hypothèses à trancher** : la liste des quatre mots (fixe, sans saisie libre). Un mot par saisie plutôt que plusieurs. Ajouter ou non « Poussée dentaire » à ces mots.
- **Hypothèses faibles signalées, non tranchées** : la frise ne montre qu'aujourd'hui. La source n'apparaît pas dans la frise. Toucher l'onglet Journée ne ferme pas l'édition. L'icône Baby pour Selle. Les libellés « dort depuis » et « réveil il y a ». « moins d'une minute » passe sur deux lignes.
