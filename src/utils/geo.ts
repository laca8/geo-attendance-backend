/**
 * Haversine formula – calculates the great-circle distance between two
 * GPS coordinates on Earth (in meters).
 */
export function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6_371_000; // Earth's radius in meters
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);

  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Check if employee is within the allowed radius of the office location.
 */
export function isWithinAllowedRadius(
  employeeLat: number,
  employeeLon: number,
  officeLat: number,
  officeLon: number,
  allowedRadiusMeters: number
): { allowed: boolean; distanceMeters: number } {
  const distanceMeters = haversineDistance(employeeLat, employeeLon, officeLat, officeLon);
  return {
    allowed: distanceMeters <= allowedRadiusMeters,
    distanceMeters: Math.round(distanceMeters),
  };
}

/**
 * Parse a "HH:MM" time string and return { hours, minutes }
 */
export function parseTime(timeStr: string): { hours: number; minutes: number } {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return { hours, minutes };
}

/**
 * Check if current time is within the check-in / check-out window.
 */
export function isWithinTimeWindow(
  checkInWindowStart: string,  // e.g. "08:00"
  checkInWindowEnd: string,    // e.g. "10:00"
  now?: Date
): boolean {
  const current = now ?? new Date();
  const currentMinutes = current.getHours() * 60 + current.getMinutes();

  const start = parseTime(checkInWindowStart);
  const end = parseTime(checkInWindowEnd);

  const startMinutes = start.hours * 60 + start.minutes;
  const endMinutes = end.hours * 60 + end.minutes;

  return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
}
