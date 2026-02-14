// ============================================================
// RideShare App - TypeScript Type Definitions
// ============================================================

// ---- User & Auth ----
export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  gender: string;
  image: string;
  phone?: string;
  address?: UserAddress;
}

export interface UserAddress {
  address: string;
  city: string;
  state: string;
  postalCode: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthResponse extends User {
  accessToken: string;
  refreshToken: string;
}

// ---- Rides ----
export type RideType = 'economy' | 'premium' | 'xl';

export type RideStatus =
  | 'searching'
  | 'confirmed'
  | 'in-progress'
  | 'completed'
  | 'cancelled';

export interface Location {
  lat: number;
  lng: number;
  address: string;
}

export interface Ride {
  id: string;
  userId: number;
  pickup: Location;
  destination: Location;
  rideType: RideType;
  status: RideStatus;
  fare: number;
  distance: number; // km
  duration: number; // minutes
  driver: Driver;
  createdAt: string;
  completedAt?: string;
  rating?: number;
  feedback?: string;
  isShared: boolean;
  sharedWith?: SharedRider[];
}

export interface Driver {
  id: string;
  name: string;
  phone: string;
  avatar: string;
  rating: number;
  vehicle: Vehicle;
  location?: Location;
}

export interface Vehicle {
  make: string;
  model: string;
  color: string;
  plate: string;
}

export interface SharedRider {
  id: string;
  name: string;
  pickup: Location;
  fareShare: number;
}

export interface FareEstimate {
  rideType: RideType;
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  surgeFare: number;
  total: number;
  estimatedDuration: number;
  estimatedDistance: number;
}

// ---- Payments ----
export type PaymentMethodType = 'card' | 'upi' | 'wallet';

export interface PaymentMethod {
  id: string;
  type: PaymentMethodType;
  last4: string;
  brand: string;
  expiryMonth: number;
  expiryYear: number;
  isDefault: boolean;
}

export interface Payment {
  id: string;
  rideId: string;
  amount: number;
  currency: string;
  status: 'pending' | 'completed' | 'failed' | 'refunded';
  method: PaymentMethod;
  createdAt: string;
}

// ---- Feedback ----
export interface Feedback {
  id: string;
  rideId: string;
  userId: number;
  driverId: string;
  rating: number;
  comment: string;
  createdAt: string;
}

// ---- Chat ----
export interface ChatMessage {
  id: string;
  rideId: string;
  senderId: string;
  senderName: string;
  senderType: 'user' | 'driver';
  message: string;
  timestamp: string;
}

// ---- Notifications ----
export type NotificationType = 'success' | 'error' | 'info' | 'warning';

export interface AppNotification {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

// ---- Loyalty ----
export interface LoyaltyProfile {
  userId: number;
  points: number;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  totalRides: number;
  totalSpent: number;
  rewards: Reward[];
}

export interface Reward {
  id: string;
  name: string;
  description: string;
  pointsCost: number;
  discountPercent: number;
  isRedeemed: boolean;
  expiresAt: string;
}

// ---- Store Types ----
export interface AuthState {
  user: User | null;
  tokens: AuthTokens | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (credentials: LoginCredentials & { email?: string }) => Promise<void>;
  logout: () => void;
  updateProfile: (data: Partial<User>) => void;
  fetchUser: () => Promise<void>;
}

export interface RideState {
  rides: Ride[];
  currentRide: Ride | null;
  isBooking: boolean;
  fareEstimates: FareEstimate[];
  bookRide: (pickup: Location, destination: Location, rideType: RideType) => void;
  cancelRide: (rideId: string) => void;
  completeRide: (rideId: string) => void;
  rateRide: (rideId: string, rating: number, feedback: string) => void;
  calculateFare: (pickup: Location, destination: Location) => FareEstimate[];
  addSharedRider: (rideId: string, rider: SharedRider) => void;
}

export interface NotificationState {
  notifications: AppNotification[];
  unreadCount: number;
  addNotification: (notification: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearAll: () => void;
}

export interface ThemeState {
  isDark: boolean;
  toggleTheme: () => void;
}
