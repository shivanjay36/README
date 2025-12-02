// Script to generate ocean-only float coordinates
import { generateOceanCoordinates } from '../utils/oceanCoords.js';

const oceanCoords = generateOceanCoordinates(20);

const floats = oceanCoords.map((coord, idx) => ({
  id: `float_${idx + 1}`,
  lat: coord.lat,
  lon: coord.lon,
  temperature: 15 + Math.random() * 10,
  salinity: 34 + Math.random() * 3,
  oxygen: 4 + Math.random() * 3,
  nitrate: Math.random() * 4,
  phosphate: Math.random() * 2,
  chlorophyll: Math.random() * 4,
  depth: 200 + Math.random() * 1500
}));

console.log(JSON.stringify(floats, null, 2));

