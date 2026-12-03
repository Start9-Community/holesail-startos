import { sdk } from '../sdk'
import { dependencies } from '../dependencies'
import { setInterfaces } from '../interfaces'
import { versionGraph } from '../versions'
import { actions } from '../actions'
import { restoreInit } from '../backups'
import { taskAddTunnel } from './taskAddTunnel'
import { taskRotate } from './taskRotate'

export const init = sdk.setupInit(
  restoreInit,
  versionGraph,
  setInterfaces,
  actions,
  dependencies,
  taskAddTunnel,
  taskRotate,
)

export const uninit = sdk.setupUninit(versionGraph)
