import { describe, it, expect, beforeEach } from 'vitest';
import { useRideStore } from '@/store/rideStore';

// ============================================================
// Integration Tests for Ride Store (Zustand)
// ============================================================

describe('rideStore', () => {
  beforeEach(() => {
    // Reset the store between tests
    const store = useRideStore.getState();
    store.rides.forEach((r) => {
      if (r.status !== 'completed' && r.status !== 'cancelled') {
        store.cancelRide(r.id);
      }
    });
  });

  it('initial state has empty rides or pre-existing mock data', () => {
    const { rides } = useRideStore.getState();
    expect(Array.isArray(rides)).toBe(true);
  });

  it('bookRide creates a ride with correct structure', () => {
    const pickup = { lat: 28.6129, lng: 77.2295, address: 'India Gate' };
    const dest = { lat: 28.6562, lng: 77.2410, address: 'Red Fort' };
    const ride = useRideStore.getState().bookRide(pickup, dest, 'economy');

    expect(ride).toBeDefined();
    expect(ride.pickup.address).toBe('India Gate');
    expect(ride.destination.address).toBe('Red Fort');
    expect(ride.rideType).toBe('economy');
    expect(ride.status).toBe('confirmed');
    expect(ride.driver).toBeDefined();
    expect(ride.driver.name).toBeTruthy();
  });

  it('cancelRide changes status to cancelled', () => {
    const pickup = { lat: 28.6129, lng: 77.2295, address: 'India Gate' };
    const dest = { lat: 28.6562, lng: 77.2410, address: 'Red Fort' };
    const ride = useRideStore.getState().bookRide(pickup, dest, 'premium');

    useRideStore.getState().cancelRide(ride.id);
    const updated = useRideStore.getState().rides.find((r) => r.id === ride.id);
    expect(updated?.status).toBe('cancelled');
  });

  it('completeRide changes status to completed', () => {
    const pickup = { lat: 28.6129, lng: 77.2295, address: 'India Gate' };
    const dest = { lat: 28.6562, lng: 77.2410, address: 'Red Fort' };
    const ride = useRideStore.getState().bookRide(pickup, dest, 'xl');

    useRideStore.getState().completeRide(ride.id);
    const updated = useRideStore.getState().rides.find((r) => r.id === ride.id);
    expect(updated?.status).toBe('completed');
  });

  it('rateRide adds a rating', () => {
    const pickup = { lat: 28.6129, lng: 77.2295, address: 'India Gate' };
    const dest = { lat: 28.6562, lng: 77.2410, address: 'Red Fort' };
    const ride = useRideStore.getState().bookRide(pickup, dest, 'economy');
    useRideStore.getState().completeRide(ride.id);
    useRideStore.getState().rateRide(ride.id, 5, 'Great ride!');

    const updated = useRideStore.getState().rides.find((r) => r.id === ride.id);
    expect(updated?.rating).toBe(5);
    expect(updated?.feedback).toBe('Great ride!');
  });

  it('calculateFares returns estimates for all ride types', () => {
    const pickup = { lat: 28.6129, lng: 77.2295, address: 'India Gate' };
    const dest = { lat: 28.6562, lng: 77.2410, address: 'Red Fort' };
    useRideStore.getState().calculateFares(pickup, dest);

    const { fareEstimates } = useRideStore.getState();
    expect(fareEstimates.length).toBe(3);
    expect(fareEstimates.map((f) => f.rideType)).toEqual(
      expect.arrayContaining(['economy', 'premium', 'xl'])
    );
    fareEstimates.forEach((est) => {
      expect(est.total).toBeGreaterThan(0);
    });
  });

  it('currentRide is set when a ride is booked', () => {
    const pickup = { lat: 28.6129, lng: 77.2295, address: 'India Gate' };
    const dest = { lat: 28.6562, lng: 77.2410, address: 'Red Fort' };
    useRideStore.getState().bookRide(pickup, dest, 'economy');

    const { currentRide } = useRideStore.getState();
    expect(currentRide).toBeDefined();
    expect(currentRide?.status).toBe('confirmed');
  });

  it('currentRide is cleared after completion', () => {
    const pickup = { lat: 28.6129, lng: 77.2295, address: 'India Gate' };
    const dest = { lat: 28.6562, lng: 77.2410, address: 'Red Fort' };
    const ride = useRideStore.getState().bookRide(pickup, dest, 'economy');
    useRideStore.getState().completeRide(ride.id);

    const { currentRide } = useRideStore.getState();
    expect(currentRide).toBeNull();
  });
});
