/* ══════════════════════════════════════════════
   LANGUAGE SYSTEM
   ══════════════════════════════════════════════ */
let currentLang = 'en';

const LANG = {
  id: {
    // header
    appTitle: 'AquaFeed Calculator',
    headerSub: 'Fish farming feeding rate calculator based on biomass weight — accurate, fast, and easy to use.',
    langFlag: '🇬🇧', langLabel: 'English',
    // summary cards
    sumLblBiomass: 'Total Biomass', sumUnitBiomass: 'gram',
    sumLblPakan: 'Total Feed / Hari', sumUnitPakan: 'gram / day',
    sumLblCount: 'Fish Count', sumUnitCount: 'fish',
    // input panel
    panelInput: 'Fish Data Input',
    lbFishName: 'Name / Code', phFishName: 'e.g. Catfish Tank A, Tilapia #1...',
    lbSpecies: 'Species',
    lbWeightPer: 'Weight Per Fish', lbQtyFish: 'Fish Count',
    lbCustomFR: 'Custom Feeding Rate (%)',
    lbStage: 'Fase Budidaya',
    btnAdd: '+ Add Fish',
    // fish list panel
    panelFishList: 'Fish List',
    thNama: 'Name', thBerat: 'Weight', thFR: 'FR', thPakan: 'Feed/Day',
    emptyFish: 'No fish data yet.<br>Add fish in the left panel.',
    // schedule
    panelSchedule: 'Jadwal Pemberian Pakan',
    lbFreq: 'Frequency:',
    schedEmpty: 'Add fish to see feeding schedule.',
    // detail panel
    panelDetail: 'Rekomendasi Detail',
    detFR: 'FR Rata-rata', detDay: 'Feed / Day', detWeek: 'Pakan / Minggu',
    detMonth: 'Pakan / Bulan', detBiomass: 'Total Biomass', detFCR: 'FCR Estimasi',
    detTips: 'Tips: Adjust feeding rate every 2 weeks after biomass sampling. Reduce feed 10–20% if water temperature <25°C atau >32°C. Stop feeding 12 hours before harvest.',
    // action bar
    btnExportCSV: '📊 Export CSV', btnExportFCR: '📈 Export FCR CSV',
    btnPrint: '🖨️ Print Report', btnClearAll: '🗑️ Clear All',
    // ref table
    panelRef: 'Feeding Rate Reference',
    refNote: 'FR may vary based on water temperature, feed quality, and environmental conditions. Adjust with field observations.',
    // FCR section
    fcrSectionTitle: '📈 Summary Harian & FCR Masa Budidaya',
    cfgDaysLbl: '🗓️ Durasi Budidaya (Hari)',
    cfgTargetLbl: '📈 Target Harvest Weight (g/fish)',
    cfgFCRLbl: '⚖️ Actual FCR (manual input)',
    cfgMortLbl: '💀 Estimated Mortality (%)',
    cfgViewLbl: '📊 Tampilkan per',
    cfgViewDaily: 'Harian', cfgViewWeekly: 'Mingguan',
    kpiTotalFeedLbl: 'Total Feed Masa Budidaya', kpiTotalFeedUnit: 'kilogram',
    kpiFCRLbl: 'FCR Estimasi',
    kpiHarvestLbl: 'Estimated Harvest Biomass', kpiHarvestUnit: 'kilogram',
    kpiMortLbl: 'Estimated Mortality', kpiMortUnit: 'fish',
    kpiAvgFeedLbl: 'Feed / Day (avg)', kpiAvgFeedUnit: 'gram / day',
    chartTitle: 'Grafik Akumulasi Pakan Harian',
    chartLegFeed: 'Feed/day', chartLegFCR: 'Cumulative FCR',
    chartEmpty: 'Add fish and set duration to view chart.',
    phaseTlTitle: 'Culture Phase Timeline',
    dailyTableTitle: 'Tabel Summary Per Hari',
    dtDay: 'Hari ke-', dtDate: 'Tanggal', dtPhase: 'Fase', dtBiomass: 'Biomassa (g)',
    dtFR: 'FR (%)', dtFeedDay: 'Pakan Hari Ini', dtCumFeed: 'Akum. Pakan (kg)',
    dtABW: 'Weight Gain', dtFCR: 'Cumulative FCR',
    phSearch: 'Search day...', phPhaseFilter: 'Semua Fase',
    pgPrev: '‹ Prev', pgNext: 'Next ›',
    // pond section
    panelPond: '🌊 Pond Parameters', pondTipText: '💡 Standard: 30 fish/m³. Reduce 20% if aeration is limited. Circle pond = Volume: π × (r²) × h',
    lbPondType: 'Pond Type', lbPondDiam: 'Pond Diameter (m)',
    lbPondHeight: 'Water Height (m)', lbPondCount: 'Pond Count',
    lbPondDensity: 'Kepadatan (fish/m³)',
    lbPondManualFish: '🐟 Fish per Pond (manual override)',
    phPondManualFish: 'Leave blank for auto',
    pondManualNote: 'Leave blank to use automatic calculation.',
    pkVolLbl: 'Volume / Pond', pkCapLbl: 'Capacity / Pond',
    pkTotalLbl: 'Total All Ponds', pkTotalVolLbl: 'Total Volume',
    // edit modal
    editModalTitle: '✏️ Edit Fish Data',
    editSecBasic: 'Basic Data', editSecDead: 'Log Fish Deaths', editSecNote: 'Notes',
    lbName: 'Name / Code', lbWeight: 'Weight (gram)', lbQty: 'Alive Count (fish)',
    lbFR: 'Custom FR (%)', lbDeadCount: 'Dead Count (fish)', lbDeadDate: 'Date',
    btnCancel: 'Cancel', btnSaveEdit: '💾 Save Changes',
    pfaTitle: '🐟 Auto Fish Count',
    pfaVolLbl: 'Pond Volume', pfaCapLbl: 'Capacity / Pond', pfaTotalLbl: 'Total Fish All Ponds',
    toastSaved: '✅ Perubahan disimpan!',
    toastDeadAdded: '💀 Death logged',
    toastDeadErr: '⚠️ Enter the number of dead fish',
    toastNoFish: '⚠️ Add fish data first',
    toastNoFCR: '⚠️ Generate data FCR dulu',
    toastCSV: '📊 CSV berhasil diexport!',
    toastFCRCSV: '📈 FCR CSV berhasil diexport!',
    toastHistSaved: '✅ Data saved to history!',
    toastClearOk: '🗑️ Semua data dihapus',
    toastDeleted: '🗑️ Data dihapus',
    toastAdded: '✅ ditambahkan!',
    confirmClear: 'Clear all fish data?',
    fcrGood: 'Excellent ✓', fcrOk: 'Baik', fcrWarn: 'Perlu Perhatian', fcrBad: 'Tidak Efisien',
    phaseNames: ['Pendederan','Pembesaran I','Pembesaran II','Pembesaran III'],
  },
  en: {
    appTitle: 'AquaFeed Calculator',
    headerSub: 'Fish farming feeding rate calculator based on biomass weight — accurate, fast, and easy to use.',
    langFlag: '🇮🇩', langLabel: 'Indonesia',
    sumLblBiomass: 'Total Biomass', sumUnitBiomass: 'gram',
    sumLblPakan: 'Total Feed / Day', sumUnitPakan: 'gram / day',
    sumLblCount: 'Fish Count', sumUnitCount: 'fish',
    panelInput: 'Fish Data Input',
    lbFishName: 'Name / Code', phFishName: 'e.g. Catfish Tank A, Tilapia #1...',
    lbSpecies: 'Species',
    lbWeightPer: 'Weight Per Fish', lbQtyFish: 'Fish Count',
    lbCustomFR: 'Custom Feeding Rate (%)',
    lbStage: 'Culture Phase',
    btnAdd: '+ Add Fish',
    panelFishList: 'Fish List',
    thNama: 'Name', thBerat: 'Weight', thFR: 'FR', thPakan: 'Feed/Day',
    emptyFish: 'No fish data yet.<br>Add fish in the left panel.',
    panelSchedule: 'Feeding Schedule',
    lbFreq: 'Frequency:',
    schedEmpty: 'Add fish to see feeding schedule.',
    panelDetail: 'Detailed Recommendations',
    detFR: 'Avg FR', detDay: 'Feed / Day', detWeek: 'Feed / Week',
    detMonth: 'Feed / Month', detBiomass: 'Total Biomass', detFCR: 'FCR Estimate',
    detTips: 'Tips: Adjust feeding rate every 2 weeks after biomass sampling. Reduce feed 10–20% if water temp <25°C or >32°C. Stop feeding 12 hours before harvest.',
    btnExportCSV: '📊 Export CSV', btnExportFCR: '📈 Export FCR CSV',
    btnPrint: '🖨️ Print Report', btnClearAll: '🗑️ Clear All',
    panelRef: 'Feeding Rate Reference',
    refNote: 'FR may vary based on water temperature, feed quality, and environmental conditions. Adjust with field observations.',
    fcrSectionTitle: '📈 Daily Summary & Culture Period FCR',
    cfgDaysLbl: '🗓️ Culture Duration (Days)',
    cfgTargetLbl: '📈 Target Harvest Weight (g/fish)',
    cfgFCRLbl: '⚖️ Actual FCR (manual input)',
    cfgMortLbl: '💀 Estimated Mortality (%)',
    cfgViewLbl: '📊 View by',
    cfgViewDaily: 'Daily', cfgViewWeekly: 'Weekly',
    kpiTotalFeedLbl: 'Total Feed (Culture Period)', kpiTotalFeedUnit: 'kilogram',
    kpiFCRLbl: 'FCR Estimate',
    kpiHarvestLbl: 'Estimated Harvest Biomass', kpiHarvestUnit: 'kilogram',
    kpiMortLbl: 'Estimated Mortality', kpiMortUnit: 'fish',
    kpiAvgFeedLbl: 'Feed / Day (average)', kpiAvgFeedUnit: 'gram / day',
    chartTitle: 'Daily Feed Accumulation Chart',
    chartLegFeed: 'Feed/day', chartLegFCR: 'Cumulative FCR',
    chartEmpty: 'Add fish and set duration to view chart.',
    phaseTlTitle: 'Culture Phase Timeline',
    dailyTableTitle: 'Daily Summary Table',
    dtDay: 'Day', dtDate: 'Date', dtPhase: 'Phase', dtBiomass: 'Biomass (g)',
    dtFR: 'FR (%)', dtFeedDay: 'Feed Today', dtCumFeed: 'Cum. Feed (kg)',
    dtABW: 'Weight Gain', dtFCR: 'Cumulative FCR',
    phSearch: 'Search day...', phPhaseFilter: 'All Phases',
    pgPrev: '‹ Prev', pgNext: 'Next ›',
    panelPond: '🌊 Pond Parameters',
    pondTipText: '💡 Standard: 30 fish/m³. Reduce 20% if aeration is limited. Circle pond = Volume: π × (r²) × h',
    lbPondType: 'Pond Type', lbPondDiam: 'Pond Diameter (m)',
    lbPondHeight: 'Water Depth (m)', lbPondCount: 'Number of Ponds',
    lbPondDensity: 'Stocking Density (fish/m³)',
    lbPondManualFish: '🐟 Fish per Pond (manual override)',
    phPondManualFish: 'Leave empty for auto',
    pondManualNote: 'Leave blank to use automatic calculation.',
    pkVolLbl: 'Volume / Pond', pkCapLbl: 'Capacity / Pond',
    pkTotalLbl: 'Total All Ponds', pkTotalVolLbl: 'Total Volume',
    editModalTitle: '✏️ Edit Fish Data',
    editSecBasic: 'Basic Data', editSecDead: 'Mortality Input', editSecNote: 'Notes',
    lbName: 'Name / Code', lbWeight: 'Weight (grams)', lbQty: 'Live Count (fish)',
    lbFR: 'Custom FR (%)', lbDeadCount: 'Dead Count (fish)', lbDeadDate: 'Date',
    btnCancel: 'Cancel', btnSaveEdit: '💾 Save Changes',
    pfaTitle: '🐟 Auto Fish Count',
    pfaVolLbl: 'Pond Volume', pfaCapLbl: 'Capacity / Pond', pfaTotalLbl: 'Total Fish All Ponds',
    toastSaved: '✅ Changes saved!',
    toastDeadAdded: '💀 Mortality recorded',
    toastDeadErr: '⚠️ Enter number of dead fish',
    toastNoFish: '⚠️ Add fish data first',
    toastNoFCR: '⚠️ Generate FCR data first',
    toastCSV: '📊 CSV exported successfully!',
    toastFCRCSV: '📈 FCR CSV exported!',
    toastHistSaved: '✅ Data saved to history!',
    toastClearOk: '🗑️ All data cleared',
    toastDeleted: '🗑️ Data deleted',
    toastAdded: '✅ added!',
    confirmClear: 'Clear all fish data?',
    fcrGood: 'Excellent ✓', fcrOk: 'Good', fcrWarn: 'Needs Attention', fcrBad: 'Inefficient',
    phaseNames: ['Nursery','Growth I','Growth II','Growth III'],
  }
};

