/**
 * Shared district metadata for Sri Lanka GeoJSON maps.
 * Used by the research page map (sri-lanka-map.jsx).
 */

/* GADM NAME_1 → district code + province */
export const DISTRICT_META = {
  Ampara:       { code: 'AP', province: 'Eastern' },
  Anuradhapura: { code: 'AD', province: 'North Central' },
  Badulla:      { code: 'BD', province: 'Uva' },
  Batticaloa:   { code: 'BC', province: 'Eastern' },
  Colombo:      { code: 'CO', province: 'Western' },
  Galle:        { code: 'GL', province: 'Southern' },
  Gampaha:      { code: 'GQ', province: 'Western' },
  Hambantota:   { code: 'HB', province: 'Southern' },
  Jaffna:       { code: 'JA', province: 'Northern' },
  Kalutara:     { code: 'KT', province: 'Western' },
  Kandy:        { code: 'KY', province: 'Central' },
  Kegalle:      { code: 'KE', province: 'Sabaragamuwa' },
  Kilinochchi:  { code: 'KL', province: 'Northern' },
  Kurunegala:   { code: 'KG', province: 'North Western' },
  Mannar:       { code: 'MB', province: 'Northern' },
  Matale:       { code: 'MT', province: 'Central' },
  Matara:       { code: 'MH', province: 'Southern' },
  Moneragala:   { code: 'MJ', province: 'Uva' },
  Mullaitivu:   { code: 'MP', province: 'Northern' },
  NuwaraEliya:  { code: 'NW', province: 'Central' },
  Polonnaruwa:  { code: 'PR', province: 'North Central' },
  Puttalam:     { code: 'PX', province: 'North Western' },
  Ratnapura:    { code: 'RN', province: 'Sabaragamuwa' },
  Trincomalee:  { code: 'TC', province: 'Eastern' },
  Vavuniya:     { code: 'VA', province: 'Northern' },
};

export const DISPLAY_NAMES = { NuwaraEliya: 'Nuwara Eliya' };

export const districts = Object.entries(DISTRICT_META).map(([key, meta]) => ({
  ...meta,
  name: DISPLAY_NAMES[key] || key,
}));

// Local equirectangular projection centred on Sri Lanka, in a 640 by 610 viewport.
export function project([longitude, latitude]) {
  return [320 + (longitude - 80.75) * 132, 312 - (latitude - 7.825) * 133];
}

export function districtPaths(geo) {
  return geo.features.map(({ properties, geometry }) => {
    const { code } = DISTRICT_META[properties.NAME_1];
    const rings = geometry.type === 'Polygon' ? geometry.coordinates : geometry.coordinates.flat();
    let west = Infinity, east = -Infinity, north = Infinity, south = -Infinity;
    const d = rings.map(ring => {
      const points = [];
      for (const point of ring) {
        const [x, y] = project(point);
        west = Math.min(west, x);
        east = Math.max(east, x);
        north = Math.min(north, y);
        south = Math.max(south, y);
        const pair = Math.round(x * 4) + ',' + Math.round(y * 4);
        if (points.at(-1) !== pair) points.push(pair);
      }
      return 'M' + points.join(' ') + 'Z';
    }).join('');
    return { code, d, x: (west + east) / 2, y: (north + south) / 2 };
  });
}
