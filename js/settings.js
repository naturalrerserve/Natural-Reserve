/* ══════════════════════════════════════
   SETTINGS MODAL SYSTEM
   ══════════════════════════════════════ */
const ST_KEY = 'nr_settings_v2';

const ST_DEFAULTS = {
  bubbles: true, wave: true, glass: true,
  rownum: true, autosave: true,
  lang: 'id', unit: 'gram',
  stp_rightclick: true, stp_select: true, stp_drag: true,
  stp_copy: true, stp_viewsource: true, stp_saveprint: true,
  stp_devtools: true, stp_devdetect: true, stp_watermark: true,
};

let stSettings = {};

function stLoadSettings() {
  const raw = localStorage.getItem(ST_KEY);
  stSettings = raw ? Object.assign({}, ST_DEFAULTS, JSON.parse(raw)) : Object.assign({}, ST_DEFAULTS);
}

function stSaveSettings() {
  stReadFromUI();
  localStorage.setItem(ST_KEY, JSON.stringify(stSettings));
  const note = document.getElementById('stFooterNote');
  if (note) {
    note.textContent = '✓ Tersimpan — ' + new Date().toLocaleTimeString('id-ID', {hour:'2-digit',minute:'2-digit'});
    note.style.color = 'var(--teal3)';
    setTimeout(() => {
      note.textContent = 'Perubahan disimpan otomatis';
      note.style.color = '';
    }, 2500);
  }
}

function stReadFromUI() {
  const boolIds = ['st_bubbles','st_wave','st_glass','st_rownum','st_autosave',
    'stp_rightclick','stp_select','stp_drag','stp_copy','stp_viewsource','stp_saveprint','stp_devtools','stp_devdetect','stp_watermark'];
  boolIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      if (id.startsWith('stp_')) stSettings[id] = el.checked;
      else stSettings[id.replace('st_','')] = el.checked;
    }
  });
  const lang = document.getElementById('st_lang');
  if (lang) stSettings.lang = lang.value;
  const unit = document.getElementById('st_unit');
  if (unit) stSettings.unit = unit.value;
}

function stApplyToUI() {
  const map = {
    'st_bubbles': stSettings.bubbles,
    'st_wave':    stSettings.wave,
    'st_glass':   stSettings.glass,
    'st_rownum':  stSettings.rownum,
    'st_autosave':stSettings.autosave,
    'stp_rightclick':  stSettings.stp_rightclick,
    'stp_select':      stSettings.stp_select,
    'stp_drag':        stSettings.stp_drag,
    'stp_copy':        stSettings.stp_copy,
    'stp_viewsource':  stSettings.stp_viewsource,
    'stp_saveprint':   stSettings.stp_saveprint,
    'stp_devtools':    stSettings.stp_devtools,
    'stp_devdetect':   stSettings.stp_devdetect,
    'stp_watermark':   stSettings.stp_watermark,
  };
  Object.entries(map).forEach(([id, val]) => {
    const el = document.getElementById(id);
    if (el && el.type === 'checkbox') el.checked = !!val;
  });
  const langEl = document.getElementById('st_lang');
  if (langEl) langEl.value = stSettings.lang || 'id';
  const unitEl = document.getElementById('st_unit');
  if (unitEl) unitEl.value = stSettings.unit || 'gram';
  stRefreshProtGrid();
}

/* ── Visual effects settings application ── */
function stApplyBubbles() {
  stSaveSettings();
  const on = document.getElementById('st_bubbles')?.checked;
  const c  = document.getElementById('bubbles');
  if (!c) return;
  if (on) {
    if (!c.children.length && typeof initBubbles === 'function') initBubbles(); 
  } else {
    c.innerHTML = '';
  }
}

