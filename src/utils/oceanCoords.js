// Ocean-only coordinate generator
// These are known ocean regions (avoiding major landmasses)

const OCEAN_REGIONS = [
  // Pacific Ocean
  { lat: { min: -30, max: 30 }, lon: { min: 120, max: 180 } },
  { lat: { min: -30, max: 30 }, lon: { min: -180, max: -100 } },
  { lat: { min: -30, max: 0 }, lon: { min: 100, max: 120 } },
  
  // Atlantic Ocean
  { lat: { min: -30, max: 30 }, lon: { min: -60, max: 20 } },
  { lat: { min: -30, max: 30 }, lon: { min: -80, max: -60 } },
  
  // Indian Ocean
  { lat: { min: -30, max: 30 }, lon: { min: 40, max: 100 } },
  { lat: { min: -30, max: 0 }, lon: { min: 20, max: 40 } },
  
  // Southern Ocean
  { lat: { min: -60, max: -30 }, lon: { min: -180, max: 180 } },
  
  // Mediterranean (small region)
  { lat: { min: 30, max: 40 }, lon: { min: -5, max: 35 } },
  
  // Caribbean
  { lat: { min: 10, max: 25 }, lon: { min: -85, max: -60 } },
];

// Check if coordinates are in ocean (simple approximation)
export function isOceanCoordinate(lat, lon) {
  // Avoid known land regions
  const landRegions = [
    // Africa
    { lat: { min: -35, max: 35 }, lon: { min: -20, max: 50 } },
    // Asia
    { lat: { min: 0, max: 50 }, lon: { min: 50, max: 150 } },
    // Australia
    { lat: { min: -45, max: -10 }, lon: { min: 110, max: 155 } },
    // Americas
    { lat: { min: -60, max: 70 }, lon: { min: -180, max: -30 } },
    { lat: { min: -60, max: 15 }, lon: { min: -80, max: -35 } },
    // Europe
    { lat: { min: 35, max: 70 }, lon: { min: -10, max: 40 } },
  ];
  
  for (const region of landRegions) {
    if (
      lat >= region.lat.min && lat <= region.lat.max &&
      lon >= region.lon.min && lon <= region.lon.max
    ) {
      return false;
    }
  }
  
  // Check if in known ocean region
  for (const region of OCEAN_REGIONS) {
    if (
      lat >= region.lat.min && lat <= region.lat.max &&
      lon >= region.lon.min && lon <= region.lon.max
    ) {
      return true;
    }
  }
  
  // Default: assume ocean if not clearly land
  return Math.abs(lat) < 60 && Math.abs(lon) < 180;
}

export function generateOceanCoordinates(count = 20) {
  const coords = [];
  let attempts = 0;
  const maxAttempts = count * 10;
  
  while (coords.length < count && attempts < maxAttempts) {
    attempts++;
    
    // Pick random ocean region
    const region = OCEAN_REGIONS[Math.floor(Math.random() * OCEAN_REGIONS.length)];
    
    const lat = region.lat.min + Math.random() * (region.lat.max - region.lat.min);
    const lon = region.lon.min + Math.random() * (region.lon.max - region.lon.min);
    
    if (isOceanCoordinate(lat, lon)) {
      coords.push({ lat, lon });
    }
  }
  
  return coords;
}

