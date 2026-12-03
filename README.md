# XuHeSha-card-game
This is a card battle game we created during our spare time in high school. My first year of high school was so incredibly fun and memorable that I turned every amusing anecdote or inside joke into a card. 

## Development checks

Use Node.js 22.18+ and run these commands from the repository root:

```sh
npm ci --prefix server
node --test engine/test/*.test.ts server/test/*.test.ts
node client/build.ts
```

Browser tests use Playwright Core and an installed Chromium-compatible browser.
Set `BROWSER_EXECUTABLE` to the browser executable, then run
`npm run test:browser --prefix server`. In PowerShell, set it with
`$env:BROWSER_EXECUTABLE = 'C:\path\to\chrome.exe'`.
The browser tests start and stop their own local game servers.

## Android

The same web client is wrapped with Capacitor 8 (Capacitor 9 needs Node.js 24; this repo stays on Node.js 22.18+). The APK does not embed the game server. The repository does not contain a production server URL: on first launch the app asks for the deployed address and saves it on the device (`localStorage` key `xhs-server`).

Accepted forms: `https://host`, `http://host:8787`, `host:8787`, or `wss://host/ws`. A page opened with `?server=` uses that address for the current visit. The website served by the game server still connects to its own `/ws`.

Debug APK (Node.js 22.18+, JDK 21, Android SDK):

```sh
npm ci
node client/build.ts
npx cap sync android
cd android && ./gradlew assembleDebug
```

The APK is `android/app/build/outputs/apk/debug/app-debug.apk`. Copy it to the phone and install it, or run `adb install -r` with that file. The debug build allows cleartext `ws://` and is signed with the Android debug key.
