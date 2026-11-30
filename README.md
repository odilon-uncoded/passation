# Passation

Petite app web pour noter, d'une main, ce qui concerne un enfant, et le relire ou le copier en texte pour l'autre parent.

Usage personnel, pensée pour le téléphone. Elle s'installe sur l'écran d'accueil (PWA) et marche hors ligne après la première ouverture.

https://passation.pages.dev

## Ce qu'elle fait

Une page d'accueil avec une carte par enfant. Chaque enfant a ses modules, choisis à la création.

**Passation** (bébé)
- Biberons, sommeil, selles (facultatif).
- Saisie en deux taps, « Maintenant » ou une autre heure, avec un récapitulatif à confirmer.
- Journée lisible d'un coup d'œil, saisies modifiables, résumé à copier en texte.

**Santé** (suivi ponctuel d'un enfant)
- Ventoline (nombre de bouffées), médicaments saisis par l'utilisateur (dose), température.
- Temps écoulé depuis la dernière prise, total des 24 dernières heures.
- Protocole de crise saisi par l'utilisateur : chrono, palier en cours, heure prévue de la prochaine prise.
- Résumé des 24 dernières heures à copier en texte.

**Badge Paris Famille** (crèche)
- La crèche fait badger à chaque dépose et récupération avec un QR code fourni par Paris Famille.
- On importe une fois le PDF des QR codes téléchargé sur le portail, dans la fiche de l'enfant (roue crantée). Le PDF est lu sur le téléphone, seul le code est gardé.
- Un bouton QR, sur la carte de l'enfant et en haut du suivi, l'affiche en plein écran pour la badgeuse.

## Ce qu'elle ne fait pas

L'app ne conseille rien et n'interprète rien. Elle note, additionne et soustrait des heures, et réaffiche les chiffres que l'utilisateur a saisis. Pas de seuil, pas de « fièvre », pas de « tu peux redonner ». L'ordonnance et le protocole du médecin restent la référence.

Pas de serveur, pas de compte, pas de notifications, pas de police téléchargée. Un seul thème clair.

## Données

Tout reste dans le navigateur du téléphone (`localStorage`). Rien n'est envoyé ailleurs, même le PDF du badge. Ce dépôt est public : il ne contient ni donnée de santé, ni protocole, ni prénom, ni code de badge. Les réglages médicaux sont saisis dans l'app, sur l'appareil.

Effacer les données du site dans le navigateur efface les saisies.

## Développer

Node 20.19+ ou 22.12+.

```bash
npm install
npm run dev       # serveur local
npm test          # tests (Vitest)
npm run build     # build de production dans dist/
npm run deploy    # build puis publication sur Cloudflare Pages
```

Stack : React 18, Vite, Tailwind CSS, vite-plugin-pwa, Vitest et Testing Library. Pour le badge : pdf.js et jsQR (chargés seulement à l'import), qrcode-generator.

## Organisation du code

- `src/domaine/` : la logique pure, sans React ni stockage. Chaque règle métier vit ici, avec son test.
- `src/components/` : les écrans et composants.
- `AGENTS.md` : les règles de conception et de périmètre, pour les agents de code.

L'adresse de production ne doit jamais changer : l'app installée sur les téléphones en dépend.
