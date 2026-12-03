import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'
import { exposedJson } from '../fileModels/exposed.json'
import { storeJson } from '../fileModels/store.json'
import { keyHash } from '../utils'

export const current = VersionInfo.of({
  version: '2.4.1:15',
  releaseNotes: {
    en_US:
      'New action **Rotate Connection Strings** replaces the connection strings of the tunnels you choose. After updating, a task asks you to rotate the tunnels you already have, or to keep them.',
    es_ES:
      'La nueva acción **Rotar cadenas de conexión** reemplaza las cadenas de conexión de los túneles que elija. Después de actualizar, una tarea le pide rotar los túneles que ya tiene, o conservarlos.',
    de_DE:
      'Die neue Aktion **Verbindungszeichenfolgen rotieren** ersetzt die Verbindungszeichenfolgen der ausgewählten Tunnel. Nach dem Update fordert eine Aufgabe Sie auf, Ihre bestehenden Tunnel zu rotieren oder zu behalten.',
    pl_PL:
      'Nowa akcja **Rotuj ciągi połączeń** zastępuje ciągi połączeń wybranych tuneli. Po aktualizacji zadanie poprosi o zrotowanie istniejących tuneli lub ich zachowanie.',
    fr_FR:
      'La nouvelle action **Renouveler les chaînes de connexion** remplace les chaînes de connexion des tunnels choisis. Après la mise à jour, une tâche vous demande de renouveler vos tunnels existants, ou de les conserver.',
  },
  migrations: {
    up: async ({ effects }) => {
      const store = (await storeJson.read().once()) || {}
      await exposedJson.write(effects, {
        hashes: Object.values(store)
          .flatMap((ifaces) => Object.values(ifaces))
          .map(keyHash),
      })
    },
    down: IMPOSSIBLE,
  },
})
