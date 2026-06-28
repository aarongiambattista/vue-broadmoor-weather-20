# Building Broadmoor Weather 2.0 for iOS

This app is a [Capacitor](https://capacitorjs.com/) app. The same Vue/Vite web
build that ships to the web and to the Android APK is wrapped in a native iOS
shell. **No application source changes are required for iOS** —
`src/composables/useWeather.js` detects the native platform
(`Capacitor.isNativePlatform()`) and talks to `https://broadmoor.giambattista.io`
over HTTPS via `CapacitorHttp`, which works identically on iOS.

> **iOS can only be built on a Mac.** Apple's toolchain (Xcode, CocoaPods, the
> iOS SDK, code signing) does not run on Windows or Linux.

## App identity

This is a **side-by-side** app, distinct from the original Broadmoor Weather:

- **App ID (bundle identifier):** `io.giambattista.broadmoor2`
- **App name:** `Broadmoor Weather 2.0`

Identity comes from `capacitor.config.json`.

## Steps (on a Mac)

```sh
npm install
npm run build               # produces dist/
npx cap add ios             # scaffolds ios/ + runs pod install
npx capacitor-assets generate --ios   # icons/splash from assets/
npm run build && npx cap sync ios      # after every web change
npx cap open ios            # opens ios/App/App.xcworkspace in Xcode
```

Then run on the Simulator (no Apple account needed) or on a device with free
personal signing. `npm run bump` keeps the Android `versionCode`/`versionName`
and the iOS `CURRENT_PROJECT_VERSION`/`MARKETING_VERSION` in sync (iOS is updated
best-effort once the `ios/` platform exists).
