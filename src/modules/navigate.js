import { ENGINES, getActiveEngine } from './engines.js';

const IS_URL = /^(https?:\/\/|localhost|[\w-]+\.[\w.-]+\/?)/;

export function navigate(v) {
  if (!v) return;
  if (IS_URL.test(v)) {
    window.location.href = v.startsWith('http') ? v : 'https://' + v;
  } else {
    window.location.href = ENGINES[getActiveEngine()](v);
  }
}
