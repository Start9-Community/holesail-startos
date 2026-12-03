import { exposedJson } from '../fileModels/exposed.json'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import {
  getRandomConnectionString,
  isPublic,
  keyHash,
  tunnelKey,
  tunnelName,
} from '../utils'

const { InputSpec, Value } = sdk

const inputSpec = InputSpec.of({
  tunnels: Value.dynamicMultiselect(async ({ effects }) => {
    const store = (await storeJson.read().once()) || {}
    return {
      name: i18n('Tunnels to rotate'),
      default: [],
      values: Object.fromEntries(
        await Promise.all(
          Object.entries(store).flatMap(([packageId, ifaces]) =>
            Object.keys(ifaces).map(
              async (interfaceId) =>
                [
                  tunnelKey(packageId, interfaceId),
                  await tunnelName(effects, packageId, interfaceId),
                ] as const,
            ),
          ),
        ),
      ),
    }
  }),
})

export const rotateConnectionStrings = sdk.Action.withInput(
  // id
  'rotate-connection-strings',

  // metadata
  async ({ effects }) => ({
    name: i18n('Rotate Connection Strings'),
    description: i18n(
      'Replace the connection strings of the tunnels you choose',
    ),
    warning: i18n(
      'Every client of a rotated tunnel loses access until it is given the new connection string from View Connections.',
    ),
    allowedStatuses: 'any',
    group: null,
    visibility: Object.keys((await storeJson.read().const(effects)) || {})
      .length
      ? 'enabled'
      : { disabled: i18n('You have no tunnels') },
  }),

  // input spec
  inputSpec,

  // pre-fill with the tunnels whose strings still match the upgrade snapshot
  async ({ effects }) => {
    const store = (await storeJson.read().once()) || {}
    const hashes = (await exposedJson.read((f) => f.hashes).once()) || []
    return {
      tunnels: Object.entries(store).flatMap(([packageId, ifaces]) =>
        Object.entries(ifaces)
          .filter(([, connectionString]) =>
            hashes.includes(keyHash(connectionString)),
          )
          .map(([interfaceId]) => tunnelKey(packageId, interfaceId)),
      ),
    }
  },

  // execution function
  async ({ effects, input }) => {
    const store = (await storeJson.read().once()) || {}

    for (const key of input.tunnels) {
      const slash = key.indexOf('/')
      const ifaces = store[key.slice(0, slash)]
      const interfaceId = key.slice(slash + 1)
      const existing = ifaces?.[interfaceId]
      if (existing)
        ifaces[interfaceId] = getRandomConnectionString(isPublic(existing))
    }

    await storeJson.write(effects, store)
    await exposedJson.write(effects, { hashes: [] })
  },
)
