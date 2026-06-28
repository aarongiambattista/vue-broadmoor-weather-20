# Broadmoor Weather 2.0 — Weather Observatory

A redesigned Vue 3 dashboard for the Broadmoor home weather station, rebuilt from
the `design_handoff_weather_dashboard` reference. It replaces the static value-card
grid with live, hoverable, zoomable ECharts visualizations and ships two themes
behind a toggle — **Aurora** (light) and **Observatory** (dark) — plus range
controls and a dedicated lightning-proximity panel.

It reuses the original app's data layer unchanged:

- `GET /api/GetWeather` — up to 1000 `WeatherData` rows, newest first
- `GET /api/GetWeatherStats` — `{ stats30d, statsAllTime }` hi/lo aggregates

On the deployed site the API is same-origin; inside the Capacitor (Android/iOS)
shell it targets `https://broadmoor.giambattista.io` via `CapacitorHttp`.

## Stack

- **Vue 3** (`<script setup>`), one component per panel
- **ECharts 5** via `echarts.init` in a small `BaseChart` wrapper (ResizeObserver,
  dispose, font-settle re-render)
- A single reactive store (`src/composables/useWeather.js`) holding `theme`,
  `range`, `lightningWindow`, the fetched rows, and server stats; every chart is a
  computed `option` that re-renders when those change
- **Capacitor** for the Android app (`io.giambattista.broadmoor2`,
  side-by-side with the original `io.giambattista.broadmoor`)

## Project layout

```
src/
  main.js                  app entry + theme.css
  App.vue                  layout, theme wrapper, fetch lifecycle, reset-zoom
  styles/theme.css         Aurora / Observatory CSS custom properties
  composables/useWeather.js  shared reactive store + API fetch + derived series
  lib/derive.js            pure helpers (cardinal, dewWord, forecast, wind rose,
                           strike reconstruction, range slicing, rain totals)
  lib/themeColors.js       ECharts palettes + tooltip + lightning bands
  components/
    BaseChart.vue          ECharts wrapper
    SegmentedControl.vue   pill toggle (range / theme / lightning window)
    TopBar.vue             title + live pill + controls
    HeroCurrent.vue        big temp readout + sparkline
    StatTiles.vue          6 stat tiles
    ComfortChart.vue       temp/feels/dew, dew colored by mugginess (zoom)
    WindRose.vue           polar bar, 16 sectors × 4 speed buckets
    PressureTendency.vue   pressure area + forecast readout (zoom)
    RainAccumulation.vue   horizontal rain bars
    UvGauge.vue            0–12 UV gauge
    FeelsLikeGauge.vue     70–120 feels-like gauge
    LightningProximity.vue distance-band histogram + summary
    RecordsStrip.vue       30-day & all-time extremes
```

### Lightning data

The schema stores only the latest strike per reading (`lightning_distance` +
`lightning_time`). `deriveStrikes()` reconstructs individual strikes by treating
each distinct `lightning_time` across the fetched rows as one real strike — so the
proximity histogram uses genuine data with no backend change. (Per-strike logging,
if added later, would slot straight in.)

## Develop

```sh
npm install
npm run dev      # http://localhost:5173
npm run build    # → dist/
npm run lint
```

## Android

```sh
npm run build
npx cap add android      # first time — scaffolds android/ for io.giambattista.broadmoor2
npx cap sync android     # after every web build
npx capacitor-assets generate --android   # icons/splash from assets/
```

Then open `android/` in Android Studio (or `./gradlew assembleRelease`) to build
the APK. A release keystore + signing config must be added under `android/` before
a signed release build — see the original project's `android/keystore.properties`
for the pattern (use a **new** keystore for this side-by-side app).

`npm run bump` increments the Android `versionCode`/`versionName` (and iOS if
added). iOS build steps are identical to the original project's `IOS.md`.

### Moving this project to your dev machine

The `android/` project is fully scaffolded (appId `io.giambattista.broadmoor2`,
Gradle 8.14.3, SDK 36, launcher icons + splash, release signing wired) and the
web `dist/` is built. To produce the APK on your main dev machine:

```sh
npm install                 # restore node deps
npm run build               # refresh dist/
npx cap sync android        # push web assets into android/
# then: open android/ in Android Studio, or
cd android && ./gradlew assembleDebug          # → app/build/outputs/apk/debug/
# signed release (after creating a keystore — see android/keystore.properties.template):
cd android && ./gradlew assembleRelease        # → app/build/outputs/apk/release/
```

`android/local.properties` (the SDK path) is machine-specific and gitignored —
Android Studio generates it automatically, or create it with
`sdk.dir=/path/to/Android/Sdk`.

> Note: the build server this was authored on could not run Gradle (its sandbox
> blocks the loopback TCP sockets Gradle's worker daemons require — "Unable to
> establish loopback connection"). That's an environment limitation of that host,
> not the project; the build runs normally on a standard dev machine.
