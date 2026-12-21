## Audio Loader 1.1.1

- Store searches preserve special characters, filters and sign-in across pages. Late replies no longer replace newer results.
- Sound packs and per-sound volume now work with full Steam UI sound URLs. Missing packs and missing sound files fall back to Steam audio.
- Failed pack deletions now report an error and keep the pack in the list.
- Audio Loader checks that the backend is available before patching Steam's sound manager.
- Unloading the plugin removes its Pack Manager routes and stops listening for interface mode changes.

## Install

1. Download `audioloader.star` below.
2. Put it in `Steam\millennium\plugins\`.
3. Restart Steam and enable Audio Loader in Millennium's plugin settings.

To update, replace the old `audioloader.star` and restart Steam. Your packs, sound volumes and settings are kept.

## Requirements

- A Starlight-capable Millennium.
- In Big Picture, the optional [Plugins Hub](https://github.com/DevsNate/PluginsHub-Millennium) plugin shows the panel in Quick Access.

Tested on Windows with Steam build 1797451042 and a local build of Millennium 3.8.0.