function toggleLang() {
  currentLang = currentLang === 'id' ? 'en' : 'id';
  applyLang();
}

function applyLang() {
  const L = LANG[currentLang];
  document.getElementById('htmlRoot').lang = currentLang;

  // Helper: set textContent safely
  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  const setPlaceholder = (id, val) => { const el = document.getElementById(id); if (el) el.placeholder = val; };
  const setInnerHTML = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };

  // Header
  setText('headerSub', L.headerSub);
  setText('langFlag',  L.langFlag);
  setText('langLabel', L.langLabel);

  // Summary cards
  setText('sumLblBiomass',  L.sumLblBiomass);
  setText('sumUnitBiomass', L.sumUnitBiomass);
  setText('sumLblPakan',    L.sumLblPakan);
  setText('sumUnitPakan',   L.sumUnitPakan);
  setText('sumLblCount',    L.sumLblCount);
  setText('sumUnitCount',   L.sumUnitCount);

  // Input panel
  setText('panelTitleInput', L.panelInput);
  setText('lbFishName',  L.lbFishName);
  setPlaceholder('fishName', L.phFishName);
  setText('lbSpeciesLbl', L.lbSpecies);
  setText('lbWeightPer',  L.lbWeightPer);
  setText('lbQtyFish',    L.lbQtyFish);
  setText('lbCustomFR',   L.lbCustomFR);
  setText('lbStageLbl',   L.lbStage);
  setText('btnAddFish',   L.btnAdd);

  // Fish list panel
  setText('panelTitleFishList', L.panelFishList);
  setText('thNama',  L.thNama);
  setText('thBerat', L.thBerat);
  setText('thFR',    L.thFR);
  setText('thPakan', L.thPakan);

  // Schedule
  setText('panelTitleSchedule', L.panelSchedule);
  setText('lbFreqLbl', L.lbFreq);

  // FCR section
  setText('fcrSectionTitleEl', L.fcrSectionTitle);
  setText('cfgDaysLbl',    L.cfgDaysLbl);
  setText('cfgTargetLbl',  L.cfgTargetLbl);
  setText('cfgFCRLbl',     L.cfgFCRLbl);
  setText('cfgMortLbl',    L.cfgMortLbl);
  setText('cfgViewLbl',    L.cfgViewLbl);
  setText('kpiTotalFeedLbl',  L.kpiTotalFeedLbl);
  setText('kpiTotalFeedUnit', L.kpiTotalFeedUnit);
  setText('kpiFCRLbl',        L.kpiFCRLbl);
  setText('kpiHarvestLbl',    L.kpiHarvestLbl);
  setText('kpiHarvestUnit',   L.kpiHarvestUnit);
  setText('kpiMortLbl',       L.kpiMortLbl);
  setText('kpiMortUnit',      L.kpiMortUnit);
  setText('kpiAvgFeedLbl',    L.kpiAvgFeedLbl);
  setText('kpiAvgFeedUnit',   L.kpiAvgFeedUnit);
  setText('chartTitleEl',     L.chartTitle);
  setText('dailyTableTitleEl',L.dailyTableTitle);
  setPlaceholder('daySearch', L.phSearch);

  // cfgView options
  const cfgView = document.getElementById('cfgView');
  if (cfgView) {
    cfgView.options[0].textContent = L.cfgViewDaily;
    cfgView.options[1].textContent = L.cfgViewWeekly;
  }

  // Phase names in PHASE_DEFS
  if (L.phaseNames) {
    L.phaseNames.forEach((name, i) => { if (typeof PHASE_DEFS !== 'undefined' && PHASE_DEFS[i]) PHASE_DEFS[i].name = name; });
  }

  // Action bar
  setText('btnExportCSVEl',  L.btnExportCSV);
  setText('btnExportFCREl',  L.btnExportFCR);
  setText('btnPrintEl',      L.btnPrint);
  setText('btnClearAllEl',   L.btnClearAll);

  // Reference panel
  setText('panelTitleRef', L.panelRef);
  setText('refNoteEl',     L.refNote);

  // Pond section
  setText('panelTitlePond',    L.panelPond);
  setText('lbPondTypeLbl',     L.lbPondType);
  setText('lbPondDiamLbl',     L.lbPondDiam);
  setText('lbPondHeightLbl',   L.lbPondHeight);
  setText('lbPondCountLbl',    L.lbPondCount);
  setText('lbPondDensityLbl',  L.lbPondDensity);
  setText('lbPondManualFishLbl', L.lbPondManualFish);
  setPlaceholder('pondManualFish', L.phPondManualFish);
  setText('pondManualNoteEl',  L.pondManualNote);
  setText('pondTipEl',         L.pondTipText);
  setText('pkVolLblEl',    L.pkVolLbl);
  setText('pkCapLblEl',    L.pkCapLbl);
  setText('pkTotalLblEl',  L.pkTotalLbl);
  setText('pkTotalVolLblEl', L.pkTotalVolLbl);

  // Edit modal
  setText('editModalTitle', L.editModalTitle);
  setText('editSecBasic',   L.editSecBasic);
  setText('editSecDead',    L.editSecDead);
  setText('editSecNote',    L.editSecNote);
  setText('lbName',         L.lbName);
  setText('lbWeight',       L.lbWeight);
  setText('lbQty',          L.lbQty);
  setText('lbFR',           L.lbFR);
  setText('lbDeadCount',    L.lbDeadCount);
  setText('lbDeadDate',     L.lbDeadDate);
  setText('btnCancel',      L.btnCancel);
  setText('btnSaveEdit',    L.btnSaveEdit);
  setText('pfa-title',      L.pfaTitle);
  setText('pfa-vol-lbl',    L.pfaVolLbl);
  setText('pfa-cap-lbl',    L.pfaCapLbl);
  setText('pfa-total-lbl',  L.pfaTotalLbl);

  // Re-render table so empty state text updates
  if (typeof renderTable === 'function') renderTable();
  // Re-render FCR if active
  if (typeof fishList !== 'undefined' && fishList.length && typeof renderFCRSection === 'function') renderFCRSection();
}
