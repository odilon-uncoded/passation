# Saisie plus rapide : accès direct au module et quantités qui suivent le bébé

> **Pour Hermes :** exécuter tâche par tâche (skill subagent-driven-development, ou à la main). Suivre `AGENTS.md`. Ne jamais `git push` ni `npm run deploy` sans le go d'Odilon.

**Objectif :** moins de taps pour noter. Toucher un enfant ouvre directement un module (plus d'écran « choix du module »), et un biberon habituel se note en 2 taps (Biberon, Confirmer) avec des quantités qui suivent la croissance.

**Architecture :** deux tranches livrables à part. Toute règle vit dans `src/domaine/` avec son test (`moduleAOuvrir`, `derniereQuantite`, `quantitesRapides`), les composants ne font que les appeler.

**Stack :** React + Vite, Vitest + Testing Library, Tailwind. Tests : `npx vitest run` (jamais `npm test`, qui reste en watch). Build : `npm run build`.

**Décisions d'Odilon (2026-11-28) :**
- Enfant à 2 modules : un tap ouvre **le dernier module utilisé pour cet enfant**, Passation la première fois.
- Biberon : **5 quantités par pas de 30 ml, centrées sur le dernier biberon** de l'enfant. « ? » et « Autre quantité » restent.
- **Dernière quantité présélectionnée** : Biberon puis Confirmer, 2 taps.
- Écartés : saisie à la suite (gain d'un tap, pas assez au regard de la simplicité), ouverture directe de Santé pendant une crise.

**Point de départ :** `main` à `0d4e60f`, 247 tests au vert.

---

## Tranche 1 : plus d'écran « choix du module »

### Tâche 1.1 : règle `moduleAOuvrir` (domaine)

**Fichiers :**
- Modifier : `src/domaine/enfants.js`
- Test : `src/domaine/enfants.test.js`

**Étape 1 : écrire le test qui échoue.** Ajouter `moduleAOuvrir` à l'import en tête de `enfants.test.js`, puis à la fin :

```js
describe('moduleAOuvrir', () => {
  const deux = { id: 'e2', prenom: '', items: ['biberon', 'ventoline'], creeLe: 10 }
  const passationSeule = { id: 'e3', prenom: '', items: ['biberon'], creeLe: 20 }

  it('Passation la première fois', () => {
    expect(moduleAOuvrir(deux, {})).toBe('passation')
  })

  it('le dernier module ouvert pour cet enfant', () => {
    expect(moduleAOuvrir(deux, { e2: 'sante' })).toBe('sante')
  })

  it('ignore le dernier module d’un autre enfant', () => {
    expect(moduleAOuvrir(deux, { e3: 'sante' })).toBe('passation')
  })

  it('un module désactivé depuis : retour au premier', () => {
    expect(moduleAOuvrir(passationSeule, { e3: 'sante' })).toBe('passation')
  })
})
```

**Étape 2 :** `npx vitest run src/domaine/enfants.test.js`. Attendu : FAIL, `moduleAOuvrir is not a function`.

**Étape 3 : implémenter.** Dans `src/domaine/enfants.js`, sous `CLE_REPRISE` :

```js
// Le dernier module ouvert, par enfant : { [enfantId]: moduleId }.
export const CLE_DERNIERS_MODULES = 'ps-derniers-modules'
```

Et sous `modulesDeEnfant` :

```js
// Le module qui s'ouvre quand on touche l'enfant : le dernier ouvert pour lui,
// s'il existe encore, sinon le premier (Passation).
export function moduleAOuvrir(enfant, derniers = {}) {
  const modules = modulesDeEnfant(enfant)
  const dernier = derniers?.[enfant.id]
  return modules.some((m) => m.id === dernier) ? dernier : modules[0]?.id
}
```

Retirer aussi le champ `detail` des deux entrées de `MODULES` : seul `ChoixModule` s'en servait (vérifier avec `grep -rn "\.detail" src | grep -v libelles`).

**Étape 4 :** `npx vitest run src/domaine/enfants.test.js`. Attendu : PASS.

**Étape 5 :** `git add src/domaine/enfants.js src/domaine/enfants.test.js && git commit -m "Domaine : module à ouvrir pour un enfant, le dernier utilisé"`

### Tâche 1.2 : tests d'app qui décrivent le nouveau parcours

**Fichier :** `src/components/Sante.test.jsx`, bloc `describe('bascule Passation | Santé')`.

**Étape 1 : modifier le test existant et en ajouter deux.** Dans « passe d'un module à l'autre », supprimer la ligne `tap(/^Passation/)` (l'écran de choix n'existe plus). Ajouter dans le même bloc :

```js
  it('un tap sur l’enfant ouvre Passation la première fois, sans écran de choix', () => {
    semerEnfants([ENFANT_TEST, deux])
    render(<App />)
    tap('Ouvrir Noa')
    expect(screen.getByRole('button', { name: 'Passation', pressed: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Biberon' })).toBeInTheDocument()
  })

  it('rouvre le dernier module de cet enfant, même après un autre enfant', () => {
    semerEnfants([ENFANT_TEST, deux])
    render(<App />)
    tap('Ouvrir Noa')
    tap('Santé')
    tap('Accueil')
    tap('Ouvrir Bébé')
    tap('Accueil')
    tap('Ouvrir Noa')
    expect(screen.getByRole('button', { name: 'Santé', pressed: true })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ventoline' })).toBeInTheDocument()
  })
```

**Étape 2 :** `npx vitest run src/components/Sante.test.jsx`. Attendu : les 3 tests de la bascule échouent (on tombe sur l'écran de choix, pas de bouton `pressed`).

### Tâche 1.3 : brancher `moduleAOuvrir` dans l'app et supprimer l'écran

**Fichiers :**
- Modifier : `src/App.jsx`
- Supprimer : `src/components/ChoixModule.jsx`

**Étape 1 : imports.** Dans `src/App.jsx`, ajouter `CLE_DERNIERS_MODULES` et `moduleAOuvrir` à l'import de `./domaine/enfants`, supprimer `import ChoixModule from './components/ChoixModule'`.

**Étape 2 : lecture du stockage.** Sous `lireReprise()` :

```js
function lireDerniersModules() {
  try {
    const o = JSON.parse(lire(CLE_DERNIERS_MODULES) ?? '{}')
    return o && typeof o === 'object' && !Array.isArray(o) ? o : {}
  } catch {
    return {}
  }
}
```

**Étape 3 : `ouvrirModule` retient le module par enfant, `ouvrirEnfant` l'utilise.** Remplacer les deux fonctions par :

```js
  const ouvrirModule = (enfant, module) => {
    const r = { enfantId: enfant.id, module }
    ecrire(CLE_REPRISE, JSON.stringify(r))
    setReprise(r)
    ecrire(CLE_DERNIERS_MODULES, JSON.stringify({ ...lireDerniersModules(), [enfant.id]: module }))
    setVue({ ecran: 'module', enfantId: enfant.id, module })
  }

  // Un tap sur l'enfant ouvre directement un module : le dernier utilisé pour
  // lui, sinon Passation. La bascule en haut de l'écran change de module.
  const ouvrirEnfant = (enfant) => ouvrirModule(enfant, moduleAOuvrir(enfant, lireDerniersModules()))
```

La bascule appelle déjà `ouvrirModule` (`onModule`), donc elle met aussi à jour le dernier module.

**Étape 4 : supprimer l'écran.** Retirer tout le bloc `if (vue.ecran === 'modules' && parId(vue.enfantId)) { ... }` puis `git rm src/components/ChoixModule.jsx`.

**Étape 5 : vérifier.** `grep -rn "ChoixModule\|'modules'" src` : aucun résultat. `npx vitest run` : tout au vert (247 + 6). `npm run build` : OK.

**Étape 6 :** `git add -A src && git commit -m "Accueil : un tap sur l'enfant ouvre son dernier module, plus d'écran de choix"`

---

## Tranche 2 : quantités du biberon centrées sur le dernier

Comportement attendu :
- Dernier biberon connu (7 jours, « ? » ignoré) à 210 : choix 150, 180, **210**, 240, 270, 210 déjà choisi, le récapitulatif affiche « Biberon 210 ml à 17h00 », Confirmer est actif.
- Aucun biberon connu : 90, 120, 150, 180, 210, rien de choisi (comme aujourd'hui).
- Dernière quantité libre (135) : les choix se centrent sur 150, et 135 est déjà dans le champ « Autre quantité », choisi.
- Disposition : les 5 quantités sur une ligne (environ 56 px chacune sur 375 px), puis la ligne « Autre quantité | OK | ? ». Le « ? » quitte la grille, sinon 6 colonnes donneraient des cibles de 42 px.
- Les choix ne bougent pas pendant qu'on touche (calculés à l'ouverture du panneau). Dans l'édition d'un biberon de la frise, ils se centrent sur la quantité de ce biberon.

### Tâche 2.1 : règles `derniereQuantite` et `quantitesRapides` (domaine)

**Fichiers :**
- Créer : `src/domaine/quantites.js`
- Test : `src/domaine/quantites.test.js`

**Étape 1 : écrire le test qui échoue.**

```js
import { derniereQuantite, quantitesRapides } from './quantites'
import { at, ev } from '../test/dates'

const bib = (h, m, quantite, jour = 21) => ev({ type: 'biberon', timestamp: at(jour, h, m), quantite })
const maintenant = at(21, 17, 0)

describe('derniereQuantite', () => {
  it('null sans biberon', () => {
    expect(derniereQuantite([], maintenant)).toBeNull()
  })

  it('la plus récente, quel que soit l’ordre de stockage', () => {
    expect(derniereQuantite([bib(14, 0, 210), bib(9, 0, 180)], maintenant)).toBe(210)
  })

  it('un biberon « ? » ne compte pas', () => {
    expect(derniereQuantite([bib(10, 0, 180), bib(14, 0, null)], maintenant)).toBe(180)
  })

  it('ignore les autres types et ce qui a plus de 7 jours', () => {
    const vieux = bib(9, 0, 240, 10)
    const selle = ev({ type: 'selle', timestamp: at(21, 15, 0), selleType: 'molle' })
    expect(derniereQuantite([vieux, selle], maintenant)).toBeNull()
  })
})

describe('quantitesRapides', () => {
  it('sans dernière quantité : 90 à 210', () => {
    expect(quantitesRapides(null)).toEqual([90, 120, 150, 180, 210])
  })

  it('centrées sur la dernière, par pas de 30', () => {
    expect(quantitesRapides(210)).toEqual([150, 180, 210, 240, 270])
  })

  it('une quantité libre se centre sur le multiple de 30 le plus proche', () => {
    expect(quantitesRapides(135)).toEqual([90, 120, 150, 180, 210])
  })

  it('ne descend pas sous 30', () => {
    expect(quantitesRapides(60)).toEqual([30, 60, 90, 120, 150])
  })

  it('ne dépasse pas le maximum de saisie', () => {
    expect(quantitesRapides(500)).toEqual([360, 390, 420, 450, 480])
  })
})
```

Vérifier d'abord la signature de `ev` dans `src/test/dates.js` (champs par défaut `id`, `source`, `deviceId`) et l'adapter si besoin.

**Étape 2 :** `npx vitest run src/domaine/quantites.test.js`. Attendu : FAIL, module introuvable.

**Étape 3 : implémenter** `src/domaine/quantites.js` :

```js
import { QUANTITE_MAX } from './evenements'
import { evenementsConserves } from './journee'

// Les quantités proposées pour un biberon suivent le bébé : cinq valeurs par
// pas de 30 ml autour du dernier biberon connu. Ce sont des raccourcis de
// saisie, pas une recommandation.
export const PAS_QUANTITE = 30
const NB_QUANTITES = 5
const CENTRE_PAR_DEFAUT = 150

// La quantité du biberon le plus récent (7 jours conservés). Un « ? » ne compte pas.
export function derniereQuantite(items, maintenant = Date.now()) {
  const connus = evenementsConserves(items, maintenant)
    .filter((e) => e.type === 'biberon' && e.quantite != null && e.timestamp <= maintenant)
    .sort((a, b) => b.timestamp - a.timestamp)
  return connus[0]?.quantite ?? null
}

// Cinq quantités centrées sur `centre` arrondi au multiple de 30, tenues entre
// 30 et le maximum de saisie.
export function quantitesRapides(centre) {
  const c = centre == null ? CENTRE_PAR_DEFAUT : Math.round(centre / PAS_QUANTITE) * PAS_QUANTITE
  const dernierDebut = Math.floor(QUANTITE_MAX / PAS_QUANTITE) * PAS_QUANTITE - (NB_QUANTITES - 1) * PAS_QUANTITE
  const debut = Math.min(Math.max(PAS_QUANTITE, c - 2 * PAS_QUANTITE), dernierDebut)
  return Array.from({ length: NB_QUANTITES }, (_, i) => debut + i * PAS_QUANTITE)
}
```

**Étape 4 :** `npx vitest run src/domaine/quantites.test.js`. Attendu : 9 PASS.

**Étape 5 :** `git add src/domaine/quantites.js src/domaine/quantites.test.js && git commit -m "Domaine : quantités de biberon centrées sur le dernier"`

### Tâche 2.2 : tests de saisie qui décrivent le nouveau comportement

**Fichier :** `src/components/ZoneSaisie.test.jsx`, dans `describe('saisie')`. Ajouter `ev` à l'import de `../test/dates`.

**Étape 1 : écrire les tests.**

```js
  const semerBiberons = (...bibs) =>
    localStorage.setItem(CLE_EVENEMENTS, JSON.stringify(bibs.map(([h, quantite]) => ev({ type: 'biberon', timestamp: at(21, h, 0), quantite }))))

  it('sans biberon connu : 90 à 210, rien de choisi', () => {
    renderPassation()
    tap('Biberon')
    for (const q of ['90', '120', '150', '180', '210']) expect(screen.getByRole('button', { name: q })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirmer' })).toBeDisabled()
  })

  it('Biberon puis Confirmer : la dernière quantité est déjà choisie', () => {
    semerBiberons([14, 210])
    renderPassation()
    tap('Biberon')
    for (const q of ['150', '180', '240', '270']) expect(screen.getByRole('button', { name: q })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '90' })).toBeNull()
    expect(screen.getByRole('button', { name: '210', pressed: true })).toBeInTheDocument()
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Biberon 210 ml à 17h00')
    tap('Confirmer')
    expect(stocke().filter((e) => e.quantite === 210)).toHaveLength(2)
  })

  it('un biberon « ? » ne compte pas comme dernière quantité', () => {
    semerBiberons([10, 180], [14, null])
    renderPassation()
    tap('Biberon')
    expect(screen.getByRole('button', { name: '180', pressed: true })).toBeInTheDocument()
  })

  it('une dernière quantité libre revient dans le champ', () => {
    semerBiberons([14, 135])
    renderPassation()
    tap('Biberon')
    expect(screen.getByLabelText('Autre quantité en ml')).toHaveValue(135)
    expect(screen.getByLabelText('Récapitulatif')).toHaveTextContent('Biberon 135 ml')
  })
```

**Étape 2 :** `npx vitest run src/components/ZoneSaisie.test.jsx`. Attendu : les 3 derniers échouent (pas de présélection, pas de 240/270), le premier échoue sur `210`.

### Tâche 2.3 : `ChoixBiberon` reçoit ses quantités, « ? » passe à côté du champ

**Fichiers :**
- Modifier : `src/components/Choix.jsx` (fonction `ChoixBiberon` et import)
- Modifier : `src/domaine/evenements.js` (supprimer `QUANTITES_RAPIDES`)

**Étape 1 : remplacer `ChoixBiberon`** :

```jsx
// Les quantités viennent de `quantitesRapides` (centrées sur le dernier
// biberon). Le "?" vaut null : la quantité n'est pas connue.
// Une quantité libre (135) s'affiche dans le champ.
export function ChoixBiberon({ valeur, quantites, onChoisir }) {
  const [libre, setLibre] = useState(valeur != null && !quantites.includes(valeur) ? String(valeur) : '')
  const q = parseInt(libre, 10)
  const libreValide = Number.isInteger(q) && q > 0 && q <= QUANTITE_MAX

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-5 gap-2">
        {quantites.map((v) => (
          <button key={v} type="button" aria-pressed={valeur === v} onClick={() => onChoisir(v)} className={bouton(valeur === v)}>
            {v}
          </button>
        ))}
      </div>
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (libreValide) onChoisir(q)
        }}
      >
        <input
          type="number"
          inputMode="numeric"
          min="1"
          max={QUANTITE_MAX}
          placeholder="Autre (ml)"
          aria-label="Autre quantité en ml"
          value={libre}
          onChange={(e) => setLibre(e.target.value)}
          className="flex-1 min-w-0 min-h-cible rounded-lg border-2 border-filet px-3 text-lg"
        />
        <button
          type="submit"
          disabled={!libreValide}
          className={`${bouton(libreValide && valeur === q && !quantites.includes(q))} px-5 disabled:opacity-30`}
        >
          OK
        </button>
        <button
          type="button"
          aria-label="Quantité inconnue"
          aria-pressed={valeur === null}
          onClick={() => onChoisir(null)}
          className={`${bouton(valeur === null)} w-cible shrink-0`}
        >
          ?
        </button>
      </form>
    </div>
  )
}
```

Le placeholder passe à « Autre (ml) » pour tenir à côté de OK et « ? » sur 375 px. L'`aria-label` ne change pas.

**Étape 2 :** dans l'import de `Choix.jsx`, retirer `QUANTITES_RAPIDES`. Dans `src/domaine/evenements.js`, supprimer `export const QUANTITES_RAPIDES = [90, 120, 150, 180]`. `grep -rn QUANTITES_RAPIDES src` : aucun résultat.

### Tâche 2.4 : brancher la dernière quantité dans la saisie et l'édition

**Fichiers :**
- Modifier : `src/components/SaisieBiberon.jsx`
- Modifier : `src/components/ZoneSaisie.jsx:108-115`
- Modifier : `src/components/EditeurEvenement.jsx:17`

**Étape 1 : `SaisieBiberon`.** Ajouter `import { quantitesRapides } from '../domaine/quantites'`, puis :

```jsx
// La dernière quantité connue est choisie d'office (Biberon puis Confirmer,
// décision du 2026-11-28) ; les choix se centrent dessus.
export default function SaisieBiberon({ derniere = null, onMaintenant, onEnregistrer }) {
  const [quand, setQuand] = useState('maintenant')
  const [heure, setHeure] = useState('')
  const [quantites] = useState(() => quantitesRapides(derniere))
  const [quantite, setQuantite] = useState(derniere ?? undefined) // undefined : pas choisie, null : "?"
```

et passer `quantites={quantites}` à `<ChoixBiberon>`. Mettre à jour le commentaire d'en-tête (la quantité peut être déjà choisie).

**Étape 2 : `ZoneSaisie`.** Ajouter `import { derniereQuantite } from '../domaine/quantites'` et la prop `derniere={derniereQuantite(items)}` sur `<SaisieBiberon>`.

**Étape 3 : `EditeurEvenement`.** Ajouter `import { quantitesRapides } from '../domaine/quantites'` et :

```jsx
{evenement.type === 'biberon' && (
  <ChoixBiberon valeur={v.quantite} quantites={quantitesRapides(evenement.quantite)} onChoisir={changer('quantite')} />
)}
```

**Étape 4 : vérifier.** `npx vitest run` : tout au vert. Si un ancien test sème un biberon puis touche une quantité absente de la nouvelle fenêtre, ou attend Confirmer désactivé à l'ouverture du panneau, l'adapter au nouveau comportement (chercher : `grep -rn "tap('1[0-9]0')\|name: '1[0-9]0'" src`). `npm run build` : OK.

**Étape 5 :** `git add -A src && git commit -m "Biberon : quantités centrées sur le dernier, déjà choisie, « ? » à côté du champ"`

---

## Tâche finale : vérification visuelle et AGENTS.md

**Étape 1 : capture iPhone SE.** `npm run build`, `npx vite preview --port 4317 --host 127.0.0.1` en arrière-plan, viewport 375x667 (`Emulation.setDeviceMetricsOverride`), service worker désinscrit, caches et localStorage vidés avant chaque capture. Semer un enfant à 2 modules et un biberon de 210 ml. Vérifier :
- accueil, puis tap sur l'enfant : on arrive directement dans Passation, sans écran intermédiaire ;
- panneau Biberon : 5 quantités sur une ligne, sans retour à la ligne, 210 choisi, « Autre (ml) | OK | ? » sur une ligne, récapitulatif et Confirmer visibles sans défiler.

**Étape 2 : `AGENTS.md`, en une seule écriture.**
- Ligne 9 : « Saisie en 1 ou 2 taps : Biberon puis Confirmer quand c'est la quantité habituelle, sinon Biberon, quantité, Confirmer... ».
- Section « Enfants, accueil et onboarding », puce Modules : remplacer « un tap sur lui l'ouvre directement » par la nouvelle règle.
- Nouvelle section « Saisie plus rapide (2026-11-28) » : plus d'écran de choix du module (dernier module par enfant, `ps-derniers-modules`, Passation la première fois) ; quantités centrées sur le dernier biberon (pas de 30, 5 valeurs, entre 30 et 480, « ? » ignoré, 7 jours) ; dernière quantité présélectionnée, ce qui fait passer Biberon « maintenant » de 3 à 2 taps (révision de la décision du 2026-11-05 : Confirmer reste, la quantité n'est plus à toucher) ; « ? » à côté du champ libre ; idées écartées (saisie à la suite, Santé direct pendant une crise).
- « Données et confidentialité » : ajouter `ps-derniers-modules` à la liste des clés.
- Effet connu à noter : après « Repartir de zéro », les saisies masquées ne comptent plus, les choix reviennent à 90 à 210 jusqu'au prochain biberon.

**Étape 3 :** `git add AGENTS.md docs/plans && git commit -m "AGENTS.md : saisie plus rapide, décisions du 2026-11-28"`. Montrer les captures à Odilon.

**Étape 4 : STOP.** Pas de push ni de déploiement sans le go d'Odilon. Proposer un test sur son iPhone via le réseau local avant la prod.
