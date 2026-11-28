'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { referralsApi } from '@/lib/api/referrals';
import { useAuth } from '@/lib/hooks/useAuth';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { PERMISSIONS } from '@/lib/constants/permissions';

export default function RedemptionDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { admin } = useAuth();
  const { hasPermission } = usePermissions({ role: admin?.role });
  const [rejectReason, setRejectReason] = useState('');
  const [showReject, setShowReject] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['referral-redemption', id],
    queryFn: () => referralsApi.getRedemption(id),
  });

  const approveMutation = useMutation({
    mutationFn: () => referralsApi.approveRedemption(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referral-redemption', id] });
    },
    onError: (err: any) => setError(err?.response?.data?.message || 'Approve failed'),
  });

  const rejectMutation = useMutation({
    mutationFn: () => referralsApi.rejectRedemption(id, rejectReason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['referral-redemption', id] });
      setShowReject(false);
    },
    onError: (err: any) => setError(err?.response?.data?.message || 'Reject failed'),
  });

  if (isLoading) return <div className="p-8 text-gray-500">Loading...</div>;
  if (!data) return <div className="p-8 text-gray-500">Redemption not found</div>;

  const canAct =
    hasPermission(PERMISSIONS.MANAGE_REFERRAL_REDEMPTIONS) &&
    data.status === 'PENDING_REVIEW';

  return (
    <div className="p-8 space-y-6">
      <p className="text-sm text-gray-500">
        <Link href="/referrals/campaigns" className="hover:underline">
          Redemptions
        </Link>{' '}
        &gt; Details
      </p>

      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Redemption Request</h1>
        <Badge
          variant={
            data.status === 'COMPLETED'
              ? 'success'
              : data.status === 'REJECTED'
                ? 'danger'
                : 'warning'
          }
        >
          {data.status.replace(/_/g, ' ')}
        </Badge>
      </div>

      {error && (
        <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">{error}</div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-5">
            <h2 className="font-semibold mb-3">User</h2>
            <p className="text-lg font-medium">{data.user.name}</p>
            <p className="text-sm text-gray-500">{data.user.email}</p>
            <p className="text-sm text-gray-500">{data.user.phone}</p>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold mb-3">Redemption Details</h2>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Reward Requested</p>
                <p className="font-medium">₦{Number(data.nairaAmount).toLocaleString()} Cash</p>
              </div>
              <div>
                <p className="text-gray-500">Points to Deduct</p>
                <p className="font-medium">{data.points} pts</p>
              </div>
              <div>
                <p className="text-gray-500">Request Date</p>
                <p className="font-medium">{new Date(data.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-gray-500">Payout Method</p>
                <p className="font-medium">
                  {data.payoutBankName || 'Bank'} **** {data.payoutAccountLast4 || '----'}
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="font-semibold mb-4">Activity Timeline</h2>
            <div className="space-y-4">
              {(data.timeline ?? []).map((t: any, idx: number) => (
                <div key={idx} className="flex gap-3">
                  <div
                    className={`mt-1 w-3 h-3 rounded-full ${
                      t.state === 'done'
                        ? 'bg-green-500'
                        : t.state === 'current'
                          ? 'bg-amber-500'
                          : 'bg-gray-300'
                    }`}
                  />
                  <div>
                    <p className="font-medium text-sm">{t.label}</p>
                    <p className="text-xs text-gray-500">
                      {t.at ? new Date(t.at).toLocaleString() : 'Pending'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <div className="rounded-lg bg-green-50 border border-green-200 p-4 text-sm text-green-900 mb-4">
              <p className="font-semibold mb-1">Eligible for Redemption</p>
              <p>{data.eligibility?.message}</p>
            </div>
            <p className="text-sm text-gray-600 mb-4">
              Please verify the details before approving. This action will deduct points and initiate the
              payout.
            </p>
            {canAct && (
              <div className="space-y-3">
                <Button
                  className="w-full"
                  onClick={() => approveMutation.mutate()}
                  isLoading={approveMutation.isPending}
                >
                  <Check className="h-4 w-4 mr-2" />
                  Approve Redemption
                </Button>
                {!showReject ? (
                  <Button
                    variant="outline"
                    className="w-full border-red-300 text-red-600"
                    onClick={() => setShowReject(true)}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Reject Request
                  </Button>
                ) : (
                  <div className="space-y-2">
                    <Input
                      label="Rejection reason"
                      value={rejectReason}
                      onChange={(e) => setRejectReason(e.target.value)}
                    />
                    <Button
                      variant="danger"
                      className="w-full"
                      disabled={rejectReason.trim().length < 3}
                      onClick={() => rejectMutation.mutate()}
                      isLoading={rejectMutation.isPending}
                    >
                      Confirm Reject
                    </Button>
                  </div>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={() => router.back()}
              className="mt-4 text-sm text-[#0D2A68] hover:underline"
            >
              ← Back to all redemptions
            </button>
          </Card>
        </div>
      </div>
    </div>
  );
}
