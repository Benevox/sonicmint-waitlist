/** How far offshore (in radians, about 100 km) a point may be and still count as a country. */
const COAST_SLACK = 0.016;

/** Longest a signup waits for the visitor to answer the location prompt. */
const PATIENCE_MS = 10_000;

function position(): Promise<GeolocationPosition | null> {
  return new Promise((resolve) => {
    if (!navigator.geolocation) return resolve(null);
    const giveUp = setTimeout(() => resolve(null), PATIENCE_MS);
    const done = (result: GeolocationPosition | null) => {
      clearTimeout(giveUp);
      resolve(result);
    };
    navigator.geolocation.getCurrentPosition(done, () => done(null), { timeout: PATIENCE_MS, maximumAge: 600_000 });
  });
}

/**
 * The visitor's two-letter country code from the browser's location, or undefined if they
 * say no or it can't be worked out. The coordinates are matched here and never sent anywhere.
 */
export async function browserCountry(): Promise<string | undefined> {
  const found = await position();
  if (!found) return undefined;

  try {
    // Loaded only when someone signs up and shares a location.
    const [{ geoContains, geoDistance }, { feature }, { default: codes }, { default: atlas }] = await Promise.all([
      import("d3-geo"),
      import("topojson-client"),
      import("i18n-iso-countries"),
      import("world-atlas/countries-50m.json"),
    ]);
    const topology = atlas as unknown as import("topojson-specification").Topology<{
      countries: import("topojson-specification").GeometryCollection;
    }>;
    const point: [number, number] = [found.coords.longitude, found.coords.latitude];
    const countries = feature(topology, topology.objects.countries).features;
    let match = countries.find((country) => geoContains(country, point));

    // The map's coastlines are simplified, so coastal cities can fall just outside: take the nearest.
    if (!match) {
      let closest = COAST_SLACK;
      for (const country of countries) {
        const { geometry } = country;
        if (geometry.type !== "Polygon" && geometry.type !== "MultiPolygon") continue;
        const rings = geometry.type === "Polygon" ? geometry.coordinates : geometry.coordinates.flat();
        for (const ring of rings) {
          for (const vertex of ring) {
            const distance = geoDistance(point, vertex as [number, number]);
            if (distance < closest) [closest, match] = [distance, country];
          }
        }
      }
    }
    return match ? codes.numericToAlpha2(String(match.id)) : undefined;
  } catch {
    return undefined;
  }
}
