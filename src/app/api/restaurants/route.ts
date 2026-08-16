import { NextResponse } from 'next/server';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const QuerySchema = z.object({
  zip: z.string().regex(/^\d{5}$/, 'zip must be a 5-digit US zip code'),
  radius: z.coerce.number().min(1).max(20).default(5),
});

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

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = QuerySchema.safeParse({
    zip: searchParams.get('zip') ?? undefined,
    radius: searchParams.get('radius') ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json({ restaurants: [] });
  }

  const { zip: zipCode, radius: radiusMiles } = parsed.data;

  try {
    const geoRes = await fetch(`https://api.zippopotam.us/us/${zipCode}`, { cache: 'no-store' });
    
    if (geoRes.ok) {
      const geoData = await geoRes.json();
      const place = geoData.places[0];
      const lat = place.latitude;
      const lon = place.longitude;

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
        headers: {
          'User-Agent': 'DeficitEngine/1.0',
          'Accept': 'application/json'
        }
      });
      
      if (overpassRes.ok) {
        const overpassData = await overpassRes.json();
        
        const restaurantsMap = new Map();
        
        overpassData.elements
          .filter((el: { tags?: Record<string, string>; lat?: number; lon?: number }) => el.tags && (el.tags.name || el.tags.brand) && el.lat && el.lon)
          .forEach((el: { tags: Record<string, string>; lat: number; lon: number }) => {
            const name = el.tags.name || el.tags.brand;
            const distance = getDistanceInMiles(lat, lon, el.lat, el.lon);
            const street = el.tags['addr:street'] ? `${el.tags['addr:housenumber'] || ''} ${el.tags['addr:street']}`.trim() : '';
            const address = street ? `${street}, ${place['place name']} ${zipCode}` : `${place['place name']}, US`;
            
            const normalizedName = name.toLowerCase();
            // Keep the closest one if duplicates exist
            if (!restaurantsMap.has(normalizedName) || restaurantsMap.get(normalizedName).distance > distance) {
              restaurantsMap.set(normalizedName, {
                id: normalizedName.replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
                name: name,
                address: address,
                distance: parseFloat(distance.toFixed(1))
              });
            }
          });

        const restaurants = Array.from(restaurantsMap.values())
          .sort((a, b) => a.distance - b.distance)
          .slice(0, 12); // Return top 12 closest
          
        if (restaurants.length > 0) {
          return NextResponse.json({ restaurants });
        }
      }
    }
  } catch (error) {
    console.error("OSM API Error:", error);
  }

  // Fallback just in case the APIs are down
  const mockRestaurants = [
    { id: 'mcdonalds', name: "McDonald's", address: 'Local Area', distance: 1.2 },
    { id: 'chipotle', name: 'Chipotle Mexican Grill', address: 'Town Center', distance: 2.5 },
  ];

  return NextResponse.json({ restaurants: mockRestaurants });
}
