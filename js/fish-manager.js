/* ══════════════════════════════════════
   FISH MANAGEMENT SYSTEM
   ══════════════════════════════════════ */
let fishList = [];

/* ── Species or stage changes ── */
function onSpeciesChange() {
  const s = document.getElementById('fishSpecies').value;
  const customRow = document.getElementById('customFRRow');
  if (customRow) customRow.style.display = s === 'custom' ? 'flex' : 'none';
  updateFRPreview();
}

function onStageChange() { 
  updateFRPreview(); 
}

function getFRData() {
  const species = document.getElementById('fishSpecies').value;
  const stage   = document.getElementById('fishStage').value;
  if (species === 'custom') {
    const customFRInput = document.getElementById('customFR');
    const v = customFRInput ? parseFloat(customFRInput.value) : NaN;
    if (!isNaN(v) && v > 0) return { fr: v, label: v + ' %', freq: 3 };
    return null;
  }
  return FR_DB[species]?.[stage] || null;
}

function updateFRPreview() {
  const data = getFRData();
  const el   = document.getElementById('frPreview');
  const val  = document.getElementById('frPreviewVal');
  if (!el || !val) return;
  if (data) {
    val.textContent = data.label + ' / day';
    el.style.display = 'block';
  } else {
    el.style.display = 'none';
  }
}

/* ── Add new fish type ── */
function addFish() {
  const nameEl    = document.getElementById('fishName');
  const speciesEl = document.getElementById('fishSpecies');
  const weightEl  = document.getElementById('fishWeight');
  const qtyEl     = document.getElementById('fishQty');
  const stageEl   = document.getElementById('fishStage');

  if (!nameEl || !speciesEl || !weightEl || !qtyEl || !stageEl) return;

  const name    = nameEl.value.trim();
  const species = speciesEl.value;
  const weight  = parseFloat(weightEl.value);
  const qty     = parseInt(qtyEl.value) || 1;
  const stage   = stageEl.value;

  if (!name) { showToast('⚠️ Enter fish name / code'); return; }
  if (!weight || weight <= 0) { showToast('⚠️ Enter a valid fish weight'); return; }

  const frData = getFRData();
  if (!frData) { showToast('⚠️ Enter custom feeding rate'); return; }

  const biomass  = weight * qty;
  const pakanDay = (biomass * frData.fr) / 100;

  fishList.push({
    id: Date.now(),
    name, species, weight, qty, stage,
    origQty: qty,   // store initial count before any deaths
    biomass, fr: frData.fr, frLabel: frData.label,
    pakanDay, freq: frData.freq
  });

  renderTable();
  updateSummary();
  renderSchedule();
  renderDetail();

  // Reset inputs
  nameEl.value  = '';
  weightEl.value = '';
  qtyEl.value    = '1';
  showToast(`✅ ${name} ${LANG[currentLang].toastAdded}`);
  
  if (typeof autoSave === 'function') autoSave();
}

/* ── Render Main Fish Table ── */
function renderTable() {
  const tbody = document.getElementById('fishTableBody');
  if (!tbody) return;
  if (!fishList.length) {
    tbody.innerHTML = `<tr><td colspan="5"><div class="empty-state"><span class="empty-state-icon">🐟</span>${LANG[currentLang].emptyFish}</div></td></tr>`;
    return;
  }
  tbody.innerHTML = fishList.map((f, i) => {
    const frClass = f.fr >= 5 ? 'fr-high' : f.fr >= 2.5 ? 'fr-mid' : 'fr-low';
    const totalDead = (f.deadLog || []).reduce((s,d) => s+d.count, 0);
    const deadBadge = totalDead > 0 ? `<span class="dead-log-badge">💀 ${totalDead} dead</span>` : '';
    const liveQty = f.qty;
    return `<tr style="animation-delay:${i*0.04}s">
      <td class="td-name">
        <span class="td-tank-link" onclick="openTankStats(${f.id})" title="Lihat statistik tank">${escHtml(f.name)}</span> ${deadBadge}
        <br><span style="font-size:10px;color:var(--mist);">${SPECIES_LABEL[f.species]} · <span id="liveCount_${f.id}" style="color:var(--lime);font-weight:600">${liveQty.toLocaleString('en-US')}</span> fish</span>${f.note ? `<br><span style='font-size:9px;color:var(--mist);font-style:italic'>${escHtml(f.note)}</span>` : ''}
      </td>
      <td class="td-weight">${f.weight}g<br><span style="font-size:10px;color:var(--mist);">${f.biomass.toLocaleString('en-US')}g total</span></td>
      <td><span class="td-fr ${frClass}">${f.fr}%</span><br><span style="font-size:9px;color:var(--mist);">${STAGE_LABEL[f.stage]}</span></td>
      <td class="td-pakan">${f.pakanDay.toFixed(1)}g<br><span style="font-size:9px;color:var(--mist);">${(f.pakanDay/1000).toFixed(3)} kg</span></td>
      <td style="white-space:nowrap"><button class="td-edit" onclick="openEditModal(${f.id})" title="Edit">✏️</button><button class="td-del" onclick="removeFish(${f.id})">✕</button></td>
    </tr>`;
  }).join('');
}

