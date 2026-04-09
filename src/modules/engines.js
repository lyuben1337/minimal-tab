export const ENGINES = {
  google: q => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
  ddg:    q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  github: q => `https://github.com/search?q=${encodeURIComponent(q)}`,
  so:     q => `https://stackoverflow.com/search?q=${encodeURIComponent(q)}`,
};

export const SUGGEST = {
  google: q => `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(q)}`,
  ddg:    q => `https://duckduckgo.com/ac/?q=${encodeURIComponent(q)}&type=list`,
  github: null,
  so:     null,
};

let activeEngine = localStorage.getItem('mt_engine') || 'google';

export const getActiveEngine = () => activeEngine;

export function init(onEngineChange) {
  document.querySelectorAll('.engine-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.engine === activeEngine);

    btn.addEventListener('click', () => {
      document.querySelector('.engine-btn.active').classList.remove('active');
      btn.classList.add('active');
      activeEngine = btn.dataset.engine;
      localStorage.setItem('mt_engine', activeEngine);
      onEngineChange?.();
    });
  });
}
