'use client';

import { useState } from 'react';
import { Trophy, Gift, Zap, TrendingUp, Star, Check, Lock } from 'lucide-react';
import { mockLoyalty } from '@/data/mockData';
import { useNotificationStore } from '@/store/notificationStore';
import { formatCurrency } from '@/lib/utils';
import toast from 'react-hot-toast';

const tierConfig = {
  bronze: { color: 'text-orange-700', bg: 'bg-orange-100 dark:bg-orange-900/30', min: 0, next: 'Silver', nextPoints: 1000 },
  silver: { color: 'text-gray-500', bg: 'bg-gray-100 dark:bg-gray-900/30', min: 1000, next: 'Gold', nextPoints: 5000 },
  gold: { color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-900/30', min: 5000, next: 'Platinum', nextPoints: 10000 },
  platinum: { color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-900/30', min: 10000, next: null, nextPoints: 10000 },
};

export default function LoyaltyPage() {
  const [loyalty, setLoyalty] = useState(mockLoyalty);
  const { addNotification } = useNotificationStore();
  const tierInfo = tierConfig[loyalty.tier];
  const progress = tierInfo.next
    ? ((loyalty.points - tierInfo.min) / (tierInfo.nextPoints - tierInfo.min)) * 100
    : 100;

  const handleRedeem = (rewardId: string) => {
    const reward = loyalty.rewards.find((r) => r.id === rewardId);
    if (!reward || reward.isRedeemed || reward.pointsCost > loyalty.points) return;

    setLoyalty({
      ...loyalty,
      points: loyalty.points - reward.pointsCost,
      rewards: loyalty.rewards.map((r) =>
        r.id === rewardId ? { ...r, isRedeemed: true } : r
      ),
    });
    toast.success(`Reward "${reward.name}" redeemed!`);
    addNotification({ type: 'success', title: 'Reward Redeemed', message: `You redeemed: ${reward.name}` });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
          <Trophy className="w-6 h-6 text-olive-600" />
          Loyalty Program
        </h1>
        <p className="text-sm text-olive-500 mt-1">Earn points, unlock rewards, and save on rides</p>
      </div>

      {/* Points & Tier */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="card shadow-soft p-6 md:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-sm text-olive-500">Your Points</p>
              <p className="text-3xl font-bold text-olive-700 dark:text-olive-300">{loyalty.points.toLocaleString()}</p>
            </div>
            <div className={`px-4 py-2 rounded-xl ${tierInfo.bg} ${tierInfo.color} font-bold text-lg capitalize`}>
              {loyalty.tier}
            </div>
          </div>

          {/* Progress to next tier */}
          {tierInfo.next && (
            <div>
              <div className="flex justify-between text-xs text-olive-500 mb-1">
                <span>{loyalty.tier} tier</span>
                <span>{tierInfo.next} tier ({tierInfo.nextPoints.toLocaleString()} pts)</span>
              </div>
              <div className="h-3 rounded-full bg-olive-100 dark:bg-olive-900 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-olive-500 to-olive-600 transition-all"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
              <p className="text-xs text-olive-400 mt-1">
                {tierInfo.nextPoints - loyalty.points} points to {tierInfo.next}
              </p>
            </div>
          )}
        </div>

        {/* Quick Stats */}
        <div className="space-y-4">
          <div className="card shadow-soft p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-olive-100 dark:bg-olive-900 flex items-center justify-center">
              <Zap className="w-5 h-5 text-olive-600" />
            </div>
            <div>
              <p className="text-xs text-olive-500">Total Rides</p>
              <p className="font-bold" style={{ color: 'var(--fg)' }}>{loyalty.totalRides}</p>
            </div>
          </div>
          <div className="card shadow-soft p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-olive-100 dark:bg-olive-900 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-olive-600" />
            </div>
            <div>
              <p className="text-xs text-olive-500">Total Spent</p>
              <p className="font-bold" style={{ color: 'var(--fg)' }}>{formatCurrency(loyalty.totalSpent)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* How to earn */}
      <div className="card shadow-soft p-4 bg-olive-50 dark:bg-olive-950">
        <h3 className="text-sm font-semibold text-olive-700 dark:text-olive-300 mb-2">How to Earn Points</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-olive-600" />
            <span className="text-olive-600 dark:text-olive-400">1 point per $1 spent on rides</span>
          </div>
          <div className="flex items-center gap-2">
            <Gift className="w-4 h-4 text-olive-600" />
            <span className="text-olive-600 dark:text-olive-400">50 bonus points for shared rides</span>
          </div>
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-olive-600" />
            <span className="text-olive-600 dark:text-olive-400">100 points for leaving feedback</span>
          </div>
        </div>
      </div>

      {/* Rewards */}
      <div>
        <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--fg)' }}>Available Rewards</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {loyalty.rewards.map((reward) => {
            const canRedeem = !reward.isRedeemed && loyalty.points >= reward.pointsCost;
            return (
              <div key={reward.id} className={`card shadow-soft p-5 ${reward.isRedeemed ? 'opacity-60' : ''}`}>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-olive-100 dark:bg-olive-900 flex items-center justify-center">
                    <Gift className="w-5 h-5 text-olive-600" />
                  </div>
                  {reward.isRedeemed ? (
                    <span className="text-xs bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Check className="w-3 h-3" /> Redeemed
                    </span>
                  ) : loyalty.points < reward.pointsCost ? (
                    <span className="text-xs bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Lock className="w-3 h-3" /> {reward.pointsCost - loyalty.points} pts needed
                    </span>
                  ) : null}
                </div>
                <h4 className="font-semibold text-sm mb-1" style={{ color: 'var(--fg)' }}>{reward.name}</h4>
                <p className="text-xs text-olive-500 mb-3">{reward.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-olive-600">{reward.pointsCost} pts</span>
                  <button
                    onClick={() => handleRedeem(reward.id)}
                    disabled={!canRedeem}
                    className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-colors ${
                      canRedeem
                        ? 'bg-olive-600 text-white hover:bg-olive-700'
                        : 'bg-olive-100 dark:bg-olive-900 text-olive-400 cursor-not-allowed'
                    }`}
                  >
                    {reward.isRedeemed ? 'Redeemed' : 'Redeem'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
