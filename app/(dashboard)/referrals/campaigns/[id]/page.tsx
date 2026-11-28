'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { MetricCard } from '@/components/features/dashboard/MetricCard';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { referralsApi } from '@/lib/api/referrals';
import { useAuth } from '@/lib/hooks/useAuth';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { PERMISSIONS } from '@/lib/constants/permissions';
import { Users, UserCheck, Award, Gift } from 'lucide-react';
import { ReferralDetailsDrawer } from '@/components/features/referrals/ReferralDetailsDrawer';

type Tab = 'overview' | 'referrals' | 'redemptions' | 'activity';

export default function CampaignDetailPage() {
  const params = useParams();
  const id = String(params.id);
  const queryClient = useQueryClient();
  const { admin } = useAuth();
  const { hasPermission } = usePermissions({ role: admin?.role });
  const [tab, setTab] = useState<Tab>('overview');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');
  const [selectedReferralId, setSelectedReferralId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['referral-campaign', id],
    queryFn: () => referralsApi.getCampaign(id),
  });

  const { data: referralsData } = useQuery({
    queryKey: ['campaign-referrals', id, page, search, status],
    queryFn: () =>
      referralsApi.listCampaignReferrals(id, {
        page,
        limit: 10,
        search: search || undefined,
        status: status === 'ALL' ? undefined : status,
      }),
    enabled: tab === 'referrals',
  });

  const { data: redemptionsData } = useQuery({
    queryKey: ['campaign-redemptions', page, search],
    queryFn: () =>
      referralsApi.listRedemptions({
        page,
        limit: 10,
        search: search || undefined,
      }),
    enabled: tab === 'redemptions',
  });

  const { data: activityData } = useQuery({
    queryKey: ['campaign-activity', id, page, search],
    queryFn: () =>
      referralsApi.listCampaignActivity(id, {
        page,
        limit: 10,
        search: search || undefined,
      }),
    enabled: tab === 'activity',
  });

  const endMutation = useMutation({
    mutationFn: () => referralsApi.endCampaign(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['referral-campaign', id] }),
  });

  const campaign = data?.campaign;
  const metrics = data?.metrics;

  const tabs = useMemo(
    () => [
      { key: 'overview' as const, label: 'Overview' },
      { key: 'referrals' as const, label: 'Referrals' },
      { key: 'redemptions' as const, label: 'Redemptions' },
      { key: 'activity' as const, label: 'Activity Log' },
    ],
    [],
  );

  if (isLoading) return <div className="p-8 text-gray-500">Loading campaign...</div>;
  if (!campaign) return <div className="p-8 text-gray-500">Campaign not found</div>;

  return (
    <div className="p-8 space-y-6">
      <p className="text-sm text-gray-500">
        <Link href="/referrals/campaigns" className="hover:underline">
          All Campaigns
        </Link>{' '}
        &gt; Campaign Details
      </p>

      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">{campaign.name}</h1>
            <Badge variant={campaign.status === 'ACTIVE' ? 'success' : 'default'}>{campaign.status}</Badge>
          </div>
          <p className="text-gray-500 mt-1">
            {campaign.description || 'Invite friends and earn points for each qualified referral.'}
          </p>
        </div>
        <div className="flex gap-2">
          {hasPermission(PERMISSIONS.MANAGE_REFERRAL_CAMPAIGNS) && campaign.status !== 'ENDED' && (
            <Button
              variant="outline"
              className="border-red-300 text-red-600 hover:bg-red-50"
              onClick={() => {
                if (confirm('End this campaign? New awards will stop.')) endMutation.mutate();
              }}
              isLoading={endMutation.isPending}
            >
              End Campaign
            </Button>
          )}
        </div>
      </div>

      <div className="border-b flex gap-6">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setPage(1);
              setSearch('');
            }}
            className={`pb-3 text-sm font-medium border-b-2 -mb-px ${
              tab === t.key
                ? 'border-[#0D2A68] text-[#0D2A68]'
                : 'border-transparent text-gray-500 hover:text-gray-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <MetricCard title="Total Referrals" value={metrics?.totalReferrals ?? 0} icon={Users} />
            <MetricCard title="Completed Referrals" value={metrics?.completedReferrals ?? 0} icon={UserCheck} />
            <MetricCard title="Points Awarded" value={String(metrics?.pointsAwarded ?? 0)} icon={Award} />
            <MetricCard title="Redemptions" value={metrics?.redemptions ?? 0} icon={Gift} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-5 space-y-3 text-sm">
              <h3 className="font-semibold text-base">Campaign Information</h3>
              <div className="flex justify-between">
                <span className="text-gray-500">Start Date</span>
                <span>{new Date(campaign.startDate).toLocaleDateString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">End Date</span>
                <span>
                  {campaign.endDate ? new Date(campaign.endDate).toLocaleDateString() : 'Ongoing'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Reward Type</span>
                <span>{campaign.rewardType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Points per Referral</span>
                <span>{campaign.referrerReward} pts</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Qualification</span>
                <span className="text-right max-w-[60%]">
                  {[
                    campaign.requireKyc
                      ? `KYC ${campaign.minKycTier ?? 'Tier_1'}`
                      : null,
                    campaign.requireMinDeposit
                      ? `Min deposit ₦${campaign.minDepositAmount}`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' + ') || 'Join only'}
                </span>
              </div>
            </Card>
            <Card className="p-5">
              <h3 className="font-semibold mb-2">Referral Performance</h3>
              <p className="text-sm text-gray-500 mb-4">Referral activity over the campaign period.</p>
              <div className="h-40 flex items-end gap-2">
                {[40, 55, 48, 70, 65, 80, 75].map((h, i) => (
                  <div key={i} className="flex-1 bg-[#0D2A68]/80 rounded-t" style={{ height: `${h}%` }} />
                ))}
              </div>
            </Card>
          </div>
        </>
      )}

      {tab === 'referrals' && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <div>
              <h2 className="font-semibold">Referrals</h2>
              <p className="text-sm text-gray-500">View and monitor users referred through this campaign.</p>
            </div>
            <div className="text-sm border rounded-lg px-3 py-1.5">
              {referralsData?.total ?? 0} referrals
            </div>
          </div>
          <div className="flex gap-2 mb-4">
            <Input
              placeholder="Search by user name."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="max-w-xs"
            />
            <Select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'ALL', label: 'All Status' },
                { value: 'COMPLETED', label: 'Completed' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'JOINED', label: 'Joined' },
              ]}
            />
          </div>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Referred User</TableHeader>
                <TableHeader>Referred By</TableHeader>
                <TableHeader>Date Referred</TableHeader>
                <TableHeader>Referral Status</TableHeader>
                <TableHeader>Points Awarded</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {(referralsData?.referrals ?? []).map((r: any) => (
                <TableRow
                  key={r.id}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => setSelectedReferralId(r.id)}
                >
                  <TableCell>
                    <div>
                      <p className="font-medium">{r.referredUser.name}</p>
                      <p className="text-xs text-gray-500">{r.referredUser.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>{r.referredBy.name}</TableCell>
                  <TableCell>{new Date(r.createdAt).toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        r.status === 'COMPLETED' ? 'success' : r.status === 'PENDING' ? 'warning' : 'default'
                      }
                    >
                      {r.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{r.pointsAwarded ?? '—'}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {referralsData && (
            <div className="mt-4">
              <Pagination
                currentPage={referralsData.page}
                totalPages={referralsData.totalPages}
                onPageChange={setPage}
                totalItems={referralsData.total}
                itemsPerPage={referralsData.limit}
                itemName="referrals"
              />
            </div>
          )}
        </Card>
      )}

      {tab === 'redemptions' && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-semibold">Redemptions</h2>
              <p className="text-sm text-gray-500">View and monitor redemptions through this campaign.</p>
            </div>
          </div>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Referrer</TableHeader>
                <TableHeader>Redemption ID</TableHeader>
                <TableHeader>Points</TableHeader>
                <TableHeader>Status</TableHeader>
                <TableHeader>Actions</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {(redemptionsData?.redemptions ?? []).map((r: any) => (
                <TableRow key={r.id}>
                  <TableCell>
                    <div>
                      <p className="font-medium">{r.referrer.name}</p>
                      <p className="text-xs text-gray-500">{r.referrer.email}</p>
                    </div>
                  </TableCell>
                  <TableCell className="font-mono text-sm">{r.id.slice(0, 12)}</TableCell>
                  <TableCell>{r.points}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        r.status === 'COMPLETED'
                          ? 'success'
                          : r.status === 'REJECTED'
                            ? 'danger'
                            : r.status === 'PENDING_REVIEW'
                              ? 'warning'
                              : 'info'
                      }
                    >
                      {r.status.replace('_', ' ')}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Link href={`/referrals/redemptions/${r.id}`} className="text-sm text-[#0D2A68] hover:underline">
                      Review
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {redemptionsData && (
            <div className="mt-4">
              <Pagination
                currentPage={redemptionsData.page}
                totalPages={redemptionsData.totalPages}
                onPageChange={setPage}
                totalItems={redemptionsData.total}
                itemsPerPage={redemptionsData.limit}
                itemName="redemptions"
              />
            </div>
          )}
        </Card>
      )}

      {tab === 'activity' && (
        <Card className="p-6">
          <h2 className="font-semibold mb-1">Activity Log</h2>
          <p className="text-sm text-gray-500 mb-4">Track important actions and changes made to this campaign.</p>
          <Table>
            <TableHead>
              <TableRow>
                <TableHeader>Activity</TableHeader>
                <TableHeader>Performed By</TableHeader>
                <TableHeader>Date & Time</TableHeader>
                <TableHeader>Details</TableHeader>
              </TableRow>
            </TableHead>
            <TableBody>
              {(activityData?.activities ?? []).map((a: any) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.action.replace(/_/g, ' ')}</TableCell>
                  <TableCell>{a.performedBy}</TableCell>
                  <TableCell>{new Date(a.createdAt).toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-gray-500 max-w-xs truncate">
                    {a.details ? JSON.stringify(a.details) : '—'}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          {activityData && (
            <div className="mt-4">
              <Pagination
                currentPage={activityData.page}
                totalPages={activityData.totalPages}
                onPageChange={setPage}
                totalItems={activityData.total}
                itemsPerPage={activityData.limit}
                itemName="activities"
              />
            </div>
          )}
        </Card>
      )}

      {selectedReferralId && (
        <ReferralDetailsDrawer
          referralId={selectedReferralId}
          onClose={() => setSelectedReferralId(null)}
        />
      )}
    </div>
  );
}
