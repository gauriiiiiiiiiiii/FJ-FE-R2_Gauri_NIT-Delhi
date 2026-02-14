'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import dynamic from 'next/dynamic';
import {
  MapPin,
  Navigation,
  Car,
  Crown,
  Truck,
  Clock,
  Route,
  DollarSign,
  CheckCircle,
  XCircle,
  Search,
} from 'lucide-react';
import type { Location, RideType, FareEstimate } from '@/types';
import { useRideStore } from '@/store/rideStore';
import { useNotificationStore } from '@/store/notificationStore';
import { formatCurrency } from '@/lib/utils';
import { popularLocations } from '@/data/mockData';
import toast from 'react-hot-toast';

const MapView = dynamic(() => import('@/components/booking/MapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-[400px] rounded-2xl bg-olive-100 dark:bg-olive-950 animate-pulse flex items-center justify-center">
      <span className="text-olive-500 text-sm">Loading map...</span>
    </div>
  ),
});

const rideTypes: { type: RideType; label: string; icon: typeof Car; desc: string }[] = [
  { type: 'economy', label: 'Economy', icon: Car, desc: 'Affordable everyday rides' },
  { type: 'premium', label: 'Premium', icon: Crown, desc: 'Luxury comfortable rides' },
  { type: 'xl', label: 'XL', icon: Truck, desc: 'Extra space for groups' },
];

