const paths = {
  crown: '<path d="m9 45-3-24 15 9L32 10l11 20 15-9-3 24Z"/><path d="M10 51h44"/><circle cx="32" cy="36" r="4"/>',
  hair: '<path d="M14 51V30C14 7 50 7 50 30v21M19 30c8-1 14-7 17-13 3 8 7 11 12 12M22 47c-6 10 7 9 3 17M43 46c7 8-1 11 4 16"/>',
  top: '<path d="m23 13-16 12 10 12 6-5v23h18V32l6 5 10-12-16-12c-3 8-15 8-18 0Z"/>',
  dress: '<path d="m24 10 8 5 8-5 6 12-8 13 17 22H9l17-22-8-13Z"/><path d="M26 35h12M24 52l8-15 8 15"/>',
  skirt: '<path d="M23 14h18l15 38c-12 6-36 6-48 0Z"/><path d="M23 21h18M25 28l-7 23M32 28v25M39 28l7 23"/>',
  cape: '<path d="M25 12c-11 10-15 30-20 42 14 6 40 6 54 0-5-12-9-32-20-42-3 9-11 9-14 0Z"/><path d="M28 22 19 50M36 22l9 28"/>',
  glove: '<path d="m17 53-4-18c-2-9 5-8 8 0V15c0-6 6-6 6 0v14-18c0-6 6-6 6 0v18-15c0-6 6-6 6 0v16-10c0-5 6-5 6 0v19c0 7-3 10-5 14Z"/>',
  necklace: '<path d="M10 15c1 33 43 33 44 0M15 15c1 25 33 25 34 0M32 41l8 8-8 10-8-10Z"/>',
  bag: '<rect x="11" y="26" width="42" height="30" rx="8"/><path d="M22 26v-8a10 10 0 0 1 20 0v8M11 36c12 10 30 10 42 0"/><circle cx="32" cy="41" r="3"/>',
  wand: '<path d="m30 36-18 22M42 6l4 10 11 1-8 8 2 11-10-5-10 5 2-11-8-8 12-1Z"/><path d="M10 14v8M6 18h8M49 45v9M45 50h8"/>',
  shoe: '<path d="M12 18c5 13 13 21 25 21l11-8c4 3 10 13 10 20H8l-2-17Z"/><path d="m36 39-7 8M13 19l9-3"/>',
  pants: '<path d="M17 10h30l3 47H35l-3-28-3 28H14Z"/><path d="M17 19h30M23 10v10"/>',
  landscape: '<rect x="7" y="10" width="50" height="44" rx="7"/><circle cx="43" cy="23" r="6"/><path d="m7 46 15-19 13 15 7-7 15 15"/>',
  undo: '<path d="M22 17 9 29l13 12M11 29h26c20 0 20 27 0 27H26"/>',
  sound: '<path d="m10 24 12 0 13-12v40L22 40H10Z"/><path d="M43 23c6 5 6 13 0 18M49 15c13 10 13 24 0 34"/>',
  mute: '<path d="m10 24 12 0 13-12v40L22 40H10ZM44 25l13 14M57 25 44 39"/>',
  heart: '<path d="M32 55 9 33C-5 16 19 1 32 19 45 1 69 16 55 33Z"/>',
  album: '<rect x="11" y="8" width="43" height="48" rx="6"/><path d="M20 8v48M27 43l7-10 6 7 5-4 6 10"/><circle cx="40" cy="24" r="4"/>',
  camera: '<path d="M8 20h12l5-8h14l5 8h12v34H8Z"/><circle cx="32" cy="36" r="11"/>',
  close: '<path d="m17 17 30 30M47 17 17 47"/>',
  snow: '<path d="M32 5v54M8 18l48 28M8 46l48-28M23 11l9 8 9-8M23 53l9-8 9 8M9 29l12-3-3-12M55 35l-12 3 3 12M9 35l12 3-3 12M55 29l-12-3 3-12"/>',
  arrow: '<path d="m25 13 19 19-19 19"/>',
};
export function icon(name, className = '') {
  return `<svg class="icon ${className}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.snow}</svg>`;
}
