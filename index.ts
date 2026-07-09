#!/usr/bin/env bun
// A simple weather CLI powered by Open-Meteo (no API key required).

const WEATHER_CODES: Record<number, string> = {
  0: "Clear sky ☀️",
  1: "Mainly clear 🌤️",
  2: "Partly cloudy ⛅",
  3: "Overcast ☁️",
  45: "Fog 🌫️",
  48: "Depositing rime fog 🌫️",
  51: "Light drizzle 🌦️",
  53: "Moderate drizzle 🌦️",
  55: "Dense drizzle 🌦️",
  61: "Slight rain 🌧️",
  63: "Moderate rain 🌧️",
  65: "Heavy rain 🌧️",
  66: "Light freezing rain 🌧️❄️",
  67: "Heavy freezing rain 🌧️❄️",
  71: "Slight snow 🌨️",
  73: "Moderate snow 🌨️",
  75: "Heavy snow 🌨️",
  77: "Snow grains 🌨️",
  80: "Slight rain showers 🌦️",
  81: "Moderate rain showers 🌦️",
  82: "Violent rain showers ⛈️",
  85: "Slight snow showers 🌨️",
  86: "Heavy snow showers 🌨️",
  95: "Thunderstorm ⛈️",
  96: "Thunderstorm with slight hail ⛈️",
  99: "Thunderstorm with heavy hail ⛈️",
};

interface GeoResult {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

async function geocode(query: string): Promise<GeoResult> {
  const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
  url.searchParams.set("name", query);
  url.searchParams.set("count", "1");
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed (${res.status})`);
  const data = (await res.json()) as { results?: GeoResult[] };
  if (!data.results?.length) throw new Error(`No location found for "${query}"`);
  return data.results[0];
}

interface Weather {
  temperature: number;
  apparent: number;
  humidity: number;
  windSpeed: number;
  code: number;
}

async function getWeather(lat: number, lon: number): Promise<Weather> {
  const url = new URL("https://api.open-meteo.com/v1/forecast");
  url.searchParams.set("latitude", String(lat));
  url.searchParams.set("longitude", String(lon));
  url.searchParams.set(
    "current",
    "temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code",
  );
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Weather lookup failed (${res.status})`);
  const data = (await res.json()) as {
    current: {
      temperature_2m: number;
      apparent_temperature: number;
      relative_humidity_2m: number;
      wind_speed_10m: number;
      weather_code: number;
    };
  };
  const c = data.current;
  return {
    temperature: c.temperature_2m,
    apparent: c.apparent_temperature,
    humidity: c.relative_humidity_2m,
    windSpeed: c.wind_speed_10m,
    code: c.weather_code,
  };
}

async function main() {
  const query = process.argv.slice(2).join(" ").trim();
  if (!query || query === "-h" || query === "--help") {
    console.log("Usage: bun run dev <location>");
    console.log('Example: bun run dev "San Francisco"');
    process.exit(query ? 0 : 1);
  }

  try {
    const place = await geocode(query);
    const weather = await getWeather(place.latitude, place.longitude);
    const location = [place.name, place.admin1, place.country]
      .filter(Boolean)
      .join(", ");

    console.log(`\n📍 ${location}`);
    console.log(`   ${WEATHER_CODES[weather.code] ?? "Unknown"}`);
    console.log(`   🌡️  ${weather.temperature}°C (feels like ${weather.apparent}°C)`);
    console.log(`   💧 Humidity: ${weather.humidity}%`);
    console.log(`   💨 Wind: ${weather.windSpeed} km/h\n`);
  } catch (err) {
    console.error(`Error: ${err instanceof Error ? err.message : String(err)}`);
    process.exit(1);
  }
}

main();
