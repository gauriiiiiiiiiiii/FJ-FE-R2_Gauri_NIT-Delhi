'use client';

import { useState } from 'react';
import { History, MapPin, Navigation, Star, Car, Crown, Truck, Filter, Search } from 'lucide-react';
import { useRideStore } from '@/store/rideStore';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { RideStatus, RideType } from '@/types';

const statusColors: Record<RideStatus, string> = {
  searching: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  confirmed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  'in-progress': 'bg-olive-100 text-olive-700 dark:bg-olive-900 dark:text-olive-400',
  completed: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
};

const typeIcons: Record<RideType, typeof Car> = {
  economy: Car,
  premium: Crown,
  xl: Truck,
};

export default function HistoryPage() {
  const { rides } = useRideStore();
  const [filter, setFilter] = useState<RideStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredRides = rides.filter((r) => {
    const matchesFilter = filter === 'all' || r.status === filter;
    const matchesSearch =
      searchQuery === '' ||
      r.pickup.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.destination.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.driver.name.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
          <History className="w-6 h-6 text-olive-600" />
          Ride History
        </h1>
        <p className="text-sm text-olive-500 mt-1">View all your past rides and details</p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-olive-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by location or driver..."
            className="input-base pl-10"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-olive-500" />
          {(['all', 'completed', 'cancelled', 'in-progress'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === status
                  ? 'bg-olive-600 text-white'
                  : 'bg-olive-50 dark:bg-olive-950 text-olive-600 dark:text-olive-400 hover:bg-olive-100 dark:hover:bg-olive-900'
              }`}
            >
              {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Rides', value: rides.length, color: 'text-olive-600' },
          { label: 'Completed', value: rides.filter(r => r.status === 'completed').length, color: 'text-green-600' },
          { label: 'Total Spent', value: formatCurrency(rides.reduce((sum, r) => sum + r.fare, 0)), color: 'text-olive-700' },
          { label: 'Avg Rating', value: (rides.filter(r => r.rating).reduce((sum, r) => sum + (r.rating || 0), 0) / (rides.filter(r => r.rating).length || 1)).toFixed(1), color: 'text-yellow-600' },
        ].map((stat) => (
          <div key={stat.label} className="card shadow-soft p-4 text-center">
            <p className="text-xs text-olive-500 mb-1">{stat.label}</p>
            <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Rides List */}
      <div className="space-y-3">
        {filteredRides.length === 0 ? (
          <div className="card shadow-soft p-12 text-center">
            <History className="w-12 h-12 text-olive-300 mx-auto mb-3" />
            <p className="text-olive-500">No rides found</p>
          </div>
        ) : (
          filteredRides.map((ride) => {
            const TypeIcon = typeIcons[ride.rideType];
            return (
              <div key={ride.id} className="card shadow-soft p-4 hover:shadow-soft-lg transition-shadow">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl bg-olive-100 dark:bg-olive-900 flex items-center justify-center flex-shrink-0">
                    <TypeIcon className="w-6 h-6 text-olive-600" />
                  </div>

                  {/* Route Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[ride.status]}`}>
                        {ride.status}
                      </span>
                      <span className="text-xs text-olive-400 capitalize">{ride.rideType}</span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm flex items-center gap-1.5 truncate" style={{ color: 'var(--fg)' }}>
                        <MapPin className="w-3.5 h-3.5 text-olive-500 flex-shrink-0" />
                        {ride.pickup.address}
                      </p>
                      <p className="text-sm flex items-center gap-1.5 truncate" style={{ color: 'var(--fg)' }}>
                        <Navigation className="w-3.5 h-3.5 text-red-500 flex-shrink-0" />
                        {ride.destination.address}
                      </p>
                    </div>
                  </div>

                  {/* Driver */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <div className="w-8 h-8 rounded-full bg-olive-200 dark:bg-olive-800 flex items-center justify-center overflow-hidden">
                      <img src={ride.driver.avatar} alt={ride.driver.name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <p className="text-xs font-medium" style={{ color: 'var(--fg)' }}>{ride.driver.name}</p>
                      <div className="flex items-center gap-0.5">
                        <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                        <span className="text-xs text-olive-500">{ride.driver.rating}</span>
                      </div>
                    </div>
                  </div>

                  {/* Fare & Date */}
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-olive-700 dark:text-olive-300">{formatCurrency(ride.fare)}</p>
                    <p className="text-xs text-olive-400">{formatDate(ride.createdAt)}</p>
                    {ride.rating && (
                      <div className="flex items-center gap-0.5 justify-end mt-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3 h-3 ${i < ride.rating! ? 'text-yellow-500 fill-yellow-500' : 'text-olive-200'}`} />
                        ))}
                      </div>
                    )}
                    {ride.isShared && (
                      <span className="text-xs text-blue-500 font-medium">Shared</span>
                    )}
                  </div>
                </div>

                {ride.feedback && (
                  <div className="mt-3 pt-3 border-t text-sm text-olive-500 italic" style={{ borderColor: 'var(--card-border)' }}>
                    &ldquo;{ride.feedback}&rdquo;
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
