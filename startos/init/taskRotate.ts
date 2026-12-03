import { rotateConnectionStrings } from '../actions/rotateConnectionStrings'
import { exposedJson } from '../fileModels/exposed.json'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { manifest } from '../manifest'
import { sdk } from '../sdk'
import { keyHash } from '../utils'

export const taskRotate = sdk.setupOnInit(async (effects, _) => {
  const store = (await storeJson.read().const(effects)) || {}
  const hashes = (await exposedJson.read((f) => f.hashes).const(effects)) || []

  const exposed = Object.values(store)
    .flatMap((ifaces) => Object.values(ifaces))
    .some((connectionString) => hashes.includes(keyHash(connectionString)))

  if (exposed) {
    await sdk.action.createOwnTask(
      effects,
      rotateConnectionStrings,
      'important',
      {
        reason: i18n(
          'Versions before 2.4.1:14 wrote connection strings to the service log. Rotate each tunnel that existed then, or run this with none selected to keep them.',
        ),
      },
    )
  } else {
    await sdk.action.clearTask(
      effects,
      `${manifest.id}:${rotateConnectionStrings.id}`,
    )
  }
})