function stApplyWave() {
  stSaveSettings();
  const on = document.getElementById('st_wave')?.checked;
  let s = document.getElementById('stWaveOff');
  if (on) { 
    if (s) s.remove(); 
  } else if (!s) {
    s = document.createElement('style');
    s.id = 'stWaveOff';
    s.textContent = 'body::after{animation:none!important;opacity:0!important;}';
    document.head.appendChild(s);
  }
}

function stApplyGlass() {
  stSaveSettings();
  const on = document.getElementById('st_glass')?.checked;
  let s = document.getElementById('stGlassOff');
  if (on) { 
    if (s) s.remove(); 
  } else if (!s) {
    s = document.createElement('style');
    s.id = 'stGlassOff';
    s.textContent = '.panel,.profile-dropdown,.pd-header,.st-modal,.pf-modal{backdrop-filter:none!important;}';
    document.head.appendChild(s);
  }
}

function stApplyRowNum() {
  stSaveSettings();
  const on = document.getElementById('st_rownum')?.checked;
  let s = document.getElementById('stRowNumOff');
  if (on) { 
    if (s) s.remove(); 
  } else if (!s) {
    s = document.createElement('style');
    s.id = 'stRowNumOff';
    s.textContent = '.fish-table td:first-child,.fish-table th:first-child{display:none!important;}';
    document.head.appendChild(s);
  }
}

function stChangeLang() {
  stSaveSettings();
  const val = document.getElementById('st_lang')?.value;
  if (val && typeof currentLang !== 'undefined') {
    currentLang = val;
    if (typeof applyLang === 'function') applyLang();
  }
}

/* ── Protection indicator chips ── */
const ST_PROT_ITEMS = [
  { id:'stp_rightclick', icon:'🖱️', name:'Klik Kanan' },
  { id:'stp_select',     icon:'🔤', name:'Seleksi Teks' },
  { id:'stp_drag',       icon:'🫳', name:'Drag & Drop' },
  { id:'stp_copy',       icon:'📋', name:'Ctrl+C/X' },
  { id:'stp_viewsource', icon:'💻', name:'View Source' },
  { id:'stp_saveprint',  icon:'💾', name:'Save / Print' },
  { id:'stp_devtools',   icon:'🔧', name:'DevTools Key' },
  { id:'stp_devdetect',  icon:'👁️', name:'Detect DevTools' },
  { id:'stp_watermark',  icon:'💧', name:'Watermark' },
];

function stRefreshProtGrid() {
  const grid = document.getElementById('stProtGrid');
  if (!grid) return;
  grid.innerHTML = ST_PROT_ITEMS.map(p => {
    const on = document.getElementById(p.id)?.checked ?? true;
    return `<div class="st-prot-chip ${on?'on':'off'}">
      <span class="st-prot-dot"></span>${p.icon} ${p.name}
    </div>`;
  }).join('');
}

/* ── Tab switching ── */
function switchStTab(tab) {
  ['tampilan','proteksi','data','tentang'].forEach(t => {
    const tabEl = document.getElementById('stTab-' + t);
    const panelEl = document.getElementById('stPanel-' + t);
    if (tabEl) tabEl.classList.toggle('active', t === tab);
    if (panelEl) panelEl.classList.toggle('active', t === tab);
  });
  if (tab === 'data') stRefreshDataStats();
  if (tab === 'tentang') stFillAbout();
}

