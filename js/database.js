/* ══════════════════════════════════════
   FEEDING RATE DATABASE
   Sources: SNI Budidaya, BBPBAT, FAO
   ══════════════════════════════════════ */
const FR_DB = {
  // [species][stage] = { fr: midpoint%, label: range string, freqMin }
  lele: {
    larva:        { fr: 12.5, label: '10 – 15 %', freq: 5 },
    pendederan:   { fr: 7.5,  label: '5 – 10 %',  freq: 4 },
    pembesaran1:  { fr: 4.0,  label: '3 – 5 %',   freq: 3 },
    pembesaran2:  { fr: 2.5,  label: '2 – 3 %',   freq: 3 },
    pembesaran3:  { fr: 1.5,  label: '1 – 2 %',   freq: 2 },
    induk:        { fr: 1.25, label: '1 – 1.5 %', freq: 2 },
  },
  nila: {
    larva:        { fr: 11.0, label: '10 – 12 %', freq: 5 },
    pendederan:   { fr: 6.5,  label: '5 – 8 %',   freq: 4 },
    pembesaran1:  { fr: 4.0,  label: '3 – 5 %',   freq: 3 },
    pembesaran2:  { fr: 2.5,  label: '2 – 3 %',   freq: 3 },
    pembesaran3:  { fr: 1.5,  label: '1 – 2 %',   freq: 2 },
    induk:        { fr: 1.5,  label: '1 – 2 %',   freq: 2 },
  },
  mas: {
    larva:        { fr: 12.5, label: '10 – 15 %', freq: 5 },
    pendederan:   { fr: 6.5,  label: '5 – 8 %',   freq: 4 },
    pembesaran1:  { fr: 3.5,  label: '3 – 4 %',   freq: 3 },
    pembesaran2:  { fr: 2.5,  label: '2 – 3 %',   freq: 3 },
    pembesaran3:  { fr: 1.75, label: '1.5 – 2 %', freq: 2 },
    induk:        { fr: 1.25, label: '1 – 1.5 %', freq: 2 },
  },
  patin: {
    larva:        { fr: 12.0, label: '10 – 14 %', freq: 5 },
    pendederan:   { fr: 7.0,  label: '5 – 9 %',   freq: 4 },
    pembesaran1:  { fr: 3.5,  label: '3 – 4 %',   freq: 3 },
    pembesaran2:  { fr: 2.5,  label: '2 – 3 %',   freq: 3 },
    pembesaran3:  { fr: 1.5,  label: '1 – 2 %',   freq: 2 },
    induk:        { fr: 1.0,  label: '0.8 – 1.2 %', freq: 2 },
  },
  gurame: {
    larva:        { fr: 10.0, label: '8 – 12 %',  freq: 4 },
    pendederan:   { fr: 6.0,  label: '5 – 7 %',   freq: 3 },
    pembesaran1:  { fr: 3.5,  label: '3 – 4 %',   freq: 3 },
    pembesaran2:  { fr: 2.0,  label: '1.5 – 2.5 %', freq: 2 },
    pembesaran3:  { fr: 1.25, label: '1 – 1.5 %', freq: 2 },
    induk:        { fr: 1.0,  label: '0.8 – 1.2 %', freq: 2 },
  },
  bawal: {
    larva:        { fr: 12.0, label: '10 – 14 %', freq: 5 },
    pendederan:   { fr: 7.0,  label: '5 – 9 %',   freq: 4 },
    pembesaran1:  { fr: 4.0,  label: '3 – 5 %',   freq: 3 },
    pembesaran2:  { fr: 2.5,  label: '2 – 3 %',   freq: 3 },
    pembesaran3:  { fr: 1.5,  label: '1 – 2 %',   freq: 2 },
    induk:        { fr: 1.0,  label: '0.8 – 1.2 %', freq: 2 },
  },
  udang: {
    larva:        { fr: 20.0, label: '15 – 25 %', freq: 6 },
    pendederan:   { fr: 12.0, label: '10 – 15 %', freq: 5 },
    pembesaran1:  { fr: 7.0,  label: '5 – 9 %',   freq: 4 },
    pembesaran2:  { fr: 4.5,  label: '3.5 – 5.5 %', freq: 4 },
    pembesaran3:  { fr: 3.0,  label: '2 – 4 %',   freq: 3 },
    induk:        { fr: 2.0,  label: '1.5 – 2.5 %', freq: 3 },
  },
  custom: {
    larva: null, pendederan: null, pembesaran1: null,
    pembesaran2: null, pembesaran3: null, induk: null
  }
};

const SPECIES_LABEL = {
  lele:'Catfish', nila:'Tilapia', mas:'Common Carp', patin:'Pangasius',
  gurame:'Gourami', bawal:'Pomfret', udang:'Shrimp', custom:'Custom'
};

const STAGE_LABEL = {
  larva:'Larva', pendederan:'Nursery',
  pembesaran1:'Growth I', pembesaran2:'Growth II',
  pembesaran3:'Growth III', induk:'Broodstock'
};

/* ══════════════════════════════════════
   POND CALCULATOR PRESETS & RECOMMENDATIONS
   ══════════════════════════════════════ */
const POND_PRESETS = [
  { label:'Outdoor Ø7.4m', type:'outdoor', diam:7.4, height:1, count:48 },
  { label:'Indoor Ø2m',    type:'indoor',  diam:2.0, height:1, count:20 },
  { label:'Indoor Ø5.3m',  type:'indoor',  diam:5.3, height:1, count:1  },
];

const FISH_RECO = [
  { stage:'Larva / Fry',   weightMin:0.01, weightMax:1,   densityIdeal:50, note:'High FR 10-15%, micro feed' },
  { stage:'Nursery',        weightMin:1,    weightMax:10,  densityIdeal:40, note:'FR 5-10%, close monitoring' },
  { stage:'Growth I',      weightMin:10,   weightMax:50,  densityIdeal:35, note:'FR 3-5%, adequate aeration' },
  { stage:'Growth II',     weightMin:50,   weightMax:200, densityIdeal:30, note:'FR 2-3%, intensive standard' },
  { stage:'Growth III',    weightMin:200,  weightMax:500, densityIdeal:20, note:'FR 1-2%, needs more space' },
  { stage:'Market Size',   weightMin:500,  weightMax:1500,densityIdeal:15, note:'FR 1-1.5%, ready to harvest' },
];
