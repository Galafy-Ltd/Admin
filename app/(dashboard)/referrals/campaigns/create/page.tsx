'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Toggle } from '@/components/ui/Toggle';
import { referralsApi, type CreateCampaignPayload } from '@/lib/api/referrals';

const STEPS = ['Campaign Information', 'Qualification Criteria', 'Points & Rewards', 'Notifications'];

export default function CreateCampaignPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [requireKyc, setRequireKyc] = useState(false);
  const [minKycTier, setMinKycTier] = useState('Tier_1');
  const [requireMinDeposit, setRequireMinDeposit] = useState(false);
  const [minDepositAmount, setMinDepositAmount] = useState('');

  const [rewardType, setRewardType] = useState<'POINTS' | 'NAIRA'>('POINTS');
  const [referrerReward, setReferrerReward] = useState('');
  const [refereeReward, setRefereeReward] = useState('');
  const [rewardCap, setRewardCap] = useState('');

  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyPush, setNotifyPush] = useState(true);

  const { data: rateData } = useQuery({
    queryKey: ['referral-points-rate'],
    queryFn: () => referralsApi.getPointsRate(),
  });

  const payload = useMemo((): CreateCampaignPayload => {
    return {
      name,
      description: description || undefined,
      startDate: startDate ? new Date(startDate).toISOString() : new Date().toISOString(),
      endDate: endDate ? new Date(endDate).toISOString() : undefined,
      rewardType,
      referrerReward: Number(referrerReward) || 0,
      refereeReward: refereeReward ? Number(refereeReward) : undefined,
      rewardCap: rewardCap ? Number(rewardCap) : undefined,
      requireKyc,
      minKycTier: requireKyc ? minKycTier : undefined,
      requireMinDeposit,
      minDepositAmount: requireMinDeposit ? Number(minDepositAmount) : undefined,
      notifyEmail,
      notifyPush,
    };
  }, [
    name,
    description,
    startDate,
    endDate,
    rewardType,
    referrerReward,
    refereeReward,
    rewardCap,
    requireKyc,
    minKycTier,
    requireMinDeposit,
    minDepositAmount,
    notifyEmail,
    notifyPush,
  ]);

  const createMutation = useMutation({
    mutationFn: (asDraft: boolean) => referralsApi.createCampaign({ ...payload, asDraft }),
    onSuccess: (campaign) => {
      router.push(`/referrals/campaigns/${campaign.id}`);
    },
    onError: (err: any) => {
      setError(err?.response?.data?.message || err?.message || 'Failed to create campaign');
    },
  });

  const validateStep = () => {
    setError(null);
    if (step === 1) {
      if (!name.trim()) {
        setError('Campaign name is required');
        return false;
      }
      if (!startDate) {
        setError('Start date is required');
        return false;
      }
    }
    if (step === 2) {
      if (requireMinDeposit && (!minDepositAmount || Number(minDepositAmount) <= 0)) {
        setError('Enter a valid minimum deposit amount');
        return false;
      }
    }
    if (step === 3) {
      if (!referrerReward || Number(referrerReward) < 0) {
        setError('Referrer reward is required');
        return false;
      }
    }
    return true;
  };

  const continueStep = () => {
    if (!validateStep()) return;
    if (step < 4) setStep(step + 1);
  };

  return (
    <div className="p-8 space-y-6 max-w-4xl">
      <p className="text-sm text-gray-500">
        <Link href="/referrals" className="hover:underline">
          Referrals
        </Link>{' '}
        &gt;{' '}
        <Link href="/referrals/campaigns" className="hover:underline">
          Campaigns
        </Link>{' '}
        &gt; Create Campaign
      </p>

      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Create Referral Campaign</h1>
          <p className="text-gray-500 mt-1">
            Configure details, criteria, and rewards for a new referral campaign.
          </p>
        </div>
        <Link href="/referrals/campaigns" className="text-sm text-[#0D2A68] hover:underline flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Back to Campaigns
        </Link>
      </div>

      <div>
        <p className="text-sm text-gray-600 mb-2">
          Step {step} of 4
        </p>
        <div className="flex gap-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className={`h-2 flex-1 rounded-full ${n <= step ? 'bg-[#0D2A68]' : 'bg-gray-200'}`}
            />
          ))}
        </div>
      </div>

      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-full bg-[#0D2A68] text-white flex items-center justify-center text-sm font-semibold">
            {step}
          </div>
          <div>
            <h2 className="text-lg font-semibold">{STEPS[step - 1]}</h2>
            <p className="text-sm text-gray-500">
              {step === 1 && 'Basic details and scheduling for this campaign.'}
              {step === 2 && 'What actions must the referred user take for the referrer to earn rewards?'}
              {step === 3 && 'Configure the reward value distributed upon successful referral.'}
              {step === 4 && 'Setup automated alerts related to this campaign.'}
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <Input
              label="Campaign Name *"
              placeholder="e.g. Summer 2024 Referral Drive"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                className="w-full border border-gray-300 rounded-lg px-3 py-2 min-h-[100px] focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Describe the purpose of this campaign..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Start Date *"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
              />
              <Input
                label="End Date"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                helperText="Leave blank for an ongoing campaign."
              />
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <Toggle
                label="Account Verification"
                description="Referred user must complete KYC verification."
                checked={requireKyc}
                onChange={(e) => setRequireKyc(e.target.checked)}
              />
              {requireKyc && (
                <div className="mt-4">
                  <Select
                    label="Select Tier Account Level"
                    value={minKycTier}
                    onChange={(e) => setMinKycTier(e.target.value)}
                    options={[
                      { value: 'Tier_1', label: 'Tier 1' },
                      { value: 'Tier_2', label: 'Tier 2' },
                      { value: 'Tier_3', label: 'Tier 3' },
                    ]}
                  />
                </div>
              )}
            </div>
            <div className="border rounded-lg p-4">
              <Toggle
                label="Minimum Deposit"
                description="Referred user must fund their wallet with a minimum amount."
                checked={requireMinDeposit}
                onChange={(e) => setRequireMinDeposit(e.target.checked)}
              />
              {requireMinDeposit && (
                <div className="mt-4">
                  <Input
                    label="Enter Minimum Deposit"
                    placeholder="e.g 150000"
                    value={minDepositAmount}
                    onChange={(e) => setMinDepositAmount(e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRewardType('POINTS')}
                className={`text-left border rounded-lg p-4 ${
                  rewardType === 'POINTS' ? 'border-[#0D2A68] bg-blue-50' : 'border-gray-200'
                }`}
              >
                <p className="font-semibold">Points (P)</p>
                <p className="text-sm text-gray-500 mt-1">
                  Reward users with loyalty points (all points convertible at redeem point).
                </p>
              </button>
              <button
                type="button"
                onClick={() => setRewardType('NAIRA')}
                className={`text-left border rounded-lg p-4 ${
                  rewardType === 'NAIRA' ? 'border-[#0D2A68] bg-blue-50' : 'border-gray-200'
                }`}
              >
                <p className="font-semibold">Naira (N)</p>
                <p className="text-sm text-gray-500 mt-1">
                  Reward users with direct naira amount redeemable.
                </p>
              </button>
            </div>
            <div className="rounded-lg bg-blue-50 border border-blue-100 p-3 text-sm text-blue-900">
              Points Conversion Rate: 1 Point = ₦{rateData?.pointsToNaira ?? 10}
            </div>
            <Input
              label="Referrer Reward Amount/Point *"
              placeholder="e.g 100"
              value={referrerReward}
              onChange={(e) => setReferrerReward(e.target.value)}
            />
            <Input
              label="Referee Reward Amount/Point"
              placeholder="e.g 100"
              value={refereeReward}
              onChange={(e) => setRefereeReward(e.target.value)}
              helperText="Optional reward for the invited user."
            />
            <Input
              label="Reward Cap (Total Campaign Budget)"
              placeholder="e.g., 500000"
              value={rewardCap}
              onChange={(e) => setRewardCap(e.target.value)}
              helperText="Leave blank for unlimited budget."
            />
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <div className="border rounded-lg p-4">
              <Toggle
                label="Successful Referral Email"
                description="Send an email to the referrer & referee when they earn a reward."
                checked={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.checked)}
              />
            </div>
            <div className="border rounded-lg p-4">
              <Toggle
                label="Push Notifications"
                description="Send an in-app push notification for status updates."
                checked={notifyPush}
                onChange={(e) => setNotifyPush(e.target.checked)}
              />
            </div>
          </div>
        )}

        <div className="flex justify-end gap-3 mt-8 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => createMutation.mutate(true)}
            disabled={createMutation.isPending || !name.trim()}
          >
            Save as Draft
          </Button>
          {step < 4 ? (
            <Button onClick={continueStep}>Continue</Button>
          ) : (
            <Button
              onClick={() => {
                if (!validateStep()) return;
                createMutation.mutate(false);
              }}
              isLoading={createMutation.isPending}
            >
              Create Campaign
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
