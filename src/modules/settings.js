const STORAGE_KEY = 'mt_settings';
const LEGACY_LINKS_KEY = 'mt_links';

export const DEFAULT_SETTINGS = {
  username: 'vlad@arch',
  links: [
    { name: 'github',     url: 'https://github.com' },
    { name: 'hackernews', url: 'https://news.ycombinator.com' },
    { name: 'lobsters',   url: 'https://lobste.rs' },
    { name: 'r/linux',    url: 'https://www.reddit.com/r/linux' },
    { name: 'r/unixporn', url: 'https://www.reddit.com/r/unixporn' },
    { name: 'arch wiki',  url: 'https://wiki.archlinux.org' },
  ],
};

export function getSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };

    // migrate from old per-key storage
    const oldLinks = localStorage.getItem(LEGACY_LINKS_KEY);
    if (oldLinks) {
      const settings = { ...DEFAULT_SETTINGS, links: JSON.parse(oldLinks) };
      saveSettings(settings);
      localStorage.removeItem(LEGACY_LINKS_KEY);
      return settings;
    }

    return structuredClone(DEFAULT_SETTINGS);
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveSettings(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function exportSettings() {
  const json = JSON.stringify(getSettings(), null, 2);
  const a = document.createElement('a');
  a.href     = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  a.download = 'minimal-tab.json';
  a.click();
  URL.revokeObjectURL(a.href);
}

export function importSettings(onImport) {
  const input = document.createElement('input');
  input.type   = 'file';
  input.accept = '.json,application/json';
  input.addEventListener('change', async () => {
    if (!input.files[0]) return;
    try {
      const data = JSON.parse(await input.files[0].text());
      saveSettings(data);
      onImport(data);
    } catch (err) {
      document.getElementById('settings-error').textContent = err.message;
    }
  });
  input.click();
}

export function init(onApply) {
  const overlay  = document.getElementById('settings-overlay');
  const textarea = document.getElementById('settings-json');
  const errorEl  = document.getElementById('settings-error');

  function open() {
    textarea.value = JSON.stringify(getSettings(), null, 2);
    errorEl.textContent = '';
    overlay.classList.add('open');
    textarea.focus();
  }

  function close() {
    overlay.classList.remove('open');
  }

  document.getElementById('settings-open').addEventListener('click', open);
  document.getElementById('settings-close').addEventListener('click', close);
  overlay.addEventListener('click', e => { if (e.target === overlay) close(); });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && overlay.classList.contains('open')) close();
  });

  document.getElementById('settings-apply').addEventListener('click', () => {
    try {
      const data = JSON.parse(textarea.value);
      saveSettings(data);
      onApply(data);
      close();
    } catch (err) {
      errorEl.textContent = err.message;
    }
  });

  document.getElementById('settings-export').addEventListener('click', exportSettings);

  document.getElementById('settings-import').addEventListener('click', () => {
    importSettings(data => {
      onApply(data);
      textarea.value      = JSON.stringify(data, null, 2);
      errorEl.textContent = '';
    });
  });
}