function removeFish(id) {
  fishList = fishList.filter(f => f.id !== id);
  renderTable(); 
  updateSummary(); 
  renderSchedule(); 
  renderDetail();
  showToast(LANG[currentLang].toastDeleted);
}

/* ── Live summary values ── */
function updateSummary() {
  const totalBiomass = fishList.reduce((s, f) => s + f.biomass, 0);
  const totalPakan   = fishList.reduce((s, f) => s + f.pakanDay, 0);
  const totalCount   = fishList.reduce((s, f) => s + f.qty, 0);

  animateNum('sumBiomass', totalBiomass, v => v.toLocaleString('en-US'));
  animateNum('sumPakan',   totalPakan,   v => v.toFixed(1));
  animateNum('sumCount',   totalCount,   v => v.toLocaleString('en-US'));
}

/* ── Render feeding schedule ── */
function renderSchedule() {
  const grid = document.getElementById('scheduleGrid');
  if (!grid) return;
  const totalPakan = fishList.reduce((s, f) => s + f.pakanDay, 0);

  if (!fishList.length || totalPakan === 0) {
    grid.innerHTML = `<div style="grid-column:1/-1;color:var(--mist);font-size:12px;padding:12px 0;text-align:center;">${LANG[currentLang].schedEmpty}</div>`;
    return;
  }

  const freqSelect = document.getElementById('freqSelect');
  const freq = freqSelect ? parseInt(freqSelect.value) : 3;
  const dose = totalPakan / freq;

  const schedules = {
    2: ['06:00', '17:00'],
    3: ['06:00', '12:00', '17:00'],
    4: ['06:00', '10:00', '14:00', '18:00'],
    5: ['06:00', '09:00', '12:00', '15:00', '18:00'],
  };
  const times = schedules[freq] || schedules[3];

  grid.innerHTML = times.map(t => `
    <div class="sched-card">
      <div class="sched-time">${t}</div>
      <div class="sched-dose">${dose.toFixed(1)} g/feed</div>
      <div class="sched-meal">${(dose/1000).toFixed(3)} kg</div>
    </div>`).join('');
}

/* ── Detailed feed recommendation stats ── */
function renderDetail() {
  const panel = document.getElementById('detailPanel');
  const content = document.getElementById('detailContent');
  const fcrSection = document.getElementById('fcrSection');
  if (!panel || !content) return;
  
  if (!fishList.length) { 
    panel.style.display = 'none'; 
    if (fcrSection) fcrSection.style.display = 'none'; 
    return; 
  }
  panel.style.display = 'block';

  const totalPakan   = fishList.reduce((s, f) => s + f.pakanDay, 0);
  const totalBiomass = fishList.reduce((s, f) => s + f.biomass, 0);
  const avgFR = totalBiomass > 0 ? (totalPakan / totalBiomass * 100) : 0;
  const weeklyPakan = totalPakan * 7;
  const monthlyPakan = totalPakan * 30;

  content.innerHTML = `
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px 20px;">
      <div>📊 <b>Avg FR</b></div><div style="color:var(--teal3);font-family:'DM Mono',monospace;">${avgFR.toFixed(2)}% / day</div>
      <div>🌅 <b>Feed / Day</b></div><div style="color:var(--amber);font-family:'DM Mono',monospace;">${totalPakan.toFixed(1)} g</div>
      <div>📅 <b>Feed / Week</b></div><div style="color:var(--amber);font-family:'DM Mono',monospace;">${weeklyPakan.toFixed(0)} g</div>
      <div>🗓️ <b>Feed / Month</b></div><div style="color:var(--amber);font-family:'DM Mono',monospace;">${(monthlyPakan/1000).toFixed(2)} kg</div>
      <div>🐟 <b>Total Biomass</b></div><div style="color:var(--teal3);font-family:'DM Mono',monospace;">${totalBiomass.toLocaleString('en-US')} g</div>
      <div>⚖️ <b>FCR Estimate</b></div><div style="font-family:'DM Mono',monospace;">1.2 – 1.6</div>
    </div>
    <div style="margin-top:14px;padding:10px 12px;background:rgba(13,148,136,0.06);border-radius:8px;border:1px solid var(--border);font-size:12px;color:var(--mist);line-height:1.7;">
      💡 <b style="color:var(--teal3);">Tips:</b> Adjust feeding rate every 2 weeks after biomass sampling. 
      Reduce feed 10–20% if water temperature &lt;25°C atau &gt;32°C. 
      Stop feeding 12 hours before harvest.
    </div>`;

  // Show + render FCR section
  if (fcrSection) fcrSection.style.display = 'block';
  if (typeof renderFCRSection === 'function') renderFCRSection();
}

