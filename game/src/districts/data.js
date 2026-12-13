// 分區同地標。s = 地標喺環形街道嘅位置（米）；tall = 幾高（0–1），側面鏡頭會按呢個數退後同抬高，留返個頂喺畫面。
// v = 知識卡入面嘅數字同年份，顯示時按語言用 Intl 格式化；文字喺 locales/*.json。en、zh 係路牌用字，唔譯。資料來源見 README。
export const DISTRICTS = [
  { id: 'central', en: 'Central & Western', zh: '中西區',
    marks: [
      { id: 'slab', s: 62 },
      { id: 'escalator', s: 172, tall: 0.2, v: { opened: '1993', length: 800, rise: 135 } },
      { id: 'tower', s: 300, tall: 1, v: { floors: 88, opened: '2003' } },
      { id: 'wheel', s: 412, tall: 1, v: { height: 60, cabins: 42, opened: '2014-12' } },
    ] },
  { id: 'ytm', en: 'Yau Tsim Mong', zh: '油尖旺',
    marks: [
      { id: 'neon', s: 70, tall: 0.4 },
      { id: 'temple', s: 196, tall: 0.5 },
      { id: 'clock', s: 318, tall: 1.25, v: { opened: '1915', height: 44 } },
      { id: 'stars', s: 408, v: { reopened: '2019' } },
    ] },
  { id: 'shatin', en: 'Sha Tin', zh: '沙田',
    marks: [
      { id: 'chekung', s: 70, tall: 0.8, v: { opened: '1993' } },
      { id: 'river', s: 188 },
      { id: 'pagoda', s: 300, tall: 1, v: { opened: '1957', statues: 13000 } },
      { id: 'amah', s: 412, tall: 0.6 },
    ] },
];
export const district = (id) => DISTRICTS.find((d) => d.id === id) || DISTRICTS[0];
