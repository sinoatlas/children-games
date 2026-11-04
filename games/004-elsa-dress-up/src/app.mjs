import { categories, items, itemById, presets, defaultOutfit } from './catalog.mjs';
import { createState, selectItem, clearItem, applyPreset, applyOutfit, undo, reset, saveFavorite, deleteFavorite, readStorage, writeStorage } from './state.mjs';
import { createLatestLoader, loadOutfit, drawScene, drawThumbnail, exportScene } from './render.mjs';
import { icon } from './icons.mjs';
import { showIntro } from './intro.mjs';

const $ = id => document.getElementById(id);
const STORAGE_KEY = 'youyoustar-elsa-wardrobe-v1';
let storage;
try { storage = window.localStorage; } catch { /* Private mode can disable storage. */ }
let state = readStorage(storage, STORAGE_KEY);
let desired = state;
let categoryId = 'dress';
let page = 0;
let isReady = false;
let toastTimer;
let audio;
let photoURL;
let canPersist = true;
let saveWarningShown = false;
let introEntered = false;
const modal = $('modal');
const requestScene = createLatestLoader(next => loadOutfit(next.outfit));

function toast(message) {
  clearTimeout(toastTimer); $('toast').textContent = message; $('toast').hidden = false;
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, 2800);
}

function warnAboutSaving() {
  if (!canPersist && introEntered && !saveWarningShown) {
    saveWarningShown = true;
    toast('这次可以玩，关闭后收藏可能留不住；喜欢的搭配记得拍照保存');
  }
}

function chime() {
  if (desired.muted) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    audio ||= new Audio(); audio.resume().catch(() => {});
    const gain = audio.createGain(); gain.gain.setValueAtTime(.035, audio.currentTime); gain.gain.exponentialRampToValueAtTime(.001, audio.currentTime + .36); gain.connect(audio.destination);
    const oscillator = audio.createOscillator(); oscillator.type = 'sine'; oscillator.frequency.setValueAtTime(880, audio.currentTime); oscillator.frequency.exponentialRampToValueAtTime(1320, audio.currentTime + .16); oscillator.connect(gain); oscillator.start(); oscillator.stop(audio.currentTime + .36);
  } catch { /* Visual controls remain available if audio is unavailable. */ }
}

function equipped(id) {
  const item = itemById[id];
  return !!item && desired.outfit[item.category] === id && !(desired.outfit.dress && ['top', 'skirt', 'pants'].includes(item.category));
}

function refreshSelection() {
  for (const button of document.querySelectorAll('.item-card[data-item-id]')) button.setAttribute('aria-pressed', String(equipped(button.dataset.itemId)));
  const empty = document.querySelector('.empty-card');
  if (empty) empty.setAttribute('aria-pressed', String(!desired.outfit[categoryId]));
  $('undo').disabled = !desired.history.length;
  $('sound').innerHTML = icon(desired.muted ? 'mute' : 'sound');
  $('sound').setAttribute('aria-label', desired.muted ? '打开声音' : '关闭声音');
}

function transition(next, playSound = true) {
  desired = next;
  refreshSelection();
  if (playSound) chime();
  $('changing').hidden = !isReady;
  return requestScene(next, (value, assets) => {
    state = value; desired = value;
    drawScene($('stage'), state.outfit, assets);
    isReady = true; $('stage-status').hidden = true; $('changing').hidden = true;
    canPersist = writeStorage(storage, STORAGE_KEY, state);
    warnAboutSaving();
    refreshSelection();
  }, error => {
    console.warn('Wardrobe image loading failed:', error.message);
    desired = state; $('changing').hidden = true; refreshSelection();
    if (isReady) toast('这件衣服还没准备好，再点一次试试');
    else { $('stage-status').hidden = false; $('status-text').textContent = '图片没有加载好，再试一次吧'; $('retry').hidden = false; }
  });
}

function renderCategories() {
  $('categories').replaceChildren();
  for (const c of categories) {
    const button = document.createElement('button'); button.className = 'category-button'; button.dataset.category = c.id; button.setAttribute('aria-pressed', String(c.id === categoryId));
    button.innerHTML = `${icon(c.icon)}<span>${c.name}</span>`;
    button.addEventListener('click', () => {
      categoryId = c.id; page = 0; chime();
      for (const other of $('categories').children) other.setAttribute('aria-pressed', String(other === button));
      renderItems();
    });
    $('categories').append(button);
  }
}

function renderItems() {
  const category = categories.find(c => c.id === categoryId);
  const categoryItems = items.filter(i => i.category === categoryId);
  const options = category.removable ? [null, ...categoryItems] : categoryItems;
  const pages = Math.ceil(options.length / 6);
  page = Math.min(page, pages - 1);
  $('category-title').textContent = category.name;
  $('item-count').textContent = categoryItems.length;
  $('page-info').textContent = `${page + 1} / ${pages}`;
  $('previous').disabled = page === 0; $('next').disabled = page >= pages - 1;
  $('items').replaceChildren();
  for (const item of options.slice(page * 6, page * 6 + 6)) {
    const button = document.createElement('button'); button.className = 'item-card';
    if (!item) {
      button.classList.add('empty-card'); button.innerHTML = '<span class="empty-symbol">∅</span><span class="item-name">先不戴</span>';
      if (categoryId === 'dress') button.lastElementChild.textContent = '换分体装';
      if (categoryId === 'outer') button.lastElementChild.textContent = '先不披';
      button.setAttribute('aria-label', categoryId === 'dress' ? '换回上衣和短裙或裤子' : `卸下${category.name}`);
      button.addEventListener('click', () => transition(clearItem(desired, categoryId)));
    } else {
      button.dataset.itemId = item.id; button.setAttribute('aria-label', item.name);
      const canvas = document.createElement('canvas'); canvas.width = 240; canvas.height = 250; canvas.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span'); label.className = 'item-name'; label.textContent = item.name;
      button.append(canvas, label);
      drawThumbnail(canvas, item).catch(() => { label.textContent = item.name; });
      button.addEventListener('click', () => transition(selectItem(desired, item.id)));
    }
    $('items').append(button);
  }
  refreshSelection();
}

