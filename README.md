# Sparkay

[![Sponsor](https://img.shields.io/badge/Sponsor-Ten%20Square%20Software-ff69b4?style=for-the-badge&logo=github-sponsors&logoColor=white)](https://github.com/sponsors/tensquaresoftware)

> 💛 If you find this project useful, consider [sponsoring its development](https://github.com/sponsors/tensquaresoftware) — every contribution helps keep the work going!

Offline-first inspiration notes app built with **Expo**, **React Native**, and **TypeScript**.

## Development

Clone install uses the lockfile:

```bash
npm ci
npm run lint
npm run typecheck
npm test -- --watchAll=false
bash scripts/quality/run_quality_gate.sh
```

`npm start` runs the Expo bundler. It is not the CI proof. Edit routes under `src/app`. The unique quality gate is `bash scripts/quality/run_quality_gate.sh`. `npm test` runs Jest.

## Run on your iPhone (personal, no TestFlight)

For a **standalone** build on your own device without the paid Apple Developer Program ($99/year):

1. See **[docs/ios-personal-device.md](docs/ios-personal-device.md)** for the full guide (signing, trust certificate, data retention).
2. Quick commands:

```bash
# First install (or after signing profile issues)
IOS_FORCE_PROVISIONING_BOOTSTRAP=1 npm run ios:device:release

# Later installs / renewals (~every 7 days with a free Apple ID)
npm run ios:device:release
```

After install, trust the developer on the iPhone: **Settings → General → Device Management**.

**Weekly renewal reminder** (macOS notification, Fridays 11:00):

```bash
npm run ios:reminder:install
npm run ios:reminder          # test now
npm run ios:reminder:uninstall
```

Reinstall **over** the existing app; do not delete Sparkay if you want to keep local notes and settings.

## EAS / TestFlight (optional)

Cloud builds and TestFlight require a paid Apple Developer account. Scripts: `eas:build:ios:*`, `eas:submit` — see [Expo EAS docs](https://docs.expo.dev/build/introduction/).

## Docs

- [Changelog](CHANGELOG.md)
- [License](LICENSE)
- [Personal iPhone install](docs/ios-personal-device.md)
- [Architecture ADR](docs/architecture/ADR-001-core-decisions.md)

## License

Sparkay source code is licensed under the
[PolyForm Noncommercial License 1.0.0](https://polyformproject.org/licenses/noncommercial/1.0.0),
with an **additional end-user grant** for official binaries. See [`LICENSE`](LICENSE).

In plain terms:

- **Official binaries** (website / GitHub Releases) are **free to use**, including for commercial use of the app.
- **Source code** is public so others can learn from the project (students, hobbyists, non-commercial experiments).
- **Commercial reuse of the source**, commercial redistribution, or competing products based on this work require a **separate agreement** with Ten Square Software.
- Optional support via [GitHub Sponsors](https://github.com/sponsors/tensquaresoftware) / donations is welcome and does not change these terms.

This is **source-available**, not OSI open source.

## Learn more

- [Expo documentation](https://docs.expo.dev/)
- [Expo Router](https://docs.expo.dev/router/introduction/)
