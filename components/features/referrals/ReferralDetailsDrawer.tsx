'use client';

import Link from 'next/link';
import { X } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/Badge';
import { referralsApi } from '@/lib/api/referrals';

interface ReferralDetailsDrawerProps {
  referralId: string;
  onClose: () => void;
}

export function ReferralDetailsDrawer({ referralId, onClose }: ReferralDetailsDrawerProps) {
  const { data, isLoading } = useQuery({
    queryKey: ['referral-detail', referralId],
    queryFn: () => referralsApi.getReferralDetail(referralId),
    enabled: !!referralId,
  });

  return (
    <>
      <div className="fixed inset-0 bg-black/30 z-40" onClick={onClose} />
      <div className="fixed right-0 top-0 h-full w-full max-w-[480px] bg-white z-50 shadow-xl overflow-y-auto">
        <div className="flex items-center justify-between p-6 border-b">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Referral Details</h2>
            <p className="text-sm text-gray-500">Review participants, campaign and reward information.</p>
          </div>
          <button type="button" onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100">
            <X className="h-5 w-5" />
          </button>
        </div>

        {isLoading ? (
          <div className="p-6 text-gray-500">Loading...</div>
        ) : !data ? (
          <div className="p-6 text-gray-500">Referral not found</div>
        ) : (
          <div className="p-6 space-y-6">
            <section>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Participants</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Referrer</p>
                    <p className="font-medium">{data.participants.referrer.name}</p>
                    <p className="text-sm text-gray-500">{data.participants.referrer.email}</p>
                  </div>
                  <Link href={`/users`} className="text-sm text-[#0D2A68] hover:underline">
                    View Profile
                  </Link>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-gray-500">Referred User</p>
                    <p className="font-medium">{data.participants.referredUser.name}</p>
                    <p className="text-sm text-gray-500">{data.participants.referredUser.email}</p>
                  </div>
                  <Link href={`/users`} className="text-sm text-[#0D2A68] hover:underline">
                    View Profile
                  </Link>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Referral Information</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Referral ID</span>
                  <span className="font-medium">{data.id}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Referral Date</span>
                  <span className="font-medium">{new Date(data.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </section>

            <section>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Campaign Details</h3>
              {data.campaign ? (
                <Link
                  href={`/referrals/campaigns/${data.campaign.id}`}
                  className="block border rounded-lg p-3 hover:bg-gray-50"
                >
                  <p className="font-medium text-[#0D2A68]">{data.campaign.name}</p>
                </Link>
              ) : (
                <p className="text-sm text-gray-500">No campaign attached</p>
              )}
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Referrer Reward</span>
                  <span>{data.referrerReward ?? data.campaign?.referrerReward ?? '—'} points</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Referred User Reward</span>
                  <span>{data.refereeReward ?? data.campaign?.refereeReward ?? '—'} points</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Qualification Status</span>
                  <Badge variant={data.qualificationStatus === 'Qualified' ? 'success' : 'warning'}>
                    {data.qualificationStatus}
                  </Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500">Reward Payout</span>
                  <Badge variant={data.rewardPayout === 'Awarded' ? 'success' : 'warning'}>
                    {data.rewardPayout}
                  </Badge>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </>
  );
}
