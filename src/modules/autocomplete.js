import { SUGGEST, getActiveEngine } from './engines.js';
import { navigate } from './navigate.js';

const DEBOUNCE_MS  = 180;
const MAX_RESULTS  = 8;

async function fetchSuggestions(q) {
  const makeUrl = SUGGEST[getActiveEngine()];
  if (!makeUrl || !q) return [];
  try {
    const r    = await fetch(makeUrl(q));
    const data = await r.json();
    return (data[1] || []).slice(0, MAX_RESULTS);
  } catch {
    return [];
  }
}

export function init() {
  const acList = document.getElementById('ac-list');
  const qInput = document.getElementById('q');

  let suggestions = [];
  let selIdx      = -1;
  let debounceT;

  function show(items) {
    suggestions = items;
    selIdx      = -1;
    acList.innerHTML = '';

    if (!items.length) { acList.classList.remove('open'); return; }

    items.forEach((text, i) => {
      const div = document.createElement('div');
      div.className   = 'ac-item';
      div.textContent = text;
      div.addEventListener('mousedown', e => { e.preventDefault(); select(i); });
      acList.appendChild(div);
    });

    acList.classList.add('open');
  }

  function hide() {
    acList.classList.remove('open');
    selIdx = -1;
  }

  function move(dir) {
    const items = acList.querySelectorAll('.ac-item');
    if (!items.length) return;

    items[selIdx]?.classList.remove('sel');
    selIdx = (selIdx + dir + items.length + 1) % (items.length + 1);
    if (selIdx >= items.length) selIdx = dir > 0 ? 0 : items.length - 1;

    items[selIdx]?.classList.add('sel');
    if (selIdx >= 0 && selIdx < suggestions.length) {
      qInput.value = suggestions[selIdx];
    }
  }

  function select(i) {
    qInput.value = suggestions[i];
    hide();
    navigate(qInput.value);
  }

  qInput.addEventListener('input', () => {
    clearTimeout(debounceT);
    const v = qInput.value.trim();
    if (!v) { hide(); return; }
    debounceT = setTimeout(async () => show(await fetchSuggestions(v)), DEBOUNCE_MS);
  });

  qInput.addEventListener('keydown', e => {
    if (!acList.classList.contains('open')) return;
    if      (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
    else if (e.key === 'ArrowUp')   { e.preventDefault(); move(-1); }
    else if (e.key === 'Escape')    { hide(); }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.search-outer')) hide();
  });

  return { hide };
}
