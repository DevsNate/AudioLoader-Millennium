import type { Pack } from "./classes";

// Millennium: Steam now resolves sound assets against import.meta.url.
// Only Steam UI files qualify. Leave chat/CDN URLs untouched.
export function soundName(url: unknown) {
  if (typeof url !== "string") return null;
  const path = url.startsWith(location.origin + "/") ? url.slice(location.origin.length) : url;
  return /^\/sounds\/([\w.-]+)(?:[?#].*)?$/.exec(path)?.[1] ?? null;
}

export function packSound(url: string, active: string, packs: Pack[]) {
  if (active === "Default") return url;
  const name = soundName(url);
  if (!name) return url;
  const pack = packs.find(p => p.name === active && !p.music);
  if (!pack?.truncatedPackPath || pack.ignore.some(item => item === name)) return url;
  const files: unknown = (pack.mappings as Record<string, unknown>)[name];
  const choices = Array.isArray(files) ? files.filter(file =>
    typeof file === "string" && pack.files[file.replace(/\\/g, "/").toLowerCase()] === true
  ) : [];
  const file = choices.length ? choices[Math.floor(Math.random() * choices.length)] : name;
  if (!choices.length && !pack.files[name.toLowerCase()]) return url;
  return "/sounds_custom/" + encodeURIComponent(pack.truncatedPackPath) + "/" +
    file.split(/[\\/]/).map(encodeURIComponent).join("/");
}
