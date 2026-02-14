'use client';

import { useState } from 'react';
import { Users, UserPlus, DollarSign, MapPin, X, Share2 } from 'lucide-react';
import { useRideStore } from '@/store/rideStore';
import { useNotificationStore } from '@/store/notificationStore';
import { formatCurrency, generateId } from '@/lib/utils';
import { popularLocations } from '@/data/mockData';
import type { SharedRider } from '@/types';
import toast from 'react-hot-toast';

export default function RideSharePage() {
  const { rides, addSharedRider } = useRideStore();
  const { addNotification } = useNotificationStore();
  const [selectedRideId, setSelectedRideId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [riderName, setRiderName] = useState('');
  const [riderPickup, setRiderPickup] = useState('');

  const activeRides = rides.filter((r) => r.status === 'confirmed' || r.status === 'in-progress');
  const sharedRides = rides.filter((r) => r.isShared);

  const handleAddRider = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRideId) return;

    const ride = rides.find((r) => r.id === selectedRideId);
    if (!ride) return;

    const loc = popularLocations[Math.floor(Math.random() * popularLocations.length)];
    const rider: SharedRider = {
      id: generateId(),
      name: riderName,
      pickup: { ...loc, address: riderPickup || loc.address },
      fareShare: ride.fare / ((ride.sharedWith?.length || 0) + 2),
    };

    addSharedRider(selectedRideId, rider);
    toast.success(`${riderName} added to shared ride!`);
    addNotification({
      type: 'info',
      title: 'Rider Added',
      message: `${riderName} is now sharing your ride. Fare split updated.`,
    });
    setRiderName('');
    setRiderPickup('');
    setShowForm(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2" style={{ color: 'var(--fg)' }}>
          <Users className="w-6 h-6 text-olive-600" />
          Ride Sharing
        </h1>
        <p className="text-sm text-olive-500 mt-1">Share rides with others and split the fare</p>
      </div>

      {/* How it works */}
      <div className="card shadow-soft p-4 bg-olive-50 dark:bg-olive-950">
        <h3 className="text-sm font-semibold text-olive-700 dark:text-olive-300 mb-2">How Ride Sharing Works</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { step: '1', title: 'Book a Ride', desc: 'Book your ride as usual from the dashboard' },
            { step: '2', title: 'Add Riders', desc: 'Invite others to share the ride with you' },
            { step: '3', title: 'Split Fare', desc: 'Fare is automatically split between all riders' },
          ].map((item) => (
            <div key={item.step} className="flex items-start gap-2">
              <div className="w-6 h-6 rounded-full bg-olive-600 text-white text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                {item.step}
              </div>
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--fg)' }}>{item.title}</p>
                <p className="text-xs text-olive-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Active Rides */}
      <div>
        <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--fg)' }}>Active Rides</h3>
        {activeRides.length === 0 ? (
          <div className="card shadow-soft p-8 text-center">
            <Share2 className="w-10 h-10 text-olive-300 mx-auto mb-2" />
            <p className="text-olive-500 text-sm">No active rides. Book a ride first to enable sharing.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeRides.map((ride) => (
              <div key={ride.id} className="card shadow-soft p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="text-sm" style={{ color: 'var(--fg)' }}>
                      <MapPin className="w-3.5 h-3.5 inline text-olive-500 mr-1" />
                      {ride.pickup.address} → {ride.destination.address}
                    </p>
                    <p className="text-xs text-olive-500 mt-1">
                      Fare: {formatCurrency(ride.fare)} • {ride.sharedWith?.length || 0} shared riders
                    </p>
                  </div>
                  <button
                    onClick={() => { setSelectedRideId(ride.id); setShowForm(true); }}
                    className="btn-primary flex items-center gap-2 text-sm"
                  >
                    <UserPlus className="w-4 h-4" /> Add Rider
                  </button>
                </div>

                {/* Shared riders */}
                {ride.sharedWith && ride.sharedWith.length > 0 && (
                  <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--card-border)' }}>
                    {ride.sharedWith.map((rider) => (
                      <div key={rider.id} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-olive-200 dark:bg-olive-800 flex items-center justify-center text-xs font-bold text-olive-700 dark:text-olive-300">
                            {rider.name.charAt(0)}
                          </div>
                          <span style={{ color: 'var(--fg)' }}>{rider.name}</span>
                        </div>
                        <span className="text-olive-500">{formatCurrency(rider.fareShare)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Rider Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="card shadow-soft-lg p-6 w-full max-w-md animate-slide-up">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>Add Shared Rider</h3>
              <button onClick={() => setShowForm(false)} className="p-1 rounded-lg hover:bg-olive-100 dark:hover:bg-olive-900">
                <X className="w-5 h-5 text-olive-500" />
              </button>
            </div>
            <form onSubmit={handleAddRider} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">Rider Name</label>
                <input value={riderName} onChange={(e) => setRiderName(e.target.value)} className="input-base" placeholder="Enter name" required />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5 text-olive-700 dark:text-olive-300">Pickup Location</label>
                <input value={riderPickup} onChange={(e) => setRiderPickup(e.target.value)} className="input-base" placeholder="Their pickup point" required />
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex items-center gap-2">
                  <UserPlus className="w-4 h-4" /> Add Rider
                </button>
                <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Past Shared Rides */}
      {sharedRides.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold mb-3" style={{ color: 'var(--fg)' }}>Past Shared Rides</h3>
          <div className="space-y-3">
            {sharedRides.filter(r => r.status === 'completed').map((ride) => (
              <div key={ride.id} className="card shadow-soft p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm" style={{ color: 'var(--fg)' }}>
                      {ride.pickup.address} → {ride.destination.address}
                    </p>
                    <p className="text-xs text-olive-500 mt-1">
                      Shared with {ride.sharedWith?.length || 0} rider(s) • Your share: {formatCurrency(ride.fare)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-olive-600">
                    <DollarSign className="w-4 h-4" />
                    <span className="font-bold">{formatCurrency(ride.fare)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
