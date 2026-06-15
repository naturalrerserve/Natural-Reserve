/* ══════════════════════════════════════
   HISTORY / AUTO-SAVE
   ══════════════════════════════════════ */
const HIST_KEY = 'aquafeed_history_v2';

// Migrate data from old key if exists
(function migrateHistory() {
  try {
    const oldData = localStorage.getItem('aquafeed_history');
    const newData = localStorage.getItem('aquafeed_history_v2');
    if (oldData && !newData) {
      localStorage.setItem('aquafeed_history_v2', oldData);
      localStorage.removeItem('aquafeed_history');
    }
  } catch(e) {}
})();

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function dateKey(d) {
  return d.toISOString().slice(0, 10);
}

function formatTanggal(k) {
  return new Date(k + 'T00:00:00').toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long', year:'numeric' });
}

function formatTanggalShort(k) {
  return new Date(k + 'T00:00:00').toLocaleDateString('id-ID', { day:'numeric', month:'short' });
}

function loadHistory() {
  try { return JSON.parse(localStorage.getItem(HIST_KEY)) || {}; }
  catch(e) { return {}; }
}

function saveHistory(hist) {
  localStorage.setItem(HIST_KEY, JSON.stringify(hist));
}

function saveToHistory() {
  if (!fishList.length) { showToast('⚠️ Add fish data first'); return; }
  const totalPakan   = fishList.reduce((s, f) => s + f.pakanDay, 0);
  const totalBiomass = fishList.reduce((s, f) => s + f.biomass, 0);
  const totalCount   = fishList.reduce((s, f) => s + f.qty, 0);
  const avgFR        = totalBiomass > 0 ? (totalPakan / totalBiomass * 100) : 0;

  const entry = {
    savedAt: new Date().toISOString(),
    totalPakan, totalBiomass, totalCount, avgFR,
    weeklyPakan: totalPakan * 7,
    monthlyPakan: totalPakan * 30,
    fish: fishList.map(f => ({ name: f.name, species: f.species, weight: f.weight, qty: f.qty, pakanDay: f.pakanDay, fr: f.fr }))
  };

  const hist = loadHistory();
  hist[todayKey()] = entry;
  saveHistory(hist);
  showToast(LANG[currentLang].toastHistSaved);
  loadHistRange(document.querySelector('.hist-chip.active'), 'today');
}

// Auto-save whenever fish list changes (silent)
function autoSave() {
  if (!fishList.length) return;
  const totalPakan   = fishList.reduce((s, f) => s + f.pakanDay, 0);
  const totalBiomass = fishList.reduce((s, f) => s + f.biomass, 0);
  const totalCount   = fishList.reduce((s, f) => s + f.qty, 0);
  const avgFR        = totalBiomass > 0 ? (totalPakan / totalBiomass * 100) : 0;
  const hist = loadHistory();
  const existing = hist[todayKey()];
  // Only auto-save if no manual save today, or update silently
  hist[todayKey()] = {
    savedAt: existing ? existing.savedAt : new Date().toISOString(),
    autoSaved: true,
    totalPakan, totalBiomass, totalCount, avgFR,
    weeklyPakan: totalPakan * 7,
    monthlyPakan: totalPakan * 30,
    fish: fishList.map(f => ({ name: f.name, species: f.species, weight: f.weight, qty: f.qty, pakanDay: f.pakanDay, fr: f.fr }))
  };
  saveHistory(hist);
}

function loadHistRange(el, mode) {
  if (el) {
    document.querySelectorAll('.hist-chip').forEach(c => c.classList.remove('active'));
    el.classList.add('active');
  }
  const today = new Date(); today.setHours(0,0,0,0);
  let from, to;
  if (mode === 'today')     { from = to = new Date(today); }
  else if (mode === 'yesterday') { const y = new Date(today); y.setDate(y.getDate()-1); from = to = y; }
  else if (mode === '3d')   { from = new Date(today); from.setDate(from.getDate()-2); to = new Date(today); }
  else if (mode === '1w')   { from = new Date(today); from.setDate(from.getDate()-6); to = new Date(today); }
  else if (mode === '2w')   { from = new Date(today); from.setDate(from.getDate()-13); to = new Date(today); }
  else if (mode === '1m')   { from = new Date(today); from.setDate(from.getDate()-29); to = new Date(today); }
  else                      { from = null; to = null; }
  renderHistoryRange(from, to, mode);
}

