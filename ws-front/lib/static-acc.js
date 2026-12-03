// Ready-made accessories from the API (ws-b GET /static-accessory, table StaticAccessory), as site products. Server side (pages): await getStaticAcc().
import { axiosClient } from '@/http/axios'
import { toAccList } from './accessories-data'

export const getStaticAcc = () => axiosClient.get('/static-accessory').then(r => toAccList(r.data)).catch(() => [])
