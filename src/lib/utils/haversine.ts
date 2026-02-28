// src/lib/utils/haversine.ts
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

export function getNearestFirst<T extends { lat: number; lon: number }>(
  userLat: number,
  userLon: number,
  items: T[],
  radius: number = 5
): T[] {
  return items
    .map(item => ({
      ...item,
      distance: calculateDistance(userLat, userLon, item.lat, item.lon)
    }))
    .filter(item => item.distance <= radius)
    .sort((a, b) => a.distance - b.distance);
}

export function detectMockLocation(position: GeolocationPosition): boolean {
  if (position.coords.accuracy > 100) return true;
  if (position.coords.speed && position.coords.speed > 100) return true;
  if (position.coords.altitude === 0) return true;
  if (Math.abs(position.coords.latitude) > 90) return true;
  if (Math.abs(position.coords.longitude) > 180) return true;
  return false;
}