// Dates locales d'octobre 2026, lisibles dans les tests : at(22, 8, 10) est
// le 22 octobre à 8h10, quel que soit le fuseau de la machine.
export const at = (jour, h, m = 0) => new Date(2026, 9, jour, h, m).getTime()

let n = 0
export function ev(champs) {
  n += 1
  return { id: `t${n}`, source: 'maison', deviceId: 'd1', ...champs }
}