export default function DashboardPage() {
  const { bookRide, calculateFares, fareEstimates, currentRide, cancelRide, completeRide } = useRideStore();
  const { addNotification } = useNotificationStore();

  const [pickup, setPickup] = useState<Location | null>(null);
  const [destination, setDestination] = useState<Location | null>(null);
  const [selectedType, setSelectedType] = useState<RideType>('economy');
  const [selectMode, setSelectMode] = useState<'pickup' | 'destination' | null>(null);
  const [pickupSearch, setPickupSearch] = useState('');
  const [destSearch, setDestSearch] = useState('');
  const [showEstimates, setShowEstimates] = useState(false);
  const [isBooked, setIsBooked] = useState(false);
  const [driverLocation, setDriverLocation] = useState<Location | null>(null);
  const trackingInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // Simulate real-time driver tracking
  useEffect(() => {
    if (isBooked && currentRide && pickup) {
      // Start driver at a nearby offset and move them toward pickup
      const startLat = pickup.lat + (Math.random() - 0.5) * 0.02;
      const startLng = pickup.lng + (Math.random() - 0.5) * 0.02;
      let currentLat = startLat;
      let currentLng = startLng;
      const steps = 30;
      let step = 0;

      setDriverLocation({ lat: currentLat, lng: currentLng, address: `${currentRide.driver.name}'s location` });

      trackingInterval.current = setInterval(() => {
        step++;
        if (step >= steps) {
          // Driver arrived at pickup
          setDriverLocation({ lat: pickup.lat, lng: pickup.lng, address: 'At pickup' });
          if (trackingInterval.current) clearInterval(trackingInterval.current);
          return;
        }
        // Interpolate toward pickup with slight randomness for realism
        const progress = step / steps;
        currentLat = startLat + (pickup.lat - startLat) * progress + (Math.random() - 0.5) * 0.0005;
        currentLng = startLng + (pickup.lng - startLng) * progress + (Math.random() - 0.5) * 0.0005;
        setDriverLocation({ lat: currentLat, lng: currentLng, address: `${currentRide.driver.name} en route` });
      }, 2000);
    } else {
      setDriverLocation(null);
      if (trackingInterval.current) {
        clearInterval(trackingInterval.current);
        trackingInterval.current = null;
      }
    }

    return () => {
      if (trackingInterval.current) {
        clearInterval(trackingInterval.current);
        trackingInterval.current = null;
      }
    };
  }, [isBooked, currentRide, pickup]);

  const handlePickupSelect = useCallback((loc: Location) => {
    setPickup(loc);
    setPickupSearch(loc.address);
    setSelectMode(null);
    if (destination) {
      calculateFares(loc, destination);
      setShowEstimates(true);
    }
  }, [destination, calculateFares]);

  const handleDestSelect = useCallback((loc: Location) => {
    setDestination(loc);
    setDestSearch(loc.address);
    setSelectMode(null);
    if (pickup) {
      calculateFares(pickup, loc);
      setShowEstimates(true);
    }
  }, [pickup, calculateFares]);

  const selectPopularLocation = (loc: Location, target: 'pickup' | 'destination') => {
    if (target === 'pickup') {
      handlePickupSelect(loc);
    } else {
      handleDestSelect(loc);
    }
  };

  const handleBook = () => {
    if (!pickup || !destination) {
      toast.error('Please select pickup and destination');
      return;
    }
    const ride = bookRide(pickup, destination, selectedType);
    setIsBooked(true);
    toast.success(`Ride booked! Driver ${ride.driver.name} is on the way.`);
    addNotification({
      type: 'success',
      title: 'Ride Confirmed',
      message: `Your ${selectedType} ride has been confirmed. Driver: ${ride.driver.name}`,
    });
  };

  const handleCancel = () => {
    if (currentRide) {
      cancelRide(currentRide.id);
      setIsBooked(false);
      toast('Ride cancelled', { icon: '🚫' });
      addNotification({ type: 'warning', title: 'Ride Cancelled', message: 'Your ride has been cancelled.' });
    }
  };

  const handleComplete = () => {
    if (currentRide) {
      completeRide(currentRide.id);
      setIsBooked(false);
      setPickup(null);
      setDestination(null);
      setPickupSearch('');
      setDestSearch('');
      setShowEstimates(false);
      toast.success('Ride completed! Rate your experience in Feedback.');
      addNotification({ type: 'success', title: 'Ride Completed', message: 'Thanks for riding with us!' });
    }
  };

  const selectedEstimate = fareEstimates.find((f) => f.rideType === selectedType);

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--fg)' }}>Book a Ride</h1>
        <p className="text-sm text-olive-500 mt-1">Set your pickup and destination to get started</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Left Panel: Inputs */}
        <div className="lg:col-span-2 space-y-4">
          {/* Pickup */}
          <div className="card shadow-soft p-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-olive-700 dark:text-olive-300 mb-2">
              <div className="w-3 h-3 rounded-full bg-olive-500" />
              Pickup Location
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={pickupSearch}
                onChange={(e) => setPickupSearch(e.target.value)}
                placeholder="Search or click on map"
                className="input-base flex-1"
              />
              <button
                onClick={() => setSelectMode(selectMode === 'pickup' ? null : 'pickup')}
                className={`p-2.5 rounded-xl transition-colors ${
                  selectMode === 'pickup'
                    ? 'bg-olive-600 text-white'
                    : 'bg-olive-100 dark:bg-olive-900 text-olive-600'
                }`}
              >
                <MapPin className="w-4 h-4" />
              </button>
            </div>
            {/* Quick picks */}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {popularLocations.slice(0, 4).map((loc) => (
                <button
                  key={loc.address}
                  onClick={() => selectPopularLocation(loc, 'pickup')}
                  className="text-xs px-2.5 py-1 rounded-full bg-olive-50 dark:bg-olive-950 text-olive-600 dark:text-olive-400 hover:bg-olive-100 dark:hover:bg-olive-900 transition-colors"
                >
                  {loc.address.split(',')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Destination */}
          <div className="card shadow-soft p-4">
            <label className="flex items-center gap-2 text-sm font-semibold text-olive-700 dark:text-olive-300 mb-2">
              <div className="w-3 h-3 rounded-full bg-red-500" />
              Destination
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={destSearch}
                onChange={(e) => setDestSearch(e.target.value)}
                placeholder="Search or click on map"
                className="input-base flex-1"
              />
              <button
                onClick={() => setSelectMode(selectMode === 'destination' ? null : 'destination')}
                className={`p-2.5 rounded-xl transition-colors ${
                  selectMode === 'destination'
                    ? 'bg-red-500 text-white'
                    : 'bg-olive-100 dark:bg-olive-900 text-olive-600'
                }`}
              >
                <Navigation className="w-4 h-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {popularLocations.slice(4).map((loc) => (
                <button
                  key={loc.address}
                  onClick={() => selectPopularLocation(loc, 'destination')}
                  className="text-xs px-2.5 py-1 rounded-full bg-olive-50 dark:bg-olive-950 text-olive-600 dark:text-olive-400 hover:bg-olive-100 dark:hover:bg-olive-900 transition-colors"
                >
                  {loc.address.split(',')[0]}
                </button>
              ))}
            </div>
          </div>

          {/* Ride Type Selector */}
          <div className="card shadow-soft p-4">
            <label className="text-sm font-semibold text-olive-700 dark:text-olive-300 mb-3 block">
              Choose Ride Type
            </label>
            <div className="space-y-2">
              {rideTypes.map(({ type, label, icon: Icon, desc }) => {
                const est = fareEstimates.find((f) => f.rideType === type);
                return (
                  <button
                    key={type}
                    onClick={() => setSelectedType(type)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                      selectedType === type
                        ? 'border-olive-500 bg-olive-50 dark:bg-olive-950 shadow-soft'
                        : 'border-transparent hover:bg-olive-50 dark:hover:bg-olive-950'
                    }`}
                    style={{ borderColor: selectedType === type ? '#6d7c48' : 'var(--card-border)' }}
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      selectedType === type
                        ? 'bg-olive-600 text-white'
                        : 'bg-olive-100 dark:bg-olive-900 text-olive-600'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold text-sm" style={{ color: 'var(--fg)' }}>{label}</p>
                      <p className="text-xs text-olive-500">{desc}</p>
                    </div>
                    {est && (
                      <span className="font-bold text-olive-700 dark:text-olive-300">
                        {formatCurrency(est.total)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fare Estimate */}
          {showEstimates && selectedEstimate && (
            <div className="card shadow-soft p-4 animate-slide-up">
              <h3 className="text-sm font-semibold text-olive-700 dark:text-olive-300 mb-3">Fare Breakdown</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-olive-500">Base fare</span><span style={{ color: 'var(--fg)' }}>{formatCurrency(selectedEstimate.baseFare)}</span></div>
                <div className="flex justify-between"><span className="text-olive-500">Distance ({selectedEstimate.estimatedDistance} km)</span><span style={{ color: 'var(--fg)' }}>{formatCurrency(selectedEstimate.distanceFare)}</span></div>
                <div className="flex justify-between"><span className="text-olive-500">Time (~{selectedEstimate.estimatedDuration} min)</span><span style={{ color: 'var(--fg)' }}>{formatCurrency(selectedEstimate.timeFare)}</span></div>
                <hr style={{ borderColor: 'var(--card-border)' }} />
                <div className="flex justify-between font-bold text-base">
                  <span style={{ color: 'var(--fg)' }}>Total</span>
                  <span className="text-olive-600">{formatCurrency(selectedEstimate.total)}</span>
                </div>
              </div>
            </div>
          )}

          {/* Book / Active Ride Buttons */}
          {!isBooked ? (
            <button
              onClick={handleBook}
              disabled={!pickup || !destination}
              className="btn-primary w-full py-3.5 text-base flex items-center justify-center gap-2"
            >
              <Search className="w-5 h-5" />
              Book {selectedType.charAt(0).toUpperCase() + selectedType.slice(1)} Ride
            </button>
          ) : (
            <div className="space-y-2">
              {currentRide && (
                <div className="card shadow-soft p-4 animate-slide-up">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-green-500 animate-pulse-dot" />
                    <span className="text-sm font-semibold text-green-600">Ride Active</span>
                  </div>
                  <p className="text-sm" style={{ color: 'var(--fg)' }}>
                    Driver: <strong>{currentRide.driver.name}</strong>
                  </p>
                  <p className="text-xs text-olive-500 mt-1">
                    {currentRide.driver.vehicle.color} {currentRide.driver.vehicle.make} {currentRide.driver.vehicle.model} • {currentRide.driver.vehicle.plate}
                  </p>
                </div>
              )}
              <div className="flex gap-2">
                <button onClick={handleComplete} className="btn-primary flex-1 flex items-center justify-center gap-2 py-3">
                  <CheckCircle className="w-4 h-4" /> Complete
                </button>
                <button onClick={handleCancel} className="btn-danger flex-1 flex items-center justify-center gap-2 py-3">
                  <XCircle className="w-4 h-4" /> Cancel
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Map */}
        <div className="lg:col-span-3">
          <div className="card shadow-soft overflow-hidden" style={{ height: 'calc(100vh - 140px)', minHeight: 500 }}>
            <MapView
              pickup={pickup}
              destination={destination}
              driverLocation={driverLocation}
              onPickupSelect={handlePickupSelect}
              onDestinationSelect={handleDestSelect}
              selectMode={selectMode}
              className="w-full h-full"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
