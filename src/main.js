import { init as initClock }                    from './modules/clock.js';
import { init as initEngines }                  from './modules/engines.js';
import { init as initAutocomplete }             from './modules/autocomplete.js';
import { init as initSettings, getSettings }    from './modules/settings.js';
import { render as renderLinks }                from './modules/links.js';
import { navigate }                             from './modules/navigate.js';

function applySettings({ username, links }) {
  document.getElementById('ps1').textContent = `${username} ~ $ `;
  renderLinks(links);
}

initClock();
applySettings(getSettings());
initSettings(applySettings);

const { hide: hideAc } = initAutocomplete();
initEngines(() => { hideAc(); document.getElementById('q').focus(); });

document.getElementById('sf').addEventListener('submit', e => {
  e.preventDefault();
  hideAc();
  navigate(document.getElementById('q').value.trim());
});
