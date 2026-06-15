/* ════════════════════════════════════════════
   FCR & DAILY SUMMARY ENGINE
   ════════════════════════════════════════════ */

/* Growth phase boundaries (by day proportion) */
const PHASE_DEFS = [
  { name: 'Nursery',   color: '#5eead4', fr: 0.065, growthRate: 0.04  },
  { name: 'Growth I', color: '#14b8a6', fr: 0.04,  growthRate: 0.025 },
  { name: 'Growth II',color: '#0d9488', fr: 0.025, growthRate: 0.015 },
  { name: 'Growth III',color:'#0a7c72', fr: 0.015, growthRate: 0.008 },
];

let dailyRows   = [];   // generated rows
let filteredRows= [];   // after filter
let currentPage2 = 1;
const PAGE_SIZE  = 14;

function getPhaseForDay(day, totalDays) {
  const pct = day / totalDays;
  if (pct < 0.15) return PHASE_DEFS[0];
  if (pct < 0.40) return PHASE_DEFS[1];
  if (pct < 0.75) return PHASE_DEFS[2];
  return PHASE_DEFS[3];
}

function getFCRStatus(fcr) {
  const L = LANG[currentLang];
  if (fcr <= 1.2) return { cls:'good', label: L.fcrGood };
  if (fcr <= 1.5) return { cls:'ok',   label: L.fcrOk };
  if (fcr <= 1.8) return { cls:'warn', label: L.fcrWarn };
  return                { cls:'bad',  label: L.fcrBad };
}

function buildDailyRows(totalBiomass0, totalCount, totalPakanDay, days, targetWeight, mortPct, fcrActual) {
  const rows = [];
  const startDate   = new Date();
  let   cumFeed     = 0;        // gram
  let   biomassNow  = totalBiomass0;
  const avgWeightInit = totalCount > 0 ? totalBiomass0 / totalCount : 0;
  const mortTotal   = Math.round(totalCount * mortPct / 100);
  const mortPerDay  = mortTotal / days;
  let   countNow    = totalCount;

  for (let d = 1; d <= days; d++) {
    const phase       = getPhaseForDay(d, days);
    const fr          = phase.fr;
    const pakanToday  = biomassNow * fr;          // gram
    cumFeed          += pakanToday;
    const prevBiomass = biomassNow;
    biomassNow       += biomassNow * phase.growthRate;   // simple daily growth
    countNow         -= mortPerDay;
    const weightNow   = countNow > 0 ? biomassNow / countNow : 0;
    const abw         = weightNow - avgWeightInit; // absolute body weight gain
    const cumFeedKg   = cumFeed / 1000;
    const biomassGainKg = (biomassNow - totalBiomass0) / 1000;
    const fcrCum = biomassGainKg > 0 ? cumFeedKg / biomassGainKg : 0;
    // If actual FCR is provided override theoretical
    const fcrDisplay = fcrActual > 0 && d === days ? fcrActual : fcrCum;

    const dt = new Date(startDate);
    dt.setDate(dt.getDate() + d - 1);
    const dateStr = dt.toLocaleDateString('id-ID', { day:'2-digit', month:'short' });

    rows.push({
      day: d, dateStr, phase: phase.name, phaseColor: phase.color,
      biomass: biomassNow, fr: (fr*100).toFixed(2),
      pakanToday, cumFeedKg,
      weightNow, abw,
      fcrCum: fcrCum.toFixed(3),
      fcrDisplay: fcrDisplay.toFixed(3),
    });
  }
  return rows;
}

