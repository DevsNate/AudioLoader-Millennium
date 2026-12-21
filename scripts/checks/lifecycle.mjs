// Run Millennium's entry point around a stand-in for the upstream Decky plugin.
import assert from 'node:assert/strict';
import { createLoader } from './lib/load-ts.mjs';

const routes = new Map();
const events = [];
globalThis.SteamClient = { UI: {
  GetUIMode: async () => 7,
  RegisterForUIModeChanged: () => ({ unregister: () => events.push('unregister') }),
} };
globalThis.backend = { get_environment: async () => { throw Error('unavailable'); } };
const start = createLoader({
  millennium: { definePlugin: start => start },
  'react/jsx-runtime': { jsx() {}, jsxs() {} },
  'react-icons/ri': {},
  './desktop-window/routes': { setDesktopRouteMode: mode => assert.equal(mode, 7) },
  './settings/appearance-settings': {},
  './settings/store': { loadSettings() {} },
  './shims/server': { routes, serverApi: { routerHook: { removeRoute: path => routes.delete(path) } } },
  './sound-volumes': {
    loadSoundVolumes: async () => {},
    patchSoundVolumes: () => ({ unpatch: () => events.push('volume') }),
  },
  '../src/gamepadAudioFinder': { findAudioParent: () => ({ GamepadUIAudio: { m_AudioPlaybackManager: {} } }) },
  '../src/python': { dummyFuncTest() {} },
  '../src/index': { default() {
    events.push('upstream');
    routes.set('/audiopack-manager', {});
    routes.set('/pack-manager-expanded-view', {});
    return { onDismount: () => events.push('upstream cleanup') };
  } },
})('frontend/index.tsx').default;
await assert.rejects(start(), /unavailable/);
assert.deepEqual(events, [], 'startup failure leaves no audio hooks');
backend.get_environment = async () => ({ packs_linked: true });
const plugin = await start();
assert.equal(routes.size, 2);
plugin.onDismount();
assert.equal(routes.size, 0);
assert.deepEqual(events, ['upstream', 'unregister', 'volume', 'upstream cleanup']);
// Upstream clears its busy state only when the outer call completes.
const notices = [];
const { serverApi } = createLoader({
  millennium: { routerHook: {}, toaster: { toast: message => notices.push(message.body) } },
  '../engine/files': {}, '../engine/store': {},
})('frontend/shims/server.ts');
const remove = () => serverApi.callPluginMethod('delete_pack', { name: 'Tune' });
backend.delete_pack = async () => ({ success: false, message: 'denied' });
const rejected = await remove();
assert.equal(rejected.success, true);
assert.equal(rejected.result.success, false);
assert.match(notices[0], /Could not remove Tune/);
backend.delete_pack = async () => { throw Error('unavailable'); };
assert.equal((await remove()).result.success, false);
backend.delete_pack = async () => ({ success: true });
assert.equal((await remove()).result.success, true);
assert.equal(notices.length, 2);
console.log('Audio Loader lifecycle and uninstall checks passed.');
