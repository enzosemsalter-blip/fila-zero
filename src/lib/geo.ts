export interface GeoPoint {
  lat: number;
  lng: number;
}

export const ESTABLISHMENT_COORDS: Record<string, GeoPoint> = {
  "clinica-horizonte": { lat: -23.5668, lng: -46.6914 },
  "barbearia-vila-bela": { lat: -23.5535, lng: -46.6904 },
  "cantina-dona-clara": { lat: -23.5653, lng: -46.6512 },
  "cartorio-central": { lat: -23.5469, lng: -46.6335 },
  "laboratorio-vida": { lat: -22.8986, lng: -47.0537 },
};

export function getEstablishmentCoords(slug: string): GeoPoint | null {
  return ESTABLISHMENT_COORDS[slug] ?? null;
}

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Calcula distância geodésica (Haversine) em quilômetros entre dois pontos. */
export function calculateDistanceKm(from: GeoPoint, to: GeoPoint): number {
  const dLat = toRadians(to.lat - from.lat);
  const dLng = toRadians(to.lng - from.lng);
  const lat1 = toRadians(from.lat);
  const lat2 = toRadians(to.lat);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/** Formata distância em metros (< 1 km) ou quilômetros em padrão pt-BR. */
export function formatDistanceKm(km: number): string {
  if (!Number.isFinite(km) || km < 0) return "0 m";
  if (km < 1) {
    const meters = Math.max(50, Math.round((km * 1000) / 50) * 50);
    return `${meters} m`;
  }
  if (km < 100) {
    return `${km.toFixed(1).replace(".", ",")} km`;
  }
  return `${Math.round(km)} km`;
}

/** Estima tempo de deslocamento urbano (fator viário 1.3x). */
export function estimateTravelMinutes(km: number): number {
  if (!Number.isFinite(km) || km <= 0) return 2;
  if (km < 0.6) {
    // Caminhada média ~4.5 km/h
    return Math.max(2, Math.round(((km * 1.2) / 4.5) * 60));
  }
  return Math.max(2, Math.round(((km * 1.3) / 28) * 60));
}
