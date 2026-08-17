import { NextResponse } from 'next/server';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const ZipQuerySchema = z.object({
  zip: z.string().regex(/^\d{5}$/, 'zip must be a 5-digit US zip code'),
  radius: z.coerce.number().min(1).max(20).default(5),
});

const AddressQuerySchema = z.object({
  address: z.string().trim().min(1).max(200),
  radius: z.coerce.number().min(1).max(20).default(5),
});

type GeoResult = { lat: number; lon: number; label: string };
type OverpassElement = { tags: Record<string, string>; lat: number; lon: number };
type RestaurantResult = { id: string; name: string; address: string; distance: number };

function getDistanceInMiles(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 3958.8; // Radius of the earth in miles
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a =
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// US zip lookup — unchanged from the original implementation.
async function geocodeUsZip(zip: string): Promise<GeoResult | null> {
  const geoRes = await fetch(`https://api.zippopotam.us/us/${zip}`, { cache: 'no-store' });
  if (!geoRes.ok) return null;

  const geoData = await geoRes.json();
  const place = geoData.places[0];
  return { lat: parseFloat(place.latitude), lon: parseFloat(place.longitude), label: `${place['place name']} ${zip}` };
}

// Free-form address/international postal code lookup via Nominatim (OpenStreetMap).
async function geocodeAddress(address: string): Promise<GeoResult | null> {
  const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&addressdetails=1&q=${encodeURIComponent(address)}`;
  const geoRes = await fetch(url, {
    cache: 'no-store',
    headers: { 'User-Agent': 'DeficitEngine/1.0', 'Accept': 'application/json' },
  });
  if (!geoRes.ok) return null;

  const results = await geoRes.json();
  const match = results[0];
  if (!match) return null;

  const parts = [match.address?.city || match.address?.town || match.address?.village, match.address?.country].filter(Boolean);
  const label = parts.length > 0 ? parts.join(', ') : match.display_name;
  return { lat: parseFloat(match.lat), lon: parseFloat(match.lon), label };
}

async function findNearbyRestaurants(lat: number, lon: number, radiusMiles: number): Promise<OverpassElement[] | null> {
  const radiusMeters = Math.round(radiusMiles * 1609.34);
  const overpassQuery = `
    [out:json];
    (
      node["amenity"="fast_food"](around:${radiusMeters}, ${lat}, ${lon});
      node["amenity"="restaurant"]["brand"](around:${radiusMeters}, ${lat}, ${lon});
    );
    out body;
  `;

  const overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`;
  const overpassRes = await fetch(overpassUrl, {
    cache: 'no-store',
    headers: { 'User-Agent': 'DeficitEngine/1.0', 'Accept': 'application/json' },
  });
  if (!overpassRes.ok) return null;

  const overpassData = await overpassRes.json();
  return overpassData.elements.filter(
    (el: { tags?: Record<string, string>; lat?: number; lon?: number }) => el.tags && (el.tags.name || el.tags.brand) && el.lat && el.lon
  );
}

function buildRestaurantList(elements: OverpassElement[], origin: GeoResult): RestaurantResult[] {
  const restaurantsMap = new Map<string, RestaurantResult>();

  for (const el of elements) {
    const name = el.tags.name || el.tags.brand;
    const distance = getDistanceInMiles(origin.lat, origin.lon, el.lat, el.lon);
    const street = el.tags['addr:street'] ? `${el.tags['addr:housenumber'] || ''} ${el.tags['addr:street']}`.trim() : '';
    const address = street ? `${street}, ${origin.label}` : origin.label;

    const normalizedName = name.toLowerCase();
    // Keep the closest one if duplicates exist
    if (!restaurantsMap.has(normalizedName) || restaurantsMap.get(normalizedName)!.distance > distance) {
      restaurantsMap.set(normalizedName, {
        id: normalizedName.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        name,
        address,
        distance: parseFloat(distance.toFixed(1)),
      });
    }
  }

  return Array.from(restaurantsMap.values())
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 12); // Return top 12 closest
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const rawZip = searchParams.get('zip');
  const rawAddress = searchParams.get('address');
  const rawRadius = searchParams.get('radius') ?? undefined;

  try {
    if (rawZip) {
      const parsed = ZipQuerySchema.safeParse({ zip: rawZip, radius: rawRadius });
      if (!parsed.success) return NextResponse.json({ restaurants: [] });

      const origin = await geocodeUsZip(parsed.data.zip);
      if (origin) {
        const elements = await findNearbyRestaurants(origin.lat, origin.lon, parsed.data.radius);
        if (elements) {
          const restaurants = buildRestaurantList(elements, origin);
          if (restaurants.length > 0) return NextResponse.json({ restaurants });
        }
      }

      // Fallback just in case the APIs are down (US zip path only — this list is US-specific).
      const mockRestaurants = [
        { id: 'mcdonalds', name: "McDonald's", address: 'Local Area', distance: 1.2 },
        { id: 'chipotle', name: 'Chipotle Mexican Grill', address: 'Town Center', distance: 2.5 },
      ];
      return NextResponse.json({ restaurants: mockRestaurants });
    }

    if (rawAddress) {
      const parsed = AddressQuerySchema.safeParse({ address: rawAddress, radius: rawRadius });
      if (!parsed.success) return NextResponse.json({ restaurants: [] });

      const origin = await geocodeAddress(parsed.data.address);
      if (!origin) return NextResponse.json({ restaurants: [] });

      const elements = await findNearbyRestaurants(origin.lat, origin.lon, parsed.data.radius);
      if (!elements) return NextResponse.json({ restaurants: [] });

      return NextResponse.json({ restaurants: buildRestaurantList(elements, origin) });
    }

    return NextResponse.json({ restaurants: [] });
  } catch (error) {
    console.error('Restaurant search error:', error);
    return NextResponse.json({ restaurants: [] });
  }
}