function renderFCRSection() {
  if (!fishList.length) return;

  const cfgDaysEl = document.getElementById('cfgDays');
  const cfgTargetWeightEl = document.getElementById('cfgTargetWeight');
  const cfgFCREl = document.getElementById('cfgFCR');
  const cfgMortEl = document.getElementById('cfgMort');
  const cfgViewEl = document.getElementById('cfgView');

  const days         = Math.max(1, parseInt(cfgDaysEl ? cfgDaysEl.value : 60) || 60);
  const targetWeight = parseFloat(cfgTargetWeightEl ? cfgTargetWeightEl.value : 500) || 500;
  const fcrActual    = parseFloat(cfgFCREl ? cfgFCREl.value : 0) || 0;
  const mortPct      = parseFloat(cfgMortEl ? cfgMortEl.value : 5) || 5;
  const viewMode     = cfgViewEl ? cfgViewEl.value : 'daily';

  const totalBiomass = fishList.reduce((s, f) => s + f.biomass, 0);
  const totalCount   = fishList.reduce((s, f) => s + f.qty, 0);
  const totalPakanDay= fishList.reduce((s, f) => s + f.pakanDay, 0);

  // Build full daily rows
  dailyRows = buildDailyRows(totalBiomass, totalCount, totalPakanDay, days, targetWeight, mortPct, fcrActual);

  // Aggregate weekly if needed
  const displayRows = viewMode === 'weekly' ? aggregateWeekly(dailyRows) : dailyRows;

  // KPI calculations
  const lastRow      = dailyRows[dailyRows.length - 1];
  const totalFeedKg  = lastRow ? lastRow.cumFeedKg : 0;
  const harvestBiomass = lastRow ? lastRow.biomass / 1000 : 0;
  const mortCount    = Math.round(totalCount * mortPct / 100);
  const avgFeedDay   = totalFeedKg > 0 ? (totalFeedKg * 1000 / days) : totalPakanDay;
  const fcrFinal     = fcrActual > 0 ? fcrActual : (lastRow ? parseFloat(lastRow.fcrCum) : 0);
  const fcrStat      = getFCRStatus(fcrFinal);

  // Update KPIs
  setKPI('kpiTotalFeed', totalFeedKg.toFixed(2), 'pulse');
  setKPI('kpiFCR', fcrFinal.toFixed(2), 'pulse');
  setKPI('kpiHarvest', harvestBiomass.toFixed(2), 'pulse');
  setKPI('kpiMort', mortCount.toLocaleString('en-US'), 'pulse');
  setKPI('kpiAvgFeed', avgFeedDay.toFixed(1), 'pulse');

  // FCR badge
  const fcrBadgeEl = document.getElementById('kpiFCRBadge');
  if (fcrBadgeEl) {
    fcrBadgeEl.innerHTML = `<span class="fcr-badge ${fcrStat.cls}">${fcrStat.label}</span>`;
  }

  // Chart
  renderFCRChart(displayRows, viewMode);

  // Phase timeline
  renderPhaseTimeline(days);

  // Table
  filteredRows = [...displayRows];
  currentPage2 = 1;
  applyTableFilters();
}

function aggregateWeekly(rows) {
  const weeks = {};
  rows.forEach(r => {
    const wk = Math.ceil(r.day / 7);
    if (!weeks[wk]) weeks[wk] = { ...r, day: `W${wk}`, dateStr: `Week ${wk}`, pakanToday: 0, count: 0 };
    weeks[wk].pakanToday += r.pakanToday;
    weeks[wk].cumFeedKg   = r.cumFeedKg;
    weeks[wk].fcrCum      = r.fcrCum;
    weeks[wk].fcrDisplay  = r.fcrDisplay;
    weeks[wk].biomass     = r.biomass;
    weeks[wk].weightNow   = r.weightNow;
    weeks[wk].abw         = r.abw;
    weeks[wk].fr          = r.fr;
    weeks[wk].phase       = r.phase;
    weeks[wk].phaseColor  = r.phaseColor;
    weeks[wk].count++;
  });
  return Object.values(weeks);
}

function setKPI(id, val, anim) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove(anim);
  void el.offsetWidth;
  el.classList.add(anim);
  el.textContent = val;
}

