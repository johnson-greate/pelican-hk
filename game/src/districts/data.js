// 分區同地標資料。s = 地標喺環形街道嘅位置（米）。fact = 知識卡一句，資料來源見 docs-sources（README）。
export const DISTRICTS = [
  { id: 'central', name: '中西區', en: 'Central & Western', mood: '晴朗朝早・電車路', street: '電車大道', blurb: '石板街上斜、叮叮電車喺身邊過。',
    marks: [
      { id: 'slab', name: '石板街', s: 62, fact: '正名砵典乍街，以香港首任總督命名；石板鋪到高低不平，係為咗好行同落雨去水。' },
      { id: 'escalator', name: '半山扶手電梯', s: 172, fact: '1993 年啟用，全長超過 800 米，由中環一路爬升 135 米上半山。' },
      { id: 'tower', name: '國金式高樓', s: 300, fact: '原型國金二期樓高 88 層，2003 年落成，做過全港最高嘅大廈。' },
      { id: 'wheel', name: '中環摩天輪', s: 412, fact: '高 60 米、有 42 個車廂，2014 年 12 月開始喺中環海濱轉。' },
    ] },
  { id: 'ytm', name: '油尖旺', en: 'Yau Tsim Mong', mood: '黃昏入夜・霓虹街', street: '霓虹大街', blurb: '天一黑，招牌就逐個着燈。',
    marks: [
      { id: 'neon', name: '霓虹招牌街', s: 70, fact: '霓虹招牌係師傅用火燒軟玻璃管，逐筆逐畫屈出嚟嘅手藝。' },
      { id: 'temple', name: '廟街夜市', s: 196, fact: '廟街因為條街上面嘅天后廟而得名，入夜就變成露天市集。' },
      { id: 'clock', name: '尖沙咀鐘樓', s: 318, fact: '1915 年落成，高 44 米，係舊尖沙咀火車總站唯一留低嘅建築。' },
      { id: 'stars', name: '星光大道', s: 408, fact: '2019 年重開之後，影星手印由地面搬咗上海旁嘅木扶手。' },
    ] },
  { id: 'shatin', name: '沙田', en: 'Sha Tin', mood: '午後斜陽・城門河畔', street: '城門河單車徑', blurb: '河風、草地、一班單車友。',
    marks: [
      { id: 'chekung', name: '車公廟', s: 70, fact: '大圍車公廟而家嘅主殿 1993 年落成；善信會轉動廟內嘅風車祈求好運。' },
      { id: 'river', name: '城門河・瀝源橋', s: 188, fact: '城門河下游以前係沙田海，七十年代起填海發展新市鎮先變成河道。' },
      { id: 'pagoda', name: '萬佛寺', s: 300, fact: '1957 年建成，有座九層高嘅萬佛塔；寺內佛像其實接近一萬三千尊。' },
      { id: 'amah', name: '望夫石', s: 412, fact: '山頂天然大石，傳說係漁夫妻子揹住孩子，日日等丈夫返嚟化成。' },
    ] },
];
export const district = (id) => DISTRICTS.find((d) => d.id === id) || DISTRICTS[0];
