(() => {
  'use strict';
  const view = document.getElementById('viewCount');
  const status = document.getElementById('viewStatus');
  const badge = document.getElementById('viewsBadge');
  if (!view) return;
  // Keep the existing public counter. Do not reset or seed it.
  const api = 'https://abacus.jasoncameron.dev';
  const counter = 'markomilicevic966-ops.github.io-bigboss/views';
  const sessionKey = 'bigboss_visit_last_seen';
  const cacheKey = 'bigboss_views_last_verified';
  const sessionDuration = 30 * 60 * 1000;
  const now = Date.now();
  const valid = value => Number.isSafeInteger(value) && value >= 0;
  let alreadyCounted = false;
  let cached = null;
  try {
    const value = localStorage.getItem(cacheKey);
    if (value !== null && valid(Number(value))) cached = Number(value);
  } catch (_) {}
  try {
    const previous = Number(sessionStorage.getItem(sessionKey));
    alreadyCounted = previous > 0 && now >= previous && now - previous < sessionDuration;
    // Mark the attempt before fetch so quick navigation or a timeout won't
    // cause another hit for the same visit. The next page will GET instead.
    sessionStorage.setItem(sessionKey, String(now));
  } catch (_) {}
  function display(value, stale = false) {
    view.textContent = value === null ? 'Unavailable' : value.toLocaleString('en-US');
    if (badge) badge.dataset.stale = String(stale || value === null);
    if (status) status.textContent = stale && value !== null ? '(cached)' : '';
    if (badge) badge.title = stale && value !== null ? 'Last verified total; live connection unavailable.' : value === null ? 'Could not load public view counter.' : 'Total site views; one counted visit per 30-minute tab session.';
  }
  if (cached !== null) display(cached, true);
  async function read(action) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(api + '/' + action + '/' + counter, {cache:'no-store', signal:controller.signal});
      if (!response.ok) throw new Error('Counter HTTP ' + response.status);
      const data = await response.json();
      if (!valid(data.value)) throw new Error('Invalid count');
      cached = data.value;
      try { localStorage.setItem(cacheKey, String(cached)); } catch (_) {}
      display(cached);
    } finally { clearTimeout(timeout); }
  }
  // Retry via GET only: a timed-out HIT could have been already processed.
  read(alreadyCounted ? 'get' : 'hit').catch(() => read('get')).catch(() => display(cached, true));
})();