function openModal(title) { $('modal-title').textContent = title; $('modal-content').replaceChildren(); if (!modal.open) modal.showModal(); }
function closeModal() { modal.close(); if (photoURL) { URL.revokeObjectURL(photoURL); photoURL = undefined; } }

function outfitCanvas(outfit) {
  const canvas = document.createElement('canvas'); canvas.width = 256; canvas.height = 384;
  loadOutfit(outfit).then(assets => drawScene(canvas, outfit, assets)).catch(() => {});
  return canvas;
}

function showPresets() {
  openModal('今天，想成为哪一种公主？');
  const grid = document.createElement('div'); grid.className = 'preset-grid';
  for (const preset of presets) {
    const button = document.createElement('button'); button.className = 'preset-card';
    const label = document.createElement('span'); label.textContent = preset.name;
    button.append(outfitCanvas(preset.outfit), label);
    button.addEventListener('click', () => { closeModal(); transition(applyPreset(desired, preset.id)); });
    grid.append(button);
  }
  $('modal-content').append(grid);
}

function showGallery() {
  openModal('尤子青的魔法相册');
  if (!desired.favorites.length) { const message = document.createElement('p'); message.className = 'empty-album'; message.textContent = '把喜欢的搭配收藏起来，\n这里就会有你的小小作品啦。'; $('modal-content').append(message); return; }
  const grid = document.createElement('div'); grid.className = 'gallery-grid';
  for (const favorite of desired.favorites) {
    const card = document.createElement('div'); card.className = 'gallery-card';
    const name = document.createElement('div'); name.textContent = favorite.name;
    const wear = document.createElement('button'); wear.textContent = '穿上这套';
    wear.addEventListener('click', () => { closeModal(); transition(applyOutfit(desired, favorite.outfit)); });
    const remove = document.createElement('button'); remove.textContent = '移出相册'; remove.setAttribute('aria-label', `移除${favorite.name}`);
    remove.addEventListener('click', () => { transition(deleteFavorite(desired, favorite.id), false); showGallery(); });
    card.append(outfitCanvas(favorite.outfit), name, wear, remove); grid.append(card);
  }
  $('modal-content').append(grid);
}

async function takePhoto() {
  if (!isReady) return toast('等公主准备好，就能拍照啦');
  const outfit = { ...state.outfit };
  try {
    const blob = await exportScene(outfit);
    openModal('把这份魔法保存下来');
    photoURL = URL.createObjectURL(blob);
    const preview = document.createElement('img'); preview.className = 'photo-preview'; preview.src = photoURL; preview.alt = '尤子青搭配的艾莎公主';
    const download = document.createElement('a'); download.className = 'download-photo'; download.href = photoURL; download.download = '尤子青的冰雪公主.png'; download.textContent = '保存图片';
    const tip = document.createElement('p'); tip.className = 'photo-tip'; tip.textContent = '也可以长按图片，保存到平板相册';
    $('modal-content').append(preview, download, tip); chime();
  } catch { toast('照片还没有保存好，请再试一次'); }
}

$('brand-icon').innerHTML = icon('snow');
$('undo').innerHTML = icon('undo');
$('close-modal').innerHTML = icon('close');
$('previous').innerHTML = icon('arrow'); $('next').innerHTML = icon('arrow');
for (const [id, symbol] of [['presets', 'dress'], ['favorite', 'heart'], ['gallery', 'album'], ['photo', 'camera'], ['reset', 'snow']]) $(id).querySelector('span').innerHTML = icon(symbol);
$('undo').addEventListener('click', () => transition(undo(desired)));
$('sound').addEventListener('click', () => transition({ ...desired, muted: !desired.muted }, false));
$('previous').addEventListener('click', () => { page--; renderItems(); chime(); });
$('next').addEventListener('click', () => { page++; renderItems(); chime(); });
$('presets').addEventListener('click', showPresets);
$('gallery').addEventListener('click', showGallery);
$('favorite').addEventListener('click', () => {
  if (desired.favorites.length >= 12) return toast('相册放满啦，可以先移出一套搭配');
  const next = saveFavorite(desired);
  if (next === desired) return toast('这套已经放进相册啦');
  transition(next, false); toast(canPersist ? '收藏好啦，真漂亮！' : '已放进本次相册，喜欢的话记得拍照保存');
});
$('photo').addEventListener('click', takePhoto);
$('reset').addEventListener('click', () => transition(reset(desired)));
$('close-modal').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
modal.addEventListener('cancel', () => { if (photoURL) { URL.revokeObjectURL(photoURL); photoURL = undefined; } });
$('retry').addEventListener('click', () => { $('retry').hidden = true; $('status-text').textContent = '魔法衣橱正在准备…'; transition(desired, false); });
renderCategories(); renderItems();
showIntro(() => { introEntered = true; warnAboutSaving(); chime(); });
transition(state, false);
