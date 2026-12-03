import { FileHelper, z } from '@start9labs/start-sdk'
import { sdk } from '../sdk'

// sha256 of each connection string a release before 2.4.1:14 may have written to the service log.
export const exposedJson = FileHelper.json(
  {
    base: sdk.volumes.startos,
    subpath: '/exposed.json',
  },
  z.looseObject({ hashes: z.array(z.string()).catch([]) }),
)
