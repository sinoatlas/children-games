import { categories, defaultOutfit, itemById, presets } from './catalog.mjs';

const clone = value => structuredClone(value);
const categoryIds = new Set(categories.map(c => c.id));
const valid = (category, id) => typeof id === 'string' && itemById[id]?.category === category;
const signature = outfit => JSON.stringify(categories.map(c => outfit[c.id]));

export function createState() {
  return { version: 1, outfit: { ...defaultOutfit }, history: [], favorites: [], nextFavoriteId: 1, muted: false };
}

function commit(state, outfit) {
  if (signature(outfit) === signature(state.outfit)) return state;
  return { ...state, outfit, history: [...state.history, { ...state.outfit }].slice(-30) };
}

export function selectItem(state, id) {
  const item = itemById[id];
  if (!item) return state;
  const outfit = { ...state.outfit, [item.category]: id };
  if (['top', 'skirt', 'pants'].includes(item.category)) outfit.dress = null;
  if (item.category === 'skirt') outfit.pants = null;
  if (item.category === 'pants') outfit.skirt = null;
  return commit(state, outfit);
}

export function clearItem(state, category) {
  if (!categoryIds.has(category) || !categories.find(c => c.id === category).removable) return state;
  return commit(state, { ...state.outfit, [category]: null });
}

export function applyPreset(state, id) {
  const preset = presets.find(p => p.id === id);
  return preset ? commit(state, { ...preset.outfit }) : state;
}

export function applyOutfit(state, outfit) {
  return commit(state, sanitizeOutfit(outfit));
}

export function undo(state) {
  if (!state.history.length) return state;
  return { ...state, outfit: { ...state.history.at(-1) }, history: state.history.slice(0, -1) };
}

export function reset(state) { return commit(state, { ...defaultOutfit }); }

function sanitizeOutfit(source) {
  if (!source || typeof source !== 'object' || Array.isArray(source)) return { ...defaultOutfit };
  const outfit = { ...defaultOutfit };
  for (const c of categories) {
    if (valid(c.id, source[c.id])) outfit[c.id] = source[c.id];
    else if (source[c.id] === null && (c.removable || ['skirt', 'pants'].includes(c.id))) outfit[c.id] = null;
  }
  if (outfit.pants) outfit.skirt = null;
  if (!outfit.skirt && !outfit.pants) outfit.skirt = defaultOutfit.skirt;
  return outfit;
}

export function saveFavorite(state) {
  if (state.favorites.length >= 12 || state.favorites.some(f => signature(f.outfit) === signature(state.outfit))) return state;
  const next = state.nextFavoriteId;
  return { ...state, nextFavoriteId: next + 1, favorites: [...state.favorites, { id: `favorite-${next}`, name: `我的搭配 ${next}`, outfit: { ...state.outfit } }] };
}

export function deleteFavorite(state, id) { return { ...state, favorites: state.favorites.filter(f => f.id !== id) }; }

export function serialize(state) {
  return JSON.stringify({ version: 1, outfit: state.outfit, favorites: state.favorites, nextFavoriteId: state.nextFavoriteId, muted: state.muted });
}

export function restore(text) {
  try {
    if (typeof text !== 'string' || text.length > 100000) return createState();
    const raw = JSON.parse(text);
    if (!raw || raw.version !== 1 || typeof raw.outfit !== 'object') return createState();
    const favorites = [];
    for (const f of Array.isArray(raw.favorites) ? raw.favorites.slice(0, 12) : []) {
      if (!f || !f.outfit || !/^favorite-\d+$/.test(f.id)) continue;
      if (favorites.some(existing => existing.id === f.id)) continue;
      favorites.push({ id: f.id, name: String(f.name || '我的搭配').slice(0, 40), outfit: sanitizeOutfit(f.outfit) });
    }
    const maxId = Math.max(0, ...favorites.map(f => Number(f.id.split('-')[1])));
    return { ...createState(), outfit: sanitizeOutfit(raw.outfit), favorites, nextFavoriteId: Math.max(maxId + 1, Number.isSafeInteger(raw.nextFavoriteId) ? raw.nextFavoriteId : 1), muted: raw.muted === true };
  } catch { return createState(); }
}

export function readStorage(storage, key) {
  try { return restore(storage.getItem(key)); } catch { return createState(); }
}

export function writeStorage(storage, key, state) {
  try { storage.setItem(key, serialize(state)); return true; } catch { return false; }
}
