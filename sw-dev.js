// sw-dev.js — background service worker (DEV ONLY)
// Polls dev.py server every 500ms. Calls chrome.runtime.reload() on change.
// This file is NOT included in the production manifest.

const DEV_SERVER = 'http://localhost:9999/version';
const POLL_MS    = 500;

let lastVersion = null;

async function check() {
  try {
    const r = await fetch(DEV_SERVER, { cache: 'no-store' });
    if (!r.ok) return;
    const v = await r.text();
    if (lastVersion === null) {
      lastVersion = v;
      console.log('[dev] connected to dev-server, watching for changes…');
      return;
    }
    if (v !== lastVersion) {
      console.log(`[dev] change detected (v${v}), reloading extension…`);
      chrome.runtime.reload();
    }
  } catch {
    // dev server not running — fail silently
  }
}

check();
setInterval(check, POLL_MS);
