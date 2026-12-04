// Checks that every outside service we plan to use answers, and shows what its data looks like.
// Run from the backend folder:  node scripts/smoke.mjs

const UA = { "User-Agent": "growzone-hackathon-smoke-test" };

async function getJson(url) {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function check(name, fn) {
  console.log(`\n=== ${name}`);
  try {
    await fn();
  } catch (e) {
    console.log("FAIL:", e.message);
  }
}

await check("1. Hardiness zone by ZIP (phzmapi.org): Minneapolis 55401", async () => {
  console.log(await getJson("https://phzmapi.org/55401.json"));
});

await check("2. Hardiness zone by ZIP: Miami 33101", async () => {
  console.log(await getJson("https://phzmapi.org/33101.json"));
});

await check("3. phzmapi.org with a ZIP that may not exist: 00000", async () => {
  const res = await fetch("https://phzmapi.org/00000.json", { headers: UA });
  console.log("HTTP status:", res.status);
});

for (const q of ["55401", "Minneapolis"]) {
  await check(`4. Geocoding (Open-Meteo): "${q}"`, async () => {
    const d = await getJson(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=3&countryCode=US&language=en&format=json`
    );
    const results = d.results ?? [];
    console.log("results:", results.length);
    for (const r of results) {
      console.log({
        name: r.name,
        state: r.admin1,
        lat: r.latitude,
        lon: r.longitude,
        postcodes: r.postcodes?.slice(0, 3),
      });
    }
  });
}

await check("5. Frost dates from Open-Meteo history: Minneapolis, year 2023", async () => {
  const url =
    "https://archive-api.open-meteo.com/v1/archive?latitude=44.98&longitude=-93.27" +
    "&start_date=2023-01-01&end_date=2023-12-31&daily=temperature_2m_min" +
    "&temperature_unit=fahrenheit&timezone=auto";
  const d = await getJson(url);
  const days = d.daily.time;
  const mins = d.daily.temperature_2m_min;
  console.log("days returned:", days.length);
  let lastSpring = null;
  let firstFall = null;
  days.forEach((day, i) => {
    if (mins[i] == null || mins[i] > 32) return;
    const month = Number(day.slice(5, 7));
    if (month <= 6) lastSpring = day;
    else if (!firstFall) firstFall = day;
  });
  console.log({ lastSpringFreeze: lastSpring, firstFallFreeze: firstFall });
});

await check("6. Native plant candidates (GBIF): most-recorded plants in Minnesota", async () => {
  const d = await getJson(
    "https://api.gbif.org/v1/occurrence/search?country=US&stateProvince=Minnesota" +
      "&taxonKey=6&hasCoordinate=true&limit=0&facet=speciesKey&facetLimit=5"
  );
  console.log("total records:", d.count);
  const counts = d.facets?.[0]?.counts ?? [];
  for (const c of counts) {
    const sp = await getJson(`https://api.gbif.org/v1/species/${c.name}`);
    console.log(sp.canonicalName ?? sp.scientificName, "-", c.count, "records");
  }
});

console.log("\nDone. Copy everything above and send it to me.");