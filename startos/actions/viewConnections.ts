import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { clientConnectionString, tunnelName } from '../utils'

export const viewConnections = sdk.Action.withoutInput(
  // id
  'view-connections',

  // metadata
  async ({ effects }) => ({
    name: i18n('View Connections'),
    description: i18n('View the connection URLs for your tunnels'),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: Object.keys((await storeJson.read().const(effects)) || {})
      .length
      ? 'enabled'
      : { disabled: i18n('You have no tunnels') },
  }),

  // execution function
  async ({ effects }) => {
    const store = (await storeJson.read().once()) || {}

    return {
      version: '1',
      title: i18n('Connections'),
      message: null,
      result: {
        type: 'group',
        value: await Promise.all(
          Object.entries(store).flatMap(([packageId, ifaces]) =>
            Object.entries(ifaces).map(
              async ([interfaceId, connectionString]) => ({
                type: 'single' as const,
                name: await tunnelName(effects, packageId, interfaceId),
                description: null,
                value: clientConnectionString(connectionString),
                masked: true,
                copyable: true,
                qr: true,
                launchable: false,
              }),
            ),
          ),
        ),
      },
    }
  },
)