/* ── Open / Close modal settings ── */
function openSettings() {
  const dd = document.getElementById('profileDropdown');
  if (dd) dd.classList.remove('open');
  stApplyToUI();
  stRefreshDataStats();
  const overlay = document.getElementById('stOverlay');
  if (overlay) overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeSettings() {
  const overlay = document.getElementById('stOverlay');
  if (overlay) overlay.classList.remove('open');
  document.body.style.overflow = '';
}

document.addEventListener('DOMContentLoaded', function() {
  const ov = document.getElementById('stOverlay');
  if (ov) ov.addEventListener('click', function(e) { if (e.target === this) closeSettings(); });

  // Load and apply on page ready
  stLoadSettings();
  stApplyToUI();
  
  if (!stSettings.wave) stApplyWave();
  if (!stSettings.glass) stApplyGlass();
  if (!stSettings.rownum) stApplyRowNum();
});

/* ── Data storage stats ── */
function stRefreshDataStats() {
  const uname = sessionStorage.getItem('nr_user') || localStorage.getItem('nr_user') || 'admin';
  const fish  = JSON.parse(localStorage.getItem('nr_fish_' + uname) || '[]');
  const logs  = JSON.parse(localStorage.getItem('nr_activity_' + uname) || '[]');
  const hist  = JSON.parse(localStorage.getItem('nr_history_' + uname) || 'null') || JSON.parse(localStorage.getItem('nr_history') || '{}');

  document.getElementById('stDataFish').textContent = fish.length + ' ekor';
  document.getElementById('stDataLogs').textContent = logs.length + ' entri';
  document.getElementById('stDataHist').textContent = Object.keys(hist).length + ' hari';

  let bytes = 0;
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    bytes += (k.length + localStorage.getItem(k).length) * 2;
  }
  document.getElementById('stDataSize').textContent = (bytes / 1024).toFixed(1) + ' KB';
}

/* ── Export functions ── */
function stDownloadJSON(data, filename) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

function stExportFish() {
  const uname = sessionStorage.getItem('nr_user') || localStorage.getItem('nr_user') || 'admin';
  stDownloadJSON(JSON.parse(localStorage.getItem('nr_fish_' + uname) || '[]'), 'nr_fish_' + uname + '.json');
  showToast('📥 Data ikan diekspor');
}

function stExportHistory() {
  const uname = sessionStorage.getItem('nr_user') || localStorage.getItem('nr_user') || 'admin';
  const hist = JSON.parse(localStorage.getItem('nr_history_' + uname) || 'null') || JSON.parse(localStorage.getItem('nr_history') || '{}');
  stDownloadJSON(hist, 'nr_history_' + uname + '.json');
  showToast('📥 Riwayat diekspor');
}

function stExportSettings() {
  stDownloadJSON(stSettings, 'nr_settings.json');
  showToast('📥 Pengaturan diekspor');
}

/* ── Clear / delete data ── */
function stDanger(action) {
  const labels = {
    clearLogs: 'Hapus semua log aktivitas?',
    clearHist: 'Hapus semua riwayat harian?',
    resetAll:  'Reset semua pengaturan ke default?',
  };
  if (!confirm(labels[action] + '\n\nAksi ini tidak bisa dibatalkan.')) return;
  const uname = sessionStorage.getItem('nr_user') || localStorage.getItem('nr_user') || 'admin';
  if (action === 'clearLogs') {
    localStorage.removeItem('nr_activity_' + uname);
    showToast('🗑 Log aktivitas dihapus');
  } else if (action === 'clearHist') {
    localStorage.removeItem('nr_history_' + uname);
    localStorage.removeItem('nr_history');
    showToast('🗑 Riwayat harian dihapus');
    if (typeof renderHistoryPanel === 'function') renderHistoryPanel();
  } else if (action === 'resetAll') {
    localStorage.removeItem(ST_KEY);
    stSettings = Object.assign({}, ST_DEFAULTS);
    stApplyToUI();
    showToast('↺ Pengaturan direset ke default');
  }
  stRefreshDataStats();
}

/* ── About browser stats ── */
function stFillAbout() {
  const bEl = document.getElementById('stBrowser');
  if (bEl) bEl.textContent = navigator.userAgent.match(/(Chrome|Firefox|Safari|Edge)[\/\s]([\d.]+)/)?.[0] || 'Unknown';
  const sEl = document.getElementById('stScreen');
  if (sEl) sEl.textContent = screen.width + ' × ' + screen.height;
  const tEl = document.getElementById('stTZ');
  if (tEl) tEl.textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;
}
