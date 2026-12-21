import assert from 'node:assert/strict';
import { createLoader } from './lib/load-ts.mjs';

globalThis.location = { origin: 'https://steamloopback.host' };
const load = createLoader({
  'decky-frontend-lib': { afterPatch: (_, key, handler) => handler },
  'react/jsx-runtime': {}, react: {}, './engine/files': { fromBackendJson: x => x },
});
const { packSound, soundName } = load('src/soundPath.ts');
const file = 'deck_ui_navigation.wav';
const path = '/sounds/' + file;
const pack = { name: 'PS5', truncatedPackPath: 'PS5 Sounds', ignore: [], mappings: {}, files: { [file]: true, "sub/test #1.wav": true } };
for (const url of [path, location.origin + path, location.origin + path + '?v=2']) {
  assert.equal(soundName(url), file);
  assert.equal(packSound(url, 'PS5', [pack]), '/sounds_custom/PS5%20Sounds/' + file);
  assert.equal(packSound(url, 'Default', [pack]), url);
  assert.equal(packSound(url, 'PS5', []), url);
  assert.equal(packSound(url, 'PS5', [{ ...pack, ignore: [file] }]), url);
}
for (const url of ['https://cdn.example' + path, location.origin + '.example' + path, '/chat/test.wav', null]) {
  assert.equal(soundName(url), null);
  assert.equal(packSound(url, 'PS5', [pack]), url);
}
assert.equal(packSound('/sounds/camera1.wav', 'PS5', [pack]), '/sounds/camera1.wav');
pack.mappings[file] = ['missing.wav', 'sub/test #1.wav'];
assert.equal(packSound(path, 'PS5', [pack]), '/sounds_custom/PS5%20Sounds/sub/test%20%231.wav');
globalThis.backend = { get_sound_volumes: async () => ({ [file]: 0.42 }) };
const { loadSoundVolumes, patchSoundVolumes } = load('frontend/sound-volumes.tsx');
await loadSoundVolumes();
const node = { gain: {}, connect() {} };
const playback = { m_Manager: { context: { createGain: () => node } }, PlayBuffer: (_, dest) => dest };
patchSoundVolumes({})([location.origin + path], playback);
assert.equal(playback.PlayBuffer({}, {}), node);
assert.equal(node.gain.value, 0.42);
console.log('Steam absolute and relative audio URLs, fallback, mappings and volume passed.');
