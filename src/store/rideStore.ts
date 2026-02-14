// ============================================================
// Ride Store — Zustand
// ============================================================
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Ride,
  RideType,
  Location,
  FareEstimate,
  SharedRider,
  Driver,
} from '@/types';
import { generateId, calculateDistance, estimateFare } from '@/lib/utils';
import { mockDrivers, mockRideHistory } from '@/data/mockData';

interface RideStore {
  rides: Ride[];
  currentRide: Ride | null;
  isBooking: boolean;
  fareEstimates: FareEstimate[];
  bookRide: (pickup: Location, destination: Location, rideType: RideType) => Ride;
  cancelRide: (rideId: string) => void;
  completeRide: (rideId: string) => void;
  rateRide: (rideId: string, rating: number, feedback: string) => void;
  calculateFares: (pickup: Location, destination: Location) => FareEstimate[];
  addSharedRider: (rideId: string, rider: SharedRider) => void;
  setCurrentRide: (ride: Ride | null) => void;
}

function randomDriver(): Driver {
  return mockDrivers[Math.floor(Math.random() * mockDrivers.length)];
}

export const useRideStore = create<RideStore>()(
  persist(
    (set, get) => ({
      rides: mockRideHistory,
      currentRide: null,
      isBooking: false,
      fareEstimates: [],

      calculateFares: (pickup: Location, destination: Location): FareEstimate[] => {
        const dist = calculateDistance(
          pickup.lat,
          pickup.lng,
          destination.lat,
          destination.lng
        );
        const types: RideType[] = ['economy', 'premium', 'xl'];
        const estimates = types.map((type) => {
          const fare = estimateFare(dist, type);
          return {
            rideType: type,
            ...fare,
            estimatedDuration: Math.round(dist * 2.5),
            estimatedDistance: dist,
          };
        });
        set({ fareEstimates: estimates });
        return estimates;
      },

      bookRide: (pickup: Location, destination: Location, rideType: RideType): Ride => {
        const dist = calculateDistance(
          pickup.lat,
          pickup.lng,
          destination.lat,
          destination.lng
        );
        const fare = estimateFare(dist, rideType);
        const ride: Ride = {
          id: `ride-${generateId()}`,
          userId: 1,
          pickup,
          destination,
          rideType,
          status: 'confirmed',
          fare: fare.total,
          distance: dist,
          duration: Math.round(dist * 2.5),
          driver: randomDriver(),
          createdAt: new Date().toISOString(),
          isShared: false,
        };
        set((state) => ({
          rides: [ride, ...state.rides],
          currentRide: ride,
          isBooking: false,
        }));
        return ride;
      },

      cancelRide: (rideId: string) => {
        set((state) => ({
          rides: state.rides.map((r) =>
            r.id === rideId ? { ...r, status: 'cancelled' as const } : r
          ),
          currentRide:
            state.currentRide?.id === rideId ? null : state.currentRide,
        }));
      },

      completeRide: (rideId: string) => {
        set((state) => ({
          rides: state.rides.map((r) =>
            r.id === rideId
              ? {
                  ...r,
                  status: 'completed' as const,
                  completedAt: new Date().toISOString(),
                }
              : r
          ),
          currentRide:
            state.currentRide?.id === rideId ? null : state.currentRide,
        }));
      },

      rateRide: (rideId: string, rating: number, feedback: string) => {
        set((state) => ({
          rides: state.rides.map((r) =>
            r.id === rideId ? { ...r, rating, feedback } : r
          ),
        }));
      },

      addSharedRider: (rideId: string, rider: SharedRider) => {
        set((state) => ({
          rides: state.rides.map((r) =>
            r.id === rideId
              ? {
                  ...r,
                  isShared: true,
                  sharedWith: [...(r.sharedWith || []), rider],
                  fare: r.fare / ((r.sharedWith?.length || 0) + 2),
                }
              : r
          ),
        }));
      },

      setCurrentRide: (ride: Ride | null) => set({ currentRide: ride }),
    }),
    {
      name: 'rideshare-rides',
      partialize: (state) => ({
        rides: state.rides,
      }),
    }
  )
);