/* ── Clear all fish list ── */
function clearAll() {
  if (!fishList.length) return;
  const L = LANG[currentLang];
  if (!confirm(L.confirmClear)) return;
  fishList = [];
  renderTable(); 
  updateSummary(); 
  renderSchedule(); 
  renderDetail();
  showToast(L.toastClearOk);
}

/* ── Export basic fish CSV ── */
function exportCSV() {
  const L = LANG[currentLang];
  if (!fishList.length) { showToast('⚠️ ' + ('No data to export')); return; }
  const header = 'Nama,Spesies,Berat(g),Jumlah,Biomassa(g),Fase,FR(%),FR Range,Pakan/Hari(g),Pakan/Hari(kg)';
  const rows = fishList.map(f =>
    `"${f.name}","${SPECIES_LABEL[f.species]}",${f.weight},${f.qty},${f.biomass},"${STAGE_LABEL[f.stage]}",${f.fr},"${f.frLabel}",${f.pakanDay.toFixed(1)},${(f.pakanDay/1000).toFixed(3)}`
  );
  const csv  = [header, ...rows].join('\n');
  const blob = new Blob(['\ufeff'+csv], { type: 'text/csv;charset=utf-8;' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `feeding-rate-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  showToast(L.toastCSV);
}

/* ══════════════════════════════════════════════
   EDIT FISH MODAL LOGIC
   ══════════════════════════════════════════════ */
let editingFishId = null;
let tempDeadLog   = [];

function openEditModal(fishId) {
  const f = fishList.find(x => x.id === fishId);
  if (!f) return;
  editingFishId = fishId;
  
  // Save initial origQty if not set yet (initial count before any deaths)
  if (!f.origQty) f.origQty = f.qty + ((f.deadLog||[]).reduce((s,d)=>s+d.count,0));
  tempDeadLog   = [...(f.deadLog || [])];
  
  document.getElementById('editName').value      = f.name;
  document.getElementById('editWeight').value    = f.weight;
  document.getElementById('editQty').value       = f.qty;      // display live count
  document.getElementById('editFR').value        = f.customFR || f.fr || '';
  document.getElementById('editNote').value      = f.note || '';
  document.getElementById('editDeadCount').value = '';
  document.getElementById('editDeadDate').value  = new Date().toISOString().slice(0,10);
  
  renderDeadLog();
  if (typeof applyLang === 'function') applyLang();   // re-apply labels
  
  const modalOverlay = document.getElementById('editFishOverlay');
  if (modalOverlay) modalOverlay.classList.add('open');
}

function closeEditModal() {
  const modalOverlay = document.getElementById('editFishOverlay');
  if (modalOverlay) modalOverlay.classList.remove('open');
  editingFishId = null;
  tempDeadLog   = [];
}

function addDeadLog() {
  const countInput = document.getElementById('editDeadCount');
  const dateInput = document.getElementById('editDeadDate');
  if (!countInput || !dateInput) return;

  const count = parseInt(countInput.value);
  const date  = dateInput.value || new Date().toISOString().slice(0,10);
  const L     = LANG[currentLang];
  if (!count || count < 1) { showToast(L.toastDeadErr); return; }
  
  tempDeadLog.push({ count, date, ts: Date.now() });
  countInput.value = '';
  renderDeadLog();
  showToast(L.toastDeadAdded);
}

function renderDeadLog() {
  const f       = fishList.find(x => x.id === editingFishId);
  const origQty = f ? (f.origQty || f.qty) : 0;
  const total   = tempDeadLog.reduce((s,d) => s+d.count, 0);
  const remain  = Math.max(0, origQty - total);
  const list    = document.getElementById('deadLogList');
  if (!list) return;
  if (!tempDeadLog.length) {
    list.innerHTML = '<div style="font-size:11px;color:var(--mist);text-align:center;padding:8px">No mortality records yet</div>';
  } else {
    list.innerHTML = tempDeadLog.map((d,i) => `
      <div class="dead-fish-row">
        <span class="dead-count-badge">💀 ${d.count} fish</span>
        <span style="font-size:11px;color:var(--mist);flex:1">${fmtDate(d.date)}</span>
        <button onclick="removeDeadLog(${i})" style="background:none;border:none;color:#f43f5e;cursor:pointer;font-size:14px;padding:0 4px">✕</button>
      </div>`).join('');
  }
  document.getElementById('editTotalDead').textContent    = total;
  document.getElementById('editRemainingQty').textContent = remain;
  
  // Real-time live count field update
  const qtyEl = document.getElementById('editQty');
  if (qtyEl) qtyEl.value = remain;
}

function removeDeadLog(idx) { 
  tempDeadLog.splice(idx,1); 
  renderDeadLog(); 
}

function fmtDate(iso) {
  const d = new Date(iso+'T00:00:00');
  return d.toLocaleDateString(currentLang==='id'?'id-ID':'en-US',{day:'numeric',month:'short',year:'numeric'});
}

function saveEditFish() {
  const f = fishList.find(x => x.id === editingFishId);
  if (!f) return;
  const newName   = document.getElementById('editName').value.trim();
  const newWeight = parseFloat(document.getElementById('editWeight').value);
  const newFR     = parseFloat(document.getElementById('editFR').value);
  const newNote   = document.getElementById('editNote').value.trim();
  const L         = LANG[currentLang];
  if (!newName)                 { showToast('⚠️ ' + (currentLang==='id'?'Nama tidak boleh kosong':'Name cannot be empty')); return; }
  if (!newWeight||newWeight<=0) { showToast('⚠️ ' + (currentLang==='id'?'Berat tidak valid':'Invalid weight')); return; }

  // Ensure origQty is saved (initial count before deaths)
  if (!f.origQty) f.origQty = f.qty;

  const totalDead  = tempDeadLog.reduce((s,d) => s+d.count, 0);
  const newQty     = Math.max(0, f.origQty - totalDead);

  f.name     = newName;
  f.weight   = newWeight;
  f.qty      = newQty;
  f.note     = newNote;
  f.deadLog  = [...tempDeadLog];
  if (!isNaN(newFR) && newFR > 0) { f.customFR = newFR; f.fr = newFR; }
  f.biomass  = f.weight * f.qty;
  f.pakanDay = (f.biomass * f.fr) / 100;
  
  renderTable(); 
  updateSummary(); 
  renderSchedule(); 
  renderDetail(); 
  
  if (typeof autoSave === 'function') autoSave();
  closeEditModal();
  showToast(L.toastSaved);
}

/* ══════════════════════════════════════════════
   TANK STATS MODAL LOGIC
   ══════════════════════════════════════════════ */
function openTankStats(fishId) {
  const f = fishList.find(x => x.id === fishId);
  if (!f) return;

  const overlay = document.getElementById('tankStatsOverlay');
  const title   = document.getElementById('tankStatsTitle');
  const subtitle= document.getElementById('tankStatsSubtitle');
  const body    = document.getElementById('tankStatsBody');
  if (!overlay || !title || !subtitle || !body) return;

  // Compute stats
  const origQty    = f.origQty || f.qty;
  const liveQty    = f.qty;
  const deadLog    = f.deadLog || [];
  const totalDead  = deadLog.reduce((s,d) => s+d.count, 0);
  const survivalPct= origQty > 0 ? Math.max(0, (liveQty / origQty * 100)) : 100;
  const mortalityPct = 100 - survivalPct;
  const biomass    = f.biomass;                   // g (live)
  const pakanDay   = f.pakanDay;                  // g/hari
  const pakanMinggu= pakanDay * 7;
  const pakanBulan = pakanDay * 30;

  title.textContent = '🐟 ' + f.name;
  subtitle.textContent = SPECIES_LABEL[f.species] + ' · ' + STAGE_LABEL[f.stage] + ' · FR ' + f.fr + '%';

  // Build survival bar
  const survBar = `
    <div class="survival-bar-wrap">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
        <span style="font-size:11px;color:var(--mist)">Survival Rate</span>
        <span style="font-family:'DM Mono',monospace;font-size:13px;color:var(--lime);font-weight:600">${survivalPct.toFixed(1)}%</span>
      </div>
      <div class="survival-bar-track">
        <div class="survival-bar-fill" style="width:${survivalPct}%"></div>
      </div>
      <div style="display:flex;justify-content:space-between;margin-top:4px;font-size:10px;color:var(--mist)">
        <span>💀 Dead: ${totalDead.toLocaleString('en-US')} fish (${mortalityPct.toFixed(1)}%)</span>
        <span>🐟 Alive: ${liveQty.toLocaleString('en-US')} fish</span>
      </div>
    </div>`;

  // Build KPI cards
  const kpis = `
    <div class="tank-kpi-grid">
      <div class="tank-kpi t-lime">
        <div class="tank-kpi-lbl">Ikan Hidup</div>
        <div class="tank-kpi-val" style="color:var(--lime)">${liveQty.toLocaleString('en-US')}</div>
        <div class="tank-kpi-sub">fish (from ${origQty.toLocaleString('en-US')} initial)</div>
      </div>
      <div class="tank-kpi t-coral">
        <div class="tank-kpi-lbl">Total Deaths</div>
        <div class="tank-kpi-val" style="color:var(--coral)">${totalDead.toLocaleString('en-US')}</div>
        <div class="tank-kpi-sub">fish</div>
      </div>
      <div class="tank-kpi t-teal">
        <div class="tank-kpi-lbl">Berat / Ekor</div>
        <div class="tank-kpi-val">${f.weight}</div>
        <div class="tank-kpi-sub">gram</div>
      </div>
      <div class="tank-kpi t-teal">
        <div class="tank-kpi-lbl">Total Biomass</div>
        <div class="tank-kpi-val">${(biomass/1000).toFixed(2)}</div>
        <div class="tank-kpi-sub">kg</div>
      </div>
      <div class="tank-kpi t-amber">
        <div class="tank-kpi-lbl">Pakan / Hari</div>
        <div class="tank-kpi-val" style="color:var(--amber)">${pakanDay.toFixed(0)}</div>
        <div class="tank-kpi-sub">gram (FR ${f.fr}%)</div>
      </div>
      <div class="tank-kpi t-amber">
        <div class="tank-kpi-lbl">Proyeksi / Minggu</div>
        <div class="tank-kpi-val" style="color:var(--amber2)">${(pakanMinggu/1000).toFixed(2)}</div>
        <div class="tank-kpi-sub">kg</div>
      </div>
      <div class="tank-kpi t-indigo">
        <div class="tank-kpi-lbl">Proyeksi / Bulan</div>
        <div class="tank-kpi-val" style="color:#a5b4fc">${(pakanBulan/1000).toFixed(2)}</div>
        <div class="tank-kpi-sub">kg</div>
      </div>
      <div class="tank-kpi t-mist">
        <div class="tank-kpi-lbl">Avg FR</div>
        <div class="tank-kpi-val">${f.fr}</div>
        <div class="tank-kpi-sub">% / day</div>
      </div>
      <div class="tank-kpi t-lime">
        <div class="tank-kpi-lbl">Kelangsungan Hidup</div>
        <div class="tank-kpi-val" style="color:var(--lime)">${survivalPct.toFixed(1)}</div>
        <div class="tank-kpi-sub">%</div>
      </div>
    </div>`;

  // Mortality history log
  let mortSection = '';
  if (deadLog.length) {
    const rows = deadLog.map(d => `
      <div class="tank-mort-row">
        <span class="tank-mort-count">💀 ${d.count} fish</span>
        <span class="tank-mort-date">${fmtDate(d.date)}</span>
      </div>`).join('');
    mortSection = `
      <div class="tank-section-title">Death History</div>
      <div class="tank-mort-list">${rows}</div>
      <div style="margin-top:10px;font-size:11px;color:var(--mist);">${deadLog.length} events recorded</div>`;
  } else {
    mortSection = `
      <div class="tank-section-title">Death History</div>
      <div style="text-align:center;padding:16px;color:var(--mist);font-size:12px;">✅ No death records</div>`;
  }

  // Notes
  const noteSection = f.note ? `
    <div class="tank-section-title" style="margin-top:16px">Notes</div>
    <div style="padding:10px 14px;background:rgba(13,148,136,0.06);border:1px solid var(--border);border-radius:10px;font-size:13px;color:#cbd5e1;line-height:1.6;">${escHtml(f.note)}</div>` : '';

  body.innerHTML = survBar + kpis + mortSection + noteSection;

  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeTankStats() {
  const overlay = document.getElementById('tankStatsOverlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

/* ── DOM Events registration for modals ── */
document.addEventListener('DOMContentLoaded', function() {
  const ovEdit = document.getElementById('editFishOverlay');
  if (ovEdit) {
    ovEdit.addEventListener('click', function(e) { if (e.target === this) closeEditModal(); });
  }
  const ovStats = document.getElementById('tankStatsOverlay');
  if (ovStats) {
    ovStats.addEventListener('click', function(e) { if (e.target === this) closeTankStats(); });
  }
});
