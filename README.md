# weatherapp

A simple weather CLI built with [Bun](https://bun.sh). Powered by the free [Open-Meteo](https://open-meteo.com) API — no API key required.

## Install

```sh
bun install
```

## Usage

```sh
bun run dev <location>
```

Examples:

```sh
bun run dev "San Francisco"
bun run dev Tokyo
bun run dev "New York"
```

Output:

```
📍 San Francisco, California, United States
   Partly cloudy ⛅
   🌡️  18.2°C (feels like 17.5°C)
   💧 Humidity: 72%
   💨 Wind: 14.3 km/h
```
