/* ══════════════════════════════════════
   POND CALCULATOR
   ══════════════════════════════════════ */

function calcVol(diam, height) {
  return Math.PI * Math.pow(diam / 2, 2) * height;
}

function calcPond() {
  const diamEl    = document.getElementById('pondDiam');
  const heightEl  = document.getElementById('pondHeight');
  const countEl   = document.getElementById('pondCount');
  const densityEl = document.getElementById('pondDensity');
  
  if (!diamEl || !heightEl || !countEl || !densityEl) return;

  const diam    = parseFloat(diamEl.value)    || 0;
  const height  = parseFloat(heightEl.value)  || 0;
  const count   = parseInt(countEl.value)     || 1;
  const density = parseInt(densityEl.value)   || 30;
  if (!diam || !height) return;

  const vol        = calcVol(diam, height);
  const manualFishEl = document.getElementById('pondManualFish');
  const manualFish   = manualFishEl && manualFishEl.value ? parseInt(manualFishEl.value) : null;
  const cap     = manualFish && manualFish > 0 ? manualFish : Math.floor(vol * density);
  const totVol  = vol * count;
  const totFish = cap * count;

  document.getElementById('pkVolume').textContent   = vol.toFixed(2);
  document.getElementById('pkCapacity').textContent = cap.toLocaleString('en-US');
  document.getElementById('pkTotal').textContent    = totFish.toLocaleString('en-US');
  document.getElementById('pkTotalVol').textContent = totVol.toFixed(2);

  // Auto fish count box
  const autoBox = document.getElementById('pondFishAutoBox');
  if (autoBox) {
    autoBox.style.display = 'block';
    document.getElementById('pfaVol').textContent      = vol.toFixed(2) + ' m³';
    document.getElementById('pfaCapacity').textContent = cap.toLocaleString('en-US') + ' fish';
    document.getElementById('pfaTotal').textContent    = totFish.toLocaleString('en-US') + ' fish';
  }
  renderPondReco(vol, cap, density);
  renderPondSummary(density);
}

function renderPondReco(vol, cap, density) {
  const el = document.getElementById('pondFishReco');
  if (!el) return;
  if (!vol || !cap) { el.innerHTML = '<div style="text-align:center;padding:20px;color:var(--mist)">Fill in parameters first.</div>'; return; }
  
  let html = '<div style="margin-bottom:10px;font-size:11px;color:var(--mist);">Volume: <b style="color:var(--teal3)">' + vol.toFixed(2) + ' m³</b> &nbsp;|&nbsp; Capacity: <b style="color:var(--amber)">' + cap.toLocaleString('en-US') + ' fish</b> &nbsp;|&nbsp; Density: <b style="color:var(--lime)">' + density + ' fish/m³</b></div>';
  html += FISH_RECO.map(r => {
    const biomassMin  = (cap * r.weightMin / 1000).toFixed(1);
    const biomassMax2 = (cap * r.weightMax / 1000).toFixed(1);
    const isIdeal     = density <= r.densityIdeal;
    const badge       = isIdeal
      ? '<span class="reco-badge ok">✓ Ideal</span>'
      : '<span class="reco-badge warn">⚠ Padat</span>';
    return '<div class="reco-row"><div><div class="reco-stage">' + r.stage + '</div><div style="font-size:10px;color:var(--mist);margin-top:2px;">' + r.note + '</div></div><div style="text-align:right"><div class="reco-weight">' + r.weightMin + '–' + r.weightMax + ' g/fish</div><div class="reco-pakan">Biomass: ' + biomassMin + '–' + biomassMax2 + ' kg</div><div style="margin-top:3px">' + badge + '</div></div></div>';
  }).join('');
  el.innerHTML = html;
}

function renderPondSummary(density) {
  const tbody = document.getElementById('pondSummaryTable');
  if (!tbody) return;
  const rows = POND_PRESETS.map(p => {
    const vol  = calcVol(p.diam, p.height);
    const cap  = Math.floor(vol * density);
    const totVol  = vol * p.count;
    const totFish = cap * p.count;
    return '<tr><td style="color:var(--teal3)">' + (p.type === 'outdoor' ? '🌿 Outdoor' : '🏠 Indoor') + '</td><td class="ref-highlight">Ø' + p.diam + ' m</td><td>' + p.height + ' m</td><td class="ref-highlight">' + vol.toFixed(2) + ' m³</td><td>' + p.count + '</td><td style="color:var(--amber)">' + cap.toLocaleString('en-US') + ' fish</td><td style="color:var(--lime);font-weight:600">' + totFish.toLocaleString('en-US') + ' fish</td><td style="color:var(--mist)">' + totVol.toFixed(1) + ' m³</td></tr>';
  });
  tbody.innerHTML = rows.join('');
}

function applyPreset(el, count, diam, height, type) {
  document.querySelectorAll('.pond-preset-chip').forEach(c => c.classList.remove('active'));
  if (el) el.classList.add('active');
  if (diam === 0) return;
  
  const diamEl = document.getElementById('pondDiam');
  const heightEl = document.getElementById('pondHeight');
  const countEl = document.getElementById('pondCount');
  const typeEl = document.getElementById('pondType');
  
  if (diamEl) diamEl.value = diam;
  if (heightEl) heightEl.value = height;
  if (countEl) countEl.value = count;
  if (typeEl) typeEl.value = type;
  
  calcPond();
}
