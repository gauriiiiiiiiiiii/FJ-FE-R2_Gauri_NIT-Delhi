// ============================================================
// Mock Data — drivers, rides, locations for demo
// ============================================================
import type { Driver, Location, Ride, PaymentMethod, LoyaltyProfile, Reward } from '@/types';

// ---- Popular Locations ----
export const popularLocations: Location[] = [
  { lat: 28.6129, lng: 77.2295, address: 'India Gate, New Delhi' },
  { lat: 28.6315, lng: 77.2167, address: 'Connaught Place, New Delhi' },
  { lat: 28.6562, lng: 77.2410, address: 'Red Fort, Old Delhi' },
  { lat: 28.5535, lng: 77.2588, address: 'Lotus Temple, New Delhi' },
  { lat: 28.5245, lng: 77.1855, address: 'Qutub Minar, New Delhi' },
  { lat: 28.6507, lng: 77.2334, address: 'Chandni Chowk, Old Delhi' },
  { lat: 28.5494, lng: 77.2001, address: 'Hauz Khas Village, New Delhi' },
  { lat: 28.6353, lng: 77.2250, address: 'Karol Bagh, New Delhi' },
];

// ---- Mock Drivers ----
export const mockDrivers: Driver[] = [
  {
    id: 'drv-001',
    name: 'Arjun Sharma',
    phone: '+91-98100-10101',
    avatar: 'https://dummyjson.com/icon/arjuns/128',
    rating: 4.8,
    vehicle: { make: 'Maruti', model: 'Dzire', color: 'Silver', plate: 'DL-01-AB-4521' },
  },
  {
    id: 'drv-002',
    name: 'Sneha Gupta',
    phone: '+91-98100-10102',
    avatar: 'https://dummyjson.com/icon/snehag/128',
    rating: 4.9,
    vehicle: { make: 'Honda', model: 'City', color: 'Black', plate: 'DL-02-CD-7834' },
  },
  {
    id: 'drv-003',
    name: 'Rahul Verma',
    phone: '+91-98100-10103',
    avatar: 'https://dummyjson.com/icon/rahulv/128',
    rating: 4.7,
    vehicle: { make: 'Hyundai', model: 'Verna', color: 'White', plate: 'DL-03-EF-2198' },
  },
  {
    id: 'drv-004',
    name: 'Priya Patel',
    phone: '+91-98100-10104',
    avatar: 'https://dummyjson.com/icon/priyap/128',
    rating: 4.95,
    vehicle: { make: 'Toyota', model: 'Innova Crysta', color: 'Midnight Blue', plate: 'DL-04-GH-6543' },
  },
  {
    id: 'drv-005',
    name: 'Vikram Singh',
    phone: '+91-98100-10105',
    avatar: 'https://dummyjson.com/icon/vikrams/128',
    rating: 4.6,
    vehicle: { make: 'Mahindra', model: 'XUV700', color: 'Green', plate: 'DL-05-JK-3876' },
  },
];

