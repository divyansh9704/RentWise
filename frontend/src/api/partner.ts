import client from './client'
import type { PartnerOrgRegisterRequest, PartnerOrgResponse } from '../types'

export const registerPartnerOrg = (data: PartnerOrgRegisterRequest): Promise<PartnerOrgResponse> =>
  client.post<PartnerOrgResponse>('/api/partner/register-org', data).then((r) => r.data)

export const getPartnerOrgStatus = (): Promise<PartnerOrgResponse | null> =>
  client.get<PartnerOrgResponse>('/api/partner/org/status').then((r) => {
    if (r.status === 204) return null
    return r.data
  })
