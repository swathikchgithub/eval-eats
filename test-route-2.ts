const zipCode = '10001';
async function run() {
  const geoRes = await fetch(`https://api.zippopotam.us/us/${zipCode}`, { cache: 'no-store' } as any);
  const geoData = await geoRes.json();
  const place = geoData.places[0];
  const lat = place.latitude;
  const lon = place.longitude;

  const overpassQuery = `
    [out:json];
    (
      node["amenity"="fast_food"](around:5000, ${lat}, ${lon});
      node["amenity"="restaurant"]["brand"](around:5000, ${lat}, ${lon});
    );
    out body 25;
  `;
  
  const overpassUrl = `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(overpassQuery)}`;
  const overpassRes = await fetch(overpassUrl, { 
    cache: 'no-store',
    headers: {
      'User-Agent': 'DeficitEngine/1.0',
      'Accept': 'application/json'
    }
  } as any);
  
  if (overpassRes.ok) {
    const overpassData = await overpassRes.json();
    console.log('SUCCESS elements:', overpassData.elements.length);
  } else {
    console.log('FAILED', overpassRes.status);
  }
}
run();
