# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-11

### Added

- First version of the Wekiwi integration: a monthly price calendar (€/kWh) typed in the configuration, exposed as a device with the current and next month prices.
- `price_changed` scene trigger, `refresh_prices` scene action and `price_status` dashboard widget.
- `check_calendar` configuration action, documentation and manifest texts in English, French, German and Spanish; available in France only.

### Removed

- The template demo devices (weather station, switch, light, plug, motion sensor, camera), the Open-Meteo example and their manifest entries, tests and documentation.

### Changed

- The SDK `@gladysassistant/integration-sdk` is already at its latest version (0.16.1).

[Unreleased]: https://github.com/gboulvin/gladys-wekiwi/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-wekiwi/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-wekiwi/releases/tag/v1.1.0
