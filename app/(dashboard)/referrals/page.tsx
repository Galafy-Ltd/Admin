'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  UserCheck,
  Award,
  Clock,
  Plus,
  Globe,
  Layers,
  SlidersHorizontal,
  PackageOpen,
  ArrowRight,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { MetricCard } from '@/components/features/dashboard/MetricCard';
import { Table, TableHead, TableBody, TableRow, TableHeader, TableCell } from '@/components/ui/Table';
import { Pagination } from '@/components/ui/Pagination';
import { Input } from '@/components/ui/Input';
import { referralsApi } from '@/lib/api/referrals';
import { useAuth } from '@/lib/hooks/useAuth';
import { usePermissions } from '@/lib/hooks/usePermissions';
import { PERMISSIONS } from '@/lib/constants/permissions';
import { ReferralDetailsDrawer } from '@/components/features/referrals/ReferralDetailsDrawer';

export default function ReferralsPage() {
  const { admin } = useAuth();
  const { hasPermission } = usePermissions({ role: admin?.role });
  const canManage = hasPermission(PERMISSIONS.MANAGE_REFERRAL_CAMPAIGNS);
  const [selectedReferralId, setSelectedReferralId] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  const { data: overview, isLoading } = useQuery({
    queryKey: ['referrals-overview'],
    queryFn: () => referralsApi.getOverview(),
  });

  const { data: listData } = useQuery({
    queryKey: ['referrals-list', page, search],
    queryFn: () => referralsApi.listReferrals({ page, limit: 10, search: search || undefined }),
    enabled: !!overview?.hasProgramme,
  });

  if (!hasPermission(PERMISSIONS.VIEW_REFERRALS)) {
    return (
      <div className="p-8">
        <p className="text-amber-700 bg-amber-50 border border-amber-200 rounded-lg p-4">
          You do not have permission to view referrals.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return <div className="p-8 text-gray-500">Loading referrals...</div>;
  }

  // Empty programme state
  if (!overview?.hasProgramme) {
    return (
      <div className="p-8 space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Referrals</h1>
            <p className="text-gray-500 mt-1">
              Track referrals, monitor rewards, and manage your referral programme.
            </p>
          </div>
          {canManage && (
            <Link href="/referrals/campaigns/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create First Programme
              </Button>
            </Link>
          )}
        </div>

        <Card className="bg-gradient-to-r from-blue-50 to-slate-50 border-blue-100 p-6">
          <p className="text-gray-700 max-w-2xl">
            Turn your community into your biggest growth engine. Start rewarding your users for bringing
            their friends to Galafy and watch your network grow organically.
          </p>
        </Card>

        <div>
          <h2 className="text-lg font-semibold mb-4">What you can manage here</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { icon: Globe, title: 'Referral Tracking', text: 'Monitor users who join Galafy through referral codes.' },
              { icon: Layers, title: 'Points & Rewards', text: 'Track points when referred users meet the set requirements.' },
              { icon: SlidersHorizontal, title: 'Campaign Management', text: 'Configure referral eligibility criteria, points and programme duration.' },
            ].map((item) => (
              <Card key={item.title} className="p-5">
                <item.icon className="h-6 w-6 text-[#0D2A68] mb-3" />
                <h3 className="font-semibold text-gray-900">{item.title}</h3>
                <p className="text-sm text-gray-500 mt-1">{item.text}</p>
              </Card>
            ))}
          </div>
        </div>

        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">Recent Referrals</h2>
              <p className="text-sm text-gray-500">Activity will appear here once your programme is live.</p>
            </div>
            <Link href="/referrals/campaigns" className="text-sm text-[#0D2A68] hover:underline flex items-center gap-1">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="py-16 flex flex-col items-center text-gray-400">
            <PackageOpen className="h-12 w-12 mb-3" />
            <p className="font-medium text-gray-500">No Referral Data Yet</p>
          </div>
        </Card>
      </div>
    );
  }

  const stats = overview.stats;

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Referrals</h1>
          <p className="text-gray-500 mt-1">
            Track referrals, monitor rewards, and manage your referral programme.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="success">Active</Badge>
          <Link href="/referrals/campaigns">
            <Button variant="outline">Manage Campaigns</Button>
          </Link>
          {canManage && (
            <Link href="/referrals/campaigns/create">
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Campaign
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard title="Total Referrals" value={String(stats.totalReferrals)} icon={Users} />
        <MetricCard
          title="Completed Referrals"
          value={String(stats.completedReferrals)}
          changeLabel={`${stats.completionRate}% completion rate`}
          change={stats.completionRate}
          icon={UserCheck}
        />
        <MetricCard
          title="Points Awarded"
          value={String(stats.pointsAwarded)}
          changeLabel={`Avg. ${stats.avgPointsPerReferral} pts`}
          change={0}
          icon={Award}
        />
        <MetricCard
          title="Pending Redemptions"
          value={String(stats.pendingRedemptions)}
          icon={Clock}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {overview.activeCampaign ? (
          <Card className="p-5 bg-[#0D2A68] text-white">
            <p className="text-xs uppercase tracking-wide text-blue-200 mb-1">Campaign Active</p>
            <h3 className="text-xl font-semibold">{overview.activeCampaign.name}</h3>
            <div className="mt-4 flex gap-6 text-sm">
              <div>
                <p className="text-blue-200">Completed</p>
                <p className="text-lg font-semibold">{overview.activeCampaign.completed}</p>
              </div>
              <div>
                <p className="text-blue-200">Points</p>
                <p className="text-lg font-semibold">{overview.activeCampaign.points}</p>
              </div>
              <div>
                <p className="text-blue-200">Ends On</p>
                <p className="text-lg font-semibold">
                  {overview.activeCampaign.endsOn
                    ? new Date(overview.activeCampaign.endsOn).toLocaleDateString()
                    : 'Ongoing'}
                </p>
              </div>
            </div>
            <Link
              href={`/referrals/campaigns/${overview.activeCampaign.id}`}
              className="inline-block mt-4 text-sm text-blue-100 hover:underline"
            >
              View campaign →
            </Link>
          </Card>
        ) : (
          <Card className="p-5 flex items-center justify-center text-gray-500">No active campaign</Card>
        )}

        <Card className="p-5">
          <h3 className="font-semibold mb-4">Referral Performance</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Completed Referrals</span>
                <span className="font-medium">{overview.performance.completedReferrals}</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#0D2A68]"
                  style={{
                    width: `${
                      overview.performance.totalLoggedReferrals
                        ? (overview.performance.completedReferrals /
                            overview.performance.totalLoggedReferrals) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span>Pending Referrals</span>
                <span className="font-medium">{overview.performance.pendingReferrals}</span>
              </div>
              <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-amber-400"
                  style={{
                    width: `${
                      overview.performance.totalLoggedReferrals
                        ? (overview.performance.pendingReferrals /
                            overview.performance.totalLoggedReferrals) *
                          100
                        : 0
                    }%`,
                  }}
                />
              </div>
            </div>
            <p className="text-sm text-gray-500 pt-2">
              Total Logged Referrals: {overview.performance.totalLoggedReferrals}
            </p>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { href: '/referrals/campaigns/create', label: 'Create Campaign', desc: 'Launch a new referral drive' },
          { href: '/referrals/campaigns', label: 'Manage Referrals', desc: 'Browse all campaigns' },
          { href: '/referrals/campaigns', label: 'Redemptions', desc: 'Review payout requests' },
          { href: '/referrals/campaigns', label: 'Programme History', desc: 'Past campaign activity' },
        ].map((a) => (
          <Link key={a.label} href={a.href}>
            <Card className="p-4 hover:border-[#0D2A68] transition-colors h-full">
              <p className="font-semibold text-gray-900">{a.label}</p>
              <p className="text-xs text-gray-500 mt-1">{a.desc}</p>
            </Card>
          </Link>
        ))}
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <h2 className="text-lg font-semibold">Recent Referrals</h2>
            <p className="text-sm text-gray-500">A list of the most recent referral activity on your platform.</p>
          </div>
          <div className="flex items-center gap-2">
            <Input
              placeholder="Search ID, email..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-56"
            />
          </div>
        </div>

        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>Referred User</TableHeader>
              <TableHeader>Referred By</TableHeader>
              <TableHeader>Referral Status</TableHeader>
              <TableHeader>Points Awarded</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {(listData?.referrals ?? overview.recentReferrals ?? []).map((r: any) => (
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
                <TableCell>
                  <Badge
                    variant={
                      r.status === 'COMPLETED' ? 'success' : r.status === 'PENDING' ? 'warning' : 'default'
                    }
                  >
                    {r.status === 'COMPLETED' ? 'Completed' : r.status === 'PENDING' ? 'Pending' : 'Joined'}
                  </Badge>
                </TableCell>
                <TableCell>{r.pointsAwarded ? `${r.pointsAwarded} pts` : '—'}</TableCell>
              </TableRow>
            ))}
            {(listData?.referrals?.length ?? overview.recentReferrals?.length ?? 0) === 0 && (
              <TableRow>
                <TableCell colSpan={4} className="text-center text-gray-500 py-8">
                  No referrals yet
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        {listData && (
          <div className="mt-4">
            <Pagination
              currentPage={listData.page}
              totalPages={listData.totalPages}
              onPageChange={setPage}
              totalItems={listData.total}
              itemsPerPage={listData.limit}
              itemName="Referrals"
            />
          </div>
        )}
      </Card>

      {selectedReferralId && (
        <ReferralDetailsDrawer
          referralId={selectedReferralId}
          onClose={() => setSelectedReferralId(null)}
        />
      )}
    </div>
  );
}
