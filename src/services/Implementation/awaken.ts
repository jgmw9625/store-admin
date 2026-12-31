import type { IAwaken } from '../awaken'
import { request } from '../utils/fetch-request'

export class Awaken implements IAwaken {
  health: IAwaken['health'] = async () => {
    await request('/health', { method: 'GET' })
  }
}

export const awaken = new Awaken()
