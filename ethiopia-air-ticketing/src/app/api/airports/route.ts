import { NextResponse } from "next/server";

type Airport = { code: string; city: string; country: string };

const ETHIOPIAN_AIRPORTS: Airport[] = [
  { code: "ADD", city: "Addis Ababa", country: "Ethiopia" },
  { code: "BJR", city: "Bahir Dar", country: "Ethiopia" },
  { code: "GDQ", city: "Gondar", country: "Ethiopia" },
  { code: "LLI", city: "Lalibela", country: "Ethiopia" },
  { code: "AXU", city: "Axum", country: "Ethiopia" },
  { code: "MQX", city: "Mekelle", country: "Ethiopia" },
  { code: "DIR", city: "Dire Dawa", country: "Ethiopia" },
  { code: "JIJ", city: "Jigjiga", country: "Ethiopia" },
  { code: "SZE", city: "Semera", country: "Ethiopia" },
  { code: "AWA", city: "Hawassa", country: "Ethiopia" },
  { code: "AMH", city: "Arba Minch", country: "Ethiopia" },
  { code: "JIM", city: "Jimma", country: "Ethiopia" },
  { code: "GMB", city: "Gambella", country: "Ethiopia" },
  { code: "ASO", city: "Assosa", country: "Ethiopia" },
  { code: "SHC", city: "Shire", country: "Ethiopia" },
  { code: "BCO", city: "Jinka", country: "Ethiopia" },
  { code: "GOB", city: "Robe", country: "Ethiopia" },
  { code: "DEM", city: "Dembidolo", country: "Ethiopia" },
  { code: "DSE", city: "Dessie / Kombolcha", country: "Ethiopia" },
];

async function fetchAndParseAirports(): Promise<Airport[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000); // 15s timeout

  const response = await fetch(
    "https://cdn.jsdelivr.net/gh/jpatokal/openflights@master/data/airports.dat",
    { signal: controller.signal }
  );
  clearTimeout(timeout);

  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const text = await response.text();

  const fetchedAirports = text
    .split("\n")
    .filter(line => line.includes(","))
    .map(line => {
      const parts = line.split(",").map(p => p.replace(/"/g, ""));
      return {
        code: parts[4]?.trim() ?? "",
        city: parts[2]?.trim() ?? "",
        country: parts[3]?.trim() ?? "",
      };
    })
    .filter(a => a.code.length === 3 && a.code !== "\\N" && a.city && a.country)
    .map(({ code, city, country }) => ({ code, city, country }));

  // Deduplicate using a Map, prioritizing our custom Ethiopian list
  const airportMap = new Map<string, Airport>();
  
  fetchedAirports.forEach(a => airportMap.set(a.code, a));
  ETHIOPIAN_AIRPORTS.forEach(a => airportMap.set(a.code, a));

  return Array.from(airportMap.values()).sort((a, b) => a.city.localeCompare(b.city));
}

let cache: { data: Airport[]; timestamp: number } | null = null;

export async function GET() {
  const now = Date.now();
  const CACHE_MS = 1000 * 60 * 60 * 24;

  if (cache && now - cache.timestamp < CACHE_MS) {
    return NextResponse.json(cache.data);
  }

  try {
    const airports = await fetchAndParseAirports();
    cache = { data: airports, timestamp: now };
    return NextResponse.json(airports);
  } catch (error: unknown) {
    console.error("Airports fetch failed:", (error as Error).message);
    return NextResponse.json(
      { error: "Could not load airports. Please try again later." },
      { status: 500 }
    );
  }
}