function loadHistCustom() {
  const fromVal = document.getElementById('histDateFrom').value;
  const toVal   = document.getElementById('histDateTo').value;
  if (!fromVal) { showToast('⚠️ Please select a start date'); return; }
  const from = new Date(fromVal + 'T00:00:00');
  const to   = toVal ? new Date(toVal + 'T00:00:00') : new Date(from);
  renderHistoryRange(from, to, 'custom');
}

function renderHistoryRange(fromDate, toDate, mode) {
  const body = document.getElementById('histBody');
  if (!body) return;
  const hist = loadHistory();
  const keys = Object.keys(hist).sort().reverse();

  if (!keys.length) {
    body.innerHTML = `<div class="hist-empty"><span class="hist-empty-icon">🪣</span>No history yet.<br>Click <b style="color:var(--amber2)">💾 Save Today\'s Data</b> or add fish (auto-save).</div>`;
    updateRangeBadge(mode, fromDate, toDate, 0);
    return;
  }

  let filtered = fromDate
    ? keys.filter(k => { const d = new Date(k + 'T00:00:00'); return d >= fromDate && d <= toDate; })
    : keys;

  updateRangeBadge(mode, fromDate, toDate, filtered.length);

  if (!filtered.length) {
    body.innerHTML = `<div class="hist-empty"><span class="hist-empty-icon">🔍</span>No data for this period.<br><span style="font-size:12px;color:var(--mist)">Try saving today\'s data or choose a different range.</span></div>`;
    return;
  }

  let html = '';

  // Range summary block
  if (filtered.length > 1) {
    const entries    = filtered.map(k => hist[k]);
    const totalPakan = entries.reduce((s, e) => s + e.totalPakan, 0);
    const avgBiomass = entries.reduce((s, e) => s + e.totalBiomass, 0) / entries.length;
    const avgFR      = entries.reduce((s, e) => s + e.avgFR, 0) / entries.length;
    const maxPakan   = Math.max(...entries.map(e => e.totalPakan));
    const minPakan   = Math.min(...entries.map(e => e.totalPakan));
    const totalCount = entries[0]?.totalCount || 0;

    const bars = filtered.slice().reverse().map(k => {
      const e = hist[k]; const pct = maxPakan > 0 ? (e.totalPakan / maxPakan * 100) : 10;
      const isToday = k === todayKey();
      return '<div class="hist-mini-bar' + (isToday ? ' today-bar' : '') + '" style="height:' + Math.max(pct,8) + '%" title="' + formatTanggalShort(k) + ': ' + e.totalPakan.toFixed(0) + 'g"></div>';
    }).join('');

    const modeLabels = { today:'Today', yesterday:'Yesterday', '3d':'3 Days Terakhir', '1w':'1 Week Terakhir', '2w':'2 Weeks Terakhir', '1m':'1 Month Terakhir', all:'All Data' };
    const label = modeLabels[mode] || ('Summary ' + filtered.length + ' Days');

    html += '<div class="hist-week-summary">' +
      '<div class="hist-week-title">📊 ' + label + ' <span style="font-size:11px;font-weight:400;color:var(--mist)">(' + filtered.length + ' days recorded)</span></div>' +
      '<div class="hist-week-grid">' +
        '<div class="hist-week-kpi"><div class="hist-week-kpi-val">' + (totalPakan/1000).toFixed(2) + ' <span style="font-size:13px">kg</span></div><div class="hist-week-kpi-lbl">Total Feed</div></div>' +
        '<div class="hist-week-kpi"><div class="hist-week-kpi-val" style="color:var(--teal3)">' + (avgBiomass/1000).toFixed(2) + ' <span style="font-size:13px">kg</span></div><div class="hist-week-kpi-lbl">Avg Biomass</div></div>' +
        '<div class="hist-week-kpi"><div class="hist-week-kpi-val" style="color:var(--lime)">' + avgFR.toFixed(2) + ' <span style="font-size:13px">%</span></div><div class="hist-week-kpi-lbl">Avg FR</div></div>' +
        '<div class="hist-week-kpi"><div class="hist-week-kpi-val" style="color:var(--mist)">' + maxPakan.toFixed(0) + '<span style="font-size:11px">g</span></div><div class="hist-week-kpi-lbl">Highest Feed/Day</div></div>' +
        '<div class="hist-week-kpi"><div class="hist-week-kpi-val" style="color:var(--mist)">' + minPakan.toFixed(0) + '<span style="font-size:11px">g</span></div><div class="hist-week-kpi-lbl">Lowest Feed/Day</div></div>' +
        '<div class="hist-week-kpi"><div class="hist-week-kpi-val" style="color:var(--teal2)">' + totalCount.toLocaleString('en-US') + '</div><div class="hist-week-kpi-lbl">Fish Count</div></div>' +
      '</div>' +
      '<div style="margin-top:12px"><div style="font-size:10px;color:var(--mist);margin-bottom:4px">Daily feed trend (yellow = today)</div>' +
      '<div class="hist-mini-chart">' + bars + '</div></div>' +
    '</div>';
  }

  // Individual day cards
  html += filtered.map(k => {
    const e = hist[k];
    const isToday = k === todayKey();
    const savedTime = new Date(e.savedAt).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' });
    const fishTags = e.fish.map(f => '<span class="hist-fish-tag">' + escHtml(f.name) + ' — ' + f.pakanDay.toFixed(0) + 'g</span>').join('');
    const autoTag  = e.autoSaved ? '<span class="hist-day-badge" style="border-color:rgba(13,148,136,.3);color:var(--teal3)">Auto</span>' : '';
    return '<div class="hist-day-card">' +
      '<div class="hist-day-header">' +
        '<div class="hist-day-date">📅 ' + formatTanggal(k) + (isToday ? ' <span class="hist-day-badge" style="background:rgba(132,204,22,.15);border-color:rgba(132,204,22,.3);color:var(--lime)">Today</span>' : '') + '</div>' +
        '<div style="display:flex;gap:6px">' + autoTag + '<span class="hist-day-badge">Saved ' + savedTime + '</span></div>' +
      '</div>' +
      '<div class="hist-kpi-row">' +
        '<div class="hist-kpi"><div class="hist-kpi-val" style="color:var(--amber2)">' + e.totalPakan.toFixed(1) + ' <span style="font-size:11px">g</span></div><div class="hist-kpi-lbl">Feed/Day</div></div>' +
        '<div class="hist-kpi"><div class="hist-kpi-val" style="color:var(--amber2)">' + (e.weeklyPakan/1000).toFixed(2) + ' <span style="font-size:11px">kg</span></div><div class="hist-kpi-lbl">Projection/Week</div></div>' +
        '<div class="hist-kpi"><div class="hist-kpi-val" style="color:var(--teal3)">' + (e.totalBiomass/1000).toFixed(2) + ' <span style="font-size:11px">kg</span></div><div class="hist-kpi-lbl">Total Biomass</div></div>' +
        '<div class="hist-kpi"><div class="hist-kpi-val" style="color:var(--lime)">' + e.avgFR.toFixed(2) + ' <span style="font-size:11px">%</span></div><div class="hist-kpi-lbl">Avg FR</div></div>' +
        '<div class="hist-kpi"><div class="hist-kpi-val" style="color:var(--teal2)">' + e.totalCount.toLocaleString('en-US') + ' <span style="font-size:11px">fish</span></div><div class="hist-kpi-lbl">Fish Count</div></div>' +
        '<div class="hist-kpi"><div class="hist-kpi-val" style="color:var(--mist)">' + (e.monthlyPakan/1000).toFixed(1) + ' <span style="font-size:11px">kg</span></div><div class="hist-kpi-lbl">Projection/Month</div></div>' +
      '</div>' +
      '<div style="font-size:10px;color:var(--mist);margin-bottom:6px">' + e.fish.length + ' fish types recorded</div>' +
      '<div class="hist-fish-list">' + fishTags + '</div>' +
    '</div>';
  }).join('');

  body.innerHTML = html;
}

function updateRangeBadge(mode, from, to, count) {
  const badge = document.getElementById('histRangeBadge');
  if (!badge) return;
  if (!from && !to) { badge.textContent = count + ' days saved'; return; }
  const labels = { today:'Today', yesterday:'Yesterday', '3d':'3 Days', '1w':'1 Week', '2w':'2 Weeks', '1m':'1 Month' };
  const lbl = labels[mode] || (formatTanggalShort(dateKey(from)) + ' – ' + formatTanggalShort(dateKey(to)));
  badge.textContent = lbl + ' · ' + count + ' days';
}
