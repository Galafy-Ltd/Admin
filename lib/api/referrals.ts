import apiClient from './client';

export type ReferralCampaignStatus = 'DRAFT' | 'SCHEDULED' | 'ACTIVE' | 'COMPLETED' | 'ENDED';
export type ReferralRewardType = 'POINTS' | 'NAIRA';
export type ReferralStatus = 'JOINED' | 'PENDING' | 'COMPLETED';
export type ReferralRedemptionStatus =
  | 'PENDING_REVIEW'
  | 'APPROVED'
  | 'COMPLETED'
  | 'REJECTED';

export interface CreateCampaignPayload {
  name: string;
  description?: string;
  startDate: string;
  endDate?: string;
  asDraft?: boolean;
  rewardType: ReferralRewardType;
  referrerReward: number;
  refereeReward?: number;
  rewardCap?: number;
  requireKyc: boolean;
  minKycTier?: string;
  requireMinDeposit: boolean;
  minDepositAmount?: number;
  notifyEmail: boolean;
  notifyPush: boolean;
}

export const referralsApi = {
  getOverview() {
    return apiClient.getClient().get('/admin/referrals/overview').then((r) => r.data);
  },
  getPointsRate() {
    return apiClient
      .getClient()
      .get<{ pointsToNaira: number }>('/admin/referrals/config/points-rate')
      .then((r) => r.data);
  },
  listCampaigns(params?: Record<string, unknown>) {
    return apiClient.getClient().get('/admin/referrals/campaigns', { params }).then((r) => r.data);
  },
  createCampaign(payload: CreateCampaignPayload) {
    return apiClient.getClient().post('/admin/referrals/campaigns', payload).then((r) => r.data);
  },
  getCampaign(id: string) {
    return apiClient.getClient().get(`/admin/referrals/campaigns/${id}`).then((r) => r.data);
  },
  updateCampaign(id: string, payload: Partial<CreateCampaignPayload>) {
    return apiClient.getClient().patch(`/admin/referrals/campaigns/${id}`, payload).then((r) => r.data);
  },
  endCampaign(id: string) {
    return apiClient.getClient().post(`/admin/referrals/campaigns/${id}/end`).then((r) => r.data);
  },
  listCampaignReferrals(id: string, params?: Record<string, unknown>) {
    return apiClient
      .getClient()
      .get(`/admin/referrals/campaigns/${id}/referrals`, { params })
      .then((r) => r.data);
  },
  listCampaignActivity(id: string, params?: Record<string, unknown>) {
    return apiClient
      .getClient()
      .get(`/admin/referrals/campaigns/${id}/activity`, { params })
      .then((r) => r.data);
  },
  listReferrals(params?: Record<string, unknown>) {
    return apiClient.getClient().get('/admin/referrals', { params }).then((r) => r.data);
  },
  getReferralDetail(id: string) {
    return apiClient.getClient().get(`/admin/referrals/detail/${id}`).then((r) => r.data);
  },
  listRedemptions(params?: Record<string, unknown>) {
    return apiClient.getClient().get('/admin/referrals/redemptions', { params }).then((r) => r.data);
  },
  getRedemption(id: string) {
    return apiClient.getClient().get(`/admin/referrals/redemptions/${id}`).then((r) => r.data);
  },
  approveRedemption(id: string) {
    return apiClient.getClient().post(`/admin/referrals/redemptions/${id}/approve`).then((r) => r.data);
  },
  rejectRedemption(id: string, reason: string) {
    return apiClient
      .getClient()
      .post(`/admin/referrals/redemptions/${id}/reject`, { reason })
      .then((r) => r.data);
  },
};
