// Export CSV isolé, sans appel réseau et sans écran en v1. Il servira à
// alimenter une base de formation avec des données fictives ou anonymisées.
// Le prénom n'est jamais dans un événement, donc jamais dans l'export.
// L'identifiant d'appareil n'y entre que sur demande explicite.

const COLONNES = ['id', 'type', 'debut', 'fin', 'quantite', 'selleType', 'source', 'humeur']

function cellule(v) {
  if (v === null || v === undefined) return ''
  const s = String(v)
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
}

function ligne(e, avecDeviceId) {
  const valeurs = [
    e.id,
    e.type,
    new Date(e.timestamp).toISOString(),
    e.fin != null ? new Date(e.fin).toISOString() : '',
    e.quantite,
    e.selleType,
    e.source,
    e.humeur,
  ]
  if (avecDeviceId) valeurs.push(e.deviceId)
  return valeurs.map(cellule).join(',')
}

export function exportCsv(evenements, { avecDeviceId = false } = {}) {
  const entete = avecDeviceId ? [...COLONNES, 'deviceId'] : COLONNES
  const lignes = [...evenements]
    .sort((a, b) => a.timestamp - b.timestamp)
    .map((e) => ligne(e, avecDeviceId))
  return [entete.join(','), ...lignes].join('\n')
}