function renderFCRChart(rows, viewMode) {
  const chart = document.getElementById('fcrChart');
  if (!chart) return;
  if (!rows.length) { chart.innerHTML = '<div style="width:100%;text-align:center;color:var(--mist);font-size:12px;">No data.</div>'; return; }

  // Show max 60 bars; sample if more
  let barRows = rows;
  const MAX_BARS = 60;
  if (rows.length > MAX_BARS) {
    const step = Math.ceil(rows.length / MAX_BARS);
    barRows = rows.filter((_, i) => i % step === 0 || i === rows.length - 1);
  }

  const maxPakan = Math.max(...barRows.map(r => r.pakanToday));
  const maxFCR   = Math.max(...barRows.map(r => parseFloat(r.fcrCum)));
  const CHART_H  = 120; // px usable bar height

  // Y-axis gridlines
  const ylines = [0.25, 0.5, 0.75, 1.0].map(pct => {
    const gVal = (maxPakan * pct / 1000).toFixed(1);
    const bottom = pct * 100;
    return `<div class="chart-yline" style="bottom:calc(${bottom}% + 24px)"><span>${gVal}kg</span></div>`;
  }).join('');

  const bars = barRows.map(r => {
    const h   = maxPakan > 0 ? ((r.pakanToday / maxPakan) * CHART_H) : 2;
    const fh  = maxFCR   > 0 ? ((parseFloat(r.fcrCum) / maxFCR) * CHART_H) : 2;
    const label = viewMode === 'weekly' ? r.day : (parseInt(r.day) % 5 === 0 ? `D${r.day}` : '');
    return `<div class="chart-bar-col">
      <div style="display:flex;align-items:flex-end;gap:1px;height:${CHART_H}px;">
        <div class="chart-bar" style="height:${h}px;background:linear-gradient(to top,var(--teal),var(--teal3));">
          <div class="chart-bar-tooltip">${r.dateStr}<br>Pakan: ${(r.pakanToday/1000).toFixed(3)}kg<br>FCR: ${r.fcrCum}</div>
        </div>
        <div class="chart-bar" style="height:${fh}px;background:linear-gradient(to top,var(--amber),var(--amber2));opacity:0.65;">
        </div>
      </div>
      <div class="chart-bar-label">${label}</div>
    </div>`;
  }).join('');

  chart.innerHTML = ylines + bars;
}

function renderPhaseTimeline(days) {
  const wrap = document.getElementById('phaseTimeline');
  const row  = document.getElementById('phaseRow');
  if (!wrap || !row) return;
  if (!days) { wrap.style.display='none'; return; }
  wrap.style.display = 'block';

  // Calculate days per phase
  const phases = [
    { name:'Pendederan',    days: Math.round(days * 0.15), color:'#5eead4' },
    { name:'Pembesaran I',  days: Math.round(days * 0.25), color:'#14b8a6' },
    { name:'Pembesaran II', days: Math.round(days * 0.35), color:'#0d9488' },
    { name:'Pembesaran III',days: days - Math.round(days*0.15) - Math.round(days*0.25) - Math.round(days*0.35), color:'#0a7c72' },
  ];
  row.innerHTML = phases.map(p => `
    <div class="phase-seg" style="flex:${p.days};background:${p.color};" data-label="${p.name} (${p.days}d)" title="${p.name}: ${p.days} hari"></div>
  `).join('');
}

/* ── TABLE FILTER + PAGINATE ── */
function filterDailyTable() {
  const searchEl = document.getElementById('daySearch');
  const phaseEl = document.getElementById('dayPhaseFilter');
  const search = searchEl ? searchEl.value.toLowerCase() : '';
  const phase  = phaseEl ? phaseEl.value : '';
  
  filteredRows = dailyRows.filter(r => {
    const matchDay   = String(r.day).includes(search) || r.dateStr.toLowerCase().includes(search);
    const matchPhase = !phase || r.phase === phase;
    return matchDay && matchPhase;
  });
  currentPage2 = 1;
  renderDailyTable();
}

function applyTableFilters() {
  const searchEl = document.getElementById('daySearch');
  const phaseEl = document.getElementById('dayPhaseFilter');
  const search = searchEl ? searchEl.value.toLowerCase() : '';
  const phase  = phaseEl ? phaseEl.value : '';
  
  filteredRows = dailyRows.filter(r => {
    const matchDay   = !search || String(r.day).includes(search) || r.dateStr.toLowerCase().includes(search);
    const matchPhase = !phase || r.phase === phase;
    return matchDay && matchPhase;
  });
  renderDailyTable();
}

