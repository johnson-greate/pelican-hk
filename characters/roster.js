// 角色造型參數。game/src/rider/pelican.js 按呢份表砌出每隻塘鵝，加新角色只需要加一項。
// 長度單位係米；shape 入面嘅數係「對比阿塘」嘅倍數，所以阿塘全部係 1。
export const ROSTER = [
  {
    id: 'tong', name: '阿塘', role: '主角', bike: 'road', color: '#cf2a2c',
    line: '好奇、樂天，見路就想踩。', gear: '紅帽・紅頸巾',
    scale: 1,
    shape: { girth: [1, 1, 1], chest: 1, neck: [1, 1, 1], head: 1, bill: [1, 1, 1], eye: 1, thigh: 1, knee: 0.16 },
    plumage: { cream: '#f3e9d6', belly: '#fbf5e9', back: '#e3d5bb', patch: '#f2d79c', quill: '#5e554d', skin: '#f6cf8e', blush: '#f0a08c' },
    bill: { hi: '#f8972c', mid: '#f07a1a', lo: '#d95a14', pouch: '#fbb862', pouchLo: '#f29a42' },
    wear: ['cap', 'scarf'],
  },
  {
    id: 'ou', name: '小鷗', role: '女朋友', bike: 'brompton', color: '#8fc1e3',
    line: '溫柔聰明，鍾意影相。「你踩慢啲等埋我啦！」', gear: '粉藍頭巾・菲林相機',
    scale: 0.95,
    shape: { girth: [0.87, 0.93, 0.83], chest: 0.86, neck: [1.1, 1.03, 0.88], head: 0.95, bill: [0.94, 0.92, 0.8], eye: 1.1, thigh: 0.86, knee: 0.1 },
    plumage: { cream: '#f8e2da', belly: '#fff3ee', back: '#ecc4b8', patch: '#f5bda6', quill: '#6f7f95', skin: '#f9d3b4', blush: '#f08d8d' },
    bill: { hi: '#fba864', mid: '#f58d4e', lo: '#de6b3c', pouch: '#fcc896', pouchLo: '#f5a873' },
    wear: ['kerchief', 'camera', 'lashes'],
  },
  {
    id: 'mui', name: '塘妹', role: '細妹', bike: 'mtb', color: '#f47a1f',
    line: '活潑好勝，目標係踩勻 18 區打卡。', gear: '橙色頭盔・翹起嘅絨毛',
    scale: 0.83,
    shape: { girth: [0.94, 0.96, 0.98], chest: 0.94, neck: [0.8, 0.68, 1.06], head: 1.2, bill: [0.74, 1.02, 0.72], eye: 1.24, thigh: 0.95, knee: 0.16 },
    plumage: { cream: '#d3b994', belly: '#f1e0c4', back: '#9d7c57', patch: '#e6b877', quill: '#4d3927', skin: '#f3cf9c', blush: '#ee8f78' },
    bill: { hi: '#fbb04a', mid: '#f3932f', lo: '#d66f1d', pouch: '#fcc77a', pouchLo: '#f2a64e' },
    wear: ['helmet', 'tuft'],
  },
  {
    id: 'suk', name: '塘叔', role: '爸爸', bike: 'moulton', color: '#7d5636',
    line: '老派單車師傅。「架車要錫，條路要記。」', gear: '啡色扁帽・圓框眼鏡・白毛巾',
    scale: 1.03,
    shape: { girth: [1.14, 1.12, 1.15], chest: 1.12, neck: [0.9, 0.86, 1.3], head: 1.07, bill: [1.1, 1.12, 1.3], eye: 0.9, thigh: 1.12, knee: 0.3 },
    plumage: { cream: '#cfcac0', belly: '#ebe6db', back: '#938d84', patch: '#dcb567', quill: '#35322f', skin: '#eac594', blush: '#e39a80' },
    bill: { hi: '#ec8a34', mid: '#dd6f22', lo: '#b95316', pouch: '#f0a95c', pouchLo: '#dc8a3e' },
    wear: ['flatcap', 'glasses', 'towel', 'brows'],
  },
];
export const rider = (id) => ROSTER.find((r) => r.id === id) || ROSTER[0];
