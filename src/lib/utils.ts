// ============================================================
// Utility helpers
// ============================================================

/** Generate a random UUID-like string */
export function generateId(): string {
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

/** Format currency */
export function formatCurrency(amount: number, currency = 'INR'): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
  }).format(amount);
}

/** Format date */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** Calculate distance between two lat/lng points (Haversine) in km */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Estimate fare based on distance & ride type */
export function estimateFare(
  distanceKm: number,
  rideType: 'economy' | 'premium' | 'xl'
): {
  baseFare: number;
  distanceFare: number;
  timeFare: number;
  surgeFare: number;
  total: number;
} {
  const rates = {
    economy: { base: 50, perKm: 12, perMin: 2, surge: 1.0 },
    premium: { base: 100, perKm: 22, perMin: 4, surge: 1.0 },
    xl: { base: 150, perKm: 30, perMin: 5, surge: 1.0 },
  };
  const rate = rates[rideType];
  const estimatedMin = Math.round(distanceKm * 2.5);
  const baseFare = rate.base;
  const distanceFare = Math.round(distanceKm * rate.perKm * 100) / 100;
  const timeFare = Math.round(estimatedMin * rate.perMin * 100) / 100;
  const surgeFare = 0;
  const total =
    Math.round((baseFare + distanceFare + timeFare + surgeFare) * 100) / 100;

  return { baseFare, distanceFare, timeFare, surgeFare, total };
}

/** Clamp a number between min and max */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** Delay helper */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Get initials from name */
export function getInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}
