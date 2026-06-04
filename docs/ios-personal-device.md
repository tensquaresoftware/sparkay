# Sparkay on your iPhone (personal install, no paid Apple Developer)

Use this flow when you are the only user and you do not want TestFlight or the paid Apple Developer Program.

## Prerequisites

- Mac with Xcode (license accepted once)
- Apple ID added in **Xcode → Settings → Accounts** (free account is enough)
- iPhone: **Developer Mode** on, device trusted on the Mac
- Project dependencies: `npm install`

## First install

```bash
cd /path/to/Sparkay
IOS_FORCE_PROVISIONING_BOOTSTRAP=1 npm run ios:device:release
```

Select your iPhone when prompted. If signing fails, open `ios/Sparkay.xcworkspace` in Xcode, enable **Automatically manage signing**, pick your team, then run the command again.

After install, on the iPhone: **Settings → General → Device Management** → trust your developer certificate, then open Sparkay from the home screen.

## Day-to-day use

- The Release build runs **without** Metro (`expo start`).
- Rebuild after native or dependency changes:

```bash
npm run ios:device:release
```

## Renew signing (~every 7 days)

Free Apple development certificates expire about every **7 days**. When Sparkay will not launch:

1. Plug in the iPhone (or use wireless debugging already paired in Xcode).
2. Run `npm run ios:device:release`.
3. **Do not delete** the app before reinstalling — install over the existing icon to keep SQLite notes and settings.

### Weekly macOS reminder

```bash
npm run ios:reminder:install   # Friday 11:00 notification
npm run ios:reminder         # test notification now
npm run ios:reminder:uninstall
```

Allow notifications for **Script Editor** / **osascript** if macOS asks.

Logs: `~/Library/Logs/Sparkay/ios-renewal-reminder.log`

## Troubleshooting

| Issue | What to do |
|-------|------------|
| No provisioning profile | `IOS_FORCE_PROVISIONING_BOOTSTRAP=1 npm run ios:device:release` once |
| App installed but will not open | Trust developer on iPhone (Device Management) |
| Wrong team | `IOS_APPLE_TEAM_ID=XXXXXXXXXX npm run ios:device:release` |
| Bundle ID conflict on free account | Change `ios.bundleIdentifier` in `app.json`, then `npx expo prebuild --platform ios --clean` |

## Data

Notes live in local SQLite; preferences in app Documents. Deleting the app removes that data. Export from in-app tools before a clean reinstall.

## Related npm scripts

| Script | Purpose |
|--------|---------|
| `ios:device:release` | Release build + install on connected iPhone |
| `ios:device` | Debug build (needs Metro) |
| `ios:reminder` | Show renewal notification now |
| `ios:reminder:install` | Enable weekly LaunchAgent |
| `ios:reminder:uninstall` | Remove weekly LaunchAgent |

Native `ios/` is gitignored; it is created by `expo run:ios`. Signing is adjusted by `scripts/ensure-ios-automatic-signing.cjs` and the `withIosAutomaticSigning` config plugin on prebuild.
