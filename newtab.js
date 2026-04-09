(() => {
  /* ══════════════════════════════════════
     CLOCK
  ══════════════════════════════════════ */
  const p = n => String(n).padStart(2, '0');
  const DAYS   = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  function tick() {
    const d = new Date();
    document.getElementById('clock').textContent =
      `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
    document.getElementById('date').textContent =
      `${DAYS[d.getDay()]}  ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  }
  tick();
  setInterval(tick, 1000);

  /* ══════════════════════════════════════
     LINKS
  ══════════════════════════════════════ */
  const DEFAULT_LINKS = [
    { name: 'github',     url: 'https://github.com' },
    { name: 'hackernews', url: 'https://news.ycombinator.com' },
    { name: 'lobsters',   url: 'https://lobste.rs' },
    { name: 'r/linux',    url: 'https://www.reddit.com/r/linux' },
    { name: 'r/unixporn', url: 'https://www.reddit.com/r/unixporn' },
    { name: 'arch wiki',  url: 'https://wiki.archlinux.org' },
  ];

  function getLinks() {
    try {
      const s = localStorage.getItem('mt_links');
      return s ? JSON.parse(s) : DEFAULT_LINKS;
    } catch { return DEFAULT_LINKS; }
  }

  function saveLinks(arr) {
    localStorage.setItem('mt_links', JSON.stringify(arr));
  }

  function renderLinks() {
    const row = document.getElementById('links-row');
    row.innerHTML = '';
    getLinks().forEach((lnk, i) => {
      const wrap = document.createElement('span');
      wrap.className = 'link-wrap';

      const a = document.createElement('a');
      a.href = lnk.url;
      a.textContent = lnk.name;

      const del = document.createElement('button');
      del.className = 'link-del';
      del.textContent = '×';
      del.title = 'remove';
      del.addEventListener('click', () => {
        const links = getLinks();
        links.splice(i, 1);
        saveLinks(links);
        renderLinks();
      });

      wrap.appendChild(a);
      wrap.appendChild(del);
      row.appendChild(wrap);
    });
  }

  renderLinks();

  document.getElementById('edit-toggle').addEventListener('click', () => {
    document.body.classList.toggle('edit-mode');
  });

  document.getElementById('add-confirm').addEventListener('click', () => {
    const name = document.getElementById('add-name').value.trim();
    let   url  = document.getElementById('add-url').value.trim();
    if (!name || !url) return;
    if (!/^https?:\/\//.test(url)) url = 'https://' + url;
    const links = getLinks();
    links.push({ name, url });
    saveLinks(links);
    renderLinks();
    document.getElementById('add-name').value = '';
    document.getElementById('add-url').value  = '';
  });

  document.getElementById('add-url').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); document.getElementById('add-confirm').click(); }
  });

  /* ══════════════════════════════════════
     ENGINES
  ══════════════════════════════════════ */
  const ENGINES = {
    google: q => `https://www.google.com/search?q=${encodeURIComponent(q)}`,
    ddg:    q => `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
    github: q => `https://github.com/search?q=${encodeURIComponent(q)}`,
    so:     q => `https://stackoverflow.com/search?q=${encodeURIComponent(q)}`,
  };

  const SUGGEST = {
    google: q => `https://suggestqueries.google.com/complete/search?client=firefox&q=${encodeURIComponent(q)}`,
    ddg:    q => `https://duckduckgo.com/ac/?q=${encodeURIComponent(q)}&type=list`,
    github: null,
    so:     null,
  };

  let activeEngine = localStorage.getItem('mt_engine') || 'google';

  document.querySelectorAll('.engine-btn').forEach(btn => {
    if (btn.dataset.engine === activeEngine) btn.classList.add('active');
    else btn.classList.remove('active');

    btn.addEventListener('click', () => {
      document.querySelector('.engine-btn.active').classList.remove('active');
      btn.classList.add('active');
      activeEngine = btn.dataset.engine;
      localStorage.setItem('mt_engine', activeEngine);
      hideAc();
      document.getElementById('q').focus();
    });
  });

  /* ══════════════════════════════════════
     AUTOCOMPLETE
  ══════════════════════════════════════ */
  const acList = document.getElementById('ac-list');
  const qInput = document.getElementById('q');
  let acSuggestions = [];
  let acIdx = -1;
  let debounceT;

  function showAc(items) {
    acSuggestions = items;
    acIdx = -1;
    acList.innerHTML = '';
    if (!items.length) { acList.classList.remove('open'); return; }
    items.forEach((text, i) => {
      const div = document.createElement('div');
      div.className = 'ac-item';
      div.textContent = text;
      div.addEventListener('mousedown', e => { e.preventDefault(); selectAc(i); });
      acList.appendChild(div);
    });
    acList.classList.add('open');
  }

  function hideAc() {
    acList.classList.remove('open');
    acIdx = -1;
  }

  function moveAc(dir) {
    const items = acList.querySelectorAll('.ac-item');
    if (!items.length) return;
    items[acIdx]?.classList.remove('sel');
    acIdx = (acIdx + dir + items.length + 1) % (items.length + 1) - 0;
    if (acIdx >= items.length) acIdx = dir > 0 ? 0 : items.length - 1;
    items[acIdx]?.classList.add('sel');
    if (acIdx >= 0 && acIdx < acSuggestions.length) {
      qInput.value = acSuggestions[acIdx];
    }
  }

  function selectAc(i) {
    qInput.value = acSuggestions[i];
    hideAc();
    navigate(qInput.value);
  }

  async function fetchSuggest(q) {
    const makeUrl = SUGGEST[activeEngine];
    if (!makeUrl || !q) return [];
    try {
      const r = await fetch(makeUrl(q));
      const data = await r.json();
      return (data[1] || []).slice(0, 8);
    } catch { return []; }
  }

  qInput.addEventListener('input', () => {
    clearTimeout(debounceT);
    const v = qInput.value.trim();
    if (!v) { hideAc(); return; }
    debounceT = setTimeout(async () => {
      const s = await fetchSuggest(v);
      showAc(s);
    }, 180);
  });

  qInput.addEventListener('keydown', e => {
    if (!acList.classList.contains('open')) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); moveAc(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); moveAc(-1); }
    else if (e.key === 'Escape') { hideAc(); }
  });

  document.addEventListener('click', e => {
    if (!e.target.closest('.search-outer')) hideAc();
  });

  /* ══════════════════════════════════════
     SUBMIT / NAVIGATE
  ══════════════════════════════════════ */
  function navigate(v) {
    if (!v) return;
    if (/^(https?:\/\/|localhost|[\w-]+\.[\w.-]+\/?)/.test(v)) {
      window.location.href = v.startsWith('http') ? v : 'https://' + v;
    } else {
      window.location.href = ENGINES[activeEngine](v);
    }
  }

  document.getElementById('sf').addEventListener('submit', e => {
    e.preventDefault();
    hideAc();
    navigate(qInput.value.trim());
  });
})();
