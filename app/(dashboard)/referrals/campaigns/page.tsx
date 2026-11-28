'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Plus, Layers, Play, CheckCircle, Pencil } from 'lucide-react';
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

function statusVariant(status: string): 'success' | 'warning' | 'default' | 'info' {
  if (status === 'ACTIVE') return 'success';
  if (status === 'SCHEDULED') return 'warning';
  if (status === 'DRAFT') return 'info';
  return 'default';
}

export default function CampaignsPage() {
  const { admin } = useAuth();
  const { hasPermission } = usePermissions({ role: admin?.role });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('ALL');

  const { data, isLoading } = useQuery({
    queryKey: ['referral-campaigns', page, search, status],
    queryFn: () =>
      referralsApi.listCampaigns({
        page,
        limit: 10,
        search: search || undefined,
        status: status === 'ALL' ? undefined : status,
      }),
  });

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Campaigns</h1>
          <p className="text-gray-500 mt-1">
            Create and manage referral campaigns, configure programme rules and monitor campaign activity.
          </p>
        </div>
        {hasPermission(PERMISSIONS.MANAGE_REFERRAL_CAMPAIGNS) && (
          <Link href="/referrals/campaigns/create">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Campaign
            </Button>
          </Link>
        )}
      </div>

      <Card className="p-5 border-blue-100 bg-blue-50/40">
        <h2 className="font-semibold text-gray-900">Make every referral count.</h2>
        <p className="text-sm text-gray-600 mt-1">
          Create campaigns that reward your community for bringing new people to Galafy.
        </p>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <MetricCard title="Total Campaigns" value={data?.stats?.totalCampaigns ?? 0} icon={Layers} />
        <MetricCard title="Active Campaigns" value={data?.stats?.activeCampaigns ?? 0} icon={Play} />
        <MetricCard title="Completed Campaigns" value={data?.stats?.completedCampaigns ?? 0} icon={CheckCircle} />
        <MetricCard title="Draft Campaigns" value={data?.stats?.draftCampaigns ?? 0} icon={Pencil} />
      </div>

      <Card className="p-6">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <h2 className="text-lg font-semibold">All Campaigns</h2>
          <div className="flex gap-2">
            <Input
              placeholder="Search campaigns..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-56"
            />
            <Select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              options={[
                { value: 'ALL', label: 'All Status' },
                { value: 'ACTIVE', label: 'Active' },
                { value: 'SCHEDULED', label: 'Scheduled' },
                { value: 'COMPLETED', label: 'Completed' },
                { value: 'DRAFT', label: 'Draft' },
                { value: 'ENDED', label: 'Ended' },
              ]}
            />
          </div>
        </div>

        <Table>
          <TableHead>
            <TableRow>
              <TableHeader>Campaign Name</TableHeader>
              <TableHeader>Duration</TableHeader>
              <TableHeader>Status</TableHeader>
              <TableHeader>Actions</TableHeader>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                  Loading...
                </TableCell>
              </TableRow>
            ) : (data?.campaigns ?? []).length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8 text-gray-500">
                  No campaigns found
                </TableCell>
              </TableRow>
            ) : (
              data.campaigns.map((c: any) => (
                <TableRow key={c.id}>
                  <TableCell>
                    <Link href={`/referrals/campaigns/${c.id}`} className="font-medium text-[#0D2A68] hover:underline">
                      {c.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {new Date(c.startDate).toLocaleDateString()}
                    {c.endDate ? ` – ${new Date(c.endDate).toLocaleDateString()}` : ' – Ongoing'}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusVariant(c.status)}>{c.status}</Badge>
                  </TableCell>
                  <TableCell>
                    <Link href={`/referrals/campaigns/${c.id}`} className="text-sm text-[#0D2A68] hover:underline">
                      View
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {data && (
          <div className="mt-4">
            <Pagination
              currentPage={data.page}
              totalPages={data.totalPages}
              onPageChange={setPage}
              totalItems={data.total}
              itemsPerPage={data.limit}
              itemName="campaigns"
            />
          </div>
        )}
      </Card>
    </div>
  );
}