function renderDailyTable() {
  const tbody  = document.getElementById('dailyTableBody');
  const tfoot  = document.getElementById('dailyTableFoot');
  if (!tbody || !tfoot) return;

  const total  = filteredRows.length;
  const start  = (currentPage2 - 1) * PAGE_SIZE;
  const end    = Math.min(start + PAGE_SIZE, total);
  const pageRows = filteredRows.slice(start, end);

  if (!pageRows.length) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;padding:24px;color:var(--mist);font-size:12px;">No data to display.</td></tr>`;
    tfoot.innerHTML = '';
    renderPagination(total);
    return;
  }

  const maxPakan = Math.max(...filteredRows.map(r => r.pakanToday));

  tbody.innerHTML = pageRows.map((r, idx) => {
    const fcrSt   = getFCRStatus(parseFloat(r.fcrDisplay));
    const barPct  = maxPakan > 0 ? (r.pakanToday / maxPakan * 100) : 0;
    const rowAnim = `animation-delay:${idx*0.025}s`;
    return `<tr style="${rowAnim}">
      <td style="color:var(--teal3);font-weight:600;">${r.day}</td>
      <td style="color:var(--mist);">${r.dateStr}</td>
      <td><span style="font-size:10px;padding:2px 7px;border-radius:10px;background:${r.phaseColor}22;color:${r.phaseColor};border:1px solid ${r.phaseColor}44;">${r.phase}</span></td>
      <td style="color:#cbd5e1;">${Math.round(r.biomass).toLocaleString('en-US')}</td>
      <td style="color:var(--teal3);">${r.fr}%</td>
      <td>
        <div class="inline-bar">
          <div class="inline-bar-track"><div class="inline-bar-fill" style="width:${barPct}%"></div></div>
          <span class="inline-bar-val">${(r.pakanToday/1000).toFixed(3)} kg</span>
        </div>
      </td>
      <td style="color:var(--amber);font-weight:500;">${r.cumFeedKg.toFixed(3)} kg</td>
      <td style="color:#a5b4fc;">+${r.abw.toFixed(1)} g</td>
      <td>
        <span style="font-family:\'DM Mono\',monospace;font-size:12px;">${r.fcrDisplay}</span>
        <span class="fcr-badge ${fcrSt.cls}" style="display:block;margin-top:2px;font-size:9px;">${fcrSt.label}</span>
      </td>
    </tr>`;
  }).join('');

  // Footer totals
  const totPakan  = filteredRows.reduce((s, r) => s + r.pakanToday, 0);
  const lastR     = filteredRows[filteredRows.length - 1];
  tfoot.innerHTML = `<tr>
    <td colspan="5" style="text-align:right;font-size:11px;">Total (${total} rows):</td>
    <td style="color:var(--amber);">${(totPakan/1000).toFixed(3)} kg</td>
    <td style="color:var(--amber);">${lastR ? lastR.cumFeedKg.toFixed(3)+' kg' : '—'}</td>
    <td>—</td>
    <td style="color:var(--teal3);">${lastR ? lastR.fcrDisplay : '—'}</td>
  </tr>`;

  renderPagination(total);
}

function renderPagination(total) {
  const pages = Math.ceil(total / PAGE_SIZE);
  const wrap  = document.getElementById('dailyPagination');
  if (!wrap) return;
  if (pages <= 1) { wrap.innerHTML = ''; return; }
  let html = `<button class="pg-btn" onclick="goPage(${currentPage2-1})" ${currentPage2===1?'disabled':''}>‹ Prev</button>`;
  const start = Math.max(1, currentPage2 - 3);
  const end   = Math.min(pages, currentPage2 + 3);
  for (let p = start; p <= end; p++) {
    html += `<button class="pg-btn ${p===currentPage2?'active':''}" onclick="goPage(${p})">${p}</button>`;
  }
  html += `<button class="pg-btn" onclick="goPage(${currentPage2+1})" ${currentPage2===pages?'disabled':''}>Next ›</button>`;
  html += `<span class="pg-info">Page ${currentPage2}/${pages} · ${total} rows</span>`;
  wrap.innerHTML = html;
}

function goPage(p) {
  const pages = Math.ceil(filteredRows.length / PAGE_SIZE);
  if (p < 1 || p > pages) return;
  currentPage2 = p;
  renderDailyTable();
}

/* ── Export Daily FCR CSV ── */
function exportCSVFCR() {
  if (!dailyRows.length) { showToast('⚠️ Generate data FCR dulu'); return; }
  const header = 'Hari,Tanggal,Fase,Biomassa(g),FR(%),Pakan Hari Ini(g),Akum. Pakan(kg),Pertambahan Berat(g),FCR Akumulatif';
  const rows = dailyRows.map(r =>
    `${r.day},"${r.dateStr}","${r.phase}",${Math.round(r.biomass)},${r.fr},${r.pakanToday.toFixed(1)},${r.cumFeedKg.toFixed(3)},${r.abw.toFixed(2)},${r.fcrDisplay}`
  );
  const csv  = [header, ...rows].join('\n');
  const blob = new Blob(['\ufeff'+csv], { type: 'text/csv;charset=utf-8;' });
  const a    = document.createElement('a');
  a.href     = URL.createObjectURL(blob);
  a.download = `fcr-summary-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  showToast(LANG[currentLang].toastFCRCSV);
}