// ---- Mock Rides (History) ----
export const mockRideHistory: Ride[] = [
  {
    id: 'ride-001',
    userId: 1,
    pickup: { lat: 28.6129, lng: 77.2295, address: 'India Gate, New Delhi' },
    destination: { lat: 28.6315, lng: 77.2167, address: 'Connaught Place, New Delhi' },
    rideType: 'economy',
    status: 'completed',
    fare: 150,
    distance: 4.2,
    duration: 15,
    driver: mockDrivers[0],
    createdAt: '2026-02-10T08:30:00Z',
    completedAt: '2026-02-10T08:45:00Z',
    rating: 5,
    feedback: 'Excellent ride, very smooth!',
    isShared: false,
  },
  {
    id: 'ride-002',
    userId: 1,
    pickup: { lat: 28.5535, lng: 77.2588, address: 'Lotus Temple, New Delhi' },
    destination: { lat: 28.6562, lng: 77.2410, address: 'Red Fort, Old Delhi' },
    rideType: 'premium',
    status: 'completed',
    fare: 480,
    distance: 7.8,
    duration: 25,
    driver: mockDrivers[1],
    createdAt: '2026-02-08T14:00:00Z',
    completedAt: '2026-02-08T14:25:00Z',
    rating: 4,
    feedback: 'Good overall, slightly late.',
    isShared: false,
  },
  {
    id: 'ride-003',
    userId: 1,
    pickup: { lat: 28.6507, lng: 77.2334, address: 'Chandni Chowk, Old Delhi' },
    destination: { lat: 28.5494, lng: 77.2001, address: 'Hauz Khas Village, New Delhi' },
    rideType: 'xl',
    status: 'completed',
    fare: 350,
    distance: 3.5,
    duration: 12,
    driver: mockDrivers[2],
    createdAt: '2026-02-05T19:15:00Z',
    completedAt: '2026-02-05T19:27:00Z',
    isShared: true,
    sharedWith: [
      { id: 'sr-001', name: 'Aman K.', pickup: { lat: 28.6353, lng: 77.2250, address: 'Karol Bagh, New Delhi' }, fareShare: 175 },
    ],
  },
  {
    id: 'ride-004',
    userId: 1,
    pickup: { lat: 28.6353, lng: 77.2250, address: 'Karol Bagh, New Delhi' },
    destination: { lat: 28.5245, lng: 77.1855, address: 'Qutub Minar, New Delhi' },
    rideType: 'economy',
    status: 'completed',
    fare: 520,
    distance: 12.4,
    duration: 38,
    driver: mockDrivers[3],
    createdAt: '2026-01-28T10:00:00Z',
    completedAt: '2026-01-28T10:38:00Z',
    rating: 5,
    feedback: 'Amazing driver, very professional!',
    isShared: false,
  },
  {
    id: 'ride-005',
    userId: 1,
    pickup: { lat: 28.6315, lng: 77.2167, address: 'Connaught Place, New Delhi' },
    destination: { lat: 28.6129, lng: 77.2295, address: 'India Gate, New Delhi' },
    rideType: 'premium',
    status: 'cancelled',
    fare: 0,
    distance: 4.2,
    duration: 0,
    driver: mockDrivers[4],
    createdAt: '2026-01-22T16:45:00Z',
    isShared: false,
  },
];

// ---- Mock Payment Methods ----
export const mockPaymentMethods: PaymentMethod[] = [
  {
    id: 'pm-001',
    type: 'card',
    last4: '4242',
    brand: 'Visa',
    expiryMonth: 12,
    expiryYear: 2027,
    isDefault: true,
  },
  {
    id: 'pm-002',
    type: 'card',
    last4: '5555',
    brand: 'Mastercard',
    expiryMonth: 6,
    expiryYear: 2028,
    isDefault: false,
  },
];

// ---- Mock Loyalty ----
export const mockLoyalty: LoyaltyProfile = {
  userId: 1,
  points: 2450,
  tier: 'silver',
  totalRides: 47,
  totalSpent: 52400,
  rewards: [
    {
      id: 'rwd-001',
      name: '10% Off Next Ride',
      description: 'Get 10% discount on your next ride.',
      pointsCost: 500,
      discountPercent: 10,
      isRedeemed: false,
      expiresAt: '2026-03-31T23:59:59Z',
    },
    {
      id: 'rwd-002',
      name: '20% Off Premium',
      description: 'Get 20% discount on a premium ride.',
      pointsCost: 1000,
      discountPercent: 20,
      isRedeemed: false,
      expiresAt: '2026-04-15T23:59:59Z',
    },
    {
      id: 'rwd-003',
      name: 'Free Economy Ride',
      description: 'One free economy ride up to ₹500.',
      pointsCost: 2000,
      discountPercent: 100,
      isRedeemed: true,
      expiresAt: '2026-02-28T23:59:59Z',
    },
  ] as Reward[],
};
