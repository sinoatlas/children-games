export const DEDICATION = '献给尤子青的游戏，愿你像艾莎公主一样勇敢，美丽~';
const letters = Array.from(DEDICATION);
export function dedicationFrame(milliseconds, reducedMotion = false) {
  const count = reducedMotion ? letters.length : Math.max(0, Math.min(letters.length, Math.floor((milliseconds - 600) / 190)));
  return { text: letters.slice(0, count).join(''), finished: count === letters.length };
}

export function showIntro(onEnter) {
  const overlay = document.getElementById('intro');
  const words = document.getElementById('dedication');
  const enter = document.getElementById('enter-game');
  const skip = document.getElementById('skip-intro');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const started = performance.now();
  let frameId;
  let entered = false;
  function tick(now) {
    const frame = dedicationFrame(now - started, reducedMotion);
    if (words.textContent !== frame.text) words.textContent = frame.text;
    if (frame.finished) { enter.hidden = false; overlay.classList.add('intro-complete'); }
    else frameId = requestAnimationFrame(tick);
  }
  function open() {
    if (entered) return;
    entered = true;
    cancelAnimationFrame(frameId);
    overlay.classList.add('intro-leaving');
    overlay.setAttribute('aria-hidden', 'true');
    onEnter();
    setTimeout(() => { overlay.hidden = true; document.querySelector('.category-button[aria-pressed="true"]')?.focus({ preventScroll: true }); }, reducedMotion ? 0 : 450);
  }
  enter.addEventListener('click', open);
  skip.addEventListener('click', open);
  frameId = requestAnimationFrame(tick);
  return open;
}
