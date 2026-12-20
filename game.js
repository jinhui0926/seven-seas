{
'use strict';
/* ================= 基本資料 ================= */
const W = 720, H = 280, CELL = 0.5, LAT0 = 80; // 海陸網格：經度 -180~180、緯度 80~-60，每格 0.5 度
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = (a, b) => a + Math.random() * (b - a);
const fmt = n => Math.round(n).toLocaleString('zh-Hant');
const RES = [['gold', '金錢'], ['wood', '木材'], ['ore', '礦石'], ['food', '食物']];
const RNAME = { gold: '金錢', wood: '木材', ore: '礦石', food: '食物' };
const JOBTIP = { trade: '產出金錢，市場等級越高越多。', wood: '產出木材，伐木場等級越高越多。', ore: '產出礦石，礦場等級越高越多。', farm: '產出食物，人口要靠食物盈餘才會成長。', mil: '首都駐軍，也是可以裝上船的士兵。' };
const JOBS = [['trade', '市場貿易'], ['wood', '伐木'], ['ore', '採礦'], ['farm', '種田畜牧'], ['mil', '士兵']];

// 國家：起始資源、加成、外觀
const NAT = {
  china: { name: '大明', short: '明', capital: '泉州', lon: 118.6, lat: 24.85, color: '#c0392b', fleet: '鄭和寶船艦隊', tag: '人口與後勤大國，艦隊龐大、補給充足',
    res: { gold: 900, wood: 1400, ore: 600, food: 2200 }, pop: 3000, bonus: { growth: 1.2, cargo: 1.3 }, perk: '人口成長 +20%、船艦載糧 +30%',
    look: { skin: '#ffe0c4', hair: '#1d1a1a', c1: '#c0392b', c2: '#e2b13c' } },
  japan: { name: '日本', short: '日', capital: '長崎', lon: 129.85, lat: 32.75, color: '#d4547a', fleet: '九鬼水軍・朱印船', tag: '近海接舷戰專家，士兵驍勇善戰',
    res: { gold: 700, wood: 1300, ore: 900, food: 1300 }, pop: 2100, bonus: { soldier: 1.25 }, perk: '士兵戰力 +25%',
    look: { skin: '#ffe4cc', hair: '#1a1616', c1: '#2d3e75', c2: '#f2f0ea' } },
  england: { name: '英格蘭', short: '英', capital: '普利茅斯', lon: -4.15, lat: 50.35, color: '#2c6fbb', fleet: '德雷克私掠艦隊', tag: '機動砲戰，船快砲遠',
    res: { gold: 1000, wood: 1000, ore: 1100, food: 1000 }, pop: 1900, bonus: { speed: 1.15, range: 1 }, perk: '航速 +15%、砲擊射程 +1',
    look: { skin: '#ffe6d5', hair: '#8a5a2b', c1: '#24427a', c2: '#ffffff' } },
  spain: { name: '西班牙', short: '西', capital: '加地斯', lon: -6.3, lat: 36.5, color: '#e0a100', fleet: '無敵艦隊', tag: '殖民帝國，財富雄厚',
    res: { gold: 1500, wood: 1000, ore: 1000, food: 1100 }, pop: 1900, bonus: { colony: 1.3 }, perk: '殖民地收入 +30%',
    look: { skin: '#fbdcc0', hair: '#3a2416', c1: '#1f1f1f', c2: '#c9302c' } },
  portugal: { name: '葡萄牙', short: '葡', capital: '里斯本', lon: -9.15, lat: 38.7, color: '#1e8449', fleet: '達伽馬遠洋船隊', tag: '探險先驅，航程最遠',
    res: { gold: 1000, wood: 1100, ore: 700, food: 1300 }, pop: 1600, bonus: { food: 0.75, explore: 1.6 }, perk: '海上糧耗 −25%、探索範圍更大',
    look: { skin: '#fbdcc0', hair: '#5a3a1e', c1: '#1e6b42', c2: '#c0392b' } },
  venice: { name: '威尼斯', short: '威', capital: '威尼斯', lon: 12.35, lat: 45.4, color: '#a0522d', fleet: '威尼斯槳帆船隊', tag: '商業共和國，貿易之王',
    res: { gold: 1900, wood: 800, ore: 700, food: 1000 }, pop: 1700, bonus: { trade: 1.35, fee: 0.5 }, perk: '貿易收入 +35%、交易手續費減半',
    look: { skin: '#ffe3cf', hair: '#7a3b1e', c1: '#8e1b2c', c2: '#e2b13c' } },
  rome: { name: '新羅馬', short: '羅', capital: '奧斯提亞', lon: 12.25, lat: 41.7, color: '#6c3fa0', fleet: '傳說・五列槳艦隊', tag: '傳說國家，均衡穩健的工程帝國',
    res: { gold: 1100, wood: 1100, ore: 1000, food: 1200 }, pop: 1900, bonus: { build: 0.85, soldier: 1.08 }, perk: '建築成本 −15%、士兵戰力 +8%',
    look: { skin: '#f8d8bc', hair: '#3b2a1a', c1: '#f3efe6', c2: '#7b2d8e' } },
};
const NIDS = Object.keys(NAT);

// 建築
const BLD = {
  city: { name: '主城', max: 5, cost: { gold: 300, wood: 300, ore: 150 }, desc: '決定其他建築的等級上限' },
  yard: { name: '造船廠', max: 5, cost: { gold: 220, wood: 320, ore: 100 }, desc: '等級決定可建造的船' },
  lumber: { name: '伐木場', max: 5, cost: { gold: 90, wood: 60, ore: 30 }, desc: '木材產量 +25%/級' },
  mine: { name: '礦場', max: 5, cost: { gold: 90, wood: 110, ore: 0 }, desc: '礦石產量 +25%/級' },
  farm: { name: '農場牧場', max: 5, cost: { gold: 90, wood: 90, ore: 20 }, desc: '食物產量 +25%/級' },
  market: { name: '市場', max: 5, cost: { gold: 160, wood: 110, ore: 30 }, desc: '貿易收入 +25%/級' },
  house: { name: '民居', max: 5, cost: { gold: 110, wood: 160, ore: 30 }, desc: '人口上限 +900/級' },
  barracks: { name: '兵營', max: 5, cost: { gold: 140, wood: 120, ore: 90 }, desc: '士兵戰力 +10%/級' },
  foundry: { name: '鑄砲廠', max: 5, cost: { gold: 160, wood: 80, ore: 170 }, desc: '船砲傷害 +12%/級' },
  store: { name: '倉庫', max: 5, cost: { gold: 90, wood: 130, ore: 40 }, desc: '資源儲量 +2500/級' },
  fort: { name: '海岸砲台', max: 5, cost: { gold: 160, wood: 100, ore: 160 }, desc: '首都防禦' },
};
const BKEYS = Object.keys(BLD);

// 船艦：tier 1~4 通用，tier 5 為各國旗艦
const SHIPS = {
  sloop: { name: '單桅帆船', tier: 1, cost: { gold: 80, wood: 120, ore: 10 }, turns: 1, hp: 60, atk: 6, rng: 1, spd: 24, troop: 20, cargo: 80, crew: 10 },
  caravel: { name: '卡拉維爾帆船', tier: 2, cost: { gold: 180, wood: 260, ore: 40 }, turns: 2, hp: 120, atk: 12, rng: 2, spd: 32, troop: 40, cargo: 200, crew: 20 },
  carrack: { name: '卡拉克大帆船', tier: 3, cost: { gold: 360, wood: 520, ore: 130 }, turns: 3, hp: 260, atk: 26, rng: 2, spd: 24, troop: 100, cargo: 380, crew: 40 },
  galleon: { name: '蓋倫戰艦', tier: 4, cost: { gold: 620, wood: 820, ore: 260 }, turns: 4, hp: 420, atk: 48, rng: 3, spd: 28, troop: 160, cargo: 520, crew: 60 },
};
const FLAG = {
  china: { name: '寶船', hp: 820, atk: 55, rng: 2, spd: 20, troop: 300, cargo: 1100, crew: 120 },
  japan: { name: '安宅船', hp: 660, atk: 52, rng: 1, spd: 24, troop: 260, cargo: 520, crew: 80 },
  england: { name: '競速蓋倫', hp: 480, atk: 70, rng: 4, spd: 36, troop: 140, cargo: 480, crew: 70 },
  spain: { name: '無敵大蓋倫', hp: 720, atk: 64, rng: 3, spd: 24, troop: 260, cargo: 620, crew: 90 },
  portugal: { name: '遠洋卡拉克', hp: 540, atk: 55, rng: 3, spd: 32, troop: 180, cargo: 800, crew: 70 },
  venice: { name: '加萊賽槳帆戰艦', hp: 560, atk: 74, rng: 3, spd: 28, troop: 200, cargo: 460, crew: 100 },
  rome: { name: '五列槳戰艦', hp: 620, atk: 60, rng: 2, spd: 28, troop: 240, cargo: 500, crew: 110 },
};
function shipDef(type, owner) {
  if (type === 'flag') return Object.assign({ tier: 5, turns: 5, cost: { gold: 1000, wood: 1300, ore: 450 } }, FLAG[owner]);
  return SHIPS[type];
}
const STYPES = ['sloop', 'caravel', 'carrack', 'galleon', 'flag'];
const SHIP_IMG = { sloop: 1, caravel: 1, carrack: 1, galleon: 1, flag: 1 }; // flag 依國家：img/ship_flag_<nation>.webp
const shipSrc = (t, nid) => t === 'flag' ? `img/ship_flag_${nid in NAT ? nid : 'spain'}.webp` : `img/ship_${t}.webp`;
const RI_IMG = new Set(['gold', 'wood', 'ore', 'food', 'pop', 'mil', 'date', 'hp', 'atk', 'rng', 'spd', 'hold']);

// 中立港口與原住民（真實地點）  kind: city 貿易城、tribe 原住民部落
// spec 特產（便宜）、need 需求（昂貴）
const PORTS_RAW = [
  ['阿姆斯特丹', 4.9, 52.4, 'city', 2, 'food', 'wood'], ['漢堡', 9.99, 53.6, 'city', 2, 'wood', 'ore'], ['但澤', 18.65, 54.4, 'city', 2, 'food', 'ore'],
  ['卑爾根', 5.32, 60.4, 'city', 1, 'food', 'wood'], ['波爾多', -0.9, 45.2, 'city', 2, 'food', 'ore'], ['馬賽', 5.37, 43.3, 'city', 2, 'food', 'wood'],
  ['熱那亞', 8.93, 44.4, 'city', 2, 'ore', 'food'], ['那不勒斯', 14.25, 40.85, 'city', 2, 'food', 'wood'], ['君士坦丁堡', 28.98, 41.0, 'city', 3, 'ore', 'food'],
  ['亞歷山大港', 29.9, 31.2, 'city', 3, 'food', 'wood'], ['突尼斯', 10.2, 36.8, 'city', 2, 'food', 'wood'], ['阿爾及爾', 3.06, 36.8, 'city', 1, 'food', 'ore'],
  ['加那利群島', -15.4, 28.1, 'tribe', 1, 'food', 'ore'], ['維德角', -23.5, 14.9, 'city', 1, 'food', 'wood'], ['亞速群島', -25.7, 37.7, 'city', 1, 'wood', 'ore'],
  ['黃金海岸', -1.2, 5.1, 'tribe', 2, 'gold', 'ore'], ['剛果王國', 12.3, -6.0, 'tribe', 2, 'ore', 'wood'], ['好望角', 18.4, -33.9, 'tribe', 1, 'food', 'ore'],
  ['索法拉', 34.8, -20.1, 'city', 1, 'gold', 'food'], ['基爾瓦', 39.5, -8.95, 'city', 2, 'gold', 'wood'], ['蒙巴薩', 39.67, -4.05, 'city', 2, 'food', 'ore'],
  ['摩加迪休', 45.34, 2.04, 'city', 1, 'food', 'wood'], ['馬達加斯加', 49.4, -18.15, 'tribe', 1, 'food', 'ore'], ['亞丁', 45.03, 12.8, 'city', 2, 'gold', 'food'],
  ['荷姆茲', 56.3, 27.1, 'city', 3, 'gold', 'wood'], ['馬斯喀特', 58.6, 23.6, 'city', 1, 'food', 'wood'], ['果阿', 73.8, 15.5, 'city', 2, 'food', 'ore'],
  ['古里', 75.78, 11.25, 'city', 3, 'food', 'ore'], ['錫蘭', 79.85, 6.93, 'city', 2, 'food', 'wood'], ['麻六甲', 102.25, 2.2, 'city', 3, 'gold', 'food'],
  ['北大年', 101.25, 6.87, 'city', 1, 'food', 'ore'], ['萬丹', 106.15, -6.0, 'city', 2, 'food', 'ore'], ['摩鹿加群島', 127.37, 0.8, 'tribe', 2, 'gold', 'ore'],
  ['汶萊', 114.95, 4.9, 'city', 1, 'wood', 'ore'], ['馬尼拉', 120.97, 14.6, 'city', 2, 'wood', 'ore'], ['澳門', 113.55, 22.2, 'city', 2, 'gold', 'wood'],
  ['大員', 120.17, 23.0, 'tribe', 1, 'wood', 'ore'], ['琉球', 127.68, 26.2, 'city', 1, 'gold', 'wood'], ['釜山', 129.05, 35.1, 'city', 2, 'food', 'ore'],
  ['堺', 135.47, 34.58, 'city', 2, 'ore', 'food'], ['蝦夷', 140.73, 41.77, 'tribe', 1, 'food', 'ore'], ['夏威夷', -157.86, 21.3, 'tribe', 1, 'food', 'ore'],
  ['毛利部落', 174.8, -36.85, 'tribe', 1, 'wood', 'ore'], ['雪梨灣部落', 151.2, -33.85, 'tribe', 1, 'food', 'ore'],
  ['哈瓦那', -82.36, 23.13, 'tribe', 2, 'food', 'ore'], ['加勒比部落', -61.4, 15.4, 'tribe', 1, 'food', 'ore'], ['卡塔赫納', -75.5, 10.4, 'tribe', 2, 'gold', 'wood'],
  ['維拉克魯茲', -96.13, 19.2, 'tribe', 3, 'gold', 'ore'], ['馬雅海岸', -88.3, 18.5, 'tribe', 2, 'food', 'ore'], ['阿卡普科', -99.9, 16.85, 'tribe', 2, 'gold', 'wood'],
  ['印加海岸', -77.15, -12.05, 'tribe', 3, 'gold', 'wood'], ['馬普切部落', -71.62, -33.04, 'tribe', 1, 'food', 'ore'], ['圖皮部落', -43.2, -22.9, 'tribe', 2, 'wood', 'ore'],
  ['巴伊亞', -38.5, -12.97, 'tribe', 2, 'wood', 'ore'], ['切薩皮克灣', -76.3, 37.0, 'tribe', 1, 'wood', 'ore'], ['萊納佩部落', -74.0, 40.65, 'tribe', 2, 'wood', 'ore'],
  ['紐芬蘭', -52.7, 47.56, 'tribe', 1, 'food', 'ore'], ['拉布拉他河', -58.4, -34.6, 'tribe', 1, 'food', 'ore'],
  // 往亞洲航線補充港口
  ['塞內加爾', -17.4, 14.7, 'tribe', 1, 'food', 'wood'], ['羅安達', 13.23, -8.8, 'tribe', 1, 'ore', 'food'], ['納塔爾', 31.0, -29.9, 'tribe', 1, 'food', 'wood'],
  ['莫三比克島', 40.73, -15.03, 'city', 2, 'gold', 'food'], ['桑吉巴', 39.19, -6.16, 'city', 2, 'food', 'wood'], ['馬林迪', 40.12, -3.22, 'city', 2, 'food', 'ore'],
  ['索科特拉', 53.9, 12.6, 'tribe', 1, 'food', 'wood'], ['澤拉', 43.47, 11.35, 'city', 1, 'gold', 'wood'], ['巴斯拉', 47.9, 30.4, 'city', 2, 'food', 'wood'],
  ['第烏', 70.98, 20.71, 'city', 2, 'ore', 'food'], ['蘇拉特', 72.75, 21.1, 'city', 3, 'food', 'ore'], ['科欽', 76.26, 9.96, 'city', 2, 'food', 'ore'],
  ['馬德拉斯', 80.28, 13.08, 'city', 2, 'food', 'wood'], ['吉大港', 91.8, 22.3, 'city', 2, 'food', 'ore'], ['沙廉', 96.25, 16.75, 'city', 1, 'wood', 'ore'],
  ['亞齊', 95.32, 5.55, 'city', 2, 'food', 'wood'], ['阿瑜陀耶', 100.6, 13.6, 'city', 2, 'food', 'ore'], ['巨港', 104.75, -2.98, 'city', 1, 'food', 'ore'],
  ['望加錫', 119.4, -5.13, 'city', 1, 'food', 'wood'], ['帝汶', 124.0, -10.2, 'tribe', 1, 'wood', 'ore'], ['占城', 109.2, 13.8, 'city', 1, 'wood', 'ore'],
  ['會安', 108.33, 15.88, 'city', 2, 'food', 'ore'], ['寧波', 121.55, 29.87, 'city', 2, 'ore', 'food'], ['長崎', 129.87, 32.75, 'city', 2, 'gold', 'food'],
];
const PRICE = { wood: 1.2, ore: 2, food: 1 };
const DIFF = {
  easy: { name: '簡易', act: 0.5, prod: 0.9, aggr: 0, warTurn: 999, warRatio: 9 },
  normal: { name: '標準', act: 0.85, prod: 1.0, aggr: 0.5, warTurn: 24, warRatio: 1.4 },
  hard: { name: '困難', act: 1, prod: 1.15, aggr: 1, warTurn: 10, warRatio: 1.05 },
};


/* ================= 資源圖示 ================= */
const RI = {
  gold: ['金錢', '<ellipse cx="16" cy="23" rx="11" ry="4.5" fill="#c98b12"/><rect x="5" y="17" width="22" height="6" fill="#c98b12"/><ellipse cx="16" cy="17" rx="11" ry="4.5" fill="#f2c335"/><ellipse cx="16" cy="13" rx="11" ry="4.5" fill="#c98b12"/><rect x="5" y="9" width="22" height="4" fill="#c98b12"/><ellipse cx="16" cy="9" rx="11" ry="4.5" fill="#ffd95a"/><path d="M12 9h8M16 6.5v5" stroke="#a86d0a" stroke-width="1.8"/><ellipse cx="11" cy="8" rx="2.2" ry="1" fill="#fff6c4" stroke="none"/>'],
  wood: ['木材', '<rect x="4" y="16" width="24" height="9" rx="4.5" fill="#a0612c"/><ellipse cx="26" cy="20.5" rx="3.5" ry="4.5" fill="#e3b36e"/><circle cx="26" cy="20.5" r="1.6" fill="none" stroke="#a0612c" stroke-width="1.2"/><rect x="6" y="7" width="22" height="9" rx="4.5" fill="#b87436" transform="rotate(-8 17 11.5)"/><ellipse cx="26.5" cy="10" rx="3.5" ry="4.5" fill="#efc27e" transform="rotate(-8 26.5 10)"/><path d="M9 21h9M10 11l9-1.3" stroke="#7a451c" stroke-width="1.3"/>'],
  ore: ['礦石', '<path d="M4 25l4-11 7-5 9 3 4 9-3 6H7z" fill="#8a8f98"/><path d="M8 14l7-5 4 7-7 3z" fill="#b8bec7"/><path d="M15 19l4-9 5 6-3 7z" fill="#5ab0e0"/><path d="M19 10l2 6-2 3" fill="none" stroke="#d8f1ff" stroke-width="1.2"/><path d="M8 26l3-5 5 2" fill="none" stroke="#6b6f77" stroke-width="1.3"/>'],
  food: ['食物', '<path d="M16 28V12M16 28l-6-14M16 28l6-14" stroke="#9a6a1a" stroke-width="2" fill="none"/><ellipse cx="16" cy="8" rx="3" ry="5.5" fill="#f0c14b"/><ellipse cx="9.5" cy="11" rx="2.6" ry="5" fill="#e8b23a" transform="rotate(-22 9.5 11)"/><ellipse cx="22.5" cy="11" rx="2.6" ry="5" fill="#e8b23a" transform="rotate(22 22.5 11)"/><path d="M10 22h12" stroke="#c0392b" stroke-width="3"/>'],
  pop: ['人口', '<circle cx="11" cy="12" r="5.5" fill="#ffd9b8"/><path d="M5.5 11a5.5 5.5 0 0 1 11 0c-2-2-7-2-11 0z" fill="#4a2f1b"/><path d="M3 28c0-6 3.5-9 8-9s8 3 8 9z" fill="#2c6fbb"/><circle cx="22" cy="13" r="5" fill="#ffe2c6"/><path d="M17 12.5a5 5 0 0 1 10 0c-1.5-1.6-6.5-1.6-10 0z" fill="#8a5a2b"/><path d="M14.5 28c0-5 3-8 7.5-8s7.5 3 7.5 8z" fill="#c0392b"/>'],
  mil: ['駐軍', '<path d="M5 18c0-7 5-11 11-11s11 4 11 11z" fill="#c7ccd4"/><path d="M3 18h26l-2 4H5z" fill="#9aa1ab"/><path d="M16 4c3 2 3 6 0 9-3-3-3-7 0-9z" fill="#c62828"/><path d="M8 26l16-8M24 26L8 18" stroke="#6b4a2a" stroke-width="2.4"/>'],
  date: ['日期', '<path d="M8 4h16M8 28h16" stroke="#7a451c" stroke-width="3"/><path d="M10 5c0 7 12 7 12 0zM10 27c0-7 12-7 12 0z" fill="#f6e7c1"/><path d="M12 25c1-3 7-3 8 0z" fill="#e3b36e"/><path d="M10 5c0 6 4 8 6 11 2-3 6-5 6-11M10 27c0-6 4-8 6-11 2 3 6 5 6 11" fill="none"/>'],
};
Object.assign(RI, {
  hp: ['耐久', '<path d="M16 3l11 4v8c0 7-5 11-11 14C10 26 5 22 5 15V7z" fill="#5aa469"/><path d="M16 7l7 2.5v5.5c0 4.5-3 7.5-7 9.5" fill="#8fd19e" stroke="none"/>'],
  atk: ['火力', '<rect x="6" y="11" width="17" height="8" rx="4" fill="#4a4a52" transform="rotate(-18 14 15)"/><circle cx="11" cy="22" r="5" fill="#8b5a2b"/><circle cx="11" cy="22" r="1.6" fill="#3a2415"/><path d="M24 7l3-2M26 11l4-1M23 4l1-3" stroke="#e8763a" stroke-width="2"/>'],
  rng: ['射程', '<circle cx="16" cy="16" r="12" fill="#fff3d6"/><circle cx="16" cy="16" r="7.5" fill="#f2b8a0"/><circle cx="16" cy="16" r="3" fill="#c8402f"/><path d="M16 1v6M16 25v6M1 16h6M25 16h6" stroke-width="2"/>'],
  spd: ['航速', '<path d="M14 4v20" stroke-width="2"/><path d="M15 5c7 3 9 9 8 16H15z" fill="#fffaf0"/><path d="M13 8c-4 3-6 8-6 13h6z" fill="#f1e6cc"/><path d="M5 26h20l-3 3H8z" fill="#8b5a2b"/><path d="M26 8h4M27 13h3M26 18h4" stroke="#2f9cd0" stroke-width="2"/>'],
  troop: ['載兵', '<path d="M8 16c0-6 3.5-9 8-9s8 3 8 9z" fill="#c7ccd4"/><path d="M5 16h22l-2 3H7z" fill="#9aa1ab"/><path d="M16 3c2.5 1.5 2.5 4.5 0 6.5-2.5-2-2.5-5 0-6.5z" fill="#c62828"/><path d="M9 21h14v7H9z" fill="#2c6fbb"/>'],
  cargo: ['載糧', '<path d="M7 9h18l-2 19H9z" fill="#d9b27a"/><path d="M7 9c3-3 15-3 18 0" fill="#f0d39c"/><path d="M12 9c1-4 7-4 8 0" fill="none"/><path d="M11 17h10M10.5 22h11" stroke="#a07440" stroke-width="1.3"/>'],
  cons: ['糧耗', '<path d="M4 14h24c0 8-5 13-12 13S4 22 4 14z" fill="#e8c27a"/><path d="M4 14h24" stroke-width="2"/><path d="M11 10c0-3 2-3 2-6M17 10c0-3 2-3 2-6" stroke="#9aa1ab" stroke-width="1.6" fill="none"/>'],
  hold: ['貨艙', '<path d="M4 10l12-6 12 6v13l-12 6-12-6z" fill="#c08a4a"/><path d="M4 10l12 6 12-6M16 16v13" fill="none"/><path d="M10 7l12 6" stroke="#7a451c" stroke-width="1.4"/>'],
});
const STIP = { hp: '耐久：船的血量，歸零就沉沒。', atk: '火力：每輪砲擊造成的傷害。', rng: '射程：射程較遠的一方可以先開砲。', spd: '航速：每回合能航行的距離。', troop: '載兵：可以搭載的士兵上限。', cargo: '載糧：可攜帶的糧食上限，決定航程。', cons: '糧耗：在海上每回合消耗的糧食。', hold: '貨艙：可以裝載的商品箱數。' };
const sti = (k, v, extra = '') => `<span class="sti" data-tip="${STIP[k]}">${ricon(k, 17)}<b>${v}</b>${extra}</span>`;
/* ================= 背景音樂（WebAudio 即時合成，原創曲） ================= */
const MUS = (() => {
  const NN = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const midi = t => { const m = /^([A-G])(#|b)?(\d)$/.exec(t); return m ? 12 * (+m[3] + 1) + NN[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) : null; };
  const seq = str => str.replace(/\|/g, ' ').trim().split(/\s+/).map(x => x === '.' ? 0 : x === '-' ? -1 : midi(x));
  const rootBass = (roots, pat) => roots.split(' ').map(r => pat.map(o => o === '.' ? '.' : o === 'r' ? r + '2' : r + '3').join(' ')).join(' ');
  const SONGS = {
    title: { bpm: 80, lw: 'triangle', lv: 0.16,
      lead: seq('D5 - - - A4 - D5 E5 | F#5 - - - E5 - D5 - | G5 - F#5 - E5 - D5 - | E5 - - - - - . . | B4 - - - D5 - G5 - | F#5 - - - E5 - D5 - | C#5 - D5 E5 A4 - C#5 - | D5 - - - - - . .'),
      bass: seq('D3 - - - A2 - - - | D3 - - - F#2 - - - | G2 - - - B2 - - - | A2 - - - A2 - - - | G2 - - - B2 - - - | D3 - - - F#2 - - - | A2 - - - A2 - - - | D3 - - - D3 - - -'),
      drum: 'k . . . . . . . k . . . . . s .' },
    sea: { bpm: 112, lw: 'square', lv: 0.07,
      lead: seq('G4 . B4 D5 - B4 G4 . | A4 . C5 E5 - C5 A4 . | B4 . D5 G5 - D5 B4 . | A4 - - - D4 - - . | G4 . B4 D5 - B4 G4 . | E5 . D5 C5 - B4 A4 . | B4 D5 C5 A4 - F#4 D4 . | G4 - - - . . . .'),
      bass: seq(rootBass('G A G D G C D G', ['r', '.', 'o', '.', 'r', '.', 'o', '.'])),
      drum: 'k . h . s . h . k . h k s . h .' },
    battle: { bpm: 152, lw: 'sawtooth', lv: 0.05,
      lead: seq('D5 D5 . D5 F5 - E5 D5 | C5 C5 . C5 E5 - D5 C5 | Bb4 Bb4 . Bb4 D5 - C5 Bb4 | A4 - C#5 - E5 - A5 - | D5 D5 . D5 F5 - G5 A5 | Bb5 - A5 - G5 - F5 - | E5 - F5 - G5 - E5 - | D5 - - - A4 - D5 .'),
      bass: seq(rootBass('D C Bb A D Bb A D', ['r', 'o', 'r', 'o', 'r', 'o', 'r', 'o'])),
      drum: 'k h s h k k s h k h s h k k s s' }
  };
  let ac = null, master = null, noise = null, cur = null, want = 'title', step = 0, nextT = 0, timer = null;
  let on = (() => { try { return localStorage.getItem('ss_music') !== '0'; } catch (e) { return true; } })();
  function init() {
    if (ac) return; const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); master = ac.createGain(); master.gain.value = 0.55; master.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function tone(type, m, t, dur, vol, cutoff) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    let node = o; if (cutoff) { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = cutoff; o.connect(f); node = f; }
    node.connect(g); g.connect(master); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.015); g.gain.setTargetAtTime(vol * 0.6, t + 0.05, 0.1); g.gain.setTargetAtTime(0, t + dur * 0.9, 0.04);
    o.start(t); o.stop(t + dur + 0.3);
  }
  function drum(k, t) {
    if (k === 'k') { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12); g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18); o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.2); return; }
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = noise;
    f.type = k === 'h' ? 'highpass' : 'bandpass'; f.frequency.value = k === 'h' ? 7000 : 1800; const v = k === 'h' ? 0.06 : 0.18, d = k === 'h' ? 0.04 : 0.12;
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); src.connect(f); f.connect(g); g.connect(master); src.start(t); src.stop(t + d + 0.02);
  }
  const holdLen = (arr, i) => { let n = 1; while (arr[(i + n) % arr.length] === -1 && n < arr.length) n++; return n; };
  function tick() {
    if (!ac || !cur) return; const S = SONGS[cur], sp = 60 / S.bpm / 2, dr = S.drum.split(' ');
    while (nextT < ac.currentTime + 0.15) {
      const li = step % S.lead.length, bi = step % S.bass.length, n1 = S.lead[li], n2 = S.bass[bi], dk = dr[step % dr.length];
      if (n1 > 0) tone(S.lw, n1, nextT, sp * holdLen(S.lead, li), S.lv, S.lw === 'triangle' ? 0 : 2400);
      if (n2 > 0) tone('triangle', n2, nextT, sp * holdLen(S.bass, bi), 0.2);
      if (dk && dk !== '.') drum(dk, nextT);
      nextT += sp; step++;
    }
  }
  function start(name) {
    if (!on || !ac) return; if (cur === name && timer) return;
    cur = name; step = 0; master.gain.cancelScheduledValues(ac.currentTime); master.gain.setValueAtTime(0.55, ac.currentTime);
    nextT = ac.currentTime + 0.08; if (!timer) timer = setInterval(tick, 40);
  }
  function stop() { cur = null; if (timer) { clearInterval(timer); timer = null; } if (ac) { master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(0, ac.currentTime, 0.05); setTimeout(() => { if (!cur && master) master.gain.value = 0.55; }, 300); } }
  const unlock = () => { init(); if (ac && ac.state === 'suspended') ac.resume(); if (on) start(want); };
  addEventListener('pointerdown', unlock, { once: true }); addEventListener('keydown', unlock, { once: true });
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (on) ac.resume(); });
  return {
    play(name) { want = name; if (ac && on) { if (ac.state === 'suspended') ac.resume(); start(name); } },
    get on() { return on; },
    toggle() { on = !on; try { localStorage.setItem('ss_music', on ? '1' : '0'); } catch (e) {} if (on) { init(); if (ac.state === 'suspended') ac.resume(); start(want); } else stop(); syncBtns(); return on; },
    sync() { syncBtns(); }
  };
  function syncBtns() { document.querySelectorAll('.musBtn').forEach(b => { b.textContent = on ? '♪' : '♪̸'; b.setAttribute('aria-label', on ? '音樂：開（點擊關閉）' : '音樂：關（點擊開啟）'); b.classList.toggle('off', !on); }); }
})();
function ricon(k, s = 22) { const r = RI[k]; if (r && RI_IMG.has(k)) return `<img class="ri" src="img/ri_${k}.webp" alt="" width="${s}" height="${s}" style="object-fit:contain" aria-hidden="true">`; return r ? `<svg class="ri" width="${s}" height="${s}" viewBox="0 0 32 32" stroke="#3a2415" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">${r[1]}</svg>` : ''; }

/* ================= Q 版頭像（SVG） ================= */
function avatar(nid, g) {
  const L = NAT[nid].look, sk = L.skin, hr = L.hair, c1 = L.c1, c2 = L.c2, f = g === 'f';
  let back = '', body = '', hat = '', front = '';
  // 身體（衣服）
  body = `<path d="M26 140 Q28 102 60 97 Q92 102 94 140Z" fill="${c1}"/>`;
  if (f) back = `<path d="M28 60 Q26 112 40 118 L80 118 Q94 112 92 60Z" fill="${hr}"/>`;
  switch (nid) {
    case 'china':
      body += `<path d="M60 98 L46 140 M60 98 L74 140" stroke="${c2}" stroke-width="4"/><path d="M48 100 L60 116 L72 100" fill="none" stroke="${c2}" stroke-width="4"/>`;
      if (!f) { body += `<rect x="47" y="118" width="26" height="18" rx="3" fill="${c2}"/><circle cx="60" cy="127" r="5" fill="${c1}"/>`;
        hat = `<ellipse cx="60" cy="34" rx="28" ry="16" fill="#151515"/><rect x="32" y="34" width="56" height="12" fill="#151515"/><ellipse cx="18" cy="40" rx="16" ry="4" fill="#151515"/><ellipse cx="102" cy="40" rx="16" ry="4" fill="#151515"/>`; }
      else { hat = `<circle cx="42" cy="26" r="11" fill="${hr}"/><circle cx="78" cy="26" r="11" fill="${hr}"/><path d="M30 46 Q60 22 90 46 Q60 36 30 46Z" fill="${hr}"/><path d="M50 22 L60 10 L70 22Z" fill="${c2}"/><circle cx="60" cy="14" r="4" fill="${c1}"/><circle cx="78" cy="26" r="5" fill="#e8546b"/><circle cx="42" cy="26" r="5" fill="#e8546b"/><path d="M84 34 L90 54" stroke="${c2}" stroke-width="2"/><circle cx="90" cy="56" r="3" fill="${c2}"/>`; }
      break;
    case 'japan':
      body += `<path d="M44 100 L60 124 L76 100" fill="none" stroke="${c2}" stroke-width="6"/><circle cx="60" cy="130" r="5" fill="none" stroke="${c2}" stroke-width="2"/>`;
      if (!f) hat = `<path d="M30 52 Q32 30 60 30 Q88 30 90 52 Q76 40 60 42 Q44 40 30 52Z" fill="${hr}"/><rect x="52" y="20" width="16" height="12" rx="4" fill="${hr}"/><rect x="58" y="14" width="5" height="10" rx="2" fill="${hr}"/>`;
      else { body = `<path d="M26 140 Q28 102 60 97 Q92 102 94 140Z" fill="#e889a6"/><path d="M44 100 L60 120 L76 100" fill="none" stroke="#fff" stroke-width="5"/><rect x="34" y="122" width="52" height="10" fill="#7a2244"/>`;
        hat = `<path d="M26 60 Q24 24 60 22 Q96 24 94 60 Q80 40 60 42 Q40 40 26 60Z" fill="${hr}"/><ellipse cx="60" cy="18" rx="20" ry="12" fill="${hr}"/><circle cx="84" cy="22" r="7" fill="#e84a5f"/><circle cx="84" cy="22" r="3" fill="#ffd166"/><path d="M84 28 L88 46" stroke="#ffd166" stroke-width="2"/><circle cx="88" cy="48" r="2.5" fill="#e84a5f"/><path d="M40 14 L92 30" stroke="#b8860b" stroke-width="3"/>`; }
      break;
    case 'england': {
      const ruff = Array.from({ length: 10 }, (_, i) => `<circle cx="${34 + i * 5.8}" cy="98" r="6" fill="#fff" stroke="#ccc"/>`).join('');
      if (!f) { body += `<path d="M60 104 L60 140" stroke="#e2b13c" stroke-width="3"/>${ruff}`;
        hat = `<path d="M30 46 Q30 28 60 28 Q90 28 90 46Z" fill="${hr}"/><ellipse cx="60" cy="30" rx="34" ry="9" fill="#1b1b2a"/><rect x="40" y="16" width="40" height="14" rx="6" fill="#1b1b2a"/><path d="M78 20 Q100 6 104 24 Q94 16 80 26Z" fill="#fff"/>`; }
      else { back = `<path d="M28 60 Q26 108 40 112 L80 112 Q94 108 92 60Z" fill="#e3b45a"/>`; body = `<path d="M26 140 Q28 102 60 97 Q92 102 94 140Z" fill="#24427a"/><path d="M48 106 L60 140 L72 106Z" fill="#e2b13c"/>${ruff}`;
        hat = `<path d="M26 58 Q26 24 60 22 Q94 24 94 58 Q86 34 60 34 Q34 34 26 58Z" fill="#e3b45a"/><path d="M28 46 Q30 18 60 16 Q90 18 92 46 Q60 30 28 46Z" fill="#24427a"/>${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${36 + i * 8}" cy="${31 - Math.sin(i / 6 * Math.PI) * 9}" r="2.2" fill="#fff"/>`).join('')}`; }
      break; }
    case 'spain': {
      const ruff = Array.from({ length: 10 }, (_, i) => `<circle cx="${34 + i * 5.8}" cy="98" r="5.5" fill="#fff" stroke="#ccc"/>`).join('');
      if (!f) { body += `<path d="M44 104 L76 104 M42 116 L78 116 M40 128 L80 128" stroke="${c2}" stroke-width="3"/>${ruff}`;
        hat = `<path d="M30 52 Q28 34 60 32 Q92 34 90 52 Q60 44 30 52Z" fill="${hr}"/><path d="M22 40 Q60 52 98 40 Q96 50 60 52 Q24 50 22 40Z" fill="#c7ccd4"/><path d="M36 40 Q36 12 60 10 Q84 12 84 40Z" fill="#dfe3e8"/><path d="M60 6 Q70 18 60 40 Q50 18 60 6Z" fill="#aab1bb"/><path d="M50 82 Q55 78 60 82 Q65 78 70 82" stroke="${hr}" stroke-width="2.5" fill="none"/>`; }
      else { body = `<path d="M26 140 Q28 102 60 97 Q92 102 94 140Z" fill="#c9302c"/><path d="M26 140 Q28 112 40 104 L40 140Z M94 140 Q92 112 80 104 L80 140Z" fill="#1f1f1f"/>`;
        back = `<path d="M22 50 Q14 110 30 130 L90 130 Q106 110 98 50Z" fill="#1f1f1f" opacity=".85"/>`;
        hat = `<path d="M28 56 Q28 26 60 24 Q92 26 92 56 Q80 38 60 38 Q40 38 28 56Z" fill="${hr}"/><path d="M40 28 Q40 0 60 0 Q80 0 80 28Z" fill="#2a1d14"/>${[0, 1, 2, 3].map(i => `<circle cx="${46 + i * 9.3}" cy="10" r="3" fill="#5a3d2a"/>`).join('')}<circle cx="86" cy="40" r="7" fill="#d62839"/><circle cx="86" cy="40" r="3" fill="#8c1222"/>`; }
      break; }
    case 'portugal':
      body += `<path d="M60 106 L60 132 M48 119 L72 119" stroke="${c2}" stroke-width="7"/><path d="M60 110 L60 128 M52 119 L68 119" stroke="#fff" stroke-width="2"/>`;
      if (!f) hat = `<path d="M30 50 Q30 32 60 32 Q90 32 90 50Z" fill="${hr}"/><ellipse cx="56" cy="30" rx="34" ry="12" fill="#b3282d" transform="rotate(-8 56 30)"/><path d="M80 24 Q104 0 108 20 Q96 14 84 28Z" fill="#fff"/><circle cx="74" cy="28" r="3" fill="#e2b13c"/>`;
      else { body = `<path d="M26 140 Q28 102 60 97 Q92 102 94 140Z" fill="#1e6b42"/><path d="M44 100 Q60 112 76 100" stroke="#e2b13c" stroke-width="4" fill="none"/>`;
        hat = `<path d="M24 62 Q20 18 60 16 Q100 18 96 62 Q92 40 80 36 L40 36 Q28 40 24 62Z" fill="#f6f1e4"/><path d="M24 62 Q20 18 60 16 Q100 18 96 62" fill="none" stroke="#1e6b42" stroke-width="4"/><path d="M40 38 Q60 30 80 38 Q60 44 40 38Z" fill="${hr}"/>`; }
      break;
    case 'venice':
      if (!f) { body += `<path d="M60 100 L60 140" stroke="${c2}" stroke-width="4"/>${[0, 1, 2].map(i => `<circle cx="60" cy="${110 + i * 10}" r="2.6" fill="${c2}"/>`).join('')}<path d="M30 112 Q60 96 90 112 L90 106 Q60 90 30 106Z" fill="#f3efe6"/>`;
        hat = `<path d="M30 52 Q30 34 60 34 Q90 34 90 52Z" fill="${hr}"/><path d="M32 40 Q30 14 58 10 Q82 6 92 30 L88 42 Z" fill="${c1}"/><path d="M32 40 L88 42" stroke="${c2}" stroke-width="5"/><path d="M58 10 Q82 6 92 30" stroke="${c2}" stroke-width="2" fill="none"/>`; }
      else { body = `<path d="M26 140 Q28 102 60 97 Q92 102 94 140Z" fill="${c1}"/><path d="M38 104 Q60 118 82 104" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="1 5" stroke-linecap="round"/>`;
        hat = `<path d="M26 60 Q24 22 60 20 Q96 22 94 60 Q86 36 60 36 Q34 36 26 60Z" fill="${hr}"/><circle cx="60" cy="18" r="13" fill="${hr}"/><path d="M30 34 Q44 22 60 32 Q76 22 90 34 Q86 46 74 44 Q66 40 60 44 Q54 40 46 44 Q34 46 30 34Z" fill="${c2}"/><circle cx="46" cy="36" r="4" fill="#2a1f14"/><circle cx="74" cy="36" r="4" fill="#2a1f14"/><path d="M88 30 Q104 2 98 30 Q110 10 100 36Z" fill="#e8546b"/><path d="M86 28 Q90 0 96 26" stroke="#1d6f8a" stroke-width="4" fill="none"/>`; }
      break;
    case 'rome':
      if (!f) { body = `<path d="M26 140 Q28 102 60 97 Q92 102 94 140Z" fill="#c9a24a"/><path d="M42 108 Q60 116 78 108 M40 120 Q60 128 80 120" stroke="#8a6a24" stroke-width="3" fill="none"/><path d="M26 140 Q26 108 40 100 L36 140Z M94 140 Q94 108 80 100 L84 140Z" fill="#a8282a"/>`;
        hat = `<path d="M28 58 Q26 22 60 20 Q94 22 92 58 L86 58 L86 46 L34 46 L34 58Z" fill="#d6ab3c"/><path d="M28 58 L34 58 L34 74 L26 70Z M92 58 L86 58 L86 74 L94 70Z" fill="#c9982e"/><path d="M36 22 Q60 -8 84 22 Q60 6 36 22Z" fill="#c62828"/><path d="M40 14 Q60 -2 80 14" stroke="#e53935" stroke-width="8" fill="none" stroke-linecap="round"/>`; }
      else { body = `<path d="M26 140 Q28 102 60 97 Q92 102 94 140Z" fill="${c1}"/><path d="M30 140 Q36 106 74 100 Q60 118 66 140Z" fill="${c2}"/>`;
        hat = `<path d="M26 60 Q24 24 60 22 Q96 24 94 60 Q86 38 60 38 Q34 38 26 60Z" fill="${hr}"/><ellipse cx="60" cy="20" rx="16" ry="10" fill="${hr}"/>${Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (0.95 + i * 0.137); return `<ellipse cx="${60 + Math.cos(a) * 32}" cy="${48 + Math.sin(a) * 22}" rx="6" ry="3" fill="#7aa33a" transform="rotate(${a * 57 + 90} ${60 + Math.cos(a) * 32} ${48 + Math.sin(a) * 22})"/>`; }).join('')}`; }
      break;
  }
  const face = `<circle cx="60" cy="64" r="32" fill="${sk}"/>` +
    `<ellipse cx="47" cy="68" rx="4.6" ry="6.2" fill="#2a1f14"/><ellipse cx="73" cy="68" rx="4.6" ry="6.2" fill="#2a1f14"/><circle cx="48.5" cy="65.5" r="1.8" fill="#fff"/><circle cx="74.5" cy="65.5" r="1.8" fill="#fff"/>` +
    `<ellipse cx="40" cy="78" rx="5" ry="3" fill="#ff9aa2" opacity=".6"/><ellipse cx="80" cy="78" rx="5" ry="3" fill="#ff9aa2" opacity=".6"/><path d="M55 82 Q60 86 65 82" stroke="#8a3b2a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
  const fringe = (nid === 'rome' && !f) ? '' : `<path d="M30 60 Q34 36 60 36 Q86 36 90 60 Q80 46 68 50 Q60 42 52 50 Q40 46 30 60Z" fill="${hr}"/>`;
  return `<svg viewBox="0 0 120 140" xmlns="http://www.w3.org/2000/svg">${back}${body}<rect x="53" y="88" width="14" height="12" fill="${sk}"/>${face}${fringe}${hat}${front}</svg>`;
}

function portrait(nid, g, h) { return `<img class="pt" src="img/${nid}_${g}.webp" alt="${NAT[nid].name}${g === 'f' ? '女' : '男'}船長" style="height:${h}px;width:auto;flex:none" onerror="this.outerHTML=window.__svgAv('${nid}','${g}',${h})">`; }
window.__svgAv = (nid, g, h) => avatar(nid, g).replace('<svg', `<svg style="height:${h}px;width:${h * 0.86}px;flex:none"`);
/* ================= 世界地圖與網格 ================= */
let landPath = null, land = null, ocean = null;
const STRAITS = [[-6.6, 35.95, -4.2, 36.1], [1.0, 50.7, 2.2, 51.2], [26.1, 40.0, 26.7, 40.4], [26.7, 40.4, 29.2, 41.25], [43.1, 12.8, 43.6, 12.4],
  [56.0, 26.5, 56.8, 26.4], [97.5, 5.0, 103.6, 1.25], [103.6, 1.25, 104.6, 1.3], [12.75, 55.4, 12.6, 56.3], [10.9, 54.8, 10.9, 56.0], [15.6, 38.0, 15.7, 38.4],
  [105.4, -6.0, 106.0, -5.8], [140.9, 41.4, 140.9, 41.7], [-0.5, 37.0, -5.0, 36.0]];
function idx(i, j) { return j * W + i; }
function cellOf(lon, lat) {
  let i = Math.floor((lon + 180) / CELL); i = ((i % W) + W) % W;
  let j = Math.floor((LAT0 - lat) / CELL); j = Math.max(0, Math.min(H - 1, j));
  return idx(i, j);
}
function cxy(c) { return [(c % W + 0.5) * CELL, (Math.floor(c / W) + 0.5) * CELL]; } // 世界座標（x = 經度+180，y = 80-緯度）
function buildWorld(polys) {
  landPath = new Path2D();
  for (const p of polys) {
    landPath.moveTo(p[0] + 180, LAT0 - p[1]);
    for (let k = 2; k < p.length; k += 2) landPath.lineTo(p[k] + 180, LAT0 - p[k + 1]);
    landPath.closePath();
  }
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d', { willReadFrequently: true });
  x.fillStyle = '#000';
  for (const k of [-360, 0, 360]) { x.setTransform(1 / CELL, 0, 0, 1 / CELL, k / CELL, 0); x.fill(landPath, 'evenodd'); }
  const d = x.getImageData(0, 0, W, H).data;
  land = new Uint8Array(W * H);
  for (let c = 0; c < W * H; c++) land[c] = d[c * 4 + 3] > 110 ? 1 : 0;
  for (const [a, b, c2, d2] of STRAITS) { // 打通狹窄海峽
    const n = Math.ceil(Math.max(Math.abs(c2 - a), Math.abs(d2 - b)) / (CELL / 2)) + 1;
    for (let k = 0; k <= n; k++) land[cellOf(a + (c2 - a) * k / n, b + (d2 - b) * k / n)] = 0;
  }
  // 只保留與大洋連通的水域
  ocean = new Uint8Array(W * H);
  const q = [cellOf(-30, 0)]; ocean[q[0]] = 1;
  while (q.length) {
    const c = q.pop(), i = c % W, j = (c - i) / W;
    for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nj = j + dj; if (nj < 0 || nj >= H) continue;
      const n = idx((i + di + W) % W, nj);
      if (!land[n] && !ocean[n]) { ocean[n] = 1; q.push(n); }
    }
  }
}
function nearestSea(lon, lat) {
  const s = cellOf(lon, lat); if (ocean[s]) return s;
  const si = s % W, sj = (s - si) / W;
  for (let r = 1; r < 14; r++) {
    let best = -1, bd = 1e9;
    for (let dj = -r; dj <= r; dj++) for (let di = -r; di <= r; di++) {
      if (Math.max(Math.abs(di), Math.abs(dj)) !== r) continue;
      const j = sj + dj; if (j < 0 || j >= H) continue;
      const n = idx((si + di + W) % W, j);
      if (ocean[n]) { const dd = di * di + dj * dj; if (dd < bd) { bd = dd; best = n; } }
    }
    if (best >= 0) return best;
  }
  return s;
}
// A* 尋路（東西向可環繞地球）
const gScore = new Float32Array(W * H), seen = new Int32Array(W * H), came = new Int32Array(W * H); let gen = 0;
function wrapDx(a, b) { const d = Math.abs(a - b); return Math.min(d, W - d); }
function findPath(s, t) {
  if (s === t) return [];
  if (!ocean[t]) return null;
  gen++;
  const ti = t % W, tj = (t - ti) / W;
  const h = c => { const i = c % W, j = (c - i) / W, dx = wrapDx(i, ti), dy = Math.abs(j - tj); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
  const heap = []; const push = (f, c) => { heap.push([f, c]); let k = heap.length - 1; while (k > 0) { const p = (k - 1) >> 1; if (heap[p][0] <= heap[k][0]) break; [heap[p], heap[k]] = [heap[k], heap[p]]; k = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === k) break; [heap[m], heap[k]] = [heap[k], heap[m]]; k = m; } } return top; };
  seen[s] = gen; gScore[s] = 0; came[s] = -1; push(h(s), s);
  let it = 0;
  while (heap.length && it++ < 4000000) {
    const [f, c] = pop();
    if (c === t) break;
    const i = c % W, j = (c - i) / W, g0 = gScore[c];
    if (f - h(c) > g0 + 1e-3) continue;
    for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
      if (!di && !dj) continue;
      const nj = j + dj; if (nj < 0 || nj >= H) continue;
      const ni = (i + di + W) % W, n = idx(ni, nj);
      if (!ocean[n]) continue;
      if (di && dj && !ocean[idx(ni, j)] && !ocean[idx(i, nj)]) continue;
      const g = g0 + (di && dj ? 1.414 : 1);
      if (seen[n] !== gen || g < gScore[n]) { seen[n] = gen; gScore[n] = g; came[n] = c; push(g + h(n), n); }
    }
  }
  if (seen[t] !== gen) return null;
  const path = []; let c = t; while (c !== s && c >= 0) { path.push(c); c = came[c]; }
  return path.reverse();
}
function stepCost(a, b) { const ai = a % W, bi = b % W; return (ai !== bi && Math.floor(a / W) !== Math.floor(b / W)) ? 1.414 : 1; }
function pathLen(from, path) { let L = 0, p = from; for (const c of path) { L += stepCost(p, c); p = c; } return L; }
function degDist(a, b) { // 以度數估計距離
  const dx = Math.abs(a.lon - b.lon), ddx = Math.min(dx, 360 - dx) * Math.cos((a.lat + b.lat) / 2 * Math.PI / 180);
  return Math.hypot(ddx, a.lat - b.lat);
}

/* ================= 遊戲狀態 ================= */
let G = null; // 全部狀態（可存檔）
let ui = { tab: 'home', fleet: null, port: null, anim: null };
const me = () => G.nations[G.player];
const nat = id => id === 'pirate' ? PIRATE : G.nations[id];
const port = id => G.ports[id];
const fleetById = id => G.fleets.find(f => f.id === id);
function relKey(a, b) { return a < b ? a + '|' + b : b + '|' + a; }
function atWar(a, b) { if (a === b) return false; if (a === 'pirate' || b === 'pirate') return true; return G.rel[relKey(a, b)] === 'war'; }
function dateStr(t = G.turn) { return `${1450 + Math.floor(t / 12)} 年 ${t % 12 + 1} 月`; }
function log(msg, who = G.player) { if (who === G.player || who === 'all') { G.log.unshift({ t: G.turn, m: msg }); if (G.log.length > 150) G.log.pop(); } }

function newGame(nid, gender, cname, diff) {
  G = { turn: 0, player: nid, gender, cname, diff, nations: {}, ports: [], fleets: [], rel: {}, log: [], fid: 1, traded: {}, st: {}, q: 0 };
  for (const id of NIDS) {
    const N = NAT[id];
    const n = { id, res: { ...N.res }, pop: N.pop, basePop: N.pop, alloc: { trade: 22, wood: 20, ore: 14, farm: 34, mil: 10 }, bld: {}, build: null, shipQ: [], known: {}, delta: {}, ai: id !== nid, diff, nf: 1 };
    for (const k of BKEYS) n.bld[k] = k === 'fort' || k === 'foundry' ? 0 : 1;
    G.nations[id] = n;
  }
  // 港口：先放各國首都，再放中立港
  for (const id of NIDS) { const N = NAT[id]; G.ports.push({ id: G.ports.length, name: N.capital, lon: N.lon, lat: N.lat, kind: 'cap', size: 3, owner: id, garrison: 0, def: 0, maxDef: 0, spec: null, need: null, posts: [] }); }
  for (const [name, lon, lat, kind, size, spec, need] of PORTS_RAW) {
    const md = kind === 'city' ? 120 + size * 140 : 50 + size * 70;
    G.ports.push({ id: G.ports.length, name, lon, lat, kind, size, owner: null, garrison: 0, def: md, maxDef: md, spec, need, posts: [] });
  }
  for (const p of G.ports) p.dock = nearestSea(p.lon, p.lat);
  addLairs(); initHeroes();
  for (const id of NIDS) {
    const n = G.nations[id]; n.cap = NIDS.indexOf(id);
    const capP = port(n.cap), r = 22 * (NAT[id].bonus.explore || 1);
    for (const p of G.ports) if (p.kind === 'cap' || degDist(p, capP) < r) n.known[p.id] = 1;
    // 起始艦隊：兩艘單桅帆船＋一艘卡拉維爾
    const f = makeFleet(id, capP.dock, n.cap);
    f.ships.push(newShip('sloop', id), newShip('sloop', id), newShip('caravel', id)); f.food = fstat(f).cargo;
  }
  for (let a = 0; a < NIDS.length; a++) for (let b = a + 1; b < NIDS.length; b++) G.rel[relKey(NIDS[a], NIDS[b])] = 'peace';
  log(`${NAT[nid].name}的${esc(cname)}${/船長$/.test(cname) ? '' : '船長'}就任！目標：稱霸七海。`);
}
function newShip(type, owner) { const d = shipDef(type, owner); return { type, hp: d.hp }; }
function makeFleet(owner, cell, dock) {
  const n = nat(owner);
  const f = { id: G.fid++, owner, name: `第${n.nf++}艦隊`, ships: [], soldiers: 0, food: 0, cell, dock, path: [], mission: null };
  G.fleets.push(f); return f;
}

/* ================= 計算輔助 ================= */
function allocPct(n) { const a = n.alloc, s = JOBS.reduce((t, [k]) => t + a[k], 0) || 1; const o = {}; for (const [k] of JOBS) o[k] = a[k] / s; return o; }
function popCap(n) { return Math.round(n.basePop * 0.8 + 900 * n.bld.house); }
function storeCap(n) { return 2500 + 2500 * n.bld.store; }
function garrison(n) { return Math.floor(n.pop * allocPct(n).mil); }
function sMult(n) { return (NAT[n.id].bonus.soldier || 1) * (1 + 0.1 * (n.bld.barracks - 1)); }
function gunMult(n) { return 1 + 0.12 * n.bld.foundry; }
function buildCost(n, key) {
  const b = BLD[key], lv = n.bld[key], m = Math.pow(lv + 1, 1.5) * (NAT[n.id].bonus.build || 1), o = {};
  for (const r in b.cost) o[r] = Math.round(b.cost[r] * m);
  return o;
}
function canPay(n, cost) { return Object.keys(cost).every(r => n.res[r] >= cost[r]); }
function pay(n, cost) { for (const r in cost) n.res[r] -= cost[r]; }
function upgradeInfo(s) { // 船艦升級：付兩種船的差價（含 15% 工錢），立即換裝
  const i = STYPES.indexOf(s.type); if (i < 0 || i >= STYPES.length - 1) return null;
  const cur = shipDef(s.type, G.player), nx = STYPES[i + 1], def = shipDef(nx, G.player), cost = {};
  for (const r of ['gold', 'wood', 'ore']) cost[r] = Math.max(0, Math.round(((def.cost[r] || 0) - (cur.cost[r] || 0)) * 1.15));
  return { to: nx, def, cost, lock: me().bld.yard < def.tier };
}
function costHtml(n, cost) { return Object.keys(cost).filter(r => cost[r] > 0).map(r => `<span class="ci ${n.res[r] < cost[r] ? 'no' : ''}" title="${RNAME[r]}">${ricon(r, 15)}${RNAME[r]} ${fmt(cost[r])}</span>`).join(' '); }
function fstat(f) {
  const n = nat(f.owner), B = NAT[f.owner].bonus;
  let spd = 99, troop = 0, cargo = 0, crew = 0, atk = 0, hp = 0, mhp = 0, rng = 0;
  for (const s of f.ships) { const d = shipDef(s.type, f.owner); spd = Math.min(spd, d.spd); troop += d.troop; cargo += d.cargo; crew += d.crew; atk += d.atk * (s.hp / d.hp * 0.5 + 0.5); hp += s.hp; mhp += d.hp; rng = Math.max(rng, d.rng); }
  if (!f.ships.length) spd = 0;
  spd = Math.round(spd * (B.speed || 1) * (1 + hb(f, 'speed'))); cargo = Math.round(cargo * (B.cargo || 1)); atk *= gunMult(n) * (1 + hb(f, 'atk')); rng += (B.range || 0);
  const cons = Math.max(1, Math.ceil((f.soldiers + crew) * 0.15 * (B.food || 1) * (1 - hb(f, 'supply'))));
  return { spd, troop, cargo, crew, atk, hp, mhp, rng, cons };
}
function power(f) { const s = fstat(f); return s.atk * 3 + s.hp / 6 + f.soldiers * sMult(nat(f.owner)); }
function strength(id) { const n = nat(id); return G.fleets.filter(f => f.owner === id).reduce((t, f) => t + power(f), 0) + garrison(n) * sMult(n) * 0.5 + G.ports.filter(p => p.owner === id && p.kind !== 'cap').length * 80; }
function ownedPort(f) { return f.dock != null && port(f.dock).owner === f.owner; }
function portPrice(p, r, sell, nid) {
  let v = PRICE[r]; if (p.spec === r) v *= 0.6; if (p.need === r) v *= 1.7; if (p.kind === 'tribe') v *= sell ? 1.15 : 0.9;
  const fee = 0.15 * (NAT[nid].bonus.fee || 1);
  return sell ? v * (1 - fee) : v * (1 + fee);
}
function markets() { // 本國＋所有我方艦隊靠岸、可交易的港口
  const n = me(), out = [{ id: 'home', name: `本國・${NAT[G.player].capital}`, buy: r => homePrice(G.player, r, false), sell: r => homePrice(G.player, r, true), left: Infinity }];
  const seen = new Set();
  for (const f of G.fleets) { if (f.owner !== G.player || f.dock == null || seen.has(f.dock)) continue; const p = port(f.dock); seen.add(p.id);
    if (p.kind === 'lair' || p.owner === G.player || (p.owner && atWar(G.player, p.owner))) continue;
    out.push({ id: p.id, name: p.name, buy: r => portPrice(p, r, false, G.player), sell: r => portPrice(p, r, true, G.player), left: 600 - (G.traded[p.id] || 0) }); }
  return out;
}
function resMarketHtml(focus) {
  const n = me(), M = markets();
  let h = `<div class="card mkt"><p class="muted" style="margin:0 0 4px">一次比較本國與所有靠岸港口的價格（每次 100 單位）。<b class="okc">綠色</b>是最划算的地方。港口每回合限量 600。</p>`;
  for (const r of ['wood', 'ore', 'food']) {
    const bMin = Math.min(...M.map(m => m.buy(r))), sMax = Math.max(...M.map(m => m.sell(r)));
    h += `<div class="mkr"><div class="mkh">${ricon(r, 22)} <b>${RNAME[r]}</b> <span class="muted">持有 ${fmt(n.res[r])}</span></div>` + M.map(m => {
      const b = m.buy(r), sl = m.sell(r), lim = m.left < 100, cb = M.length > 1 && b <= bMin + 1e-9, cs = M.length > 1 && sl >= sMax - 1e-9;
      return `<div class="mkl${m.id == focus ? ' here' : ''}"><span class="mkn">${esc(m.name)}${m.left !== Infinity ? `<small class="muted">額度 ${Math.max(0, m.left)}</small>` : ''}</span><span class="mkp${cb ? ' best' : ''}">買 ${b.toFixed(2)}</span><span class="mkp${cs ? ' best' : ''}">賣 ${sl.toFixed(2)}</span><span class="row"><button class="alt" data-act="mkt" data-id="buy|${r}|${m.id}" ${lim || n.res.gold < b * 100 ? 'disabled' : ''}>買100</button><button class="alt" data-act="mkt" data-id="sell|${r}|${m.id}" ${lim || n.res[r] < 100 ? 'disabled' : ''}>賣100</button></span></div>`;
    }).join('') + `</div>`;
  }
  if (M.length === 1) h += `<p class="muted" style="margin:6px 0 0">目前沒有艦隊停在可交易的港口。派艦隊靠岸後，這裡會出現該港的價格一起比較。</p>`;
  return h + `</div>`;
}
function homePrice(nid, r, sell) { const fee = NAT[nid].bonus.fee || 1; return sell ? PRICE[r] * (1 - 0.45 * fee) : PRICE[r] * (1 + 0.5 * fee); }
function portIncome(p, owner) {
  const B = NAT[owner].bonus, h = G && G.heroes && p.owner === owner ? portHero(p) : null;
  return { gold: Math.round(p.size * 22 * (B.colony || 1) * (p.spec === 'gold' ? 1.6 : 1) * (h ? 1 + h.trade * 0.005 : 1)), res: p.spec !== 'gold' ? p.spec : null, amt: Math.round(p.size * 25 * (h ? 1 + h.admin * 0.005 : 1)) };
}
function postIncome(p, owner) { return Math.round(p.size * 14 * (NAT[owner].bonus.trade || 1) * (1 + 0.1 * (nat(owner).bld.market - 1))); }


/* ================= 貿易商品 ================= */
// [名稱, 基準價, 顏色]
const GOODS = { spice: ['香料', 30, '#c0612b'], silk: ['絲綢', 28, '#d4547a'], porcelain: ['瓷器', 24, '#2c6fbb'], tea: ['茶葉', 18, '#4f8a3a'], silver: ['白銀', 34, '#8c96a3'],
  fur: ['毛皮', 20, '#7a5230'], sugar: ['蔗糖', 14, '#c9a96a'], wine: ['葡萄酒', 12, '#8e1b2c'], wool: ['毛織品', 10, '#a08a5c'], glass: ['玻璃器', 16, '#2f9c96'] };
const GK = Object.keys(GOODS);
const CAP_MAKE = { china: ['silk', 'porcelain', 'tea'], japan: ['silver'], england: ['wool'], spain: ['wine'], portugal: ['wine', 'sugar'], venice: ['glass'], rome: ['wine', 'glass'] };
const PORT_MAKE = { 漢堡: ['fur', 'wool'], 卑爾根: ['fur'], 但澤: ['fur'], 阿姆斯特丹: ['wool'], 紐芬蘭: ['fur'], 萊納佩部落: ['fur'], 切薩皮克灣: ['fur'], 維拉克魯茲: ['silver'], 印加海岸: ['silver'],
  阿卡普科: ['silver'], 哈瓦那: ['sugar'], 加勒比部落: ['sugar'], 巴伊亞: ['sugar'], 圖皮部落: ['sugar'], 堺: ['silver'], 摩鹿加群島: ['spice'], 古里: ['spice'], 錫蘭: ['spice', 'tea'],
  黃金海岸: ['silver'], 君士坦丁堡: ['silk', 'spice'], 亞歷山大港: ['spice', 'sugar'], 澳門: ['silk', 'porcelain'], 琉球: ['porcelain'], 釜山: ['porcelain'], 馬尼拉: ['silk'] };
const REGION = {
  eu: { make: ['wine', 'wool', 'glass'], want: ['spice', 'silk', 'porcelain', 'tea', 'sugar', 'fur'] },
  me: { make: ['spice', 'silk'], want: ['wool', 'glass', 'silver'] },
  af: { make: ['silver', 'sugar'], want: ['wool', 'glass', 'wine'] },
  in: { make: ['spice', 'sugar'], want: ['silver', 'wool', 'glass'] },
  sea: { make: ['spice'], want: ['silver', 'silk', 'porcelain', 'glass'] },
  ea: { make: ['silk', 'porcelain', 'tea'], want: ['silver', 'spice', 'fur'] },
  pac: { make: ['fur'], want: ['glass', 'wool'] },
  am: { make: ['silver', 'sugar', 'fur'], want: ['wool', 'glass', 'wine', 'spice'] },
};
function regionOf(p) {
  const { lon, lat } = p;
  if (lon >= -30 && lon <= 42 && lat >= 30) return 'eu';
  if (lon >= 42 && lon <= 70 && lat >= 8) return 'me';
  if (lon >= -30 && lon <= 55) return 'af';
  if (lon > 70 && lon <= 90) return 'in';
  if (lon > 100 && lat >= 15 && lon < 150) return 'ea';
  if (lon > 90 && lon <= 135 && lat > -12) return 'sea';
  if (lon > 135 || lon < -140) return 'pac';
  return 'am';
}
const PGC = new Map();
function pg(p) { // 港口的特產與需求
  if (PGC.has(p.id)) return PGC.get(p.id);
  let make, want;
  if (p.kind === 'cap') { make = CAP_MAKE[NIDS[p.id]] || []; want = GK.filter(g => !make.includes(g)); }
  else { const R = REGION[regionOf(p)]; make = PORT_MAKE[p.name] || [R.make[p.id % R.make.length]]; want = R.want.filter(g => !make.includes(g)); }
  const o = { make, want }; PGC.set(p.id, o); return o;
}
function goodPrice(p, g, sell, nid) {
  const k = pg(p), cap = p.kind === 'cap';
  const f = k.make.includes(g) ? (cap ? 0.55 : 0.5) : k.want.includes(g) ? (cap ? 1.3 : 1.8) : 1.1;
  const sat = (p.sat && p.sat[g]) || 0;
  const v = GOODS[g][1] * f * Math.min(2, Math.max(0.35, 1 - sat / 150));
  const fee = 0.1 * (NAT[nid].bonus.fee || 1);
  return sell ? v * (1 - fee) : v * (1 + fee);
}
function goodsCap(f) { return Math.round(f.ships.reduce((t, s) => t + shipDef(s.type, f.owner).cargo, 0) * 0.5 * (NAT[f.owner].bonus.cargo || 1)); }
function goodsUsed(f) { return f.goods ? GK.reduce((t, g) => t + (f.goods[g] || 0), 0) : 0; }
function trimGoods(f) {
  if (!f.goods) return; let over = goodsUsed(f) - goodsCap(f);
  while (over > 0) { const g = GK.reduce((a, b) => (f.goods[b] || 0) > (f.goods[a] || 0) ? b : a); const k = Math.min(over, f.goods[g]); f.goods[g] -= k; over -= k; }
}
function goodsText(f) { return f.goods ? GK.filter(g => f.goods[g] > 0).map(g => `${GOODS[g][0]} ${f.goods[g]}`).join('、') : ''; }
function tradeGood(f, p, g, qty, sell) {
  const n = nat(f.owner); f.goods = f.goods || {}; p.sat = p.sat || {};
  const price = goodPrice(p, g, sell, f.owner) * (sell ? 1 + hb(f, 'trade') : 1);
  let k;
  if (sell) { k = Math.min(qty, f.goods[g] || 0); n.res.gold += price * k; f.goods[g] -= k; p.sat[g] = (p.sat[g] || 0) + k; }
  else { k = Math.max(0, Math.min(qty, goodsCap(f) - goodsUsed(f), Math.floor(n.res.gold / price))); n.res.gold -= price * k; f.goods[g] = (f.goods[g] || 0) + k; p.sat[g] = (p.sat[g] || 0) - k; }
  return { k, total: price * k };
}
function marketBoard() { // 已知港口的最佳買賣點
  const n = me(), known = G.ports.filter(p => n.known[p.id] && p.kind !== 'lair' && !(p.owner && atWar(G.player, p.owner)));
  return GK.map(g => {
    let buy = null, sell = null;
    for (const p of known) {
      if (pg(p).make.includes(g)) { const v = goodPrice(p, g, false, G.player); if (!buy || v < buy.v) buy = { p, v }; }
      const s = goodPrice(p, g, true, G.player); if (!sell || s > sell.v) sell = { p, v: s };
    }
    return { g, buy, sell };
  });
}

/* ================= 回合結算 ================= */
function economy(n) {
  const a = allocPct(n), p = n.pop, D = n.ai ? DIFF[n.diff].prod : 1, B = NAT[n.id].bonus, before = { ...n.res, pop: n.pop };
  const w = k => p * a[k] / 100, ch = portHero(port(n.cap)), hT = ch ? 1 + ch.trade * 0.004 : 1, hA = ch ? 1 + ch.admin * 0.003 : 1;
  n.res.gold += hT * (w('trade') * 15 * (1 + 0.25 * (n.bld.market - 1)) * (B.trade || 1) + p * 0.02) * D;
  n.res.wood += w('wood') * 20 * (1 + 0.25 * (n.bld.lumber - 1)) * D * hA;
  n.res.ore += w('ore') * 12 * (1 + 0.25 * (n.bld.mine - 1)) * D * hA;
  n.res.food += w('farm') * 20 * (1 + 0.25 * (n.bld.farm - 1)) * D * hA - p * 0.06;
  for (const pt of G.ports) {
    if (pt.owner === n.id && pt.kind !== 'cap') { const inc = portIncome(pt, n.id); n.res.gold += inc.gold; if (inc.res) n.res[inc.res] += inc.amt; }
    if (pt.posts.includes(n.id)) n.res.gold += postIncome(pt, n.id);
  }
  // 船艦維護費
  for (const f of G.fleets) if (f.owner === n.id) for (const s of f.ships) n.res.gold -= shipDef(s.type, n.id).tier * 2;
  // 人口
  const cap = popCap(n);
  if (n.res.food > 0) n.pop += Math.max(0, n.pop * 0.012 * (B.growth || 1) * (1 - n.pop / cap));
  else { n.pop *= 0.97; n.res.food = 0; if (!n.ai) log('⚠ 糧食耗盡，人口正在減少！'); }
  if (n.res.gold < 0) { n.res.gold = 0; }
  const sc = storeCap(n);
  for (const r of ['wood', 'ore', 'food']) n.res[r] = Math.min(sc, Math.max(0, n.res[r]));
  // 建築工程
  if (n.build && --n.build.turns <= 0) { n.bld[n.build.key]++; if (!n.ai) log(`🏗 ${BLD[n.build.key].name}升級到 ${n.bld[n.build.key]} 級`); n.build = null; }
  // 造船
  if (n.shipQ.length && --n.shipQ[0].turns <= 0) {
    const q = n.shipQ.shift(), cp = port(n.cap);
    let f = G.fleets.find(f => f.owner === n.id && f.dock === n.cap && !f.path.length && !f.mission);
    if (!f) f = makeFleet(n.id, cp.dock, n.cap);
    f.ships.push(newShip(q.type, n.id));
    if (!n.ai) { log(`⚓ 新船「${shipDef(q.type, n.id).name}」下水，編入${f.name}`); G.st.ship = 1; }
  }
  n.delta = {}; for (const r of ['gold', 'wood', 'ore', 'food']) n.delta[r] = n.res[r] - before[r]; n.delta.pop = n.pop - before.pop;
}
function moveFleets() {
  for (const f of G.fleets) {
    f.trail = [f.cell];
    if (!f.path.length || !f.ships.length) continue;
    const st = fstat(f); let budget = st.spd * (f.wind ? 1.6 : 1); f.wind = 0;
    f.dock = null;
    while (f.path.length && budget > 0) { const c = f.path[0]; budget -= stepCost(f.cell, c); f.cell = c; f.path.shift(); f.trail.push(c); }
    if (!f.path.length) {
      const p = G.ports.find(p => p.dock === f.cell);
      if (p) { f.dock = p.id; if (f.owner === G.player) { log(`⛵ ${f.name}抵達${p.name}`); if (p.owner !== G.player) G.st.arrive = 1; } }
    }
  }
  // 糧食
  for (const f of G.fleets) {
    if (!f.ships.length || f.owner === 'pirate') continue;
    const st = fstat(f);
    if (ownedPort(f)) { // 在自己港口自動補給
      const n = nat(f.owner), need = Math.max(0, st.cargo - f.food), take = Math.min(need, n.res.food * 0.5);
      f.food += take; n.res.food -= take; continue;
    }
    f.food -= st.cons;
    if (f.food < 0) {
      f.food = 0; f.soldiers = Math.floor(f.soldiers * 0.85);
      for (const s of f.ships) s.hp = Math.max(1, s.hp - shipDef(s.type, f.owner).hp * 0.05);
      if (f.owner === G.player) log(`⚠ ${f.name}斷糧！士兵與船員正在減損`);
    }
  }
}
function discover() {
  for (const f of G.fleets) {
    if (f.owner === 'pirate') continue;
    const n = nat(f.owner), r = 11 * (NAT[f.owner].bonus.explore || 1);
    const [x, y] = cxy(f.cell), pos = { lon: x - 180, lat: LAT0 - y };
    for (const p of G.ports) if (!n.known[p.id] && degDist(p, pos) < r) { n.known[p.id] = 1; if (!n.ai) log(`🧭 發現新港口：${p.name}`); }
  }
}

/* ================= 戰鬥 ================= */
// 戰鬥會記錄時間軸（tl），用來播放海戰動畫
function hpSum(f) { return f.ships.reduce((t, s) => t + Math.max(0, s.hp), 0); }
function hpMax(f) { return f.ships.reduce((t, s) => t + shipDef(s.type, f.owner).hp, 0); }
function side(f) { const N = NAT[f.owner]; return { nid: f.owner, sol: f.soldiers, heroes: f.id >= 0 ? heroesFor('fleet', f.id).map(h => h.id) : [], pirate: f.owner === 'pirate', name: N.name, color: N.color, short: N.short, ships: f.ships.map(s => s.type).slice(0, 5), max: Math.max(1, hpMax(f)), hp0: hpSum(f) }; }
function newTL(A, B) { return { A: side(A), B: side(B), steps: [], board: null, land: null }; }
function fire(A, B, rounds, tl, who) {
  const st = fstat(A);
  for (let r = 0; r < rounds; r++) {
    const alive = B.ships.filter(s => s.hp > 0); if (!alive.length) return;
    let dmg = st.atk * rnd(0.55, 1) * 0.45 * (1 - hb(B, 'armor'));
    for (const s of alive) { const part = dmg / alive.length * rnd(0.5, 1.5); s.hp -= part; }
    if (tl) tl.steps.push({ f: who, a: who === 'A' ? hpSum(A) : hpSum(B), b: who === 'A' ? hpSum(B) : hpSum(A) });
  }
}
function sink(f, rep, who) {
  const sunk = f.ships.filter(s => s.hp <= 0);
  if (sunk.length) rep.push(`${who}沉沒 ${sunk.length} 艘：${sunk.map(s => shipDef(s.type, f.owner).name).join('、')}`);
  const before = f.ships.length; f.ships = f.ships.filter(s => s.hp > 0);
  if (f.ships.length < before) { const st = fstat(f); f.soldiers = Math.min(f.soldiers, st.troop); trimGoods(f); }
}
function navalBattle(A, B) {
  const rep = [], na = NAT[A.owner].name, nb = NAT[B.owner].name, sa = fstat(A), sb = fstat(B), tl = newTL(A, B);
  rep.push(`${na}「${A.name}」(${A.ships.length} 艘) 對上 ${nb}「${B.name}」(${B.ships.length} 艘)`);
  const lead = sa.rng - sb.rng;
  if (lead > 0) { fire(A, B, lead, tl, 'A'); rep.push(`${na}射程較遠，搶先砲擊 ${lead} 輪`); }
  if (lead < 0) { fire(B, A, -lead, tl, 'B'); rep.push(`${nb}射程較遠，搶先砲擊 ${-lead} 輪`); }
  for (let r = 0; r < 3; r++) { fire(A, B, 1, tl, 'A'); fire(B, A, 1, tl, 'B'); }
  sink(A, rep, na); sink(B, rep, nb);
  let winner = null;
  if (A.ships.length && B.ships.length) { // 接舷戰
    const pa = (A.soldiers * sMult(nat(A.owner)) + fstat(A).crew * 0.3) * (1 + hb(A, 'board') + heroWar(A)), pb = (B.soldiers * sMult(nat(B.owner)) + fstat(B).crew * 0.3) * (1 + hb(B, 'board') + heroWar(B));
    const W1 = pa * rnd(0.8, 1.2) >= pb * rnd(0.8, 1.2) ? A : B, L1 = W1 === A ? B : A;
    const lw = Math.round(W1.soldiers * 0.2), ll = Math.round(L1.soldiers * 0.55);
    W1.soldiers -= lw; L1.soldiers -= ll; winner = W1;
    tl.board = { win: W1 === A ? 'A' : 'B' };
    rep.push(`接舷戰：${NAT[W1.owner].name}獲勝（損失士兵 ${lw}），${NAT[L1.owner].name}損失士兵 ${ll}`);
    const cap = L1.ships.filter(s => s.hp < shipDef(s.type, L1.owner).hp * 0.3);
    if (cap.length) { // 俘獲重傷船
      L1.ships = L1.ships.filter(s => !cap.includes(s));
      for (const s of cap) if (s.type !== 'flag') W1.ships.push({ type: s.type, hp: s.hp });
      rep.push(`${NAT[W1.owner].name}俘獲了 ${cap.length} 艘重傷船艦！`);
      trimGoods(L1);
    }
    // 勝方搶走敗方部分貨物
    if (L1.goods) { let n = 0; const room = () => goodsCap(W1) - goodsUsed(W1); for (const g of GK) { const k = Math.min(Math.floor((L1.goods[g] || 0) * 0.5), room()); if (k > 0) { W1.goods = W1.goods || {}; W1.goods[g] = (W1.goods[g] || 0) + k; L1.goods[g] -= k; n += k; } } if (n) rep.push(`${NAT[W1.owner].name}搶得貨物 ${n} 箱`); }
    L1.path = []; L1.mission = null;
  } else winner = A.ships.length ? A : B.ships.length ? B : null;
  tl.win = winner === A ? 'A' : winner === B ? 'B' : null;
  cleanup();
  return { rep, winner, tl };
}
function cleanup() { G.fleets = G.fleets.filter(f => f.ships.length); fixHeroes(); }
function defPower(p) {
  const h = portHero(p), hk = h ? 1 + h.war * 0.005 : 1;
  if (p.kind === 'cap') { const dn = nat(p.owner); return garrison(dn) * sMult(dn) * hk; }
  if (p.owner) return p.garrison * sMult(nat(p.owner)) * hk * (1 + 0.15 * (p.fort || 0));
  return p.def * (p.kind === 'tribe' ? 0.8 : 1);
}
function assault(f, p) {
  const n = nat(f.owner), rep = [], nm = NAT[f.owner].name;
  rep.push(`${nm}「${f.name}」進攻 ${p.name}`);
  let tl = null;
  // 先擊敗停在港內的敵艦
  for (const e of G.fleets.filter(e => e.dock === p.id && e.owner !== f.owner && e.owner === p.owner)) {
    const r = navalBattle(f, e); rep.push(...r.rep); tl = r.tl;
    if (!f.ships.length || !G.fleets.includes(f)) { rep.push('我方艦隊全軍覆沒。'); return { win: false, rep, tl }; }
  }
  let fortAtk = p.kind === 'cap' ? nat(p.owner).bld.fort * 35 + 20 : p.kind === 'lair' ? 20 + G.turn * 0.5 : (p.kind === 'city' ? p.size * 14 : p.size * 4) + (p.fort || 0) * 30;
  let fortHp = fortAtk * 9; const fortMax = fortHp;
  const st = fstat(f);
  tl = { A: side(f), B: { nid: p.owner, sol: p.kind === 'cap' ? 400 : p.garrison || p.def || 60, heroes: heroesFor('port', p.id).map(h => h.id), tribe: p.kind === 'tribe', name: p.name, color: p.owner ? NAT[p.owner].color : '#8a7a5a', short: '', ships: [], fort: p.kind, max: Math.max(1, fortMax), hp0: fortMax }, steps: [], board: null, land: null };
  for (let r = 0; r < 3; r++) {
    fortHp -= st.atk * rnd(0.55, 1) * 0.45;
    tl.steps.push({ f: 'A', a: hpSum(f), b: Math.max(0, fortHp) });
    if (fortHp > 0) { const alive = f.ships; for (const s of alive) s.hp -= fortAtk * rnd(0.5, 1) * 0.45 * (1 - hb(f, 'armor')) / alive.length; tl.steps.push({ f: 'B', a: hpSum(f), b: Math.max(0, fortHp) }); }
  }
  rep.push(fortHp > 0 ? '港口砲台仍在還擊，登陸部隊將面對更強抵抗' : '港口砲台已被摧毀');
  sink(f, rep, nm);
  if (!f.ships.length) { cleanup(); rep.push('我方艦隊全軍覆沒。'); tl.win = 'B'; return { win: false, rep, tl }; }
  const A = f.soldiers * sMult(n) * (1 + hb(f, 'board') + heroWar(f));
  let Dsol, Dm; const ph = portHero(p), hk = ph ? 1 + ph.war * 0.005 : 1;
  if (p.kind === 'cap') { const dn = nat(p.owner); Dsol = garrison(dn); Dm = sMult(dn) * hk; }
  else if (p.owner) { Dsol = p.garrison; Dm = sMult(nat(p.owner)) * hk * (1 + 0.15 * (p.fort || 0)); }
  else { Dsol = p.def; Dm = p.kind === 'tribe' ? 0.8 : 1; }
  const D = Math.max(1, Dsol * Dm * (fortHp > 0 ? 1.3 : 1));
  rep.push(`登陸：我方戰力 ${fmt(A)} 對 守軍戰力 ${fmt(D)}`);
  let win = false;
  if (A * rnd(0.85, 1.15) > D * rnd(0.85, 1.15)) {
    win = true;
    const loss = Math.min(f.soldiers - 1, Math.round(f.soldiers * Math.pow(D / A, 1.4) * 0.7));
    f.soldiers -= loss; rep.push(`攻陷成功！我方損失士兵 ${loss}`);
    if (p.kind === 'lair') {
      p.down = G.turn + 36; p.def = 0;
      rep.push(`${p.name}被摧毀，海盜四散逃竄（約 3 年後才會重建）`);
      if (f.owner !== 'pirate') { rep.push(...pirateLoot(f, 6 + Math.floor(G.turn / 12))); if (f.owner === G.player) { const h = persuade(0.35); if (h) rep.push(`海盜英雄${h.name}被你的威名折服，加入麾下！`); } }
    } else if (f.owner === 'pirate') {
      const dn = nat(p.owner), g = Math.round(Math.min(dn.res.gold * 0.1, 300 + G.turn * 8)); dn.res.gold -= g;
      if (!dn.ai) log(`🏴‍☠️ ${p.name}遭${f.name}洗劫，損失金錢 ${fmt(g)}，殖民地淪陷`);
      p.owner = null; p.garrison = 0; p.def = Math.round(p.maxDef * 0.4); p.posts = [];
      rep.push(`${p.name}遭到洗劫（損失金錢 ${fmt(g)}），殖民地淪陷！`);
    } else if (p.kind === 'cap') {
      const dn = nat(p.owner), g = Math.round(dn.res.gold * 0.2); dn.res.gold -= g; n.res.gold += g; dn.pop -= Math.round(Dsol * 0.5);
      rep.push(`劫掠首都，奪得金錢 ${fmt(g)}`); log(`🔥 ${p.name} 遭${nm}劫掠，損失金錢 ${fmt(g)}`, dn.ai ? null : G.player);
    } else {
      const prev = p.owner;
      if (prev && !nat(prev).ai) log(`🏴 殖民地 ${p.name} 被${nm}攻陷！`);
      p.owner = f.owner; const gar = Math.max(10, Math.round(f.soldiers * 0.5)); p.garrison = Math.min(gar, f.soldiers); f.soldiers -= p.garrison;
      p.posts = p.posts.filter(x => !atWar(x, f.owner));
      rep.push(`${p.name} 成為${nm}的殖民地（留下駐軍 ${p.garrison}）`);
    }
  } else {
    const loss = Math.round(f.soldiers * 0.7), dl = Math.round(Dsol * Math.min(0.9, Math.pow(A / D, 1.4) * 0.6));
    f.soldiers -= loss;
    if (p.kind === 'cap') { nat(p.owner).pop -= dl; } else if (p.owner) p.garrison -= dl; else p.def -= dl;
    rep.push(`登陸失敗，我方損失士兵 ${loss}，守軍損失 ${dl}`);
  }
  tl.land = { win }; tl.win = win ? 'A' : 'B';
  f.path = [];
  return { win, rep, tl };
}
// 用模擬估算進攻成功率（不影響實際遊戲）
function assaultOdds(f, p, N = 200) {
  const enemies = G.fleets.filter(e => e.dock === p.id && e.owner !== f.owner && e.owner === p.owner);
  const ph = portHero(p), hk = ph ? 1 + ph.war * 0.005 : 1;
  let win = 0, loss = 0, sunk = 0;
  for (let i = 0; i < N; i++) {
    const A = JSON.parse(JSON.stringify(f)), n0 = A.ships.length;
    for (const e of enemies) { if (!A.ships.length) break; navalBattle(A, JSON.parse(JSON.stringify(e))); }
    if (!A.ships.length) { loss += f.soldiers; sunk += n0; continue; }
    const fortAtk = p.kind === 'cap' ? nat(p.owner).bld.fort * 35 + 20 : p.kind === 'lair' ? 20 + G.turn * 0.5 : (p.kind === 'city' ? p.size * 14 : p.size * 4) + (p.fort || 0) * 30;
    let fortHp = fortAtk * 9; const st = fstat(A);
    for (let r = 0; r < 3; r++) { fortHp -= st.atk * rnd(0.55, 1) * 0.45; if (fortHp > 0) for (const s of A.ships) s.hp -= fortAtk * rnd(0.5, 1) * 0.45 * (1 - hb(A, 'armor')) / A.ships.length; }
    A.ships = A.ships.filter(s => s.hp > 0); sunk += n0 - A.ships.length;
    if (!A.ships.length) { loss += f.soldiers; continue; }
    const sold = Math.min(A.soldiers, fstat(A).troop), Ap = sold * sMult(nat(f.owner)) * (1 + hb(f, 'board') + heroWar(f));
    let Dsol, Dm;
    if (p.kind === 'cap') { const dn = nat(p.owner); Dsol = garrison(dn); Dm = sMult(dn) * hk; }
    else if (p.owner) { Dsol = p.garrison; Dm = sMult(nat(p.owner)) * hk * (1 + 0.15 * (p.fort || 0)); }
    else { Dsol = p.def; Dm = p.kind === 'tribe' ? 0.8 : 1; }
    const D = Math.max(1, Dsol * Dm * (fortHp > 0 ? 1.3 : 1));
    if (Ap * rnd(0.85, 1.15) > D * rnd(0.85, 1.15)) { win++; loss += f.soldiers - sold + Math.min(sold - 1, Math.round(sold * Math.pow(D / Ap, 1.4) * 0.7)); }
    else loss += f.soldiers - sold + Math.round(sold * 0.7);
  }
  cleanup();
  return { p: win / N, loss: Math.round(loss / N), sunk: sunk / N };
}
function oddsHtml(f, p) {
  if (!f || f.soldiers < 1) return '';
  const o = assaultOdds(f, p), pct = Math.round(o.p * 100);
  const [lab, col] = pct >= 85 ? ['勝算極高', 'var(--ok)'] : pct >= 65 ? ['勝算高', 'var(--ok)'] : pct >= 40 ? ['勢均力敵', '#c98a00'] : pct >= 15 ? ['勝算低', 'var(--acc)'] : ['幾乎必敗', 'var(--acc)'];
  return `<div class="odds" style="--oc:${col}"><div class="row sp"><b>預估成功率 ${pct}%</b><span class="badge" style="background:${col};color:#fff">${lab}</span></div><div class="hp" style="height:8px"><b style="width:${pct}%;background:${col}"></b></div><p class="muted" style="margin:4px 0 0">預估損失士兵約 ${fmt(o.loss)} 人${o.sunk >= 0.5 ? `、船約 ${o.sunk.toFixed(1)} 艘` : ''}（依目前兵力模擬 200 次）。${pct < 50 ? '建議多裝士兵、增派船艦，或派武力高的英雄指揮。' : ''}</p></div>`;
}
/* 佔領難易度：用選取的艦隊（沒選就用最強艦隊）模擬估算 */
const DIFFC = [[75, '容易', '#2e7d4f'], [50, '普通', '#c9a000'], [25, '困難', '#d9772a'], [0, '極難', '#c0392b']];
function diffOf(pct) { return DIFFC.find(d => pct >= d[0]); }
function evalFleet() { const sf = ui.fleet && fleetById(ui.fleet); if (sf && sf.owner === G.player && sf.ships.length) return sf; return G.fleets.filter(f => f.owner === G.player && f.ships.length).sort((a, b) => power(b) - power(a))[0] || null; }
function canTarget(p) { return p.kind !== 'cap' && p.kind !== 'lair' && p.owner !== G.player && (!p.owner || atWar(G.player, p.owner)); }
let CQ = { key: '', map: {} };
function conquestOdds(p) {
  const f = evalFleet(); if (!f || !canTarget(p)) return null;
  const key = `${G.turn}|${f.id}|${f.ships.map(s => s.type + Math.round(s.hp)).join(',')}|${f.soldiers}|${heroesFor('fleet', f.id).map(h => h.id).join(',')}`;
  if (CQ.key !== key) CQ = { key, map: {} };
  const k = `${p.id}|${p.owner || ''}|${Math.round(p.def)}|${p.garrison}|${p.fort || 0}`;
  const full = Math.max(f.soldiers, fstat(f).troop);
  if (CQ.map[k] == null) { const v = full > f.soldiers ? Object.assign(JSON.parse(JSON.stringify(f)), { soldiers: full }) : f; CQ.map[k] = full < 1 ? 0 : Math.round(assaultOdds(v, p, 60).p * 100); }
  return { f, pct: CQ.map[k], full, short: full > f.soldiers };
}
function conquestModal() {
  const f = evalFleet(); if (!f) { modal(`<h2>佔領難易度</h2><p>目前沒有可出征的艦隊。</p><div class="btns"><button data-act="closeModal">關閉</button></div>`); return; }
  const n = me(), from = f.dock != null ? port(f.dock) : null, here = from || { lon: (f.cell % W) / 2 - 180, lat: LAT0 - Math.floor(f.cell / W) / 2 };
  const list = G.ports.filter(p => n.known[p.id] && canTarget(p)).map(p => { const o = conquestOdds(p), inc = portIncome(p, G.player); return { p, pct: o.pct, inc, km: Math.round(degDist(here, p) * 111) }; })
    .sort((a, b) => b.pct - a.pct || a.km - b.km);
  const def = p => p.owner ? `守軍 ${fmt(p.garrison)}` : `防禦 ${fmt(p.def)}`;
  modal(`<h2>佔領難易度一覽</h2><p class="muted">以「${esc(f.name)}」（${f.ships.length} 艘${heroesFor('fleet', f.id).length ? '、含英雄' : ''}）<b>裝滿士兵 ${fmt(Math.max(f.soldiers, fstat(f).troop))} 人</b>模擬估算${f.soldiers < fstat(f).troop ? `；目前船上只有 ${fmt(f.soldiers)} 人，出征前記得回首都裝兵` : ''}。想換艦隊，先在「艦隊」頁選取再打開。只列出已探索、可以進攻的港口（中立港與交戰國殖民地）。</p>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0">${DIFFC.map(d => `<span class="badge" style="background:${d[2]};color:#fff">${d[1]}${d[0] ? ` ≥${d[0]}%` : ''}</span>`).join('')}<button class="alt" data-act="oddsMap" style="margin-left:auto">${ui.oddsMap ? '關閉地圖標示' : '在地圖上標示'}</button></div>
    <div class="cql">${list.map(({ p, pct, inc, km }) => { const d = diffOf(pct); return `<div class="cqi"><span class="cqd" style="background:${d[2]}">${d[1]}<b>${pct}%</b></span><span class="cqn"><b>${esc(p.name)}</b> <small class="muted">${p.owner ? NAT[p.owner].name + '（交戰中）' : { city: '貿易城', tribe: '部落' }[p.kind]}・${'★'.repeat(p.size)}</small><small class="muted">${def(p)}・約 ${fmt(km)} 公里・佔領後每回合 +${inc.gold} 金${inc.res ? `、${RNAME[inc.res]} +${inc.amt}` : ''}</small></span><span class="row"><button class="alt" data-act="cqView" data-id="${p.id}">查看</button>${f.dock !== p.id ? `<button data-act="cqSail" data-id="${p.id}">前往</button>` : ''}</span></div>`; }).join('') || '<p class="muted">目前沒有可進攻的已知港口。</p>'}</div>
    <p class="muted" style="margin-top:8px">成功率是模擬估計，實際戰鬥仍有運氣成分。補充士兵、升級船艦、加派武力高的英雄都能提高勝算。</p><div class="btns"><button data-act="closeModal">關閉</button></div>`);
}
function seaEncounters() {
  const reps = [];
  for (let a = 0; a < G.fleets.length; a++) for (let b = a + 1; b < G.fleets.length; b++) {
    const A = G.fleets[a], B = G.fleets[b];
    if (!A || !B || !A.ships.length || !B.ships.length || !atWar(A.owner, B.owner)) continue;
    if (A.dock != null && A.dock === B.dock) continue; // 港內交戰由進攻處理
    const ai = A.cell % W, bi = B.cell % W, aj = Math.floor(A.cell / W), bj = Math.floor(B.cell / W);
    if (wrapDx(ai, bi) <= 1 && Math.abs(aj - bj) <= 1) {
      const mine = A.owner === G.player || B.owner === G.player;
      const [X, Y] = mine && B.owner === G.player ? [B, A] : [A, B];
      const pir = X.owner === 'pirate' ? X : Y.owner === 'pirate' ? Y : null;
      const tiers = pir ? pir.ships.reduce((t, s) => t + shipDef(s.type, 'pirate').tier, 0) : 0;
      const r = navalBattle(X, Y);
      if (pir && r.winner && r.winner !== pir) { r.rep.push(...pirateLoot(r.winner, tiers)); pir.ships = []; cleanup(); }
      if (mine) reps.push({ title: pir ? `遭遇${pir.name}` : '海上遭遇戰', rep: r.rep, tl: r.tl });
    }
  }
  return reps;
}

/* ================= 電腦 AI ================= */
function aiTurn(n) {
  const D = DIFF[n.diff], warNow = NIDS.some(o => atWar(n.id, o));
  // 1. 人口分配
  n.alloc = { trade: 24, wood: 20, ore: 14, farm: 32, mil: warNow ? 20 : 10 };
  const sc = storeCap(n);
  if (n.delta.food < 0 || n.res.food < n.pop * 0.3) n.alloc.farm += 14;
  if (n.res.wood > sc * 0.85) n.alloc.wood = 6;
  if (n.res.ore > sc * 0.85) n.alloc.ore = 5;
  if (n.res.gold > 1500) for (const r of ['wood', 'ore']) if (n.res[r] < 900) { const k = 300, c = homePrice(n.id, r, false) * k; if (n.res.gold > c + 1000) { n.res.gold -= c; n.res[r] += k; } }
  // 2. 建設
  if (!n.build && Math.random() < D.act) {
    let best = null, bs = 0;
    for (const k of BKEYS) {
      const lv = n.bld[k]; if (lv >= BLD[k].max || (k !== 'city' && lv >= n.bld.city)) continue;
      const cost = buildCost(n, k); if (!canPay(n, cost)) continue;
      let s = 1 + Math.random();
      if (k === 'yard' && lv < 4) s += 4; if (k === 'city') s += 2.5; if (k === 'market') s += 2;
      if (k === 'house' && n.pop > popCap(n) * 0.85) s += 3;
      if (k === 'store' && ['wood', 'ore', 'food'].some(r => n.res[r] > sc * 0.8)) s += 3;
      if (k === 'farm' && n.delta.food < 20) s += 2; if (k === 'foundry' || k === 'barracks') s += warNow ? 2.5 : 0.5;
      if (k === 'fort') s += warNow ? 2 : 0;
      if (s > bs) { bs = s; best = k; }
    }
    if (best) { const c = buildCost(n, best); pay(n, c); n.build = { key: best, turns: n.bld[best] + 1 }; }
  }
  // 3. 造船
  const shipCount = G.fleets.filter(f => f.owner === n.id).reduce((t, f) => t + f.ships.length, 0);
  if (!n.shipQ.length && Math.random() < D.act && shipCount < 4 + G.turn / 8) {
    for (let t = Math.min(5, n.bld.yard); t >= 1; t--) {
      const type = STYPES[t - 1], d = shipDef(type, n.id);
      const reserve = { gold: d.cost.gold + 150, wood: d.cost.wood, ore: d.cost.ore };
      if (canPay(n, reserve)) { pay(n, d.cost); n.shipQ.push({ type, turns: d.turns }); break; }
    }
  }
  // 4. 艦隊
  for (const f of G.fleets.filter(f => f.owner === n.id)) {
    if (f.path.length || !f.ships.length) continue;
    if (Math.random() > D.act + 0.1) continue;
    const here = f.dock != null ? port(f.dock) : null;
    if (f.mission && here && f.mission.target === here.id) { // 抵達目標
      const m = f.mission; f.mission = null;
      if (m.type === 'attack' && (here.owner == null || atWar(n.id, here.owner))) {
        const vsMe = here.owner === G.player, r = assault(f, here);
        if (vsMe) ui.reports.push({ title: `${NAT[n.id].name}進攻${here.name}`, rep: r.rep, tl: r.tl });
      }
      else if (m.type === 'post' && !here.posts.includes(n.id) && n.res.gold >= 250 * here.size) { n.res.gold -= 250 * here.size; here.posts.push(n.id); }
      continue;
    }
    if (!here || here.owner !== n.id) { // 不在自己港口：回首都
      if (!f.mission) { const p = findPath(f.cell, port(n.cap).dock); if (p) { f.path = p; f.mission = { type: 'home', target: n.cap }; } }
      continue;
    }
    if (f.mission && f.mission.type === 'home') f.mission = null;
    // 修理
    const st = fstat(f);
    if (st.hp < st.mhp * 0.7) { const cost = Math.round((st.mhp - st.hp) * 0.5); if (n.res.wood >= cost) { n.res.wood -= cost; for (const s of f.ships) s.hp = shipDef(s.type, n.id).hp; } else continue; }
    // 選擇任務
    const cands = [];
    const myPow = st.troop * sMult(n);
    for (const p of G.ports) {
      if (p.owner === n.id || (p.kind === 'lair' && (p.down || G.turn < 24))) continue;
      const dist = degDist(p, here) + 8;
      if (p.owner == null) {
        const need = p.def * (p.kind === 'tribe' ? 0.8 : 1) * 1.5;
        if (need < myPow && need < garrison(n) * sMult(n) * 0.7 + f.soldiers) cands.push({ p, type: 'attack', need, score: (p.size * 30 + 20) / dist * (n.known[p.id] ? 1.3 : 1) });
        if (p.kind === 'city' && !p.posts.includes(n.id) && n.res.gold > 250 * p.size + 300) cands.push({ p, type: 'post', need: 0, score: p.size * 12 / dist });
      } else if (atWar(n.id, p.owner) && p.kind !== 'cap') {
        const need = p.garrison * sMult(nat(p.owner)) * 1.4;
        if (need < myPow) cands.push({ p, type: 'attack', need, vs: p.owner, score: (p.size * 40 + 40) * (0.5 + D.aggr) / dist });
      } else if (atWar(n.id, p.owner) && p.kind === 'cap' && D.aggr >= 1 && st.atk > 120) {
        cands.push({ p, type: 'attack', need: garrison(nat(p.owner)) * 1.6, vs: p.owner, score: 25 / dist });
      } else if (!atWar(n.id, p.owner) && !p.posts.includes(n.id) && n.res.gold > 250 * p.size + 300) cands.push({ p, type: 'post', need: 0, score: p.size * 8 / dist });
    }
    cands.sort((a, b) => b.score - a.score);
    for (const c of cands.slice(0, 3)) {
      if (here.id !== n.cap && c.need > f.soldiers / 1.0 * sMult(n)) { // 兵力不足先回首都
        const p = findPath(f.cell, port(n.cap).dock); if (p) { f.path = p; f.mission = { type: 'home', target: n.cap }; } break;
      }
      const path = findPath(f.cell, c.p.dock); if (!path) continue;
      if (here.id === n.cap && c.type === 'attack') {
        const want = Math.min(st.troop, Math.ceil(c.need / sMult(n)) + 20) - f.soldiers;
        const avail = Math.floor(garrison(n) * 0.6);
        const load = Math.max(0, Math.min(want, avail)); f.soldiers += load; n.pop -= load;
      }
      const st2 = fstat(f), turns = Math.ceil(pathLen(f.cell, path) / Math.max(1, st2.spd)) + 1;
      if (f.food < turns * st2.cons * 1.2) { const add = Math.min(st2.cargo - f.food, n.res.food * 0.5); f.food += add; n.res.food -= add; }
      if (f.food < turns * st2.cons) continue;
      f.path = path; f.mission = { type: c.type, target: c.p.id, vs: c.vs };
      break;
    }
  }
  aiHeroes(n);
  // 5. 外交
  const P = G.player;
  aiAttitude(n, D);

  if (D.aggr > 0 && Math.random() < 0.008 * D.aggr) { // AI 之間偶有戰爭
    const o = NIDS.filter(x => x !== n.id && x !== P && !atWar(n.id, x));
    const t = o[Math.floor(Math.random() * o.length)];
    if (t && strength(n.id) > strength(t) * 1.2) { G.rel[relKey(n.id, t)] = 'war'; log(`📰 ${NAT[n.id].name}向${NAT[t].name}宣戰`); }
  }
  for (const o of NIDS) if (o !== P && o !== n.id && atWar(n.id, o) && Math.random() < 0.04) { G.rel[relKey(n.id, o)] = 'peace'; log(`📰 ${NAT[n.id].name}與${NAT[o].name}停戰`); }
}
/* 對我國的態度（−100 敵視 ～ 100 友好）：決定主動宣戰或求和 */
const ATT_BASE = { easy: 30, normal: 12, hard: -5 };
function attOf(id) { G.att = G.att || {}; if (G.att[id] == null) G.att[id] = ATT_BASE[G.diff] ?? 12; return G.att[id]; }
function attLabel(a) { return a >= 50 ? ['友好', '#2e7d4f'] : a >= 15 ? ['和睦', '#5a9a62'] : a > -15 ? ['中立', '#8a7a5a'] : a > -45 ? ['冷淡', '#c0792a'] : ['敵視', '#c0392b']; }
function aiAttitude(n, D) {
  const P = G.player, id = n.id, war = atWar(id, P), sR = strength(id) / Math.max(1, strength(P));
  let a = attOf(id), why = null;
  a += ((ATT_BASE[G.diff] ?? 12) - a) * 0.02; // 慢慢回到本性
  a += 0.6 * G.ports.filter(p => p.owner === id && p.posts.includes(P)).length; // 我在對方港口設貿易站：互利
  a -= 0.12 * Math.max(0, G.ports.filter(p => p.owner === P && p.kind !== 'cap').length - 2); // 殖民地太多：遭忌
  if (NIDS.some(o => o !== P && o !== id && atWar(o, P) && atWar(o, id))) a += 0.8; // 共同敵人
  if (!war && sR > 1.2) a -= 0.8 * Math.max(0.3, D.aggr); // 自認更強：野心
  if (war) a += 1.2 + (sR < 0.8 ? 2 : 0); // 戰爭疲乏
  if (!war && Math.random() < 0.045) { // 外交事件
    const ev = Math.random() < 0.6 ? [[-rnd(14, 28), '邊境船隻爆發衝突'], [-rnd(10, 22), '雙方商人爭奪貿易權'], [-rnd(15, 30), '傳言我國支持對方的叛亂'], [-rnd(12, 24), '我國商船被指控走私']] : [[rnd(8, 15), '兩國王室聯姻'], [rnd(6, 12), '我國救援了對方的遇難船隻'], [rnd(6, 12), '雙方簽訂通商條約']];
    const [d, t] = ev[Math.floor(Math.random() * ev.length)]; a += d; why = `${t}（${NAT[id].name}態度 ${d > 0 ? '+' : ''}${Math.round(d)}）`; log(`📜 ${why}`);
  }
  a = Math.max(-100, Math.min(100, a)); G.att[id] = a;
  const ag = Math.max(0.35, D.aggr);
  if (!war && G.turn > 12 && a < -25 && Math.random() < (-a - 25) / 260 * ag * Math.min(2, Math.max(0.4, sR))) {
    G.rel[relKey(id, P)] = 'war'; G.warStart = G.warStart || {}; G.warStart[relKey(id, P)] = G.turn; G.att[id] = Math.min(a, -55);
    log(`⚔ ${NAT[id].name}向我國宣戰！`); ui.reports.push({ title: '宣戰！', rep: [`${NAT[id].name}向${NAT[P].name}宣戰了！`, why ? `導火線：${why}` : `對方對我國的態度已經${attLabel(a)[0]}很久了。`, '注意保護殖民地與航線。可在「外交」頁提議停戰，或送禮改善關係。'] });
  } else if (war) {
    G.warStart = G.warStart || {}; if (G.warStart[relKey(id, P)] == null) G.warStart[relKey(id, P)] = G.turn;
    const dur = G.turn - G.warStart[relKey(id, P)];
    if (dur >= 5 && (a > -20 || sR < 0.6) && Math.random() < 0.2) {
      const gold = sR < 0.75 ? Math.round(150 + 250 * (1 - sR)) : sR > 1.4 ? -Math.round(150 + 120 * Math.min(2, sR - 1)) : 0;
      ui.offers.push({ id, gold });
    }
  }
}

function endTurn() {
  if (ui.anim) return;
  ui.reports = ui.reports || []; ui.offers = [];
  for (const id of NIDS) if (nat(id).ai) aiTurn(nat(id));
  pirateTurn(); cleanup();
  moveFleets();
  const sea = seaEncounters();
  for (const r of sea) ui.reports.push(r);
  for (const id of NIDS) economy(nat(id));
  for (const p of G.ports) { if (!p.owner && p.def < p.maxDef) p.def = Math.min(p.maxDef, p.def + p.maxDef * 0.05); }
  cleanup(); discover(); randomEvents();
  for (const p of G.ports) if (p.sat) for (const g in p.sat) { p.sat[g] *= 0.85; if (Math.abs(p.sat[g]) < 1) delete p.sat[g]; }
  G.traded = {};
  G.turn++; dcount('turns'); checkDaily(false); cloudAuto();
  if (ui.fleet && !fleetById(ui.fleet)) ui.fleet = null;
  questCheck(); save();
  ui.anim = { t0: performance.now() };
  requestAnimationFrame(animStep);
}
function animStep(now) {
  const t = Math.min(1, (now - ui.anim.t0) / 700);
  ui.anim.t = t; draw();
  if (t < 1) requestAnimationFrame(animStep);
  else { ui.anim = null; draw(); render(); showQueued(); }
}
function showQueued() {
  if (ui.reports && ui.reports.length) { const r = ui.reports.shift();
    if (r.choice === 'pirate') { if (!fleetById(r.fid)) return showQueued(); modal(`<h2>${esc(r.title)}</h2>${r.rep.map(l => `<p>${esc(l)}</p>`).join('')}<div class="btns"><button data-act="pirPay" data-id="${r.fid}" data-toll="${r.toll}" ${me().res.gold < r.toll ? 'disabled' : ''}>付 ${fmt(r.toll)} 金放行</button><button class="red" data-act="pirFight" data-id="${r.fid}">開砲迎戰</button></div>`); return; }
    if (r.tl) { battleModal(r.title, r.rep, r.tl); return; }
    modal(`<h2>${esc(r.title)}</h2>${r.rep.map(l => `<p>${esc(l)}</p>`).join('')}<div class="btns"><button data-act="closeModal">繼續</button></div>`); return; }
  if (ui.offers && ui.offers.length) { let o = ui.offers.shift(); if (typeof o === 'string') o = { id: o, gold: 0 }; const id = o.id, g = o.gold;
    const txt = g > 0 ? `對方戰況不利，願意支付賠款 <b>${fmt(g)} 金</b> 換取停戰。` : g < 0 ? `對方自認佔上風，要求我國支付 <b>${fmt(-g)} 金</b> 才肯停戰。` : '雙方都打累了，對方希望停戰。';
    modal(`<h2>${NAT[id].name}提議停戰</h2><div class="row">${portrait(id, 'm', 64)}<p>${txt}</p></div><div class="btns"><button data-act="acceptPeace" data-id="${id}|${g}" ${g < 0 && me().res.gold < -g ? 'disabled' : ''}>接受${g < 0 ? `（付 ${fmt(-g)} 金）` : g > 0 ? `（收 ${fmt(g)} 金）` : ''}</button><button class="alt" data-act="rejectPeace" data-id="${id}">拒絕</button></div>`); }
}


/* ================= 隨機事件 ================= */
const PIRATE = { id: 'pirate', bld: { barracks: 2, foundry: 1 }, res: { gold: 0 } };
NAT.pirate = { name: '海盜', short: '盜', color: '#2b2b2b', bonus: {} };
function wpick(arr) { const tot = arr.reduce((t, a) => t + a[1], 0); let r = Math.random() * tot; for (const a of arr) if ((r -= a[1]) < 0) return a[0]; return arr[0][0]; }
function randomEvents() {
  const n = me(); if (G.turn < 3 || Math.random() > 0.22) return;
  const sea = G.fleets.filter(f => f.owner === G.player && f.dock == null && f.ships.length);
  const docked = G.fleets.filter(f => f.owner === G.player && f.dock != null);
  const cols = G.ports.filter(p => p.owner === G.player && p.kind !== 'cap');
  const opts = [['harvest', 2], ['plague', 1], ['merchant', 2]];
  if (sea.length) opts.push(['storm', 3], ['pirate', 3], ['wind', 2], ['rumor', 2]);
  if (docked.length) opts.push(['shipwright', 1]);
  if (cols.length) opts.push(['revolt', 1], ['gift', 1]);
  const e = wpick(opts), f = sea[Math.floor(Math.random() * sea.length)], R = t => ui.reports.push(t);
  switch (e) {
    case 'storm': {
      for (const s of f.ships) s.hp = Math.max(1, s.hp - shipDef(s.type, f.owner).hp * rnd(0.1, 0.3));
      let lost = 0; if (f.goods) for (const g of GK) { const k = Math.floor((f.goods[g] || 0) * 0.2); f.goods[g] -= k; lost += k; }
      R({ title: '暴風雨', rep: [`${f.name}遭遇猛烈暴風雨，船身受損。`, lost ? `有 ${lost} 箱貨物被浪捲走。` : '所幸貨物無損。', '記得回到自己的港口修理。'] });
      log(`🌊 ${f.name}遭遇暴風雨`); break;
    }
    case 'pirate': {
      const toll = Math.max(100, Math.round(n.res.gold * 0.15));
      R({ title: '海盜攔路', rep: [`一支海盜船隊包圍了${f.name}，要求交出 ${fmt(toll)} 金才肯放行。`], choice: 'pirate', fid: f.id, toll }); break;
    }
    case 'wind': f.wind = 1; R({ title: '順風', rep: [`${f.name}遇上強勁順風，下回合航速提高 60%。`] }); break;
    case 'rumor': {
      const [x, y] = cxy(f.cell), pos = { lon: x - 180, lat: LAT0 - y };
      const unk = G.ports.filter(p => !n.known[p.id]).sort((a, b) => degDist(a, pos) - degDist(b, pos)).slice(0, 2);
      if (!unk.length) return; unk.forEach(p => n.known[p.id] = 1);
      R({ title: '水手的傳聞', rep: [`${f.name}的水手從漁民口中打聽到新港口：${unk.map(p => p.name).join('、')}。`, '已標記在地圖上。'] }); break;
    }
    case 'harvest': { const k = Math.round(storeCap(n) * 0.15); n.res.food += k; R({ title: '大豐收', rep: [`今年風調雨順，糧倉增加 ${fmt(k)} 食物。`] }); break; }
    case 'plague': { const k = Math.round(n.pop * 0.06); n.pop -= k; R({ title: '疫病流行', rep: [`${port(n.cap).name}爆發疫病，人口減少 ${fmt(k)}。`] }); break; }
    case 'merchant': { const k = Math.round(rnd(150, 400) * (1 + G.turn / 60)); n.res.gold += k; R({ title: '外國商人來訪', rep: [`一群外國商人在首都投資設點，帶來 ${fmt(k)} 金。`] }); break; }
    case 'shipwright': { const fl = docked[0]; for (const s of fl.ships) s.hp = shipDef(s.type, fl.owner).hp; if (n.shipQ.length) n.shipQ[0].turns = Math.max(1, n.shipQ[0].turns - 1); R({ title: '巧手船匠', rep: [`一位老船匠路過${port(fl.dock).name}，免費修好了${fl.name}。`, n.shipQ.length ? '造船進度也加快了 1 回合。' : ''].filter(Boolean) }); break; }
    case 'revolt': {
      const p = cols[Math.floor(Math.random() * cols.length)], k = Math.ceil(p.garrison * 0.4); p.garrison -= k;
      if (p.garrison < 5) { p.owner = null; p.garrison = 0; p.def = p.maxDef * 0.5; R({ title: '殖民地叛亂', rep: [`${p.name}爆發叛亂，駐軍被驅逐，殖民地失守！`, '多留一些駐軍可以避免叛亂。'] }); log(`🔥 ${p.name}叛亂失守`); }
      else R({ title: '殖民地騷動', rep: [`${p.name}發生騷動，駐軍損失 ${k} 人，仍控制住局面。`] });
      break;
    }
    case 'gift': { const p = cols[Math.floor(Math.random() * cols.length)], inc = portIncome(p, G.player); n.res.gold += inc.gold * 2; R({ title: '殖民地上貢', rep: [`${p.name}今年收成極佳，額外上繳 ${fmt(inc.gold * 2)} 金。`] }); break; }
  }
}
function pirateFight(f) {
  const maxT = Math.max(...f.ships.map(s => shipDef(s.type, f.owner).tier));
  const pf = { id: -1, owner: 'pirate', name: '海盜船隊', ships: [], soldiers: 0, food: 0, goods: {}, path: [] };
  const cnt = Math.max(1, Math.min(5, f.ships.length + Math.round(rnd(-1, 0.6))));
  for (let i = 0; i < cnt; i++) { const t = STYPES[Math.max(0, Math.min(3, maxT - 1 - Math.round(Math.random())))]; pf.ships.push({ type: t, hp: SHIPS[t].hp }); }
  pf.soldiers = Math.round(fstat(pf).troop * rnd(0.4, 0.8) + 15);
  const tiers = pf.ships.reduce((t, s) => t + SHIPS[s.type].tier, 0), r = navalBattle(f, pf);
  if (r.winner === f) { r.rep.push('擊退海盜！', ...pirateLoot(f, tiers)); log('🏴‍☠️ 擊退攔路海盜'); }
  else r.rep.push('沒能擊退海盜，船隊損失慘重。');
  return r;
}

/* ================= 新手任務 ================= */
const colonies = () => G.ports.filter(p => p.owner === G.player && p.kind !== 'cap').length;
const QUESTS = [
  ['調整人口分配', '在「本國」拖動任一人口分配滑桿', () => G.st.alloc, { gold: 100 }],
  ['升級建築', '在「本國」開始升級任一建築', () => G.st.build, { wood: 150, gold: 50 }],
  ['裝載士兵', '在首都的「艦隊」頁為艦隊裝載士兵', () => G.st.load, { food: 150 }],
  ['揚帆出航', '派艦隊抵達任一中立港口', () => G.st.arrive, { gold: 200 }],
  ['第一筆買賣', '在港口買或賣一次商品', () => G.st.trade, { gold: 200 }],
  ['建立貿易站', '在中立港口建立貿易站', () => G.ports.some(p => p.posts.includes(G.player)), { gold: 300 }],
  ['新船下水', '在造船廠建造一艘船並等它下水', () => G.st.ship, { wood: 300 }],
  ['第一個殖民地', '佔領任一中立港口或部落', () => colonies() >= 1, { wood: 300, ore: 200 }],
  ['擴建造船廠', '把造船廠升到 Lv2', () => me().bld.yard >= 2, { gold: 300 }],
  ['海上帝國', '擁有 3 個殖民地', () => colonies() >= 3, { gold: 800 }],
];
const rwText = rw => Object.keys(rw).map(r => `${RNAME[r]} ${rw[r]}`).join('、');
function questList() {
  const q = G.q || 0;
  modal(`<h2>新手任務一覽</h2><p class="muted">已完成 ${Math.min(q, QUESTS.length)}／${QUESTS.length}，依序完成可領取獎勵。</p>` + QUESTS.map(([t, d, , rw], i) => `<div class="card" style="${i === q ? 'border:2px solid var(--acc)' : i < q ? 'opacity:.6' : ''}"><div class="row sp"><b>${i < q ? '✓ ' : ''}${i + 1}. ${t}</b><span class="badge">${i < q ? '已完成' : i === q ? '進行中' : '未開始'}</span></div><div class="muted">${d}</div><div style="color:var(--ok);font-size:13px;font-weight:700">獎勵：${rwText(rw)}</div></div>`).join('') + `<div class="btns"><button data-act="closeModal">關閉</button></div>`);
}
function questCheck() {
  if (!G) return; G.st = G.st || {}; G.q = G.q || 0;
  while (G.q < QUESTS.length && QUESTS[G.q][2]()) {
    const [t, , , rw] = QUESTS[G.q], n = me();
    for (const r in rw) n.res[r] += rw[r];
    log(`🎯 完成任務「${t}」，獲得 ${rwText(rw)}`); toast(`任務完成：${t}！獲得 ${rwText(rw)}`);
    G.q++;
  }
  const el = $('quest');
  if (G.q >= QUESTS.length) { el.classList.add('hide'); return; }
  const [t, d, , rw] = QUESTS[G.q];
  el.innerHTML = `<small>新手任務 ${G.q + 1}／${QUESTS.length}</small><b>${t}</b><span>${d}</span><em>獎勵：${rwText(rw)}</em><small style="color:var(--mute);font-weight:400">點這裡查看全部任務</small>`;
  el.classList.remove('hide');
}

/* ================= 圖片與海戰動畫 ================= */
const IMG = {};
const ldImg = src => { if (!IMG[src]) { const im = new Image(); im.onload = () => { if (G) draw(); }; im.src = src; IMG[src] = im; } return IMG[src]; };
for (const t of ['sloop', 'caravel', 'carrack', 'galleon']) ldImg(shipSrc(t));
for (const k of ['cap', 'town', 'native', 'lair']) ldImg(`img/icon_${k}.webp`);
const okImg = im => im && im.complete && im.naturalWidth ? im : null;
function shipImg(type, nid) { return okImg(ldImg(shipSrc(type, nid))) || okImg(IMG[shipSrc('caravel')]); }
const reduceMotion = () => window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
function drawFort(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.fillStyle = '#b9a98a'; c.strokeStyle = '#3a2c1c'; c.lineWidth = 2;
  c.beginPath(); c.rect(-s * 0.9, -s * 0.5, s * 1.8, s * 0.9); c.fill(); c.stroke();
  for (const tx of [-s * 0.9, s * 0.45]) { c.beginPath(); c.rect(tx, -s * 1.1, s * 0.45, s * 1.5); c.fill(); c.stroke(); for (let k = 0; k < 3; k++) { c.fillRect(tx + k * s * 0.17, -s * 1.22, s * 0.11, s * 0.13); } }
  c.fillStyle = '#5a4630'; c.beginPath(); c.arc(0, s * 0.4, s * 0.25, Math.PI, 0); c.fill();
  c.strokeStyle = '#3a2c1c'; c.beginPath(); c.moveTo(s * 0.67, -s * 1.2); c.lineTo(s * 0.67, -s * 1.9); c.stroke();
  c.fillStyle = col; c.fillRect(s * 0.67, -s * 1.9, s * 0.5, s * 0.32); c.restore();
}
/* ---- JoJo 風格特寫與白刃戰 ---- */
function drawCutIn(c, W, H, u, im, name, txt, col) {
  const e = Math.min(1, u / 0.18), out = u > 0.9 ? (u - 0.9) / 0.1 : 0;
  c.save(); c.fillStyle = '#1a0f24'; c.fillRect(0, 0, W, H);
  // 放射速度線
  const cx = W * 0.3, cy = H * 0.55; c.strokeStyle = 'rgba(255,255,255,.22)';
  for (let k = 0; k < 64; k++) { const a = k / 64 * Math.PI * 2 + u * 0.6, r0 = 40 + (k * 37 % 50); c.lineWidth = 1 + (k % 3); c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * W, cy + Math.sin(a) * W); c.stroke(); }
  // 斜切色塊＋網點
  c.fillStyle = col; c.globalAlpha = 0.85; c.beginPath(); c.moveTo(W * 0.42, 0); c.lineTo(W, 0); c.lineTo(W, H); c.lineTo(W * 0.3, H); c.closePath(); c.fill(); c.globalAlpha = 1;
  c.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 6; y < H; y += 9) for (let x = W * 0.3 + ((y / 9) % 2) * 4.5; x < W; x += 9) { const r = 1 + 2.2 * ((x - W * 0.3) / (W * 0.7)); c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  c.strokeStyle = '#111'; c.lineWidth = 6; c.beginPath(); c.moveTo(W * 0.42, 0); c.lineTo(W * 0.3, H); c.stroke();
  // 人物滑入
  if (im.complete && im.naturalWidth) { const h = H * 1.25, w = h * im.naturalWidth / im.naturalHeight, x = -w + (W * 0.05 + w) * (1 - Math.pow(1 - e, 3)) - out * W * 0.5, sh = u > 0.18 && u < 0.85 ? Math.sin(u * 140) * 2 : 0;
    c.save(); c.shadowColor = 'rgba(255,255,255,.9)'; c.shadowBlur = 14; c.drawImage(im, x + sh, H * 0.06, w, h); c.restore(); }
  // 轟轟轟
  c.font = `900 ${Math.round(H * 0.17)}px "Noto Serif TC",serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let k = 0; k < 4; k++) { const p = (u * 3 + k * 0.27) % 1, x = W * (0.56 + k * 0.11), y = H * (0.82 - p * 0.55) + Math.sin(k * 2) * 8, sc = 0.7 + p * 0.5;
    c.save(); c.translate(x, y); c.scale(sc, sc); c.rotate(-0.15 + k * 0.08); c.globalAlpha = Math.min(1, e * 2) * (1 - p * 0.6); c.lineWidth = 6; c.strokeStyle = '#1a0f24'; c.strokeText('轟', 0, 0); c.fillStyle = '#b061e6'; c.fillText('轟', 0, 0); c.restore(); }
  // 大喊
  if (u > 0.15) { const p = Math.min(1, (u - 0.15) / 0.12), sc = 1.6 - 0.6 * p, sh = Math.sin(u * 120) * 3;
    c.save(); c.translate(W * 0.67 + sh, H * 0.36); c.rotate(-0.1); c.scale(sc, sc); c.globalAlpha = p * (1 - out);
    const fs = Math.min(W * 0.075, H * 0.22); c.font = `900 ${fs}px "Noto Serif TC",serif`;
    c.lineJoin = 'round'; c.lineWidth = 12; c.strokeStyle = '#111'; c.strokeText(txt, 0, 0); c.lineWidth = 5; c.strokeStyle = '#fff'; c.strokeText(txt, 0, 0);
    const g = c.createLinearGradient(0, -fs / 2, 0, fs / 2); g.addColorStop(0, '#fff36b'); g.addColorStop(1, '#ff6a2a'); c.fillStyle = g; c.fillText(txt, 0, 0); c.restore(); }
  // 名牌
  c.save(); c.globalAlpha = Math.min(1, e * 2) * (1 - out); c.translate(W * 0.06, H - 30); c.rotate(-0.04); c.fillStyle = '#111'; c.fillRect(0, -16, Math.min(W * 0.5, 30 + name.length * 18), 32);
  c.fillStyle = '#fff'; c.font = '900 18px "Noto Serif TC",serif'; c.textAlign = 'left'; c.fillText(name, 14, 1); c.restore();
  if (u < 0.08) { c.fillStyle = `rgba(255,255,255,${1 - u / 0.08})`; c.fillRect(0, 0, W, H); }
  c.restore();
}
function drawTroop(c, x, y, s, col, kind, t, face, dead, seed, skin) {
  c.save(); c.translate(x, y); c.scale(face * s, s);
  if (dead) { c.globalAlpha = 0.45; c.rotate(-1.4); c.translate(6, 8); }
  const bob = dead ? 0 : Math.sin(t / 120 + seed) * 1.2;
  c.lineWidth = 1.4; c.strokeStyle = '#2a1a10'; c.lineJoin = 'round';
  c.fillStyle = '#4a3424'; c.fillRect(-5, -8, 4, 9); c.fillRect(1, -8, 4, 9); // 腿
  c.fillStyle = col; c.beginPath(); c.roundRect ? c.roundRect(-7, -22 + bob, 14, 15, 3) : c.rect(-7, -22 + bob, 14, 15); c.fill(); c.stroke(); // 身體
  c.fillStyle = skin; c.beginPath(); c.arc(0, -30 + bob, 8, 0, 7); c.fill(); c.stroke(); // 頭
  c.fillStyle = '#2a1a10'; c.fillRect(2, -32 + bob, 2, 3);
  c.fillStyle = col; c.beginPath(); c.moveTo(-10, -33 + bob); c.lineTo(10, -33 + bob); c.lineTo(5, -40 + bob); c.lineTo(-5, -40 + bob); c.closePath(); c.fill(); c.stroke(); // 帽子
  if (!dead) {
    if (kind === 'gun') { // 火槍：瞄準、開火、冒煙
      const cyc = ((t / 900 + seed * 0.37) % 1);
      c.strokeStyle = '#3a2a1a'; c.lineWidth = 3; c.beginPath(); c.moveTo(-2, -18 + bob); c.lineTo(20, -20 + bob); c.stroke();
      if (cyc < 0.1) { c.fillStyle = '#ffd24a'; c.beginPath(); c.moveTo(20, -20); c.lineTo(32, -25); c.lineTo(28, -20); c.lineTo(33, -15); c.closePath(); c.fill(); }
      if (cyc < 0.45) { c.fillStyle = `rgba(220,220,220,${0.6 - cyc})`; c.beginPath(); c.arc(24 + cyc * 30, -24 - cyc * 18, 4 + cyc * 14, 0, 7); c.fill(); }
    } else { // 刀劍：揮砍
      const cyc = ((t / 520 + seed * 0.29) % 1), a = cyc < 0.35 ? -2.2 + cyc / 0.35 * 2.8 : 0.6 - (cyc - 0.35) / 0.65 * 2.8;
      c.save(); c.translate(4, -18 + bob); c.rotate(a); c.strokeStyle = '#d8dde2'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(22, 0); c.stroke(); c.strokeStyle = '#8a6a2a'; c.lineWidth = 4; c.beginPath(); c.moveTo(-2, 0); c.lineTo(4, 0); c.stroke(); c.restore();
      if (cyc > 0.2 && cyc < 0.38) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; c.beginPath(); c.arc(4, -18 + bob, 24, -2, 0.6); c.stroke(); }
    }
  }
  c.restore();
}
function drawMelee(c, W, H, kind, u, tl, win, hImg, t) {
  // 背景：甲板或沙灘
  if (kind === 'board') { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fd3e6'); g.addColorStop(0.32, '#2a8bab'); g.addColorStop(0.33, '#8a5a32'); g.addColorStop(1, '#5e3b1e'); c.fillStyle = g; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(40,20,10,.45)'; c.lineWidth = 1.5; for (let y = 90; y < H; y += 18) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } c.fillStyle = '#6b4424'; c.fillRect(0, 72, W, 10); for (let x = 10; x < W; x += 36) c.fillRect(x, 58, 6, 18); }
  else { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#9fd3e6'); g.addColorStop(0.3, '#cfeaf2'); g.addColorStop(0.31, '#e8d29a'); g.addColorStop(1, '#c9a964'); c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (!tl.B.tribe) { c.fillStyle = '#b9a98a'; c.strokeStyle = '#3a2c1c'; c.lineWidth = 2; c.fillRect(W - 90, 28, 90, 52); c.strokeRect(W - 90, 28, 90, 52); for (let x = W - 90; x < W; x += 18) c.fillRect(x, 18, 10, 12); } }
  const shake = u > 0.25 && u < 0.6 ? Math.sin(t / 25) * 1.5 : 0;
  const skinA = '#f3d2b0', skinB = tl.B.tribe ? '#c08a5a' : '#f3d2b0', colB = tl.B.pirate || !tl.B.nid ? (tl.B.tribe ? '#8a6a3a' : '#2b2b2b') : tl.B.color, colA = tl.A.color;
  const n = S => Math.max(3, Math.min(8, Math.round((S.sol || 60) / 25)));
  const nA = n(tl.A), nB = n(tl.B), lossA = win === 'A' ? 0.2 : 0.6, lossB = win === 'B' ? 0.2 : 0.6;
  const adv = Math.min(1, u / 0.25), push = u > 0.6 ? (u - 0.6) / 0.4 : 0;
  const row = (key, cnt, col, skin, loss) => { const L = key === 'A', face = L ? 1 : -1, dir = (win === key ? 1 : -0.6) * push;
    for (let i = 0; i < cnt; i++) { const front = i % 2 === 0, gx = front ? 0.36 : 0.18, col0 = Math.floor(i / 2);
      let x = (L ? W * (gx - 0.18 + adv * 0.14 + dir * 0.08) : W * (1 - gx + 0.18 - adv * 0.14 - dir * 0.08)) + (L ? -1 : 1) * col0 * 10;
      const y = 120 + col0 * 26 + (front ? 8 : 0), dead = u > 0.3 + (i / cnt) * 0.5 && i / cnt < loss;
      drawTroop(c, x + shake, y, 1.15, col, front ? 'sword' : 'gun', t, face, dead, i + (L ? 0 : 5), skin); } };
  row('A', nA, colA, skinA, lossA); row('B', nB, colB, skinB, lossB);
  // 子彈
  c.strokeStyle = 'rgba(255,230,120,.9)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { const p = ((t / 380 + k * 0.33) % 1), y = 100 + k * 26; if (p < 0.5) { const x = W * (0.25 + p * 1.0); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 14, y); c.stroke(); } else { const x = W * (0.75 - (p - 0.5) * 1.0); c.beginPath(); c.moveTo(x, y + 8); c.lineTo(x - 14, y + 8); c.stroke(); } }
  // 英雄：前排大頭像，衝刺揮砍
  for (const key of ['A', 'B']) hImg[key].forEach((im, i) => { if (!im.complete || !im.naturalWidth) return; const L = key === 'A', lunge = Math.max(0, Math.sin(t / 300 + i * 1.7)) * 18, h = 92 - i * 10, w = h * im.naturalWidth / im.naturalHeight;
    const x = L ? W * (0.24 + adv * 0.1) + lunge - i * 36 : W * (0.76 - adv * 0.1) - lunge + i * 36, y = 200 - i * 6;
    c.save(); c.translate(x, y); if (!L) c.scale(-1, 1); c.drawImage(im, -w / 2, -h, w, h); c.restore();
    if (lunge > 14) { c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 4; c.beginPath(); c.arc(x + (L ? 30 : -30), y - h * 0.55, 30, L ? -1.2 : Math.PI - 0.6, L ? 0.6 : Math.PI + 1.2); c.stroke(); c.fillStyle = '#fff36b'; for (let k = 0; k < 4; k++) { const a = k * 1.6 + t / 90; c.beginPath(); c.arc(x + (L ? 40 : -40) + Math.cos(a) * 14, y - h * 0.55 + Math.sin(a) * 14, 2.5, 0, 7); c.fill(); } } });
  // 交鋒火花
  if (u > 0.2 && u < 0.75) { c.fillStyle = 'rgba(255,240,170,.9)'; for (let k = 0; k < 6; k++) { const a = t / 60 + k, r = 6 + (k * 7 + t / 20) % 16; c.beginPath(); c.arc(W / 2 + Math.cos(a) * r, 140 + Math.sin(a * 1.3) * 30, 2.2, 0, 7); c.fill(); } }
}
function battleModal(title, rep, tl, after) {
  const meSide = tl.A.name === NAT[G.player].name ? 'A' : 'B';
  const resText = !tl.win ? '兩敗俱傷' : tl.win === meSide ? '勝利！' : '敗北…';
  const box = `<h2>${esc(title)}</h2><canvas id="bcv" style="width:100%;height:240px;border-radius:12px;display:block;background:#1d7391"></canvas>
    <div id="brep" class="hide"><h3 style="margin-top:10px">${resText}</h3>${rep.map(l => `<p>${esc(l)}</p>`).join('')}</div>
    <div class="btns"><button class="alt" id="bskip" data-act="bskip">略過動畫</button><button id="bdone" class="hide" data-act="closeModal">繼續</button></div>`;
  modal(box);
  const finish = () => { $('brep').classList.remove('hide'); $('bskip').classList.add('hide'); $('bdone').classList.remove('hide'); ui.battle = null; if (after) after(); };
  if (reduceMotion()) { finish(); return; }
  const cvs = $('bcv'), W0 = cvs.clientWidth, H0 = 240, r = Math.min(2, devicePixelRatio || 1);
  cvs.width = W0 * r; cvs.height = H0 * r; const c = cvs.getContext('2d'); c.scale(r, r);
  const STEP = 520, MEL = 2600, steps = tl.steps, phases = [tl.board && 'board', tl.land && 'land'].filter(Boolean), extra = phases.length * MEL, CUT = 1500, total = CUT + steps.length * STEP + extra + 900;
  MUS.play('battle');
  const pic = src => { const im = new Image(); im.src = src; return im; };
  const mySide = tl[meSide], myHero = mySide.heroes && mySide.heroes[0];
  const cutImg = pic(myHero ? `img/hero_${myHero}.webp` : `img/${G.player}_${G.gender === 'f' ? 'f' : 'm'}.webp`), cutName = myHero ? HD[myHero].name : G.cname || '船長';
  const hImg = { A: (tl.A.heroes || []).slice(0, 2).map(id => pic(`img/hero_${id}.webp`)), B: (tl.B.heroes || []).slice(0, 2).map(id => pic(`img/hero_${id}.webp`)) };
  const cutTxt = meSide === 'A' ? '進攻！！！！' : '迎擊！！！！';
  const t0 = performance.now(); ui.battle = { stop: false, finish };
  const pos = (sideKey, i, n) => { const left = sideKey === 'A'; const span = Math.min(W0 * 0.38, 70 * n); const x0 = left ? 30 : W0 - 30 - span; return [x0 + (n === 1 ? span / 2 : i * span / Math.max(1, n - 1)), 150 + (i % 2) * 22]; };
  const sz = Math.min(92, W0 / 6.5);
  const smoke = [];
  function frame(now) {
    if (!ui.battle || ui.battle.stop) return;
    const t1 = now - t0;
    if (t1 < CUT) { drawCutIn(c, W0, H0, t1 / CUT, cutImg, cutName, cutTxt, NAT[G.player].color); requestAnimationFrame(frame); return; }
    const t = t1 - CUT, si = Math.min(steps.length - 1, Math.floor(t / STEP)), st = steps[si], u = (t % STEP) / STEP;
    const inShots = t < steps.length * STEP;
    // 背景
    const g = c.createLinearGradient(0, 0, 0, H0); g.addColorStop(0, '#9fd3e6'); g.addColorStop(0.45, '#cfeaf2'); g.addColorStop(0.46, '#2a8bab'); g.addColorStop(1, '#155a72');
    c.fillStyle = g; c.fillRect(0, 0, W0, H0);
    c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 1.5;
    for (let k = 0; k < 7; k++) { const y = 120 + k * 18, off = (t / 30 + k * 40) % 60; c.beginPath(); for (let x = -60 + off; x < W0; x += 60) { c.moveTo(x, y); c.quadraticCurveTo(x + 15, y - 5, x + 30, y); } c.stroke(); }
    // 進度：插值血量
    const k2 = inShots ? Math.min(1, u * 1.6) : 1;
    // 依照紀錄：steps 中 a 是開火方血量、b 是受擊方血量；換算成 A/B
    const toAB = s => s ? (s.f === 'A' ? { A: s.a, B: s.b } : { A: s.b, B: s.a }) : { A: tl.A.hp0, B: tl.B.hp0 };
    const pAB = si > 0 ? toAB(steps[si - 1]) : { A: tl.A.hp0, B: tl.B.hp0 }, cAB = toAB(st);
    const vA = pAB.A + (cAB.A - pAB.A) * k2, vB = pAB.B + (cAB.B - pAB.B) * k2;
    // 艦船
    const boardT = inShots ? 0 : Math.min(1, (t - steps.length * STEP) / 700);
    const drawSide = (S, key, hp) => {
      if (S.fort) { drawFort(c, W0 - 80, 130, 46, S.color); return; }
      const n = Math.max(1, S.ships.length), alive = Math.max(0, Math.ceil(n * hp / S.max - 0.001));
      S.ships.forEach((type, i) => {
        let [x, y] = pos(key, i, n); y += Math.sin(t / 400 + i) * 3;
        if (tl.board) x += (key === 'A' ? 1 : -1) * boardT * W0 * 0.12;
        const sunk = i >= alive; const im = shipImg(type, S.nid);
        c.save(); c.translate(x, y + (sunk ? 30 : 0)); c.globalAlpha = sunk ? 0.25 : 1; if (key === 'B') c.scale(-1, 1);
        if (im) { const w = sz, h = w * im.naturalHeight / im.naturalWidth; c.drawImage(im, -w / 2, -h + 14, w, h); }
        else { c.fillStyle = '#5b3a1e'; c.fillRect(-20, -6, 40, 12); }
        c.restore();
        c.fillStyle = S.color; c.fillRect(x - 6, y - sz * 0.95, 12, 8);
      });
    };
    const mt = t - steps.length * STEP, mi = inShots ? -1 : Math.floor(mt / MEL);
    if (mi >= 0 && mi < phases.length) drawMelee(c, W0, H0, phases[mi], (mt % MEL) / MEL, tl, mi === 0 && tl.board ? tl.board.win : tl.land ? (tl.land.win ? 'A' : 'B') : tl.win, hImg, t);
    else { drawSide(tl.A, 'A', vA); drawSide(tl.B, 'B', vB); }
    // 砲彈
    if (inShots && st) {
      const from = st.f, to = from === 'A' ? 'B' : 'A', S = tl[from], T = tl[to];
      const nf = Math.max(1, S.fort ? 2 : S.ships.length), nt = Math.max(1, T.fort ? 1 : T.ships.length);
      for (let k = 0; k < Math.min(4, nf + 1); k++) {
        const a = S.fort ? [W0 - 80, 100] : pos(from, k % nf, nf), b = T.fort ? [W0 - 80 + rnd(-20, 20), 110] : pos(to, k % nt, nt);
        const uu = Math.min(1, Math.max(0, u * 1.4 - k * 0.08));
        if (uu > 0 && uu < 1) { const x = a[0] + (b[0] - a[0]) * uu, y = a[1] - 30 + (b[1] - a[1]) * uu - Math.sin(uu * Math.PI) * 60; c.fillStyle = '#1b1b1b'; c.beginPath(); c.arc(x, y, 3.5, 0, 7); c.fill(); }
        if (uu < 0.15) { c.fillStyle = 'rgba(255,240,200,.8)'; c.beginPath(); c.arc(a[0] + (from === 'A' ? 25 : -25), a[1] - 30, 10 * (1 - uu * 6), 0, 7); c.fill(); }
        const ex = u * 1.4 - k * 0.08 - 1; if (ex > 0 && ex < 0.25) { const e = ex / 0.25; c.fillStyle = `rgba(255,${140 + 80 * e | 0},40,${1 - e})`; c.beginPath(); c.arc(b[0], b[1] - 20, 8 + e * 18, 0, 7); c.fill(); c.fillStyle = `rgba(90,90,90,${0.5 * (1 - e)})`; c.beginPath(); c.arc(b[0] + 6, b[1] - 36, 10 + e * 14, 0, 7); c.fill(); }
      }
    }
    // 血條
    const bar = (x, w, v, m, col, name, right) => { c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(x, 12, w, 12); c.fillStyle = col; const ww = w * Math.max(0, v) / m; c.fillRect(right ? x + w - ww : x, 12, ww, 12); c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.strokeRect(x, 12, w, 12); c.fillStyle = '#1a2a30'; c.font = '700 14px "Noto Sans TC",sans-serif'; c.textAlign = right ? 'right' : 'left'; c.fillText(name, right ? x + w : x, 42); };
    const bw = W0 * 0.4; bar(14, bw, vA, tl.A.max, tl.A.color, tl.A.name, false); bar(W0 - 14 - bw, bw, vB, tl.B.max, tl.B.color, tl.B.name, true);
    // 字幕
    c.textAlign = 'center'; c.font = '900 26px "Noto Serif TC",serif';
    const caption = txt => { c.lineWidth = 5; c.strokeStyle = 'rgba(20,30,40,.8)'; c.strokeText(txt, W0 / 2, 92); c.fillStyle = '#fff'; c.fillText(txt, W0 / 2, 92); };
    if (!inShots) {
      const tt = t - steps.length * STEP;
      const ph = phases[Math.floor(tt / MEL)], half = tt % MEL < MEL * 0.55;
      if (ph === 'board') caption(half ? '接舷戰！' : (tl.board.win === meSide ? '我方奪下敵艦！' : '敵軍占了上風…'));
      else if (ph === 'land') caption(half ? '登陸作戰！' : (tl.land.win ? '攻陷港口！' : '登陸受挫…'));
      else caption(resText);
    }
    if (t < total) requestAnimationFrame(frame); else finish();
  }
  requestAnimationFrame(frame);
}


/* ================= 英雄 ================= */
// [id, 名字, 出身, 性別, 統率, 武力, 商才, 治理, 技能, 數值]
const HERO_RAW = [
  ['zhenghe', '鄭和', 'china', 'm', 95, 70, 75, 85, 'supply', 0.30], ['wangjh', '王景弘', 'china', 'm', 72, 55, 90, 78, 'trade', 0.20], ['qijg', '戚繼光', 'china', 'm', 88, 96, 40, 72, 'board', 0.40],
  ['kuki', '九鬼嘉隆', 'japan', 'm', 85, 82, 50, 60, 'armor', 0.25], ['murakami', '村上武吉', 'japan', 'm', 80, 90, 55, 52, 'board', 0.30], ['chaya', '茶屋四郎次郎', 'japan', 'm', 45, 30, 92, 72, 'trade', 0.22],
  ['drake', '法蘭西斯・德雷克', 'england', 'm', 90, 85, 70, 55, 'loot', 0.50], ['hawkins', '約翰・霍金斯', 'england', 'm', 78, 72, 80, 72, 'atk', 0.15], ['raleigh', '華特・雷利', 'england', 'm', 70, 60, 78, 86, 'speed', 0.15],
  ['cortes', '埃爾南・科爾特斯', 'spain', 'm', 82, 92, 55, 60, 'board', 0.40], ['santacruz', '聖克魯斯侯爵', 'spain', 'm', 94, 80, 50, 70, 'atk', 0.22], ['elcano', '埃爾卡諾', 'spain', 'm', 80, 65, 60, 66, 'speed', 0.20],
  ['gama', '瓦斯科・達伽馬', 'portugal', 'm', 88, 78, 70, 60, 'supply', 0.30], ['henrique', '恩里克王子', 'portugal', 'm', 75, 40, 72, 96, 'speed', 0.10], ['albuquerque', '阿爾布克爾克', 'portugal', 'm', 90, 90, 60, 76, 'board', 0.35],
  ['polo', '馬可・波羅', 'venice', 'm', 60, 35, 98, 80, 'trade', 0.25], ['venier', '塞巴斯蒂安・韋尼耶', 'venice', 'm', 86, 85, 55, 66, 'atk', 0.25], ['caboto', '喬瓦尼・卡博托', 'venice', 'm', 72, 55, 66, 70, 'speed', 0.18],
  ['agrippa', '阿格里帕', 'rome', 'm', 95, 88, 50, 80, 'atk', 0.25], ['scipio', '西庇阿', 'rome', 'm', 92, 90, 45, 75, 'board', 0.35], ['lucullus', '盧庫魯斯', 'rome', 'm', 70, 60, 86, 88, 'trade', 0.20],
  ['hayreddin', '海雷丁', 'pirate', 'm', 88, 92, 60, 55, 'atk', 0.20], ['lindq', '林道乾', 'pirate', 'm', 75, 85, 72, 50, 'loot', 0.40], ['lina', '黑帆莉娜', 'pirate', 'f', 70, 80, 66, 40, 'speed', 0.20],
  ['carlos', '鐵鉤卡洛斯', 'pirate', 'm', 65, 88, 40, 35, 'board', 0.30], ['akun', '海蛇阿坤', 'pirate', 'm', 62, 76, 70, 45, 'armor', 0.15], ['mara', '獨眼瑪拉', 'pirate', 'f', 72, 84, 50, 48, 'loot', 0.35],
  ['iskandar', '領航員伊斯坎達', 'free', 'm', 62, 50, 80, 70, 'supply', 0.20], ['kunal', '商人庫納爾', 'free', 'm', 40, 30, 90, 76, 'trade', 0.20], ['mwangi', '船長姆萬吉', 'free', 'm', 72, 70, 70, 62, 'speed', 0.12],
  ['anaka', '酋長阿納卡', 'free', 'f', 66, 78, 50, 72, 'board', 0.20], ['yuna', '女領航員由那', 'free', 'f', 68, 55, 74, 70, 'supply', 0.18],
];
const SKILL = { atk: '砲擊傷害', board: '接舷與登陸戰力', speed: '艦隊航速', supply: '艦隊糧耗', armor: '受到砲擊傷害', loot: '戰利品', trade: '商品售價' };
const HD = {}; for (const [id, name, origin, g, lead, war, trade, admin, skill, val] of HERO_RAW) HD[id] = { id, name, origin, g, lead, war, trade, admin, skill, val };
function skillText(h) { const neg = h.skill === 'supply' || h.skill === 'armor'; return `${SKILL[h.skill]} ${neg ? '−' : '+'}${Math.round(h.val * 100)}%`; }
function heroCost(h) { return Math.round((h.lead + h.war + h.trade + h.admin) * 4); }
function heroColor(h) { return h.origin === 'pirate' ? '#2b2b2b' : h.origin === 'free' ? '#6b7d2e' : NAT[h.origin].color; }
const HERO_IMG = new Set(); // 已有頭像的英雄（載入成功才加入）
for (const [id] of HERO_RAW) { const im = new Image(); im.onload = () => { HERO_IMG.add(id); }; im.src = `img/hero_${id}.webp`; }
function heroBadge(h, s = 44) { if (HERO_IMG.has(h.id)) return `<span class="hbadge" style="width:${s}px;height:${s}px;background:${heroColor(h)}"><img src="img/hero_${h.id}.webp" alt=""></span>`; return `<svg width="${s}" height="${s}" viewBox="0 0 44 44" style="flex:none"><circle cx="22" cy="22" r="20" fill="${heroColor(h)}" stroke="#d9a520" stroke-width="3"/><text x="22" y="29" text-anchor="middle" font-size="19" font-weight="900" fill="#fff" font-family="Noto Serif TC,serif">${esc(h.name.replace(/^.*・/, '').slice(0, 1))}</text></svg>`; }
function initHeroes() {
  G.heroes = {};
  for (const id in HD) G.heroes[id] = { owner: null, at: null, loc: null };
  const cities = G.ports.filter(p => p.kind === 'city');
  for (const id in HD) if (HD[id].origin === 'free') G.heroes[id].loc = cities[Math.floor(Math.random() * cities.length)].id;
}
function heroFor(t, id) { for (const k in G.heroes) { const h = G.heroes[k]; if (h.at && h.at.t === t && h.at.id === id) return HD[k]; } return null; }
// 多位英雄：同類技能可疊加（有上限）；能力值以最強者全額、其餘各計一半
const SKILL_CAP = { atk: 0.6, board: 0.8, speed: 0.5, supply: 0.6, armor: 0.5, loot: 1, trade: 0.5 };
function heroesFor(t, id) { const out = []; if (!G.heroes) return out; for (const k in G.heroes) { const h = G.heroes[k]; if (h.at && h.at.t === t && h.at.id === id) out.push(HD[k]); } return out; }
function heroSlots(t, id) { return t === 'fleet' ? 3 : port(id).kind === 'cap' ? 3 : 2; }
function stack(list, key) { const v = list.map(h => h[key]).sort((a, b) => b - a); return v.length ? v[0] + v.slice(1).reduce((t, x) => t + x * 0.5, 0) : 0; }
function hb(f, skill) { if (!f || f.id < 0 || !G.heroes) return 0; const v = heroesFor('fleet', f.id).filter(h => h.skill === skill).reduce((t, h) => t + h.val, 0); return Math.min(SKILL_CAP[skill] || 1, v); }
function heroWar(f) { if (!f || f.id < 0 || !G.heroes) return 0; return stack(heroesFor('fleet', f.id), 'war') * 0.002; }
function portHero(p) { // 港口英雄的合計效果
  const list = G.heroes ? heroesFor('port', p.id) : []; if (!list.length) return null;
  return { name: list.map(h => h.name).join('、'), list, trade: Math.round(stack(list, 'trade')), admin: Math.round(stack(list, 'admin')), war: Math.round(stack(list, 'war')) };
}
function heroEffect(x, t, id) { // 這位英雄派到這裡的效果
  if (t === 'fleet') return [[skillText(x), true], [`接舷戰力 +${Math.round(x.war * 0.2)}%`, false]];
  const cap = port(id).kind === 'cap';
  return [[`收入 +${Math.round(x.trade * (cap ? 0.4 : 0.5))}%`, x.trade >= 80], [`資源 +${Math.round(x.admin * (cap ? 0.3 : 0.5))}%`, x.admin >= 80], [`防禦 +${Math.round(x.war * 0.5)}%`, x.war >= 80]];
}
function heroPick(t, id) {
  const list = heroesFor(t, id), cand = myHeroes().filter(x => !list.includes(x));
  const score = x => t === 'fleet' ? x.war + x.lead + x.val * 200 : x.trade + x.admin + x.war * 0.6;
  cand.sort((a, b) => score(b) - score(a));
  const where = t === 'fleet' ? fleetById(id).name : port(id).name;
  const note = t === 'fleet' ? '艦隊看重：技能、武力（接舷戰力）。同類技能可以疊加。' : '港口看重：商才→收入、治理→資源、武力→防禦。最強者全額，其他人各算一半。';
  modal(`<h2>派英雄到${esc(where)}</h2><p class="muted">${note}已依適合程度排序。</p>` + cand.map((x, i) => {
    const eff = heroEffect(x, t, id), busy = G.heroes[x.id].at;
    return `<div class="card hpick ${i === 0 ? 'best' : ''}"><div class="row">${heroBadge(x, 46)}<div style="flex:1"><b style="font-size:16px">${esc(x.name)}</b> <span class="badge">${x.origin === 'pirate' ? '海盜' : x.origin === 'free' ? '在地' : NAT[x.origin].name}</span>${i === 0 ? ' <span class="badge" style="background:var(--gold)">最推薦</span>' : ''}<br><span class="muted">目前：${heroWhere(x.id)}</span></div></div>
    <div class="sbs">${statBar('統率', x.lead)}${statBar('武力', x.war)}${statBar('商才', x.trade)}${statBar('治理', x.admin)}</div>
    <div class="effs">${eff.map(([e, hi]) => `<span class="${hi ? 'hi' : ''}">${e}</span>`).join('')}</div>
    <div class="row sp" style="margin-top:6px"><span class="muted">${busy ? '派過來後，會離開目前的位置。' : ''}</span><button data-act="heroAssign" data-id="${x.id}|${t}:${id}">派到這裡</button></div></div>`;
  }).join('') + `<div class="btns"><button class="alt" data-act="closeModal">取消</button></div>`);
}
function heroSlotsHtml(t, id) {
  const list = heroesFor(t, id), max = heroSlots(t, id);
  let h = `<div class="hslots"><div class="row sp"><b>${t === 'fleet' ? '指揮英雄' : '鎮守英雄'}（${list.length}／${max}）</b></div>`;
  for (const x of list) h += `<div class="row sp hrow"><span class="row">${heroBadge(x, 30)}<span><b>${esc(x.name)}</b><br><span class="muted">${t === 'fleet' ? skillText(x) : `商${x.trade}・治${x.admin}・武${x.war}`}</span></span></span><button class="alt" data-act="unassign" data-id="${x.id}">撤下</button></div>`;
  if (list.length < max) { const cand = myHeroes().filter(x => !list.includes(x)); h += cand.length ? `<button class="alt addh" data-act="heroPick" data-id="${t}:${id}">＋ 加派英雄（可比較能力）</button>` : `<p class="muted" style="margin:4px 0 0">沒有其他可派的英雄。到「英雄」頁招募更多吧。</p>`; }
  if (t === 'fleet' && list.length) { const sk = Object.keys(SKILL).map(k => [k, hb(fleetById(id), k)]).filter(([, v]) => v > 0); h += `<p class="muted" style="margin:4px 0 0">合計：${sk.map(([k, v]) => `${SKILL[k]} ${k === 'supply' || k === 'armor' ? '−' : '+'}${Math.round(v * 100)}%`).join('、')}${sk.length ? '、' : ''}接舷戰力 +${Math.round(heroWar(fleetById(id)) * 100)}%</p>`; }
  return h + `</div>`;
}
function myHeroes() { return Object.keys(G.heroes).filter(k => G.heroes[k].owner === G.player).map(k => HD[k]); }
function heroWhere(id) { const a = G.heroes[id].at; if (!a) return '待命'; if (a.t === 'fleet') { const f = fleetById(a.id); return f ? `指揮${f.name}` : '待命'; } return `鎮守${port(a.id).name}`; }
function recruitHero(id, nid) { G.heroes[id].owner = nid; G.heroes[id].loc = null; G.heroes[id].at = null; }
function fixHeroes() { // 艦隊沉沒或港口失守時，英雄回到待命
  if (!G.heroes) return;
  for (const k in G.heroes) {
    const h = G.heroes[k]; if (!h.at) continue;
    if (h.at.t === 'fleet' && !fleetById(h.at.id)) { if (h.owner === G.player) log(`🧭 ${HD[k].name}的艦隊覆沒，英雄回到首都待命`); h.at = null; }
    else if (h.at.t === 'port' && port(h.at.id).owner !== h.owner) { if (h.owner === G.player) log(`🧭 ${port(h.at.id).name}失守，${HD[k].name}撤回首都`); h.at = null; }
  }
}
function persuade(chance) {
  const pool = Object.keys(HD).filter(k => HD[k].origin === 'pirate' && !G.heroes[k].owner);
  if (!pool.length || Math.random() > chance) return null;
  const id = pool[Math.floor(Math.random() * pool.length)]; recruitHero(id, G.player);
  log(`⭐ 說服海盜英雄${HD[id].name}加入！`); return HD[id];
}
function aiHeroes(n) {
  if (G.turn < 6 || Math.random() > 0.12) return;
  const pool = Object.keys(HD).filter(k => HD[k].origin === n.id && !G.heroes[k].owner);
  if (!pool.length) return; const id = pool[0], c = heroCost(HD[id]);
  if (n.res.gold < c + 200) return; n.res.gold -= c; recruitHero(id, n.id);
  const fl = G.fleets.filter(f => f.owner === n.id && heroesFor('fleet', f.id).length < 3).sort((a, b) => b.ships.length - a.ships.length)[0];
  G.heroes[id].at = fl ? { t: 'fleet', id: fl.id } : { t: 'port', id: n.cap };
}

/* ================= 海盜勢力 ================= */
const LAIRS = [['托爾圖加海盜巢', -72.8, 20.0, '加勒比海盜'], ['柏柏里海盜巢', 7.7, 37.0, '柏柏里海盜'], ['倭寇巢穴', 122.3, 30.0, '倭寇船團'], ['南洋海盜巢', 104.6, 0.9, '南洋海盜'],
  ['馬達加斯加海盜灣', 49.9, -16.9, '馬達加斯加海盜'], ['波斯灣海盜窟', 51.6, 25.4, '波斯灣海盜'], ['幾內亞海盜灣', -13.2, 8.5, '幾內亞海盜']];
function addLairs() {
  for (const [name, lon, lat, pname] of LAIRS) {
    const p = { id: G.ports.length, name, lon, lat, kind: 'lair', size: 2, owner: null, garrison: 0, def: 150, maxDef: 150, spec: null, need: null, posts: [], pname, down: 0 };
    p.dock = nearestSea(lon, lat); G.ports.push(p);
  }
}
function spawnPirate(L) {
  const cap = Math.min(4, 1 + Math.floor(G.turn / 18)), cnt = 1 + Math.floor(Math.random() * (G.turn > 36 ? 3 : 2));
  const f = { id: G.fid++, owner: 'pirate', name: L.pname, lair: L.id, ships: [], soldiers: 0, food: 99999, goods: {}, cell: L.dock, dock: L.id, path: [], mission: null };
  for (let i = 0; i < cnt; i++) { const t = STYPES[Math.floor(Math.random() * cap)]; f.ships.push({ type: t, hp: SHIPS[t].hp }); }
  f.soldiers = Math.round(fstat(f).troop * rnd(0.5, 0.9));
  const g = GK[Math.floor(Math.random() * GK.length)]; f.goods[g] = Math.floor(goodsCap(f) * rnd(0.2, 0.6));
  G.fleets.push(f);
}
function pirateTurn() {
  for (const L of G.ports.filter(p => p.kind === 'lair')) {
    if (L.down) { if (G.turn >= L.down) { L.down = 0; L.def = L.maxDef; } else continue; }
    L.maxDef = 150 + G.turn * 3; if (L.def < L.maxDef) L.def = Math.min(L.maxDef, L.def + 15);
    const n = G.fleets.filter(f => f.owner === 'pirate' && f.lair === L.id).length;
    if (n < 2 && Math.random() < 0.1) spawnPirate(L);
  }
  for (const f of G.fleets.filter(f => f.owner === 'pirate')) {
    if (f.path.length || !f.ships.length) continue;
    const here = f.dock != null ? port(f.dock) : null;
    if (f.mission === 'raid' && here && here.owner && here.kind !== 'cap') {
      const vsMe = here.owner === G.player, r = assault(f, here); f.mission = null;
      if (vsMe) ui.reports.push({ title: `${f.name}襲擊${here.name}`, rep: r.rep, tl: r.tl });
      if (f.soldiers < 5) f.ships = [];
      continue;
    }
    const [x, y] = cxy(f.cell), pos = { lon: x - 180, lat: LAT0 - y };
    const cols = G.ports.filter(p => p.owner && p.kind !== 'cap' && degDist(p, pos) < 28).sort((a, b) => defPower(a) - defPower(b));
    let target = null, mission = 'roam';
    if (cols.length && Math.random() < 0.4 && defPower(cols[0]) < f.soldiers * 1.1) { target = cols[0].dock; mission = 'raid'; }
    else { const L = port(f.lair), cand = G.ports.filter(p => p.kind !== 'lair' && degDist(p, L) < 25); if (cand.length) target = cand[Math.floor(Math.random() * cand.length)].dock; }
    if (target != null && target !== f.cell) { const path = findPath(f.cell, target); if (path) { f.path = path; f.mission = mission; } }
  }
}
function pirateLoot(f, tierSum) {
  const n = nat(f.owner), k = 1 + hb(f, 'loot'), lines = [];
  const g = Math.round(tierSum * 120 * rnd(0.8, 1.3) * k), w = Math.round(tierSum * 45 * k), o = Math.round(tierSum * 25 * k);
  n.res.gold += g; n.res.wood += w; n.res.ore += o;
  lines.push(`戰利品：金錢 ${fmt(g)}、木材 ${fmt(w)}、礦石 ${fmt(o)}`);
  if (f.owner === G.player) { dcount('pirate'); const h = persuade(0.25); if (h) lines.push(`被俘的海盜頭目${h.name}願意效忠於你！（${skillText(h)}）`); }
  return lines;
}


/* ================= 存檔欄位 ================= */
const SLOTS = 5;
const slotKey = i => i === 0 ? 'sevenSeasSave' : 'sevenSeasSlot' + i;
function readSlot(i) { try { const s = localStorage.getItem(slotKey(i)); if (!s) return null; const o = JSON.parse(s); return o && o.G ? o : { G: o, meta: null }; } catch (e) { return null; } }
function metaOf(g) { return { nation: g.player, gender: g.gender, cname: g.cname, turn: g.turn, at: new Date().toLocaleString('zh-Hant', { hour12: false }) }; }
function writeSlot(i) { try { localStorage.setItem(slotKey(i), JSON.stringify({ meta: metaOf(G), G })); return true; } catch (e) { toast('存檔失敗：瀏覽器儲存空間不足'); return false; } }
function slotsModal(inGame, confirmDel) {
  const row = i => {
    const s = readSlot(i), g = s && s.G, m = s && (s.meta || (g && metaOf(g)));
    const info = g ? `<b>${esc(m.cname || '')}</b>・${NAT[m.nation] ? NAT[m.nation].name : ''}・${dateStr(m.turn)}<br><span class="muted">${s.meta ? `存於 ${esc(m.at)}` : ''}</span>` : '<span class="muted">（空）</span>';
    const btns = [
      inGame && i > 0 ? `<button data-act="slotSave" data-id="${i}">${g ? '覆蓋存檔' : '存到這裡'}</button>` : '',
      g ? `<button class="alt" data-act="slotLoad" data-id="${i}">讀取</button>` : '',
      g && (i > 0 || !inGame) ? (confirmDel === i ? `<button class="red" data-act="slotDelOk" data-id="${i}">確定刪除</button>` : `<button class="alt" data-act="slotDel" data-id="${i}">刪除</button>`) : '',
    ].join('');
    return `<div class="card"><div class="row sp"><span><span class="badge">${i === 0 ? '自動存檔' : '存檔 ' + i}</span><br>${info}</span><span class="row">${btns}</span></div></div>`;
  };
  ui.slotsInGame = inGame;
  modal(`<h2>${inGame ? '存檔／讀取' : '讀取存檔'}</h2>` + cloudHtml(inGame) + (cloudOn() ? '' : `<h3>這台裝置的存檔</h3><p class="muted">自動存檔每回合更新；另有 ${SLOTS} 個手動欄位，只保存在這個瀏覽器。登入後改用雲端存檔。</p>` + [0, 1, 2, 3, 4, 5].map(row).join('')) +
    `<h3>存檔碼（跨裝置搬移）</h3><div class="card"><p class="muted" style="margin:0 0 6px">不需要登入：把進度轉成一串文字，貼到另一台裝置就能接著玩。</p><div class="btns" style="margin:0">${inGame ? '<button class="alt" data-act="codeOut">匯出存檔碼</button>' : ''}<button class="alt" data-act="codeIn">匯入存檔碼</button></div></div>` +
    `<div class="btns"><button class="alt" data-act="closeModal">關閉</button></div>`);
}


/* ================= 雲端存檔與存檔碼 ================= */
// 雲端存檔存在玩家自己的 Claude 帳號底下（data/users/<id>/），只有本人讀得到
const CLOUD_SLOTS = 3;
let CLOUD = null, cloudInfo = {}, cloudState = 'wait';
function cleanG() { return JSON.stringify(G, (k, v) => (k === 'trail' || k === '_sx' || k === '_sy' || k === '_face') ? undefined : v); }
async function packSave() {
  const s = cleanG();
  try { const cs = new Blob([s]).stream().pipeThrough(new CompressionStream('gzip')); const b = new Uint8Array(await new Response(cs).arrayBuffer()); let bin = ''; for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return 'Z1' + btoa(bin); }
  catch (e) { return 'J1' + btoa(unescape(encodeURIComponent(s))); }
}
async function unpackSave(code) {
  code = String(code || '').replace(/\s+/g, '');
  if (code.startsWith('J1')) return JSON.parse(decodeURIComponent(escape(atob(code.slice(2)))));
  if (!code.startsWith('Z1')) throw new Error('bad');
  const bin = atob(code.slice(2)), b = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  const ds = new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'));
  return JSON.parse(await new Response(ds).text());
}
function validSave(g) { return g && g.nations && g.ports && g.fleets && g.player && NAT[g.player]; }
// GitHub 版：有 firebase-sync.js 時改用 Google 帳號（Firebase）
const FB = window.FBX || null;
function fbSync() { cloudState = !FB.ready ? 'wait' : FB.user ? 'on' : 'login'; cloudInfo = {}; rerenderSlots(); renderAcct(); }
function renderAcct() { if (FB && !G) { renderLogin(); if (FB.user && ui.wantLogin) { ui.wantLogin = false; showView('saves', true); } else if (ui.view === 'saves') renderSaves(); } const el = $('acctBtn'); if (!el || !FB) return; el.classList.remove('hide'); el.textContent = FB.user ? `已登入：${FB.user.name || FB.user.email}` : '用 Google 登入'; }
if (FB) { window.addEventListener('fbchange', fbSync); setTimeout(fbSync, 0); }
(async () => {
  try {
    if (FB) return;
    if (!window.claude || !claude.use) { cloudState = 'off'; return; }
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    if (!db || !user) { cloudState = 'off'; return; }
    CLOUD = { db, uid: await user.id() }; cloudState = CLOUD.uid ? 'on' : 'off';
    if (cloudState === 'off') CLOUD = null;
  } catch (e) { cloudState = 'off'; CLOUD = null; }
})();
const cloudDoc = i => CLOUD.db.doc(`data/users/${CLOUD.uid}/cloud${i}`);
async function cGet(slot) { if (FB) return FB.load(slot); const s = await CLOUD.db.doc(`data/users/${CLOUD.uid}/${slot}`).get(); return s.exists ? s.data() : null; }
async function cSet(slot, meta, data) { if (FB) return FB.save(slot, meta, data); return CLOUD.db.doc(`data/users/${CLOUD.uid}/${slot}`).set({ meta, data, v: 1 }); }
let lastAuto = -1;
let autoBusy = false, autoAgain = false;
async function cloudAuto(force) { // 登入後每回合自動存到雲端
  if (!cloudOn() || !G || (!force && G.turn === lastAuto)) return;
  if (autoBusy) { autoAgain = true; return; }
  autoBusy = true; lastAuto = G.turn;
  try { await cSet('auto', metaOf(G), await packSave()); G._cloudErr = 0; }
  catch (e) { if (!G._cloudErr) toast('雲端自動存檔失敗，下回合會再試'); G._cloudErr = 1; lastAuto = -1; }
  autoBusy = false; if (autoAgain) { autoAgain = false; cloudAuto(true); }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && G) cloudAuto(true); });
async function cloudRefresh() {
  if (!CLOUD && !(FB && FB.user)) return;
  const t = setTimeout(() => { cloudInfo._err = '讀取逾時'; rerenderSlots(); }, 10000);
  try { for (let i = 1; i <= CLOUD_SLOTS; i++) cloudInfo[i] = await cGet('cloud' + i); cloudInfo.auto = await cGet('auto'); cloudInfo._ok = true; cloudInfo._err = ''; }
  catch (e) { cloudInfo._err = '無法讀取雲端存檔'; }
  clearTimeout(t); rerenderSlots();
}
function rerenderSlots() { if (!$('modal').classList.contains('hide') && $('mbox').querySelector('[data-cloudbox]')) slotsModal(ui.slotsInGame); }
function cloudHtml(inGame) {
  let h = `<h3>雲端存檔（${FB ? 'Google' : 'Claude'} 帳號）</h3><div class="card" data-cloudbox="1">`;
  if (cloudState === 'wait') return h + `<p class="muted" style="margin:0">正在連線…</p></div>`;
  if (cloudState === 'login') return h + `<p class="muted" style="margin:0 0 8px">登入 Google 帳號後，存檔會存在雲端，換手機或電腦登入同一個帳號都能接著玩。</p><button data-act="fbLogin">用 Google 登入</button></div>`;
  if (FB && FB.user) h += `<div class="row sp" style="margin-bottom:6px"><span class="muted">已登入：${esc(FB.user.email || FB.user.name)}</span><button class="alt" data-act="fbLogout">登出</button></div>`;
  if (cloudState === 'off') return h + `<p class="muted" style="margin:0">目前無法使用雲端存檔：需要登入 claude.ai，並且是這個頁面擁有者的組織成員或受邀者。可以改用下方的「存檔碼」在不同裝置之間搬移進度。</p></div>`;
  if (!cloudInfo._ok && !cloudInfo._err) { cloudRefresh(); return h + `<p class="muted" style="margin:0">正在讀取雲端存檔…</p></div>`; }
  if (cloudInfo._err) h += `<p style="color:var(--acc);margin:0 0 6px">${cloudInfo._err}</p>`;
  h += `<p class="muted" style="margin:0 0 6px">登入同一個${FB ? ' Google ' : ' Claude '}帳號，在手機或電腦都能讀取。只有你自己看得到。登入期間每回合都會自動存到雲端。</p>`;
  if (cloudInfo.auto && cloudInfo.auto.meta) { const m = cloudInfo.auto.meta; h += `<div class="row sp" style="margin:6px 0"><span><span class="badge">雲端自動存檔</span><br><b>${esc(m.cname || '')}</b>・${NAT[m.nation] ? NAT[m.nation].name : ''}・${dateStr(m.turn)}<br><span class="muted">存於 ${esc(m.at || '')}</span></span><button class="alt" data-act="cLoadAuto">讀取</button></div>`; }
  for (let i = 1; i <= CLOUD_SLOTS; i++) {
    const c = cloudInfo[i], m = c && c.meta;
    h += `<div class="row sp" style="margin:6px 0;border-top:1px dashed var(--line);padding-top:6px"><span><span class="badge">雲端 ${i}</span><br>${m ? `<b>${esc(m.cname || '')}</b>・${NAT[m.nation] ? NAT[m.nation].name : ''}・${dateStr(m.turn)}<br><span class="muted">存於 ${esc(m.at || '')}</span>` : '<span class="muted">（空）</span>'}</span><span class="row">${inGame ? `<button data-act="cSave" data-id="${i}">${m ? '覆蓋' : '存到雲端'}</button>` : ''}${m ? `<button class="alt" data-act="cLoad" data-id="${i}">讀取</button>` : ''}</span></div>`;
  }
  return h + `</div>`;
}
async function cloudSave(i) {
  try { const data = await packSave(); await cSet('cloud' + i, metaOf(G), data); cloudInfo[i] = { meta: metaOf(G), data }; toast(`已存到雲端 ${i}`); }
  catch (e) { toast('雲端存檔失敗，請稍後再試'); }
  rerenderSlots();
}
async function cloudLoad(i) {
  try { const d = await cGet(typeof i === 'string' ? i : 'cloud' + i); if (!d) { toast('這個雲端欄位是空的'); return; } const g = await unpackSave(d.data); if (!validSave(g)) throw 0; G = g; $('modal').classList.add('hide'); enterGame(false); toast(typeof i === 'string' ? '已讀取雲端自動存檔' : `已讀取雲端 ${i}`); }
  catch (e) { toast('讀取雲端存檔失敗'); }
}
async function exportCode() {
  const code = await packSave();
  modal(`<h2>匯出存檔碼</h2><p class="muted">把這串文字複製起來，到另一台裝置打開遊戲，選「讀取存檔」→「匯入存檔碼」貼上即可。</p><textarea id="codeOut" readonly rows="6" style="width:100%;font-size:13px">${code}</textarea><div class="btns"><button data-act="copyCode">複製</button><button class="alt" data-act="slots">返回</button></div>`);
}

/* ================= 顧問指導 ================= */
const GUIDES = {
  money: ['怎麼賺錢', ['人口分配提高「市場貿易」比例，並升級市場（每級 +25%）。', '派艦隊到中立港口「建立貿易站」，之後每回合自動入帳。', '跑商品貿易：在「港口」頁看貿易行情，到產地低價買進，運到高價收購的港口賣出。', '佔領殖民地，每回合有固定金錢與資源收入；派商才高的英雄鎮守收入更多。', '攻打海盜船隊與巢穴，可以拿到大筆戰利品。']],
  res: ['怎麼取得木材、礦石', ['人口分配提高「伐木」「採礦」比例，並升級伐木場、礦場（每級 +25%）。', '在「本國」的資源市場直接用金錢購買（價格較高但方便）。', '到「便宜資源」是木材或礦石的港口，用資源交易買進。', '佔領殖民地：每個殖民地每回合產出一種資源。', '打敗海盜也會得到木材與礦石。']],
  pop: ['怎麼提升人口', ['人口只在食物為正數時成長，先確認食物每回合是「+」。', '提高「種田畜牧」比例或升級農場牧場，讓食物有盈餘。', '人口快到上限時升級「民居」（每級上限 +900）。', '大明的人口成長 +20%，選大明人口最容易壯大。', '避免把太多人裝上船當士兵，出海的士兵不算在本國人口裡。']],
  war: ['怎麼打海盜與佔領港口', ['在首都的「艦隊」頁裝滿士兵、補滿糧食。', '選取艦隊後點地圖上的海盜船即可攔截，靠近時自動開戰。', '射程較遠的船會先開砲：英格蘭射程 +1，蓋倫戰艦射程 3。', '佔領港口看「守軍戰力」，我方士兵戰力最好超過 1.5 倍。', '派武力高或有「接舷與登陸戰力」技能的英雄指揮艦隊。']],
  hero: ['英雄怎麼用', ['在「英雄」頁的首都酒館招募本國英雄，或到港口酒館找流浪英雄。', '打敗海盜有機會說服海盜英雄加入；每日登入累積 3 天也會送一位英雄。', '英雄指揮艦隊：發揮技能，武力提高接舷戰力。', '英雄鎮守港口：商才提高收入、治理提高資源、武力提高防禦。']],
};
function advice() {
  const n = me(), out = [], d = n.delta || {}, sc = storeCap(n);
  const add = (t, x, act, id, lab) => out.push({ t, x, act, id, lab });
  if (G.turn > 0 && (d.food || 0) < 0) add('食物入不敷出', `每回合食物 ${fmt(d.food)}，人口會開始減少。提高「種田畜牧」比例或升級農場。`, 'tab', 'home', '前往本國');
  if (n.pop > popCap(n) * 0.9) add('人口快到上限', `人口 ${fmt(n.pop)}／${fmt(popCap(n))}。升級「民居」可以提高上限。`, 'tab', 'build', '前往建設');
  if (!n.build) {
    const next = BKEYS.filter(k => n.bld[k] < BLD[k].max && (k === 'city' || n.bld[k] < n.bld.city));
    const pick = next.find(k => k === 'yard' && n.bld.yard < 2) || next.find(k => k === 'market') || (next.length <= 1 ? 'city' : next[0]);
    if (pick) { const c = buildCost(n, pick), miss = Object.keys(c).filter(r => n.res[r] < c[r]).map(r => RNAME[r]);
      add(`升級${BLD[pick].name}`, miss.length ? `還缺${miss.join('、')}。可以調整人口分配，或在本國頁的資源市場購買。` : `資源足夠，現在就能開始（${costHtml(n, c)}）。`, 'tab', 'build', '前往建設'); }
  }
  if (!n.shipQ.length && G.fleets.filter(f => f.owner === G.player).reduce((t, f) => t + f.ships.length, 0) < 4) add('擴充艦隊', '船少的時候很難遠航或打海盜，到造船廠多造幾艘。', 'tab', 'yard', '前往造船廠');
  const idle = G.fleets.find(f => f.owner === G.player && f.dock === n.cap && !f.path.length);
  if (idle) {
    const mb = marketBoard().filter(r => r.buy && r.sell && r.sell.v > r.buy.v * 1.5).sort((a, b) => (b.sell.v - b.buy.v) - (a.sell.v - a.buy.v))[0];
    add(`${idle.name}閒置在首都`, mb ? `建議路線：在${mb.buy.p.name}買${GOODS[mb.g][0]}（約 ${fmt(mb.buy.v)}），運到${mb.sell.p.name}賣（約 ${fmt(mb.sell.v)}）。` : '派它去探索附近港口、建立貿易站，或攔截海盜。', 'selFleet', idle.id, '選取艦隊');
  }
  const weak = G.ports.find(p => p.owner === G.player && p.kind !== 'cap' && (p.garrison < 40 || threatNear(p)));
  if (weak) add(`${weak.name}防守薄弱`, `駐軍 ${weak.garrison}${threatNear(weak) ? '，而且附近有敵艦' : ''}。招募駐軍或升級砲台。`, 'focusPort', weak.id, '前往港口');
  const idleH = myHeroes().find(h => !G.heroes[h.id].at);
  if (idleH) add(`${idleH.name}在待命`, '派英雄指揮艦隊或鎮守港口，才能發揮加成。', 'tab', 'hero', '前往英雄');
  if (G.q < QUESTS.length) add(`新手任務：${QUESTS[G.q][0]}`, QUESTS[G.q][1] + `（獎勵 ${rwText(QUESTS[G.q][3])}）`, 'questList', '', '任務一覽');
  return out.slice(0, 4);
}
function advisorModal(topic) {
  if (topic) { const [t, list] = GUIDES[topic]; modal(`<h2>${t}</h2>` + list.map((x, i) => `<p><b>${i + 1}.</b> ${x}</p>`).join('') + `<div class="btns"><button data-act="advisor">回到顧問</button><button class="alt" data-act="closeModal">關閉</button></div>`); return; }
  const adv = advice();
  modal(`<h2>顧問建議</h2><p class="muted">根據目前狀況，建議你的下一步：</p>` +
    (adv.length ? adv.map(a => `<div class="card"><b>${a.t}</b><p class="muted" style="margin:4px 0 6px">${a.x}</p><button class="alt" data-act="advGo" data-go="${a.act}" data-id="${a.id}">${a.lab}</button></div>`).join('') : '<div class="card">目前一切順利！可以試著擴張殖民地或攻打海盜巢穴。</div>') +
    `<h3>常見問題</h3><div class="btns">${Object.keys(GUIDES).map(k => `<button class="alt" data-act="guide" data-id="${k}">${GUIDES[k][0]}</button>`).join('')}</div><div class="btns"><button data-act="closeModal">關閉</button></div>`);
}

/* ================= 每日獎勵與任務 ================= */
const DAILY = {
  trade: ['完成 3 筆商品買賣', 3, { gold: 300 }], pirate: ['擊敗 1 支海盜船隊', 1, { gold: 400, ore: 150 }], turns: ['推進 5 個回合', 5, { food: 300, wood: 150 }],
  post: ['建立 1 個貿易站', 1, { gold: 300 }], build: ['開始 1 項建設', 1, { wood: 250 }], garr: ['為殖民地招募駐軍', 1, { gold: 200 }], ship: ['開始建造 1 艘船', 1, { wood: 200, ore: 100 }],
};
function todayStr(off = 0) { const d = new Date(); d.setDate(d.getDate() + off); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }
function dcount(k, v = 1) { if (G && G.daily) { G.daily.cnt[k] = (G.daily.cnt[k] || 0) + v; } }
function checkDaily(showNow) {
  const t = todayStr();
  if (!G.daily || G.daily.date !== t) {
    const prev = G.daily, streak = prev && prev.date === todayStr(-1) ? prev.streak + 1 : 1;
    const keys = Object.keys(DAILY).sort(() => Math.random() - 0.5).slice(0, 3);
    G.daily = { date: t, streak, days: ((prev && prev.days) || 0) + 1, claimed: false, tasks: keys, cnt: {}, done: {}, bonus: false };
  }
  G.tickets = G.tickets || 0;
  updDailyDot();
  if (showNow && !G.daily.claimed) dailyModal();
}
function dailyReady() { const d = G.daily; return d && (!d.claimed || d.tasks.some(k => !d.done[k] && (d.cnt[k] || 0) >= DAILY[k][1]) || (!d.bonus && d.tasks.every(k => d.done[k]))); }
function updDailyDot() { const on = G && G.daily && dailyReady(); for (const id of ['dailyBtn', 'zdaily', 'nav-more']) { const el = $(id); if (el) el.classList.toggle('dot', !!on); } }
function giftHero() {
  const pool = Object.keys(HD).filter(k => !G.heroes[k].owner && (HD[k].origin === G.player || HD[k].origin === 'free' || HD[k].origin === 'pirate'));
  if (!pool.length) { me().res.gold += 1500; return null; }
  const id = pool[Math.floor(Math.random() * pool.length)]; recruitHero(id, G.player); log(`🎁 獲得贈送英雄${HD[id].name}`); return HD[id];
}
function dailyModal(msg) {
  const d = G.daily, gold = 200 + Math.min(d.streak, 7) * 100, heroDay = d.days % 3 === 0;
  let h = `<h2>每日任務</h2>${msg ? `<p style="color:var(--ok);font-weight:700">${msg}</p>` : ''}`;
  h += `<div class="card"><div class="row sp"><span><b>每日登入獎勵</b><br><span class="muted">連續登入第 ${d.streak} 天・累積 ${d.days} 天</span><br>金錢 ${gold}${heroDay ? '＋<b>免費英雄 1 位</b>' : `（再登入 ${3 - d.days % 3} 天送英雄）`}</span>${d.claimed ? '<span class="badge">已領取</span>' : '<button data-act="dLogin">領取</button>'}</div></div>`;
  for (const k of d.tasks) {
    const [t, need, rw] = DAILY[k], c = Math.min(need, d.cnt[k] || 0), ok = c >= need;
    h += `<div class="card"><div class="row sp"><span><b>${t}</b>（${c}／${need}）<br><span style="color:var(--ok);font-size:13px">獎勵：${rwText(rw)}</span></span>${d.done[k] ? '<span class="badge">已領取</span>' : `<button data-act="dTask" data-id="${k}" ${ok ? '' : 'disabled'}>領取</button>`}</div></div>`;
  }
  const all = d.tasks.every(k => d.done[k]);
  h += `<div class="card"><div class="row sp"><span><b>完成全部每日任務</b><br><span style="color:var(--ok);font-size:13px">獎勵：金錢 500＋招募券 1 張（可免費招募任一酒館英雄）</span></span>${d.bonus ? '<span class="badge">已領取</span>' : `<button data-act="dBonus" ${all ? '' : 'disabled'}>領取</button>`}</div></div>`;
  h += `<p class="muted">每日任務在每天午夜換新。你目前有招募券 ${G.tickets} 張。</p><div class="btns"><button class="alt" data-act="closeModal">關閉</button></div>`;
  modal(h);
}

/* ================= 存檔 ================= */
function save() { try { localStorage.setItem('sevenSeasSave', JSON.stringify({ meta: metaOf(G), G })); } catch (e) { } updDailyDot(); }
function loadSave() { const s = readSlot(0); return s ? s.G : null; }
const cloudOn = () => !!((typeof FB !== 'undefined' && FB && FB.user) || (typeof FB !== 'undefined' && !FB && cloudState === 'on'));
function anySave() { for (let i = 0; i <= SLOTS; i++) if (readSlot(i)) return true; return false; }

/* ================= 地圖繪製 ================= */
const cv = $('map'), ctx = cv.getContext('2d');
const cam = { x: 180, y: 50, s: 6 };
let cw = 0, ch = 0, dpr = 1;
function resize() {
  const r = cv.getBoundingClientRect(); dpr = Math.min(2, window.devicePixelRatio || 1);
  cw = r.width; ch = r.height; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr); clampCam(); draw();
}
function clampCam() {
  const minS = ch / 140; cam.s = Math.max(minS, Math.min(70, cam.s));
  const half = ch / 2 / cam.s; cam.y = Math.max(half, Math.min(140 - half, cam.y));
  cam.x = ((cam.x % 360) + 360) % 360;
}
function w2s(x, y) { let dx = x - cam.x; dx = ((dx + 540) % 360) - 180; return [cw / 2 + dx * cam.s, ch / 2 + (y - cam.y) * cam.s]; }
function s2w(sx, sy) { return [cam.x + (sx - cw / 2) / cam.s, cam.y + (sy - ch / 2) / cam.s]; }
const OCEANS = [['大西洋', -38, 28], ['大西洋', -20, -20], ['太平洋', -140, 10], ['太平洋', 165, 25], ['印度洋', 78, -18], ['北冰洋', 0, 76]];
function draw() {
  if (!G || !landPath) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const grd = ctx.createLinearGradient(0, 0, 0, ch); grd.addColorStop(0, '#1d7391'); grd.addColorStop(1, '#13566e');
  ctx.fillStyle = grd; ctx.fillRect(0, 0, cw, ch);
  const s = cam.s;
  { const pat = wavePattern(); const [ox, oy] = w2s(0, 0); pat.setTransform(new DOMMatrix().translate(ox % 96, oy % 96)); ctx.fillStyle = pat; ctx.fillRect(0, 0, cw, ch); }
  // 經緯線
  ctx.strokeStyle = 'rgba(255,255,255,.08)'; ctx.lineWidth = 1;
  for (let lon = -180; lon < 180; lon += 15) { const [x] = w2s(lon + 180, 0); ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, ch); ctx.stroke(); }
  for (let lat = -60; lat <= 75; lat += 15) { const [, y] = w2s(0, LAT0 - lat); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
  // 陸地（繪製三份以支援東西環繞）
  for (const k of [-1, 0, 1]) {
    const ox = cw / 2 + (k * 360 - cam.x) * s, oy = ch / 2 - cam.y * s;
    if (ox - 40 * s > cw || ox + 400 * s < 0) continue;
    ctx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr);
    ctx.fillStyle = '#e8d9ad'; ctx.fill(landPath, 'evenodd');
    ctx.lineWidth = 2.2 / s; ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.stroke(landPath);
    ctx.lineWidth = 1 / s; ctx.strokeStyle = '#8f7a4e'; ctx.stroke(landPath);
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `italic 700 ${Math.max(12, Math.min(26, s * 2.4))}px "Noto Serif TC",serif`; ctx.fillStyle = 'rgba(255,255,255,.28)';
  for (const [t, lon, lat] of OCEANS) { const [x, y] = w2s(lon + 180, LAT0 - lat); ctx.fillText(t, x, y); }
  const n = me();
  // 選取艦隊的航線
  const sf = ui.fleet && fleetById(ui.fleet);
  for (const f of G.fleets) {
    if (!f.path.length || (f.owner !== G.player)) continue;
    const st = fstat(f);
    ctx.setLineDash([6, 5]); ctx.lineWidth = f === sf ? 2.5 : 1.5; ctx.strokeStyle = f === sf ? '#fff' : 'rgba(255,255,255,.55)';
    ctx.beginPath(); let [px, py] = w2s(...cxy(f.cell)); ctx.moveTo(px, py);
    let acc = 0, prev = f.cell, turnMarks = [];
    for (const c of f.path) {
      acc += stepCost(prev, c); prev = c;
      let [x, y] = w2s(...cxy(c)); if (Math.abs(x - px) > cw / 2) { ctx.moveTo(x, y); } else ctx.lineTo(x, y); px = x; py = y;
      if (acc >= st.spd) { acc -= st.spd; turnMarks.push([x, y]); }
    }
    ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#fff'; for (const [x, y] of turnMarks) { ctx.beginPath(); ctx.arc(x, y, 2.5, 0, 7); ctx.fill(); }
  }
  // 領土光圈
  for (const p of G.ports) {
    if (!p.owner || !n.known[p.id]) continue;
    const [x, y] = w2s(p.lon + 180, LAT0 - p.lat); const R = (p.kind === 'cap' ? 5 : 3.2) * s;
    if (x < -R || x > cw + R || y < -R || y > ch + R) continue;
    const mineP = p.owner === G.player, g = ctx.createRadialGradient(x, y, 0, x, y, R);
    g.addColorStop(0, NAT[p.owner].color + (mineP ? '88' : '55')); g.addColorStop(1, NAT[p.owner].color + '00');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, R, 0, 7); ctx.fill();
    if (mineP) { ctx.setLineDash([5, 4]); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R * 0.75, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
  }
  // 港口
  const r = Math.max(4, Math.min(11, s * 0.9));
  for (const p of G.ports) {
    if (!n.known[p.id]) continue;
    const [x, y] = w2s(p.lon + 180, LAT0 - p.lat);
    if (x < -40 || x > cw + 40 || y < -40 || y > ch + 40) continue;
    const col = p.owner ? NAT[p.owner].color : p.kind === 'tribe' ? '#7a8f3a' : '#fffaf0';
    ctx.lineWidth = 2; ctx.strokeStyle = '#2a1f14';
    drawPortIcon(p, x, y, r);
    if (p.posts.includes(G.player) && p.owner !== G.player) { ctx.fillStyle = NAT[G.player].color; ctx.beginPath(); ctx.arc(x + r, y - r, 3.5, 0, 7); ctx.fill(); }
    if (ui.oddsMap && canTarget(p)) { const o = conquestOdds(p); if (o) { const d = diffOf(o.pct), rr = Math.max(7, r * 0.9); ctx.fillStyle = d[2]; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x - r * 1.3, y - r * 1.4, rr, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `800 ${Math.round(rr * 1.05)}px "Noto Sans TC",sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(d[1][0], x - r * 1.3, y - r * 1.35); ctx.textBaseline = 'alphabetic'; } }
    if (ui.port === p.id) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 1.9, 0, 7); ctx.stroke(); }
    if (s > 3.2 || p.kind === 'cap' || p.owner === G.player) {
      ctx.font = `700 ${Math.max(11, Math.min(15, s * 1.3))}px "Noto Sans TC",sans-serif`;
      if (p.owner === G.player) { const tw = ctx.measureText(p.name).width + 12, fh = Math.max(11, Math.min(15, s * 1.3)) + 6; ctx.fillStyle = NAT[G.player].color; ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(x - tw / 2, y + r * 2.1 - fh / 2, tw, fh, fh / 2); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.fillText(p.name, x, y + r * 2.1 + 1); }
      else { ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,40,50,.85)'; ctx.strokeText(p.name, x, y + r * 2.1); ctx.fillStyle = p.kind === 'lair' ? '#ffb3a7' : '#fff'; ctx.fillText(p.name, x, y + r * 2.1); }
    }
  }
  // 艦隊
  const at = ui.anim ? (ui.anim.t || 0) : 1;
  const sizeF = Math.max(7, Math.min(15, s * 1.2));
  const slot = {};
  for (const f of G.fleets) {
    let c = f.cell;
    if (ui.anim && f.trail && f.trail.length > 1) c = f.trail[Math.min(f.trail.length - 1, Math.floor(at * (f.trail.length - 1)))];
    const vis = f.owner === G.player || G.fleets.some(o => o.owner === G.player && wrapDx(o.cell % W, c % W) < 24 && Math.abs(Math.floor(o.cell / W) - Math.floor(c / W)) < 24) || G.ports.some(p => p.owner === G.player && wrapDx(p.dock % W, c % W) < 20 && Math.abs(Math.floor(p.dock / W) - Math.floor(c / W)) < 20);
    if (!vis) continue;
    const k = slot[c] = (slot[c] || 0) + 1;
    let [x, y] = w2s(...cxy(c)); x += (k - 1) * sizeF * 1.1; y -= sizeF * 0.9;
    if (x < -30 || x > cw + 30) continue;
    let face = f._face || 1;
    const nx = ui.anim && f.trail && f.trail.length > 1 ? f.trail[f.trail.length - 1] : f.path[0];
    if (nx != null) { let d = (nx % W) - (c % W); if (d > W / 2) d -= W; if (d < -W / 2) d += W; if (d) face = d > 0 ? 1 : -1; f._face = face; }
    drawFleetSprite(f, x, y, sizeF, face, f.id === ui.fleet, atWar(f.owner, G.player));
    f._sx = x; f._sy = y;
  }
}
let _wave = null;
function wavePattern() {
  if (_wave) return _wave;
  const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d');
  x.strokeStyle = 'rgba(255,255,255,.10)'; x.lineWidth = 1.4;
  for (const [a, b] of [[8, 14], [54, 30], [26, 58], [70, 78], [4, 86]]) { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 6, b - 4, a + 12, b); x.quadraticCurveTo(a + 18, b + 4, a + 24, b); x.stroke(); }
  _wave = ctx.createPattern(c, 'repeat'); return _wave;
}
function drawPortIcon(p, x, y, r) {
  const own = p.owner ? NAT[p.owner].color : null;
  const pim = okImg(IMG[`img/icon_${p.kind === 'cap' ? 'cap' : p.kind === 'tribe' ? 'native' : p.kind === 'lair' ? 'lair' : 'town'}.webp`]);
  if (pim) {
    ctx.save(); ctx.translate(x, y);
    if (own && p.kind !== 'cap') { ctx.fillStyle = own; ctx.globalAlpha = .9; ctx.strokeStyle = '#2a1f14'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.ellipse(0, r * 0.75, r * 1.35, r * 0.55, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); }
    if (p.kind === 'lair' && p.down) ctx.globalAlpha = 0.45;
    const h = r * (p.kind === 'cap' ? 3.8 : 3), w = h * pim.naturalWidth / pim.naturalHeight;
    ctx.drawImage(pim, -w / 2, r * 0.9 - h, w, h); ctx.globalAlpha = 1;
    if (p.kind === 'cap' && p.owner) { const z = r * 0.75; ctx.fillStyle = own; ctx.strokeStyle = '#2a1f14'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-z * 0.9, r * 0.55, z * 1.8, z * 1.1, 4) : ctx.rect(-z * 0.9, r * 0.55, z * 1.8, z * 1.1); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#fff'; ctx.font = `900 ${z * 0.85}px "Noto Serif TC",serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(NAT[p.owner].short, 0, r * 0.55 + z * 0.58); }
    ctx.restore(); return;
  }
  ctx.save(); ctx.translate(x, y); ctx.lineWidth = 1.6; ctx.strokeStyle = '#2a1f14'; ctx.lineJoin = 'round';
  if (own && p.kind !== 'cap') { ctx.fillStyle = own; ctx.globalAlpha = .9; ctx.beginPath(); ctx.ellipse(0, r * 0.75, r * 1.35, r * 0.55, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.stroke(); }
  if (p.kind === 'lair') {
    const dn = p.down;
    ctx.fillStyle = dn ? '#9a948a' : '#5a4a3a'; ctx.beginPath(); ctx.ellipse(0, r * 0.6, r * 1.1, r * 0.45, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.6, r * 0.5); ctx.lineTo(-r * 0.6, -r * 1.6); ctx.stroke();
    ctx.fillStyle = dn ? '#777' : '#111'; ctx.beginPath(); ctx.rect(-r * 0.6, -r * 1.6, r * 1.7, r * 1.1); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * 0.25, -r * 1.12, r * 0.3, 0, 7); ctx.fill(); ctx.fillStyle = dn ? '#777' : '#111'; ctx.fillRect(r * 0.08, -r * 1.18, r * 0.12, r * 0.1); ctx.fillRect(r * 0.3, -r * 1.18, r * 0.12, r * 0.1);
    ctx.restore(); return;
  }
  if (p.kind === 'cap') {
    const z = r * 1.15;
    ctx.fillStyle = '#e6d6b0';
    ctx.beginPath(); ctx.rect(-z, -z * 0.35, z * 2, z * 1.1); ctx.fill(); ctx.stroke();
    for (const tx of [-z * 1.05, z * 0.45]) { ctx.beginPath(); ctx.rect(tx, -z * 1.05, z * 0.6, z * 1.8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#2a1f14'; for (let k = 0; k < 3; k++) ctx.fillRect(tx + k * z * 0.22, -z * 1.2, z * 0.14, z * 0.16); ctx.fillStyle = '#e6d6b0'; }
    ctx.fillStyle = '#6b4f33'; ctx.beginPath(); ctx.arc(0, z * 0.75, z * 0.32, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-z * 0.15, -z * 0.35); ctx.lineTo(-z * 0.15, -z * 1.9); ctx.stroke();
    ctx.fillStyle = own; ctx.beginPath(); ctx.rect(-z * 0.15, -z * 1.9, z * 1.1, z * 0.75); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font = `900 ${z * 0.62}px "Noto Serif TC",serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(NAT[p.owner].short, z * 0.4, -z * 1.5);
  } else if (p.kind === 'tribe') {
    ctx.fillStyle = '#b07d48'; ctx.beginPath(); ctx.rect(-r * 0.7, -r * 0.1, r * 1.4, r * 0.8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#d9b45c'; ctx.beginPath(); ctx.moveTo(-r * 1.05, 0); ctx.lineTo(0, -r * 1.2); ctx.lineTo(r * 1.05, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#4a3420'; ctx.fillRect(-r * 0.18, r * 0.2, r * 0.36, r * 0.5);
  } else {
    ctx.fillStyle = '#fbf3df'; ctx.beginPath(); ctx.rect(-r * 0.85, -r * 0.3, r * 1.7, r); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#c8553d'; ctx.beginPath(); ctx.moveTo(-r * 1.05, -r * 0.25); ctx.lineTo(-r * 0.3, -r * 1.1); ctx.lineTo(r * 0.45, -r * 1.1); ctx.lineTo(r * 1.05, -r * 0.25); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#2a1f14'; ctx.fillRect(-r * 0.45, r * 0.05, r * 0.3, r * 0.3); ctx.fillRect(r * 0.2, r * 0.05, r * 0.3, r * 0.3);
  }
  ctx.restore();
}
function drawFleetSprite(f, x, y, z, face, sel, enemy) {
  let best = null, bt = -1;
  for (const s of f.ships) { const t = shipDef(s.type, f.owner).tier; if (t > bt) { bt = t; best = s.type; } }
  const im = shipImg(best, f.owner);
  if (!im) { drawShip(x, y, z, NAT[f.owner].color, sel, enemy); return; }
  const mineF = f.owner === G.player; if (mineF) z *= 1.2;
  const w = z * 3.1, h = w * im.naturalHeight / im.naturalWidth;
  ctx.save(); ctx.translate(x, y);
  if (mineF) { const g = ctx.createRadialGradient(0, z * 0.5, 0, 0, z * 0.5, w * 0.6); g.addColorStop(0, 'rgba(255,209,102,.75)'); g.addColorStop(1, 'rgba(255,209,102,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(0, z * 0.55, w * 0.6, z * 0.75, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, z * 0.6, w * 0.46, z * 0.36, 0, 0, 7); ctx.stroke(); }
  if (sel || enemy) { ctx.strokeStyle = sel ? '#ffffff' : '#ff4d4d'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, z * 0.55, w * 0.5, z * 0.45, 0, 0, 7); ctx.stroke(); }
  ctx.save(); ctx.scale(face, 1); ctx.drawImage(im, -w / 2, z * 0.75 - h, w, h); ctx.restore();
  ctx.fillStyle = NAT[f.owner].color; ctx.strokeStyle = '#2a1f14'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.rect(-w * 0.42, z * 0.75 - h - z * 0.1, z * 0.8, z * 0.55); ctx.fill(); ctx.stroke();
  if (f.id >= 0 && G.heroes && heroesFor('fleet', f.id).length) { ctx.fillStyle = '#d9a520'; ctx.font = `900 ${z * 0.9}px sans-serif`; ctx.textAlign = 'center'; ctx.fillText('★', -w * 0.42 + z * 0.4, z * 0.75 - h - z * 0.35); }
  if (f.ships.length > 1) { ctx.fillStyle = '#2a1f14'; ctx.beginPath(); ctx.arc(w * 0.42, z * 0.3, z * 0.42, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = `700 ${z * 0.6}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(f.ships.length, w * 0.42, z * 0.32); }
  ctx.restore();
}
function drawShip(x, y, z, col, sel, enemy) {
  ctx.save(); ctx.translate(x, y);
  if (sel) { ctx.fillStyle = 'rgba(255,209,102,.45)'; ctx.beginPath(); ctx.arc(0, 0, z * 1.25, 0, 7); ctx.fill(); }
  if (enemy) { ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, z * 1.15, 0, 7); ctx.stroke(); }
  ctx.fillStyle = '#5b3a1e'; ctx.strokeStyle = '#2a1f14'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(-z, z * 0.2); ctx.lineTo(z, z * 0.2); ctx.lineTo(z * 0.6, z * 0.7); ctx.lineTo(-z * 0.6, z * 0.7); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, z * 0.2); ctx.lineTo(0, -z); ctx.stroke();
  ctx.fillStyle = '#fffaf0'; ctx.beginPath(); ctx.moveTo(z * 0.08, -z * 0.85); ctx.quadraticCurveTo(z * 0.85, -z * 0.35, z * 0.08, z * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-z * 0.08, -z * 0.6); ctx.quadraticCurveTo(-z * 0.7, -z * 0.2, -z * 0.08, z * 0.1); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = col; ctx.fillRect(0, -z * 1.15, z * 0.55, z * 0.32);
  ctx.restore();
}

/* ================= 地圖互動（滑鼠／觸控） ================= */
const pts = new Map(); let drag = null, pinch = null, moved = false;
cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.offsetX, e.offsetY]); moved = false;
  if (pts.size === 1) drag = { x: e.offsetX, y: e.offsetY, cx: cam.x, cy: cam.y };
  if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), s: cam.s }; drag = null; } });
cv.addEventListener('pointermove', e => {
  if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.offsetX, e.offsetY]);
  if (pinch && pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); cam.s = pinch.s * d / pinch.d; moved = true; clampCam(); draw(); return; }
  if (drag) { const dx = e.offsetX - drag.x, dy = e.offsetY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true; if (moved) { cam.x = drag.cx - dx / cam.s; cam.y = drag.cy - dy / cam.s; clampCam(); draw(); } }
});
const up = e => { const was = pts.has(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { if (was && !moved && drag) tap(e.offsetX, e.offsetY); drag = null; } };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', e => { pts.delete(e.pointerId); drag = null; pinch = null; });
cv.addEventListener('wheel', e => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, e.deltaY < 0 ? 1.2 : 1 / 1.2); }, { passive: false });
function zoomAt(sx, sy, k) { const [wx, wy] = s2w(sx, sy); cam.s *= k; clampCam(); cam.x = wx - (sx - cw / 2) / cam.s; cam.y = wy - (sy - ch / 2) / cam.s; clampCam(); draw(); }
$('zin').onclick = () => zoomAt(cw / 2, ch / 2, 1.4); $('zout').onclick = () => zoomAt(cw / 2, ch / 2, 1 / 1.4);
$('zhome').onclick = () => { const p = port(me().cap); cam.x = p.lon + 180; cam.y = LAT0 - p.lat; cam.s = Math.max(cam.s, 8); clampCam(); draw(); };
function tap(sx, sy) {
  if (!G || ui.anim) return;
  // 1. 點到自己的艦隊
  for (const f of G.fleets) if (f.owner === G.player && f._sx != null && Math.hypot(f._sx - sx, f._sy - sy) < 16) { ui.fleet = f.id; ui.port = null; setTab('fleet'); hint(`已選取${f.name}：點選港口或海面設定航線`); draw(); return; }
  // 1b. 選取艦隊時點到敵方／海盜艦隊：攔截
  { const sf0 = ui.fleet && fleetById(ui.fleet); if (sf0) for (const f of G.fleets) if (f.owner !== G.player && atWar(f.owner, G.player) && f._sx != null && Math.hypot(f._sx - sx, f._sy - sy) < 16) { route(sf0, f.cell, null); toast(`${sf0.name}前往攔截${f.owner === 'pirate' ? f.name : NAT[f.owner].name + '艦隊'}（靠近時自動開戰）`); return; } }
  // 2. 點到港口
  const n = me(); let best = null, bd = 18;
  for (const p of G.ports) { if (!n.known[p.id]) continue; const [x, y] = w2s(p.lon + 180, LAT0 - p.lat); const d = Math.hypot(x - sx, y - sy); if (d < bd) { bd = d; best = p; } }
  if (best) { ui.port = best.id; setTab('port'); draw(); return; }
  // 3. 點到海面：設定選取艦隊的目的地
  const sf = ui.fleet && fleetById(ui.fleet);
  if (sf) {
    const [wx, wy] = s2w(sx, sy); const c = cellOf(wx - 180, LAT0 - wy);
    if (!ocean[c]) { hint('那裡是陸地，請點選海面或港口'); return; }
    route(sf, c, null);
  } else { ui.port = null; if (isMobile()) closeSheet(); render(); draw(); }
}
function route(f, cell, pid) {
  const path = findPath(f.cell, cell);
  if (!path) { toast('找不到航線'); return; }
  f.path = path; f.p0 = pathLen(f.cell, path);
  if (ownedPort(f)) { const n = me(), st0 = fstat(f), k = Math.min(st0.cargo - f.food, n.res.food); if (k > 0) { f.food += k; n.res.food -= k; } } // 出航前自動補糧
  const st = fstat(f), L = pathLen(f.cell, path), turns = Math.ceil(L / Math.max(1, st.spd)), foodTurns = Math.floor(f.food / st.cons);
  const ownDest = pid != null && port(pid).owner === G.player;
  toast(`航線設定：約 ${turns} 回合抵達` + (turns > foodTurns && !ownDest ? `（⚠ 糧食只夠 ${foodTurns} 回合）` : ''));
  hint(`${f.name} → ${pid != null ? port(pid).name : '指定海域'}，按「結束回合」開始航行`);
  if (isMobile()) closeSheet();
  render(); draw();
}

/* ================= 介面 ================= */
const TABS = [['dash', '總覽'], ['home', '本國'], ['build', '建設'], ['yard', '造船廠'], ['fleet', '艦隊'], ['port', '港口'], ['hero', '英雄'], ['diplo', '外交'], ['log', '日誌']];
const isMobile = () => window.matchMedia && matchMedia('(max-width:820px)').matches;
function setTab(t) { ui.tab = t; $('panel').classList.remove('min'); $('game').classList.remove('pmin'); if (isMobile()) $('game').classList.add('sheet'); render(); }
function closeSheet() { $('game').classList.remove('sheet'); renderNav(); }
const ICO = {
  home: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>', fleet: '<path d="M3 17h18l-3 4H6zM12 3v12M12 4l6 9h-6M12 6l-5 7h5"/>', port: '<circle cx="12" cy="5" r="2"/><path d="M12 7v14M5 13a7 7 0 0 0 14 0M8 10h8"/>',
  dash: '<rect x="3" y="3" width="8" height="8" rx="1"/><rect x="13" y="3" width="8" height="5" rx="1"/><rect x="13" y="10" width="8" height="11" rx="1"/><rect x="3" y="13" width="8" height="8" rx="1"/>',
  more: '<circle cx="5" cy="12" r="1.8"/><circle cx="12" cy="12" r="1.8"/><circle cx="19" cy="12" r="1.8"/>', end: '<path d="M5 4l12 8-12 8z"/>',
  build: '<path d="M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6"/>', yard: '<path d="M4 15h16l-2 5H6zM8 15V7h8v8M12 3v4"/>', hero: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
  diplo: '<path d="M4 12h16M12 4c3 3 3 13 0 16M12 4c-3 3-3 13 0 16"/><circle cx="12" cy="12" r="8"/>', log: '<path d="M6 3h10l3 3v15H6zM9 9h7M9 13h7M9 17h5"/>', adv: '<path d="M12 3a6 6 0 0 1 4 10.5V17H8v-3.5A6 6 0 0 1 12 3zM9 21h6"/>',
  daily: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>', save: '<path d="M5 3h11l3 3v15H5zM8 3v6h8V3M8 21v-7h8v7"/>',
};
const svgI = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICO[k]}</svg>`;
const NAV = [['home', '本國'], ['fleet', '艦隊'], ['end', '結束回合'], ['port', '港口'], ['dash', '總覽'], ['more', '更多']];
function renderNav() {
  const el = $('mnav'); if (!el || !G) return;
  const open = $('game').classList.contains('sheet'), more = ['build', 'yard', 'hero', 'diplo', 'log', 'more'];
  el.innerHTML = NAV.map(([k, t]) => k === 'end' ? `<button id="navEnd" data-act="navEnd">${svgI('end')}${t}</button>` : `<button id="nav-${k}" class="${open && (ui.tab === k || (k === 'more' && more.includes(ui.tab))) ? 'on' : ''}" data-act="nav" data-id="${k}">${svgI(k)}${t}</button>`).join('');
  const nm = $('nav-more'); if (nm) nm.classList.toggle('dot', !!(G.daily && dailyReady()));
  const tt = $('gripT'); if (tt) tt.textContent = ({ more: '更多', home: '本國', fleet: '艦隊', port: '港口', dash: '總覽', build: '建設', yard: '造船廠', hero: '英雄', diplo: '外交', log: '日誌' })[ui.tab] || '';
}
function pMore() {
  const it = [['tab', 'build', 'build', '城市建設'], ['tab', 'yard', 'yard', '造船廠'], ['tab', 'hero', 'hero', '英雄'], ['tab', 'diplo', 'diplo', '外交'], ['tab', 'log', 'log', '航海日誌'],
    ['advisor', '', 'adv', '顧問建議'], ['daily', '', 'daily', '每日任務'], ['questList', '', 'help', '新手任務'], ['help', '', 'help', '航海指南'], ['slots', '', 'save', '存檔／讀取'], ['music', '', 'help', '']];
  return `<div class="more">${it.map(([a, id, ic, t]) => (a === 'music' ? `<button data-act="music"><span style="font-size:22px;line-height:1">${MUS.on ? '♪' : '♪̸'}</span>音樂：${MUS.on ? '開' : '關'}</button>` : `<button data-act="${a}" data-id="${id}" class="${a === 'daily' && G.daily && dailyReady() ? 'dot' : ''}">${svgI(ic)}${t}</button>`)).join('')}</div><div class="btns" style="margin-top:14px"><button class="alt" data-act="restart">重新開始</button></div>`;
}
function updPill() {
  const el = $('ltPill'); if (!el || !G) return;
  const n = me(), busy = (n.build ? 1 : 0) + (n.shipQ.length ? 1 : 0) + G.fleets.filter(f => f.owner === G.player && f.path.length).length;
  const q = Math.min(G.q || 0, QUESTS.length), open = !$('lt').classList.contains('col');
  el.innerHTML = `${q < QUESTS.length ? `任務 <b>${q + 1}/${QUESTS.length}</b>・` : ''}進行中 <b>${busy}</b> ${open ? '▴' : '▾'}`;
}
function hint(t) { $('hint').textContent = t; }
let toastT = 0;
function toast(t) { const el = $('toast'); el.textContent = t; el.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => el.style.opacity = 0, 2600); }
function modal(html) { $('mbox').innerHTML = html; $('modal').classList.remove('hide'); }
function closeModal() { $('modal').classList.add('hide'); if (G && !$('game').classList.contains('hide')) MUS.play('sea'); showQueued(); }

function renderBar() {
  const n = me(), d = n.delta || {};
  $('me').innerHTML = `${portrait(G.player, G.gender, 46)}<div><b>${esc(G.cname)}</b><small>${NAT[G.player].name}・${dateStr()}</small></div>`;
  const sc = storeCap(n), dt = dv => dv != null ? `｜每回合 ${dv >= 0 ? '+' : ''}${fmt(dv)}` : '';
  const chip = (k, v, dv, tip, extra = '') => `<div class="r" tabindex="0" data-tip="${esc(tip)}">${ricon(k, 24)}<span class="rv"><b>${typeof v === 'number' ? fmt(v) : v}</b>${extra}${dv != null ? `<span class="${dv >= 0 ? 'up' : 'dn'}">${dv >= 0 ? '+' : ''}${fmt(dv)}</span>` : ''}</span></div>`;
  $('res').innerHTML =
    chip('gold', n.res.gold, d.gold, `金錢${dt(d.gold)}\n用來建設、造船、招募英雄與駐軍。\n來源：市場貿易、稅收、貿易站、殖民地、商品買賣。`) +
    chip('wood', n.res.wood, d.wood, `木材${dt(d.wood)}｜倉庫上限 ${fmt(sc)}\n用來建設與造船、修船。\n來源：伐木、殖民地、港口交易。`) +
    chip('ore', n.res.ore, d.ore, `礦石${dt(d.ore)}｜倉庫上限 ${fmt(sc)}\n用來建設、造船與升級砲台。\n來源：採礦、殖民地、港口交易。`) +
    chip('food', n.res.food, d.food, `食物${dt(d.food)}｜倉庫上限 ${fmt(sc)}\n人口每回合會吃掉食物，也是艦隊出海的糧食。\n變成負數時人口會減少。`) +
    chip('pop', n.pop, d.pop, `人口｜上限 ${fmt(popCap(n))}\n分配到貿易、伐木、採礦、種田與士兵。\n食物有盈餘才會成長；升級民居可提高上限。`, `<i class="cap">／${fmt(popCap(n))}</i>`) +
    chip('mil', garrison(n), null, `駐軍\n首都的守軍人數（人口 × 士兵比例）。\n也是可以裝上船的士兵來源。`) +
    chip('date', dateStr(), null, `日期\n每結束一回合前進一個月。`);
}
function renderProg() {
  const el = $('prog'); if (!el || !G) return;
  const n = me(), rows = [];
  const bar = (cls, pct) => `<div class="hp"><b class="${cls}" style="width:${Math.max(4, Math.min(100, pct))}%"></b></div>`;
  if (n.build) { const tot = n.bld[n.build.key] + 1, left = n.build.turns; rows.push(`<button class="pg" data-act="tab" data-id="build"><div class="row sp"><b>🏗 ${BLD[n.build.key].name} → Lv${tot}</b><span>剩 ${left} 回合</span></div>${bar('bd', (tot - left) / tot * 100)}</button>`); }
  if (n.shipQ.length) { const q = n.shipQ[0], d = shipDef(q.type, G.player), tot = d.turns; rows.push(`<button class="pg" data-act="tab" data-id="yard"><div class="row sp"><b>⚓ ${d.name}${n.shipQ.length > 1 ? `（後面還有 ${n.shipQ.length - 1} 艘）` : ''}</b><span>剩 ${q.turns} 回合</span></div>${bar('sh', (tot - q.turns) / tot * 100)}</button>`); }
  for (const f of G.fleets) {
    if (f.owner !== G.player || !f.path.length) continue;
    const rem = pathLen(f.cell, f.path); if (!f.p0 || f.p0 < rem) f.p0 = rem;
    const st = fstat(f), turns = Math.ceil(rem / Math.max(1, st.spd)), dest = G.ports.find(p => p.dock === f.path[f.path.length - 1] && n.known[p.id]);
    rows.push(`<button class="pg" data-act="selFleet" data-id="${f.id}"><div class="row sp"><b>⛵ ${f.name} → ${dest ? dest.name : '指定海域'}</b><span>約 ${turns} 回合</span></div>${bar('', (f.p0 - rem) / f.p0 * 100)}</button>`);
  }
  const news = G.turn > 0 ? G.log.filter(l => l.t === G.turn - 1).slice(0, 3) : [];
  const min = ui.progMin;
  el.innerHTML = `<button id="progHead" aria-expanded="${!min}">本回合進度<span>${rows.length ? `${rows.length} 項進行中` : '無進行中'} ${min ? '▸' : '▾'}</span></button>` + (min ? '' : (rows.join('') || '<div class="pgn">沒有施工、造船或航行中的艦隊。</div>') + (news.length ? `<div class="pgn">上回合：${news.map(l => l.m).join('<br>')}</div>` : ''));
  el.classList.remove('hide');
  if (!el._b) { el._b = 1; el.addEventListener('click', e => { if (e.target.closest('#progHead')) { ui.progMin = !ui.progMin; renderProg(); } }); }
}
function render() {
  if (!G) return;
  renderBar(); renderProg(); renderNav(); updPill();
  $('tabs').innerHTML = TABS.map(([k, t]) => `<button class="${ui.tab === k ? 'on' : ''}" data-act="tab" data-id="${k}">${t}</button>`).join('');
  const f = { more: pMore, dash: pDash, home: pHome, build: pBuild, yard: pYard, fleet: pFleet, port: pPort, hero: pHero, diplo: pDiplo, log: pLog }[ui.tab];
  $('body').innerHTML = f();
}
function pHome() {
  const n = me(), N = NAT[G.player], a = allocPct(n), p = n.pop;
  const out = { trade: `+${fmt(p * a.trade / 100 * 15 * (1 + 0.25 * (n.bld.market - 1)) * (N.bonus.trade || 1))} 金`, wood: `+${fmt(p * a.wood / 100 * 20 * (1 + 0.25 * (n.bld.lumber - 1)))} 木`, ore: `+${fmt(p * a.ore / 100 * 12 * (1 + 0.25 * (n.bld.mine - 1)))} 礦`, farm: `+${fmt(p * a.farm / 100 * 20 * (1 + 0.25 * (n.bld.farm - 1)))} 糧（全國消耗 ${fmt(p * 0.06)}）`, mil: `駐軍 ${fmt(garrison(n))}，戰力倍率 ×${sMult(n).toFixed(2)}` };
  let h = `<div class="row">${portrait(G.player, G.gender, 96)}<div><h2>${N.name}・${N.capital}</h2><div class="muted">${N.fleet}｜${N.perk}</div></div></div>`;
  h += `<h3>人口分配</h3><div class="card"><div class="alloc">` + JOBS.map(([k, t]) => `<label for="al-${k}" class="jl" tabindex="0" aria-label="${t}" data-tip="${t}｜${JOBTIP[k]}">${ricon({ trade: 'gold', farm: 'food' }[k] || k, 26)}</label><input type="range" id="al-${k}" min="0" max="60" value="${n.alloc[k]}" data-alloc="${k}"><b>${Math.round(a[k] * 100)}%</b><small>${fmt(p * a[k])} 人・${out[k]}</small>`).join('') + `</div></div>`;
  h += `<h3>資源市場</h3>` + resMarketHtml();
  h += `<div class="btns"><button class="alt" data-act="advisor">顧問建議</button><button class="alt" data-act="slots">存檔／讀取</button><button class="alt" data-act="restart">重新開始</button></div>`;
  return h;
}
function pBuild() {
  const n = me();
  let h = `<h2>城市建設</h2><p class="muted">主城等級是其他建築的上限，一次只能進行一項工程。</p>`;
  if (n.build) h += `<div class="card"><b>施工中：</b>${BLD[n.build.key].name} → ${n.bld[n.build.key] + 1} 級（剩 ${n.build.turns} 回合）</div>`;
  for (const k of BKEYS) {
    const b = BLD[k], lv = n.bld[k], cost = buildCost(n, k), maxed = lv >= b.max, capped = k !== 'city' && lv >= n.bld.city;
    const dis = n.build || maxed || capped || !canPay(n, cost);
    h += `<div class="card bcard"><div class="row sp"><b>${b.name} <span class="badge">Lv ${lv}</span></b><button data-act="build" data-id="${k}" ${dis ? 'disabled' : ''}>${lv ? '升級' : '興建'}</button></div><div class="muted">${b.desc}</div>` +
      (maxed ? '<div class="cost">已達最高等級</div>' : capped ? `<div class="cost">需要主城 ${lv + 1} 級</div>` : `<div class="cost">${costHtml(n, cost)}・${lv + 1} 回合</div>`) + `</div>`;
  }
  return h;
}
function pYard() {
  const n = me();
  let h = `<h2>造船廠 <span class="badge">Lv ${n.bld.yard}</span></h2><p class="muted">造船廠等級決定可建造的船種。新船會停在${port(n.cap).name}。</p>`;
  if (n.shipQ.length) h += `<div class="card"><b>建造中：</b>${n.shipQ.map((q, i) => `${shipDef(q.type, G.player).name}${i === 0 ? `（剩 ${q.turns} 回合）` : ''}`).join('、')}</div>`;
  STYPES.forEach((t, i) => {
    const d = shipDef(t, G.player), lock = n.bld.yard < d.tier, dis = lock || !canPay(n, d.cost) || n.shipQ.length >= 5;
    h += `<div class="card ${lock ? 'lock' : ''}">${SHIP_IMG[t] ? `<img src="${shipSrc(t, G.player)}" alt="${d.name}" style="float:right;height:76px;margin:-4px 0 0 8px">` : ''}<div class="row sp"><b>${d.name}${t === 'flag' ? ' <span class="badge">國家旗艦</span>' : ''}</b><button data-act="ship" data-id="${t}" ${dis ? 'disabled' : ''}>${lock ? `需 Lv${d.tier}` : '建造'}</button></div>
    <div class="stat">${sti('hp', d.hp)}${sti('atk', d.atk)}${sti('rng', d.rng)}${sti('spd', d.spd)}${sti('troop', d.troop)}${sti('cargo', d.cargo)}</div>
    <div class="cost" style="margin-top:4px">${costHtml(n, d.cost)}・${d.turns} 回合・維護費 ${d.tier * 2} 金／回合</div></div>`;
  });
  return h;
}
function fleetLoc(f) {
  if (f.dock != null) return `停泊於 ${port(f.dock).name}`;
  const [x, y] = cxy(f.cell); return `海上（${(LAT0 - y).toFixed(0)}°, ${(x - 180).toFixed(0)}°）`;
}
function pFleet() {
  const n = me(), mine = G.fleets.filter(f => f.owner === G.player);
  let h = `<h2>我的艦隊</h2>`;
  if (!mine.length) return h + '<p class="muted">目前沒有艦隊，到造船廠建造船艦吧。</p>';
  for (const f of mine) {
    const st = fstat(f);
    h += `<div class="card" style="${f.id === ui.fleet ? 'border:2px solid var(--acc)' : ''}"><div class="row sp"><b>${f.name}</b><button class="alt" data-act="selFleet" data-id="${f.id}">${f.id === ui.fleet ? '已選取' : '選取'}</button></div>
    <div class="muted">${f.ships.length} 艘・${fleetLoc(f)}${f.path.length ? `・航行中（約 ${Math.ceil(pathLen(f.cell, f.path) / Math.max(1, st.spd))} 回合）` : ''}</div></div>`;
  }
  const f = ui.fleet && fleetById(ui.fleet);
  if (!f) return h + '<p class="muted">選取艦隊後，點地圖上的港口或海面即可設定航線。</p>';
  const st = fstat(f), here = f.dock != null ? port(f.dock) : null, own = here && here.owner === G.player, isCap = here && here.id === n.cap;
  h += `<h3>${f.name}詳情</h3><div class="card">
  <div class="stat">${sti('spd', st.spd)}${sti('atk', fmt(st.atk))}${sti('rng', st.rng)}${sti('troop', fmt(f.soldiers), `<i>／${st.troop}</i>`)}${sti('cargo', fmt(f.food), `<i>／${st.cargo}</i>`)}${sti('cons', st.cons, '<i>／回合</i>')}<span class="sti" style="grid-column:1/-1" data-tip="${STIP.hold}">${ricon('hold', 17)}<b>${goodsUsed(f)}</b><i>／${goodsCap(f)}</i>${goodsUsed(f) ? `<i>：${goodsText(f)}</i>` : ''}</span></div>
  ${heroSlotsHtml('fleet', f.id)}
  <p class="muted">續航：約 ${Math.floor(f.food / st.cons)} 回合，航程約 ${fmt(Math.floor(f.food / st.cons) * st.spd * 55)} 公里</p>
  ${f.ships.map((s, i) => { const d = shipDef(s.type, G.player), up = isCap ? upgradeInfo(s) : null; return `<div style="margin:6px 0"><div class="row sp"><span>${d.name}</span><span class="muted">${fmt(s.hp)}／${d.hp}</span></div><div class="hp"><b style="width:${s.hp / d.hp * 100}%"></b></div>${up ? `<div class="row sp upg"><span class="cost">升級為<b>${up.def.name}</b>：${up.lock ? `需造船廠 Lv${up.def.tier}` : costHtml(n, up.cost)}</span><button class="alt" data-act="shipUp" data-id="${i}" ${up.lock || !canPay(n, up.cost) ? 'disabled' : ''}>升級</button></div>` : ''}</div>`; }).join('')}
  ${!isCap && f.ships.some(s => s.type !== 'flag') ? `<p class="muted" style="margin:4px 0 0">停泊在首都時可以把船升級成更高等級。</p>` : ''}
  <div class="btns">
   ${isCap ? `<button data-act="load" data-id="50">裝載士兵 +50</button><button data-act="load" data-id="999">裝滿士兵</button>` : `<p class="muted" style="flex-basis:100%;margin:0">裝載士兵要停泊在首都${port(n.cap).name}${here && here.owner === G.player ? '，或從殖民地駐軍裝載' : ''}。${f.path.length && f.path[f.path.length - 1] === port(n.cap).dock ? '艦隊正在返回首都。' : ''}</p>${f.path.length && f.path[f.path.length - 1] === port(n.cap).dock ? '' : `<button data-act="sail" data-id="${n.cap}">返回首都裝兵</button>`}`}
   ${here && here.owner === G.player && !isCap && here.garrison > 0 ? `<button data-act="loadCol">從駐軍裝載</button>` : ''}
   ${own && f.soldiers > 0 ? `<button class="alt" data-act="unload">卸下士兵</button>` : ''}
   ${own ? `<button class="alt" data-act="supply">補滿糧食</button>` : ''}
   ${own && st.hp < st.mhp ? `<button class="alt" data-act="repair">修理（木材 ${fmt((st.mhp - st.hp) * 0.5)}）</button>` : ''}
   ${f.ships.length > 1 && f.dock != null ? `<button class="alt" data-act="split">拆出一艘</button>` : ''}
   ${G.fleets.some(o => o !== f && o.owner === G.player && o.dock != null && o.dock === f.dock) ? `<button class="alt" data-act="merge">合併同港艦隊</button>` : ''}
   ${f.path.length ? `<button class="red" data-act="stop">取消航線</button>` : ''}
   ${here ? `<button class="alt" data-act="gotoPort" data-id="${here.id}">港口行動</button>` : ''}
  </div></div>`;
  return h;
}
function threatNear(p, deg = 12) {
  return G.fleets.some(f => f.ships.length && (f.owner === 'pirate' || (p.owner && atWar(f.owner, p.owner))) && (() => { const [x, y] = cxy(f.cell); return degDist(p, { lon: x - 180, lat: LAT0 - y }) < deg; })());
}
function heroOptions(cur) {
  return `<option value="">（無英雄）</option>` + myHeroes().map(h => `<option value="${h.id}" ${cur && cur.id === h.id ? 'selected' : ''}>${esc(h.name)}・${heroWhere(h.id)}</option>`).join('');
}
function garCap(p) { return p.size * 150; }
function fortCost(p) { const l = (p.fort || 0) + 1; return { gold: 200 * l, ore: 150 * l }; }
function colonyMgmt(p) {
  const n = me(), h = portHero(p);
  let s = `<div class="card"><b>${p.kind === 'cap' ? '首都管理' : '殖民地管理'}</b>`;
  if (p.kind !== 'cap') {
    const c = fortCost(p);
    s += `<div class="row sp" style="margin-top:6px"><span>駐軍 <b>${fmt(p.garrison)}</b>／${garCap(p)}</span><span class="row"><button class="alt" data-act="garr" data-id="20" ${n.res.gold < 40 || p.garrison >= garCap(p) ? 'disabled' : ''}>招募 +20（40 金）</button><button class="alt" data-act="garr" data-id="100" ${n.res.gold < 200 || p.garrison >= garCap(p) ? 'disabled' : ''}>+100（200 金）</button></span></div>
    <div class="row sp" style="margin-top:6px"><span>砲台 <b>Lv ${p.fort || 0}</b>／3<br><span class="muted">${(p.fort || 0) < 3 ? costHtml(n, c) : '已達最高'}</span></span><button class="alt" data-act="fortUp" ${(p.fort || 0) >= 3 || !canPay(n, c) ? 'disabled' : ''}>升級砲台</button></div>
    <p class="muted" style="margin:6px 0 0">防禦戰力約 ${fmt(defPower(p))}。駐軍太少容易被海盜洗劫，也可能叛亂。</p>`;
  } else s += `<p class="muted" style="margin:6px 0 0">首都駐軍來自「本國」的士兵人口分配，砲台在「本國」的海岸砲台升級。</p>`;
  s += heroSlotsHtml('port', p.id) + (h ? `<p class="muted" style="margin:4px 0 0">合計：收入 +${Math.round(h.trade * (p.kind === 'cap' ? 0.4 : 0.5))}%・資源 +${Math.round(h.admin * (p.kind === 'cap' ? 0.3 : 0.5))}%・防禦 +${Math.round(h.war * 0.5)}%（最強者全額，其他英雄各算一半）</p>` : '') + `</div>`;
  return s;
}
function tavernHtml(p, docked) {
  const list = Object.keys(G.heroes).filter(k => G.heroes[k].loc === p.id && !G.heroes[k].owner).map(k => HD[k]);
  if (!list.length) return '';
  return `<div class="card"><b>酒館</b>` + list.map(h => `<div class="row sp" style="margin-top:6px"><span class="row">${heroBadge(h, 36)}<span><b>${esc(h.name)}</b><br><span class="muted">${skillText(h)}</span></span></span><span class="row"><button data-act="hire" data-id="${h.id}" ${!docked || me().res.gold < heroCost(h) ? 'disabled' : ''}>招募 ${fmt(heroCost(h))} 金</button>${G.tickets ? `<button class="alt" data-act="hireTicket" data-id="${h.id}" ${!docked ? 'disabled' : ''}>用招募券</button>` : ''}</span></div>`).join('') + (docked ? '' : `<p class="muted" style="margin:6px 0 0">派艦隊停靠這裡才能招募。</p>`) + `</div>`;
}
function pPort() {
  const n = me();
  if (ui.port == null) return '<h2>港口</h2><p class="muted">點選地圖上的港口查看資訊。城堡是首都、房屋是貿易城、草屋是原住民部落、黑旗是海盜巢穴。</p><div class="btns"><button data-act="conquest">佔領難易度一覽</button></div>' + marketHtml();
  const p = port(ui.port);
  const kind = { cap: '首都', city: '貿易城', tribe: '原住民部落', lair: '海盜巢穴' }[p.kind];
  let h = `<h2>${p.name} <span class="badge">${kind}</span></h2>`;
  if (canTarget(p)) { const o = conquestOdds(p); if (o) { const d = diffOf(o.pct); h += `<div class="cqbar" style="--dc:${d[2]}"><span class="cqd" style="background:${d[2]}">${d[1]}<b>${o.pct}%</b></span><span>佔領難易度（以「${esc(o.f.name)}」裝滿 ${fmt(o.full)} 名士兵估算${o.short ? `，目前只有 ${fmt(o.f.soldiers)} 人` : ''}）</span><button class="alt" data-act="conquest">全部比較</button></div>`; } }
  else if (p.owner && p.owner !== G.player && p.kind !== 'cap') h += `<p class="muted" style="margin:0 0 6px">與${NAT[p.owner].name}和平中，不能進攻這個港口。</p>`;
  const sf = ui.fleet && fleetById(ui.fleet);
  const here = G.fleets.filter(f => f.owner === G.player && f.dock === p.id);
  const f = (sf && sf.dock === p.id) ? sf : here[0];
  if (p.kind === 'lair') {
    const cnt = G.fleets.filter(x => x.owner === 'pirate' && x.lair === p.id).length;
    h += `<div class="card"><div class="stat"><span>守備 ${fmt(p.def)}</span><span>出沒艦隊 ${cnt}</span><span>${p.down ? `重建中（${p.down - G.turn} 回合）` : '活躍中'}</span></div><p class="muted" style="margin:6px 0 0">海盜會從這裡出航，劫掠附近的商船與殖民地。攻破巢穴可獲得大量戰利品，還有機會說服海盜英雄加入。</p></div>`;
    if (sf && sf.dock !== p.id) h += `<div class="btns"><button data-act="sail" data-id="${p.id}">⛵ 派${sf.name}前往</button></div>`;
    if (f) h += `<div class="card"><b>攻打巢穴</b><p class="muted">我方士兵 ${fmt(f.soldiers)}（戰力 ${fmt(f.soldiers * sMult(n) * (1 + hb(f, 'board') + heroWar(f)))}）；守軍約 ${fmt(p.def)}。</p>${p.down ? '' : oddsHtml(f, p)}<button class="red" data-act="attack" ${p.down || f.soldiers < 1 ? 'disabled' : ''}>發動進攻</button></div>`;
    return h;
  }
  h += `<div class="card"><div class="stat"><span>規模 ${'★'.repeat(p.size)}</span><span>歸屬 ${p.owner ? NAT[p.owner].name : '中立'}</span><span>${p.kind === 'cap' ? `駐軍 ${fmt(garrison(nat(p.owner)))}` : p.owner ? `駐軍 ${fmt(p.garrison)}` : `守備 ${fmt(p.def)}`}</span>
  ${p.spec ? `<span>便宜資源 ${RNAME[p.spec]}</span><span>缺乏資源 ${RNAME[p.need]}</span>` : ''}<span>貿易站 ${p.posts.length}</span></div>`;
  { const k = pg(p); h += `<p style="margin:8px 0 0;font-size:14px"><b>特產：</b>${k.make.map(goodTag).join(' ') || '—'}<br><b>高價收購：</b>${k.want.slice(0, 5).map(goodTag).join(' ')}</p>`; }
  if (p.kind !== 'cap') { const inc = portIncome(p, G.player); h += `<p class="muted">${p.owner === G.player ? '每回合收入' : '佔領後每回合'}：金錢 +${inc.gold}${inc.res ? `、${RNAME[inc.res]} +${inc.amt}` : ''}｜貿易站每回合 +${postIncome(p, G.player)} 金</p>`; }
  if (p.owner && threatNear(p)) h += `<p style="color:var(--acc);font-weight:700;margin:4px 0 0">⚠ 附近有海盜或敵艦出沒</p>`;
  h += `<div class="btns"><button class="alt" data-act="allPrices">查看全港行情</button></div></div>`;
  if (p.owner === G.player) h += colonyMgmt(p);
  h += tavernHtml(p, !!f);
  if (sf && sf.dock !== p.id) h += `<div class="btns"><button data-act="sail" data-id="${p.id}">⛵ 派${sf.name}前往</button></div>`;
  if (!here.length) return h + `<p class="muted">${sf ? '' : '先在「艦隊」選取一支艦隊，再派往這裡。'}需要有艦隊停泊在此港口才能交易、建立貿易站或進攻。</p>`;
  h += `<h3>${f.name}在港行動</h3>`;
  const hostile = p.owner && p.owner !== G.player && atWar(G.player, p.owner);
  if (!hostile) h += goodsHtml(f, p);
  if (p.owner !== G.player && !hostile) {
    const used = G.traded[p.id] || 0, left = 600 - used;
    h += `<h3>資源市場</h3>` + resMarketHtml(p.id) + `<div class="btns"><button class="alt" data-act="buyFood">購買${f.name}船上補給（${fmt(portPrice(p, 'food', false, G.player) * 100)} 金／100）</button></div>`;
    if (!p.posts.includes(G.player)) h += `<div class="card"><div class="row sp"><span><b>建立貿易站</b><br><span class="muted">每回合 +${postIncome(p, G.player)} 金</span></span><button data-act="post" ${n.res.gold < 250 * p.size ? 'disabled' : ''}>${fmt(250 * p.size)} 金</button></div></div>`;
  }
  if (p.owner !== G.player) {
    const canAtk = !p.owner || hostile;
    h += `<div class="card"><b>${p.kind === 'cap' ? '劫掠首都' : '進攻佔領'}</b><p class="muted">我方士兵 ${fmt(f.soldiers)}（戰力 ${fmt(f.soldiers * sMult(n) * (1 + hb(f, 'board') + heroWar(f)))}）；守軍戰力約 ${fmt(defPower(p))}，港口砲台未被摧毀時再 ×1.3。${p.owner && !hostile ? `與${NAT[p.owner].name}處於和平，需先在「外交」宣戰。` : ''}</p>${canAtk ? oddsHtml(f, p) : ''}<button class="red" data-act="attack" ${!canAtk || f.soldiers < 1 ? 'disabled' : ''}>發動進攻</button></div>`;
  }
  return h;
}
function statBar(lab, v) { return `<span class="sb"><i>${lab}</i><b><em style="width:${v}%"></em></b><u>${v}</u></span>`; }
function pHero() {
  const n = me(), mine = myHeroes();
  let h = `<h2>英雄</h2><p class="muted">英雄可以指揮艦隊（每支最多 3 位，技能可疊加，武力提高接舷戰力），或鎮守港口（首都 3 位、殖民地 2 位；商才提高收入、治理提高資源、武力提高防禦）。</p>`;
  if (!mine.length) h += `<div class="card muted">還沒有英雄。可以在下方首都酒館招募，或到港口酒館尋找流浪英雄，打敗海盜也有機會說服他們加入。</div>`;
  const targets = [...G.fleets.filter(f => f.owner === G.player).map(f => [`fleet:${f.id}`, `指揮${f.name}（${heroesFor('fleet', f.id).length}／3）`]), ...G.ports.filter(p => p.owner === G.player).map(p => [`port:${p.id}`, `鎮守${p.name}（${heroesFor('port', p.id).length}／${heroSlots('port', p.id)}）`])];
  for (const x of mine) {
    const a = G.heroes[x.id].at, cur = a ? `${a.t}:${a.id}` : '';
    h += `<div class="card"><div class="row">${heroBadge(x, 48)}<div style="flex:1"><b style="font-size:16px">${esc(x.name)}</b> <span class="badge">${x.origin === 'pirate' ? '海盜' : x.origin === 'free' ? '在地' : NAT[x.origin].name}</span><br><span style="color:var(--ok);font-weight:700;font-size:13px">${skillText(x)}</span></div></div>
    <div class="sbs">${statBar('統率', x.lead)}${statBar('武力', x.war)}${statBar('商才', x.trade)}${statBar('治理', x.admin)}</div>
    <div class="row sp" style="margin-top:8px"><span class="muted">目前：${heroWhere(x.id)}</span><select data-hero="${x.id}"><option value="">待命</option>${targets.map(([v, t]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>`;
  }
  const pool = Object.keys(HD).filter(k => HD[k].origin === G.player && !G.heroes[k].owner).map(k => HD[k]);
  h += `<h3>首都酒館</h3>`;
  h += pool.length ? pool.map(x => `<div class="card"><div class="row sp"><span class="row">${heroBadge(x, 40)}<span><b>${esc(x.name)}</b><br><span class="muted">${skillText(x)}｜統${x.lead} 武${x.war} 商${x.trade} 治${x.admin}</span></span></span><span class="row"><button data-act="hireCap" data-id="${x.id}" ${n.res.gold < heroCost(x) ? 'disabled' : ''}>招募 ${fmt(heroCost(x))} 金</button>${G.tickets ? `<button class="alt" data-act="hireTicket" data-id="${x.id}">用招募券</button>` : ''}</span></div></div>`).join('') : '<p class="muted">本國英雄都已招募。</p>';
  const wand = Object.keys(G.heroes).filter(k => G.heroes[k].loc != null && !G.heroes[k].owner && n.known[G.heroes[k].loc]);
  if (wand.length) h += `<h3>流浪英雄情報</h3><div class="card">` + wand.map(k => `<div class="row sp" style="margin:4px 0"><span>${esc(HD[k].name)}（${skillText(HD[k])}）</span><button class="alt" data-act="focusPort" data-id="${G.heroes[k].loc}">${port(G.heroes[k].loc).name}</button></div>`).join('') + `</div>`;
  return h;
}
function pDash() {
  const n = me(), d = n.delta || {}, mine = G.ports.filter(p => p.owner === G.player), fl = G.fleets.filter(f => f.owner === G.player), posts = G.ports.filter(p => p.posts.includes(G.player) && p.owner !== G.player);
  const chip = (t, v) => `<div class="kp"><small>${t}</small><b>${v}</b></div>`;
  let h = `<h2>總覽</h2><div class="kps">${chip('每回合金錢', `${(d.gold || 0) >= 0 ? '+' : ''}${fmt(d.gold || 0)}`)}${chip('殖民地', mine.length - 1)}${chip('貿易站', posts.length)}${chip('艦隊／船', `${fl.length}／${fl.reduce((t, f) => t + f.ships.length, 0)}`)}${chip('英雄', myHeroes().length)}${chip('國力', fmt(strength(G.player)))}</div>`;
  h += `<h3>我的港口</h3><div class="card" style="padding:6px 8px"><table class="gtab"><tr><th>港口</th><th>防禦</th><th>英雄</th><th>收入</th><th></th></tr>`;
  for (const p of mine) {
    const hh = portHero(p), inc = p.kind === 'cap' ? null : portIncome(p, G.player);
    const warn = threatNear(p) ? '<span class="warn">敵艦接近</span>' : (p.kind !== 'cap' && p.garrison < 30 ? '<span class="warn">駐軍薄弱</span>' : '');
    h += `<tr><td><b>${p.name}</b><br><span class="muted">${p.kind === 'cap' ? '首都' : '殖民地'}</span> ${warn}</td><td>${fmt(defPower(p))}${p.kind !== 'cap' ? `<br><span class="muted">兵 ${p.garrison}・砲 ${p.fort || 0}</span>` : ''}</td><td>${hh ? esc(hh.name) : '—'}</td><td>${inc ? `${inc.gold} 金${inc.res ? `<br><span class="muted">${RNAME[inc.res]} ${inc.amt}</span>` : ''}` : '本國'}</td><td><button class="alt" data-act="focusPort" data-id="${p.id}">管理</button></td></tr>`;
  }
  h += `</table></div>`;
  if (posts.length) h += `<h3>貿易站</h3><div class="card">${posts.map(p => `<button class="alt" style="margin:2px" data-act="focusPort" data-id="${p.id}">${p.name} +${postIncome(p, G.player)}</button>`).join('')}</div>`;
  h += `<h3>我的艦隊</h3><div class="card" style="padding:6px 8px"><table class="gtab"><tr><th>艦隊</th><th>位置</th><th>英雄</th><th>兵／糧</th><th></th></tr>`;
  for (const f of fl) {
    const st = fstat(f), hh = heroesFor('fleet', f.id).map(x => x.name).join('、');
    h += `<tr><td><b>${f.name}</b><br><span class="muted">${f.ships.length} 艘${goodsUsed(f) ? `・貨 ${goodsUsed(f)}` : ''}</span></td><td>${f.dock != null ? port(f.dock).name : '海上'}${f.path.length ? '<br><span class="muted">航行中</span>' : ''}</td><td>${hh ? esc(hh) : '—'}</td><td>${f.soldiers}／${Math.floor(f.food / st.cons)}回</td><td><button class="alt" data-act="selFleet" data-id="${f.id}">選取</button></td></tr>`;
  }
  h += `</table></div>`;
  const near = G.ports.filter(p => p.kind === 'lair' && n.known[p.id]);
  if (near.length) h += `<h3>已知海盜巢穴</h3><div class="card">${near.map(p => `<button class="alt" style="margin:2px" data-act="focusPort" data-id="${p.id}">${p.name}${p.down ? '（已摧毀）' : ''}</button>`).join('')}</div>`;
  return h;
}
function goodTag(g) { return `<span class="gt" style="--c:${GOODS[g][2]}">${GOODS[g][0]}</span>`; }
function goodsHtml(f, p) {
  const k = pg(p), used = goodsUsed(f), cap = goodsCap(f), n = me();
  const list = GK.filter(g => k.make.includes(g) || (f.goods && f.goods[g] > 0) || k.want.includes(g));
  let h = `<div class="card"><div class="row sp"><b>商品貿易</b><span class="muted">貨艙 ${used}／${cap} 箱</span></div><table class="gtab"><tr><th>商品</th><th>買價</th><th>賣價</th><th>船上</th><th></th></tr>`;
  const nn = me(), known = G.ports.filter(q => q !== p && nn.known[q.id] && q.kind !== 'lair' && !(q.owner && atWar(G.player, q.owner))), tb = 1 + hb(f, 'trade');
  const best = (g, sp) => { let b = null; for (const q of known) { const v = goodPrice(q, g, true, G.player) * tb; if (!b || v > b.v) b = { q, v }; } return !b ? null : b.v <= sp ? 'here' : b; };
  for (const g of list) {
    const can = k.make.includes(g), have = (f.goods && f.goods[g]) || 0, bp = goodPrice(p, g, false, G.player), sp = goodPrice(p, g, true, G.player) * (1 + hb(f, 'trade'));
    h += `<tr><td>${goodTag(g)}</td><td>${can ? fmt(bp) : '—'}</td><td class="${k.want.includes(g) ? 'hi' : ''}">${fmt(sp)}</td><td>${have || ''}</td><td class="gb">${can ? `<button class="alt" data-act="gbuy" data-id="${g}" ${used >= cap || n.res.gold < bp ? 'disabled' : ''}>買10</button><button class="alt" data-act="gbuyall" data-id="${g}" ${used >= cap || n.res.gold < bp ? 'disabled' : ''}>全買</button>` : ''}${have ? `<button class="alt" data-act="gsell" data-id="${g}">賣10</button><button class="alt" data-act="gsellall" data-id="${g}">全賣</button>` : ''}</td></td></tr>${(() => { const b = best(g, sp); return b && b !== 'here' ? `<tr class="gbrow"><td colspan="5"><button class="alt" data-act="sail" data-id="${b.q.id}">⛵ 最高賣價：${esc(b.q.name)} <b>${fmt(b.v)}</b>（+${Math.round((b.v / sp - 1) * 100)}%）前往</button></td></tr>` : b === 'here' ? `<tr class="gbrow"><td colspan="5" class="muted">這裡就是已知港口中賣價最高的</td></tr>` : ''; })()}`;
  }
  return h + `</table><p class="muted" style="margin:6px 0 0">同一港口連續買賣，價格會變動，幾個回合後恢復。</p></div>`;
}
function priceTable() {
  const n = me(), g = ui.mgood || 'spice', view = ui.mview || 'good';
  const ports = G.ports.filter(p => n.known[p.id] && p.kind !== 'lair' && !(p.owner && atWar(G.player, p.owner)));
  let h = `<h3>全港行情</h3><div class="btns" style="margin-top:0"><button class="${view === 'good' ? '' : 'alt'}" data-act="mview" data-id="good">依商品</button><button class="${view === 'all' ? '' : 'alt'}" data-act="mview" data-id="all">全部價格表</button></div>`;
  if (view === 'good') {
    h += `<div class="chips">${GK.map(k => `<button class="gchip ${k === g ? 'on' : ''}" style="--c:${GOODS[k][2]}" data-act="mgood" data-id="${k}">${GOODS[k][0]}</button>`).join('')}</div>`;
    const rows = ports.map(p => ({ p, can: pg(p).make.includes(g), b: goodPrice(p, g, false, G.player), s: goodPrice(p, g, true, G.player), want: pg(p).want.includes(g) })).sort((a, b) => b.s - a.s);
    h += `<div class="card" style="padding:6px 8px"><table class="gtab"><tr><th>港口</th><th>買價</th><th>賣價</th><th></th></tr>` + rows.map(r => `<tr><td>${r.p.name}${r.p.owner === G.player ? ' <span class="badge">我方</span>' : ''}</td><td>${r.can ? `<b>${fmt(r.b)}</b>` : '<span class="muted">不產</span>'}</td><td class="${r.want ? 'hi' : ''}">${fmt(r.s)}</td><td><button class="alt" data-act="focusPort" data-id="${r.p.id}">前往</button></td></tr>`).join('') + `</table><p class="muted" style="margin:6px 0 0">依賣價由高到低排列；綠色是高價收購。買價只在產地有。</p></div>`;
  } else {
    h += `<div class="card scroll" style="padding:6px 8px"><table class="gtab mtx"><tr><th>港口</th>${GK.map(k => `<th>${GOODS[k][0]}</th>`).join('')}</tr>` +
      ports.map(p => { const k = pg(p); return `<tr><td><button class="lnk" data-act="focusPort" data-id="${p.id}">${p.name}</button></td>${GK.map(x => `<td class="${k.want.includes(x) ? 'hi' : ''}">${k.make.includes(x) ? `<b class="buy">${fmt(goodPrice(p, x, false, G.player))}</b>／` : ''}${fmt(goodPrice(p, x, true, G.player))}</td>`).join('')}</tr>`; }).join('') +
      `</table></div><p class="muted">格子內是「買價／賣價」，只有產地才有買價（橘色）；綠色是高價收購。可左右滑動。</p>`;
  }
  return h;
}
function marketHtml() {
  const rows = marketBoard();
  return `<h3>貿易行情（已知港口）</h3><div class="card"><table class="gtab"><tr><th>商品</th><th>最便宜產地</th><th>最高收購</th></tr>` +
    rows.map(r => `<tr><td>${goodTag(r.g)}</td><td>${r.buy ? `${r.buy.p.name} <b>${fmt(r.buy.v)}</b>` : '<span class="muted">尚未發現</span>'}</td><td>${r.sell ? `${r.sell.p.name} <b>${fmt(r.sell.v)}</b>` : '—'}</td></tr>`).join('') +
    `</table><p class="muted" style="margin:6px 0 0">在產地低價買進，運到高價收購的港口賣出。探索越多港口，行情越完整。</p></div>` + priceTable();
}
function pDiplo() {
  let h = `<h2>外交</h2><p class="muted">電腦難度：${DIFF[G.diff].name}。戰爭中才能攻擊對方的殖民地與艦隊。</p>`;
  for (const id of NIDS) {
    if (id === G.player) continue;
    const war = atWar(G.player, id), cols = G.ports.filter(p => p.owner === id && p.kind !== 'cap').length;
    h += `<div class="card"><div class="row sp"><div class="row">${portrait(id, 'm', 52)}<div><b>${NAT[id].name}</b><br><span class="muted">殖民地 ${cols}・國力 ${fmt(strength(id))}</span><br>${(() => { const a = attOf(id), [l, c] = attLabel(a); return `<span class="attb" data-tip="對我國的態度｜${Math.round(a)}（−100 ～ 100）。低於 −25 時可能主動宣戰；交戰久了或對方吃虧會求和。送禮、在對方港口設貿易站、共同敵人會讓態度變好；殖民地擴張太快會遭忌。"><i style="width:${(a + 100) / 2}%;background:${c}"></i></span> <b style="color:${c};font-size:13px">${l}</b>`; })()}</div></div>
    ${war ? `<span class="row"><span class="badge" style="background:var(--acc);color:#fff">交戰中</span><button class="alt" data-act="peace" data-id="${id}">提議停戰</button><button class="alt" data-act="gift" data-id="${id}" ${me().res.gold < 300 ? 'disabled' : ''}>送禮 300 金</button></span>` : `<span class="row"><span class="badge">和平</span><button class="red" data-act="war" data-id="${id}">宣戰</button><button class="alt" data-act="gift" data-id="${id}" ${me().res.gold < 300 ? 'disabled' : ''}>送禮 300 金</button></span>`}</div></div>`;
  }
  h += `<p class="muted">我國國力：${fmt(strength(G.player))}</p>`;
  return h;
}
function pLog() { return `<h2>航海日誌</h2>` + G.log.map(l => `<div class="logi"><b>${dateStr(l.t)}</b>${l.m}</div>`).join(''); }

// 事件處理
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
  const act = b.dataset.act, id = b.dataset.id, n = G && me(), f = G && ui.fleet && fleetById(ui.fleet);
  switch (act) {
    case 'tab': setTab(id); return;
    case 'closeModal': closeModal(); return;
    case 'conquest': conquestModal(); return;
    case 'cqView': $('modal').classList.add('hide'); b.dataset.act = 'focusPort'; { const p = port(+id); ui.port = p.id; ui.tab = 'port'; cam.x = p.lon + 180; cam.y = LAT0 - p.lat; cam.s = Math.max(cam.s, 6); clampCam(); render(); draw(); } return;
    case 'oddsMap': ui.oddsMap = !ui.oddsMap; draw(); conquestModal(); toast(ui.oddsMap ? '地圖上已標示佔領難易度' : '已關閉地圖標示'); return;
    case 'cqSail': { const fl = evalFleet(), q = port(+id); if (!fl) return; ui.fleet = fl.id; ui.port = q.id; route(fl, q.dock, q.id); closeModal(); return; }
    case 'music': MUS.toggle(); toast(MUS.on ? '音樂：開' : '音樂：關'); if (G && !$('game').classList.contains('hide')) render(); return;
    case 'help': help(); return;
    case 'helpMenu': modal(`<h2>說明</h2><div class="btns" style="flex-direction:column"><button data-act="advisor">顧問建議（下一步怎麼做）</button><button data-act="daily">每日任務與登入獎勵</button><button data-act="help">航海指南</button><button data-act="questList">新手任務一覽</button><button class="alt" data-act="slots">存檔／讀取</button></div><div class="btns"><button class="alt" data-act="closeModal">關閉</button></div>`); return;
    case 'questList': questList(); return;
    case 'advisor': advisorModal(); return;
    case 'vBack': showView(id); return;
    case 'vNew': showView('new'); return;
    case 'goGuest': showView('saves', true); return;
    case 'goCont': showView('saves', true); return;
    case 'loginG': ui.wantLogin = true; if (FB) FB.signIn().catch(er => { ui.wantLogin = false; toast('登入失敗：' + ((er && er.code) || '請再試一次')); }); return;
    case 'sDel': if (ui.sDel === id) { try { localStorage.removeItem(slotKey(+id)); } catch (er) { } ui.sDel = null; toast('已刪除存檔'); } else { ui.sDel = id; toast('再按一次「刪除」確認'); } renderSaves(); return;
    case 'nav': if ($('game').classList.contains('sheet') && (ui.tab === id || (id === 'more' && ['build', 'yard', 'hero', 'diplo', 'log', 'more'].includes(ui.tab)))) closeSheet(); else setTab(id); return;
    case 'navEnd': endTurn(); return;
    case 'ltToggle': $('lt').classList.toggle('col'); updPill(); return;
    case 'heroPick': { const [t, i2] = id.split(':'); heroPick(t, +i2); return; }
    case 'heroAssign': { const [hid, tgt] = id.split('|'), [t, i2] = tgt.split(':'); if (heroesFor(t, +i2).length >= heroSlots(t, +i2)) { toast('這裡的英雄已滿'); return; } G.heroes[hid].at = { t, id: +i2 }; $('modal').classList.add('hide'); toast(`${HD[hid].name}已派往${t === 'fleet' ? fleetById(+i2).name : port(+i2).name}`); break; }
    case 'unassign': G.heroes[id].at = null; toast(`${HD[id].name}改為待命`); break;
    case 'mgood': ui.mgood = id; render(); return;
    case 'mview': ui.mview = id; render(); return;
    case 'allPrices': ui.port = null; ui.tab = 'port'; render(); draw(); return;
    case 'guide': advisorModal(id); return;
    case 'advGo': { const go = b.dataset.go; $('modal').classList.add('hide'); if (go === 'tab') setTab(id); else if (go === 'questList') questList(); else if (go === 'selFleet') { ui.fleet = +id; const fl = fleetById(+id); if (fl) { const [x, y] = cxy(fl.cell); cam.x = x; cam.y = y; clampCam(); } setTab('fleet'); draw(); } else if (go === 'focusPort') { const p = port(+id); ui.port = p.id; cam.x = p.lon + 180; cam.y = LAT0 - p.lat; clampCam(); setTab('port'); draw(); } return; }
    case 'daily': dailyModal(); return;
    case 'dLogin': { const d = G.daily; if (d.claimed) return; d.claimed = true; const g = 200 + Math.min(d.streak, 7) * 100; n.res.gold += g; let msg = `獲得金錢 ${g}`; if (d.days % 3 === 0) { const h = giftHero(); msg += h ? `，英雄${h.name}加入了你的麾下！` : '（英雄已全部招募，改送金錢 1500）'; } log(`🎁 每日登入獎勵：${msg}`); save(); render(); updDailyDot(); dailyModal(msg); return; }
    case 'dTask': { const d = G.daily, rw = DAILY[id][2]; if (d.done[id] || (d.cnt[id] || 0) < DAILY[id][1]) return; d.done[id] = true; for (const r in rw) n.res[r] += rw[r]; save(); render(); updDailyDot(); dailyModal(`獲得 ${rwText(rw)}`); return; }
    case 'dBonus': { const d = G.daily; if (d.bonus || !d.tasks.every(k => d.done[k])) return; d.bonus = true; n.res.gold += 500; G.tickets = (G.tickets || 0) + 1; save(); render(); updDailyDot(); dailyModal('獲得金錢 500 與招募券 1 張'); return; }
    case 'slots': cloudInfo = {}; slotsModal(!!G); return;
    case 'cSave': cloudSave(+id); return;
    case 'cLoad': cloudLoad(+id); return;
    case 'cLoadAuto': cloudLoad('auto'); return;
    case 'fbLogin': if (FB) FB.signIn().catch(er => toast('登入失敗：' + ((er && er.code) || '請再試一次'))); return;
    case 'fbLogout': if (FB) FB.signOut(); return;
    case 'acct': if (FB && FB.user) slotsModal(!!G); else if (FB) FB.signIn().catch(er => toast('登入失敗：' + ((er && er.code) || '請再試一次'))); return;
    case 'codeOut': exportCode(); return;
    case 'copyCode': { const t = $('codeOut'); t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => toast('已複製存檔碼'), () => toast('請長按文字框手動複製')); return; }
    case 'codeIn': modal(`<h2>匯入存檔碼</h2><p class="muted">貼上從其他裝置匯出的存檔碼。讀取後會取代目前的進度（手動存檔欄位不受影響）。</p><textarea id="codeIn" rows="6" style="width:100%;font-size:13px" placeholder="貼上存檔碼"></textarea><div class="btns"><button data-act="codeLoad">讀取</button><button class="alt" data-act="slots">返回</button></div>`); return;
    case 'codeLoad': { unpackSave($('codeIn').value).then(g => { if (!validSave(g)) throw 0; G = g; $('modal').classList.add('hide'); enterGame(false); save(); toast('存檔碼讀取完成'); }).catch(() => toast('存檔碼無效，請確認完整複製')); return; }
    case 'slotSave': if (writeSlot(+id)) { toast(`已存到存檔 ${id}`); slotsModal(true); } return;
    case 'slotLoad': { const s2 = readSlot(+id); if (!s2) return; G = s2.G; $('modal').classList.add('hide'); enterGame(false); toast('讀取完成'); return; }
    case 'slotDel': slotsModal(ui.slotsInGame, +id); return;
    case 'slotDelOk': try { localStorage.removeItem(slotKey(+id)); } catch (er) { } slotsModal(ui.slotsInGame); return;
    case 'restart': modal(`<h2>重新開始？</h2><p>目前的自動存檔會被清除，手動存檔欄位會保留。</p><div class="btns"><button class="red" data-act="doRestart">確定重新開始</button><button class="alt" data-act="closeModal">取消</button></div>`); return;
    case 'doRestart': try { localStorage.removeItem('sevenSeasSave'); } catch (er) { } G = null; $('modal').classList.add('hide'); $('game').classList.add('hide'); $('setup').classList.remove('hide'); showView('saves'); return;
    case 'build': { const c = buildCost(n, id); if (!canPay(n, c)) return; pay(n, c); n.build = { key: id, turns: n.bld[id] + 1 }; toast(`開始建設${BLD[id].name}`); G.st.build = 1; dcount('build'); break; }
    case 'ship': { const d = shipDef(id, G.player); if (!canPay(n, d.cost)) return; pay(n, d.cost); n.shipQ.push({ type: id, turns: d.turns }); dcount('ship'); toast(`開始建造${d.name}`); break; }
    case 'selFleet': ui.fleet = +id; { const fl = fleetById(+id); const [x, y] = cxy(fl.cell); cam.x = x; cam.y = y; clampCam(); } hint('點選港口或海面設定航線'); break;
    case 'load': { const st = fstat(f), want = Math.min(+id, st.troop - f.soldiers, Math.floor(garrison(n) * 0.9)); if (want <= 0) { toast('沒有可用士兵或船艙已滿（提高人口分配中的「士兵」比例）'); return; } f.soldiers += want; n.pop -= want; toast(`裝載士兵 ${want}`); G.st.load = 1; break; }
    case 'loadCol': { const p = port(f.dock), st = fstat(f), k = Math.min(p.garrison, st.troop - f.soldiers); f.soldiers += k; p.garrison -= k; break; }
    case 'unload': { const p = port(f.dock); if (p.kind === 'cap') n.pop += f.soldiers; else p.garrison += f.soldiers; toast(`卸下士兵 ${f.soldiers}`); f.soldiers = 0; break; }
    case 'supply': { const st = fstat(f), k = Math.min(st.cargo - f.food, n.res.food); f.food += k; n.res.food -= k; break; }
    case 'shipUp': { const s0 = f.ships[+id], up = s0 && upgradeInfo(s0); if (!up || up.lock || !canPay(n, up.cost)) return; pay(n, up.cost); const oldMax = shipDef(s0.type, G.player).hp; s0.type = up.to; s0.hp = Math.round(up.def.hp * Math.min(1, s0.hp / oldMax)); toast(`升級完成：${up.def.name}`); log(`🔧 ${f.name}的船升級為${up.def.name}`); break; }
    case 'repair': { const st = fstat(f), c = Math.round((st.mhp - st.hp) * 0.5); if (n.res.wood < c) { toast('木材不足'); return; } n.res.wood -= c; for (const s of f.ships) s.hp = shipDef(s.type, G.player).hp; break; }
    case 'split': { const s = f.ships.pop(), nf = makeFleet(G.player, f.cell, f.dock); nf.ships.push(s); const st = fstat(f); if (f.soldiers > st.troop) { nf.soldiers = f.soldiers - st.troop; f.soldiers = st.troop; } if (f.food > st.cargo) { nf.food = f.food - st.cargo; f.food = st.cargo; } if (f.goods) { nf.goods = {}; let over = goodsUsed(f) - goodsCap(f); for (const g of GK) { if (over <= 0) break; const k = Math.min(over, f.goods[g] || 0); f.goods[g] -= k; nf.goods[g] = k; over -= k; } trimGoods(nf); } toast(`拆出${nf.name}`); break; }
    case 'merge': { for (const o of G.fleets.filter(o => o !== f && o.owner === G.player && o.dock === f.dock)) { f.ships.push(...o.ships); f.soldiers += o.soldiers; f.food += o.food; if (o.goods) { f.goods = f.goods || {}; for (const g of GK) f.goods[g] = (f.goods[g] || 0) + (o.goods[g] || 0); } for (const oh of heroesFor('fleet', o.id)) G.heroes[oh.id].at = heroesFor('fleet', f.id).length < 3 ? { t: 'fleet', id: f.id } : null; o.ships = []; } trimGoods(f); cleanup(); break; }
    case 'stop': f.path = []; if (f.dock == null) { const p = G.ports.find(p => p.dock === f.cell); if (p) f.dock = p.id; } break;
    case 'gotoPort': ui.port = +id; ui.tab = 'port'; break;
    case 'sail': ui.port = +id; route(f, port(+id).dock, +id); return;
    case 'buy': case 'sell': {
      const p = port(ui.port), pr = portPrice(p, id, act === 'sell', G.player) * 100;
      if (act === 'buy') { if (n.res.gold < pr) { toast('金錢不足'); return; } n.res.gold -= pr; n.res[id] += 100; } else { n.res[id] -= 100; n.res.gold += pr; }
      G.traded[p.id] = (G.traded[p.id] || 0) + 100; break;
    }
    case 'mkt': { const [a, r, mid] = id.split('|'), m = markets().find(m => String(m.id) === mid); if (!m || m.left < 100) return;
      if (a === 'buy') { const c = m.buy(r) * 100; if (n.res.gold < c) { toast('金錢不足'); return; } n.res.gold -= c; n.res[r] += 100; }
      else { if (n.res[r] < 100) return; n.res[r] -= 100; n.res.gold += m.sell(r) * 100; }
      if (mid !== 'home') G.traded[+mid] = (G.traded[+mid] || 0) + 100; break; }
    case 'hbuy': { const c = homePrice(G.player, id, false) * 100; if (n.res.gold < c) return; n.res.gold -= c; n.res[id] += 100; break; }
    case 'hsell': { if (n.res[id] < 100) return; n.res[id] -= 100; n.res.gold += homePrice(G.player, id, true) * 100; break; }
    case 'buyFood': { const p = port(ui.port), fl = G.fleets.find(x => x.owner === G.player && x.dock === p.id && (x === f || true)), st = fstat(fl), k = Math.min(100, st.cargo - fl.food), pr = portPrice(p, 'food', false, G.player) * k; if (k <= 0) { toast('船艙糧食已滿'); return; } if (n.res.gold < pr) { toast('金錢不足'); return; } n.res.gold -= pr; fl.food += k; break; }
    case 'post': { const p = port(ui.port); n.res.gold -= 250 * p.size; p.posts.push(G.player); dcount('post'); log(`🤝 在${p.name}建立貿易站`); toast('貿易站建立完成'); break; }
    case 'attack': {
      const p = port(ui.port), fl = (f && f.dock === p.id) ? f : G.fleets.find(x => x.owner === G.player && x.dock === p.id);
      const r = assault(fl, p); cleanup(); if (!fleetById(ui.fleet)) ui.fleet = null;
      log(`${r.win ? '🏆' : '💥'} 進攻${p.name}${r.win ? '成功' : '失敗'}`);
      if (r.tl) battleModal(`進攻${p.name}`, r.rep, r.tl); else modal(`<h2>${r.win ? '勝利！' : '進攻失敗'}</h2>${r.rep.map(l => `<p>${esc(l)}</p>`).join('')}<div class="btns"><button data-act="closeModal">繼續</button></div>`);
      break;
    }
    case 'gbuy': case 'gbuyall': case 'gsell': case 'gsellall': {
      const p = port(ui.port), fl = (f && f.dock === p.id) ? f : G.fleets.find(x => x.owner === G.player && x.dock === p.id);
      const buy = act === 'gbuy' || act === 'gbuyall', r = tradeGood(fl, p, id, act === 'gsellall' || act === 'gbuyall' ? 9999 : 10, !buy);
      if (!r.k) { toast(buy ? '金錢不足或貨艙已滿' : '沒有這項貨物'); return; }
      toast(`${buy ? '買進' : '賣出'} ${GOODS[id][0]} ${r.k} 箱，${buy ? '花費' : '收入'} ${fmt(r.total)} 金`); G.st.trade = 1; dcount('trade'); break;
    }
    case 'pirPay': { n.res.gold -= +b.dataset.toll; log(`💰 付給海盜 ${fmt(+b.dataset.toll)} 金`); closeModal(); break; }
    case 'pirFight': { const fl = fleetById(+id); if (!fl) { closeModal(); return; } const r = pirateFight(fl); cleanup(); if (!fleetById(ui.fleet)) ui.fleet = null; battleModal('迎戰海盜', r.rep, r.tl); break; }
    case 'bskip': if (ui.battle) { ui.battle.stop = true; ui.battle.finish(); } return;
    case 'garr': { const p = port(ui.port), k = Math.min(+id, garCap(p) - p.garrison), c = k * 2; if (k <= 0 || n.res.gold < c) return; n.res.gold -= c; p.garrison += k; dcount('garr'); toast(`${p.name}招募駐軍 ${k} 人`); break; }
    case 'fortUp': { const p = port(ui.port), c = fortCost(p); if (!canPay(n, c) || (p.fort || 0) >= 3) return; pay(n, c); p.fort = (p.fort || 0) + 1; toast(`${p.name}砲台升到 Lv${p.fort}`); break; }
    case 'focusPort': { const p = port(+id); ui.port = p.id; ui.tab = 'port'; cam.x = p.lon + 180; cam.y = LAT0 - p.lat; cam.s = Math.max(cam.s, 6); clampCam(); break; }
    case 'hire': case 'hireCap': case 'hireTicket': { const x = HD[id], c = heroCost(x); if (act === 'hireTicket') { if (!G.tickets) return; G.tickets--; } else { if (n.res.gold < c) return; n.res.gold -= c; } recruitHero(id, G.player); log(`⭐ 招募英雄${x.name}`); toast(`${x.name}加入了你的麾下！到「英雄」頁派他指揮艦隊或鎮守港口`); break; }
    case 'war': G.att = G.att || {}; G.att[id] = -70; for (const o of NIDS) if (o !== id && o !== G.player) G.att[o] = attOf(o) - 5; G.warStart = G.warStart || {}; G.warStart[relKey(G.player, id)] = G.turn; G.rel[relKey(G.player, id)] = 'war'; log(`⚔ 我國向${NAT[id].name}宣戰`); toast(`向${NAT[id].name}宣戰！`); break;
    case 'gift': { const c = 300; if (n.res.gold < c) { toast('金錢不足'); return; } n.res.gold -= c; G.att[id] = Math.min(100, attOf(id) + 12); log(`🎁 送禮給${NAT[id].name}（態度 +12）`); toast(`${NAT[id].name}收下禮物，態度改善`); break; }
    case 'rejectPeace': G.att[id] = attOf(id) - 8; closeModal(); break;
    case 'peace': { const ok = attOf(id) > -25 ? Math.random() < 0.75 : strength(id) < strength(G.player) * 0.9 || Math.random() < 0.25; if (ok) { G.rel[relKey(G.player, id)] = 'peace'; G.att[id] = Math.max(attOf(id), 0) + 5; log(`🕊 與${NAT[id].name}停戰`); toast(`${NAT[id].name}接受停戰`); } else toast(`${NAT[id].name}拒絕停戰`); break; }
    case 'acceptPeace': { const [pid, gs] = id.split('|'), g = +gs || 0; if (g < 0 && n.res.gold < -g) return; n.res.gold += g; G.rel[relKey(G.player, pid)] = 'peace'; G.att[pid] = Math.max(attOf(pid), 0) + 10; log(`🕊 與${NAT[pid].name}停戰${g ? `（${g > 0 ? '收到賠款' : '支付'} ${fmt(Math.abs(g))} 金）` : ''}`); closeModal(); break; }
    case 'acceptPeace_old': G.rel[relKey(G.player, id)] = 'peace'; log(`🕊 與${NAT[id].name}停戰`); closeModal(); break;
    default: return;
  }
  questCheck(); save(); render(); draw();
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.alloc; if (!k || !G) return;
  me().alloc[k] = +e.target.value; G.st.alloc = 1;
  const a = allocPct(me()); document.querySelectorAll('[data-alloc]').forEach(el => { el.nextElementSibling.textContent = Math.round(a[el.dataset.alloc] * 100) + '%'; });
});
document.addEventListener('change', e => {
  const ds = e.target.dataset || {}; if (!G) return;
  if (ds.alloc) { questCheck(); save(); render(); return; }
  if (ds.hsel || ds.hero) {
    const assign = (hid, t, id) => { if (heroesFor(t, id).filter(x => x.id !== hid).length >= heroSlots(t, id)) { toast(`這裡最多只能放 ${heroSlots(t, id)} 位英雄`); return false; } G.heroes[hid].at = { t, id }; return true; };
    if (ds.hsel) { const [t, id] = ds.hsel.split(':'); const hid = e.target.value; if (!hid) return; if (!assign(hid, t, +id)) { render(); return; } }
    else { const hid = ds.hero, v = e.target.value; if (!v) G.heroes[hid].at = null; else { const [t, id] = v.split(':'); if (!assign(hid, t, +id)) { render(); return; } } }
    toast('英雄配置已更新'); save(); render(); draw();
  }
});
$('endBtn').onclick = endTurn;
// 圖示提示：滑鼠移過或手機點一下顯示中文說明
{
  const tip = document.createElement('div'); tip.id = 'tip'; tip.className = 'hide'; document.body.appendChild(tip); let tt = 0;
  const show = el => { tip.textContent = el.dataset.tip; tip.classList.remove('hide'); const r = el.getBoundingClientRect(), w = Math.min(280, innerWidth - 16); tip.style.maxWidth = w + 'px'; const tw = tip.offsetWidth; tip.style.left = Math.max(8, Math.min(innerWidth - tw - 8, r.left + r.width / 2 - tw / 2)) + 'px'; tip.style.top = (r.bottom + 8) + 'px'; };
  const hide = () => tip.classList.add('hide');
  document.addEventListener('mouseover', e => { const el = e.target.closest('[data-tip]'); if (el && matchMedia('(hover:hover)').matches) show(el); });
  const canHover = () => matchMedia('(hover:hover)').matches;
  document.addEventListener('mouseout', e => { if (canHover() && e.target.closest('[data-tip]')) hide(); });
  document.addEventListener('click', e => { const el = e.target.closest('[data-tip]'); if (!el) { hide(); return; } show(el); clearTimeout(tt); tt = setTimeout(hide, 3500); });
  document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el) show(el); });
  document.addEventListener('focusout', () => { if (canHover()) hide(); });
  document.addEventListener('scroll', hide, true);
}
function tryCloseModal() {
  if ($('modal').classList.contains('hide')) return;
  if ($('mbox').querySelector('[data-act=pirFight]')) { toast('請先選擇付錢放行或開砲迎戰'); return; }
  if (ui.battle) { ui.battle.stop = true; ui.battle = null; }
  closeModal();
}
$('modal').addEventListener('click', e => { if (e.target === $('modal')) tryCloseModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') tryCloseModal(); });
$('grip').onclick = closeSheet;
function help() {
  modal(`<h2>航海指南</h2>
  <p><b>1. 分配人口：</b>在「本國」調整貿易、伐木、採礦、種田、士兵的比例。食物要保持正數，人口才會成長。</p>
  <p><b>2. 建設城市：</b>升級主城可解鎖更高等級建築；造船廠等級決定能造的船。</p>
  <p><b>3. 組織艦隊：</b>在首都為艦隊裝載士兵與糧食。點選艦隊後，點地圖上的港口或海面設定航線，再按「結束回合」。虛線上的白點是每回合的停靠位置。</p>
  <p><b>4. 貿易與殖民：</b>艦隊停在中立港時，可以交易、建立貿易站（每回合收入），或派兵佔領成為殖民地。</p>
  <p><b>5. 海盜與英雄：</b>地圖上的黑旗是海盜巢穴，海盜會劫掠商船和殖民地。選取艦隊後點海盜船可以攔截，打贏得戰利品，還可能說服海盜英雄加入。英雄可在「英雄」頁派去指揮艦隊或鎮守港口。</p>
  <p><b>6. 防守：</b>在殖民地的港口頁可以招募駐軍、升級砲台。「總覽」頁能看到所有港口與艦隊的現況。</p>
  <p><b>7. 外交：</b>向其他國家宣戰後，才能攻擊他們的艦隊與殖民地。電腦也可能向你宣戰。</p>
  <p class="muted">這是沙盒模式，沒有終點，盡情稱霸七海吧！進度會自動儲存在這個瀏覽器。</p>
  <div class="btns"><button data-act="closeModal">出發！</button></div>`);
}

/* ================= 開始畫面 ================= */
let pick = 'portugal', gender = 'm', diff = 'normal';
// ===== 開始畫面：登入 → 選存檔 → 選角色 =====
const GICON = '<svg viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function showView(v, auto) {
  ui.view = v; ui.sDel = null; MUS.play('title'); MUS.sync();
  for (const k of ['login', 'saves', 'new']) $('v' + k[0].toUpperCase() + k.slice(1)).classList.toggle('hide', k !== v);
  $('setup').scrollTop = 0;
  if (v === 'login') renderLogin();
  if (v === 'saves') renderSaves(auto);
  if (v === 'new') renderSetup();
}
function renderLogin() {
  const box = $('loginBox'); if (!box) return;
  $('crew').innerHTML = NIDS.map((id, i) => `<img src="img/${id}_${i % 2 ? 'f' : 'm'}.webp" alt="">`).join('');
  const guest = `<button class="alt" data-act="goGuest">以訪客身分遊玩<span class="muted" style="font-weight:400;font-size:13px">（存在這台裝置）</span></button>`;
  if (FB) {
    if (!FB.ready) { box.innerHTML = `<h3>登入</h3><p class="muted">正在連線…</p><div class="opt">${guest}</div>`; return; }
    if (FB.user) { box.innerHTML = `<h3>歡迎回來</h3><p class="muted" style="margin:0">已登入：${esc(FB.user.email || FB.user.name)}</p><div class="opt"><button data-act="goCont">以這個帳號繼續</button><button class="alt" data-act="fbLogout">登出／切換帳號</button>${guest}</div>`; return; }
    box.innerHTML = `<h3>選擇登入方式</h3><p class="muted" style="margin:0">用 Google 登入，存檔會同步到雲端，手機、電腦都能接著玩。</p><div class="opt"><button class="gbtn" data-act="loginG">${GICON}用 Google 登入</button>${guest}</div>`;
    return;
  }
  box.innerHTML = `<h3>準備出航</h3><p class="muted" style="margin:0">${cloudState === 'on' ? '已連結 Claude 帳號，可以使用雲端存檔。' : '存檔會保存在這台裝置；也可以用「存檔碼」搬到其他裝置。'}</p><div class="opt"><button data-act="goGuest">開始遊戲</button></div>`;
}
async function renderSaves(auto) {
  const el = $('saveList'); if (!el) return;
  const who = FB && FB.user ? `Google：${FB.user.email || FB.user.name}` : (cloudState === 'on' ? 'Claude 帳號' : '訪客（這台裝置）');
  $('whoami').textContent = who;
  const card = (m, src, cls, btns) => { const nid = NAT[m.nation] ? m.nation : 'portugal'; return `<div class="sv"><img src="img/${nid}_${m.gender === 'f' ? 'f' : 'm'}.webp" alt=""><div><span class="src ${cls}">${src}</span><br><b>${esc(m.cname || '無名船長')}</b>・${NAT[nid].name}・${dateStr(m.turn || 0)}<br><span class="muted">存於 ${esc(m.at || '')}</span></div><div class="acts">${btns}</div></div>`; };
  const local = [];
  if (!cloudOn()) for (let i = 0; i <= SLOTS; i++) { const sl = readSlot(i); if (sl && sl.G) local.push(card(sl.meta || metaOf(sl.G), i === 0 ? '本機自動存檔' : `本機存檔 ${i}`, '', `<button data-act="slotLoad" data-id="${i}">繼續</button>${i > 0 || true ? `<button class="${ui.sDel === String(i) ? 'red' : 'alt'}" data-act="sDel" data-id="${i}">${ui.sDel === String(i) ? '確定刪除' : '刪除'}</button>` : ''}`)); }
  const useCloud = (FB && FB.user) || (!FB && cloudState === 'on');
  let html = '';
  if (useCloud) html += `<div id="cloudList"><p class="svnone">正在讀取雲端存檔…</p></div>`;
  html += local.join('');
  el.innerHTML = html || '';
  let cloudCards = [];
  if (useCloud) {
    try {
      const slots = ['auto', 'cloud1', 'cloud2', 'cloud3'];
      for (const sl of slots) { const d = await cGet(sl); if (d && d.meta) cloudCards.push(card(d.meta, sl === 'auto' ? '雲端自動存檔' : `雲端 ${sl.slice(5)}`, 'cl', `<button data-act="${sl === 'auto' ? 'cLoadAuto' : 'cLoad'}" data-id="${sl.slice(5)}">繼續</button>`)); }
      const cl = $('cloudList'); if (cl) cl.innerHTML = cloudCards.join('');
    } catch (e) { const cl = $('cloudList'); if (cl) cl.innerHTML = '<p class="svnone">無法讀取雲端存檔</p>'; }
  }
  if (!local.length && !cloudCards.length) {
    if (auto) { showView('new'); return; }
    el.innerHTML = '<p class="svnone">還沒有存檔，按上方「開始新遊戲」選擇國家吧！</p>';
  }
}
function renderSetup() {
  const maxR = { gold: 1900, wood: 1400, ore: 1100, food: 2200, pop: 3000 };
  $('natGrid').innerHTML = NIDS.map(id => { const N = NAT[id];
    const bars = [['金錢', N.res.gold, maxR.gold], ['木材', N.res.wood, maxR.wood], ['礦石', N.res.ore, maxR.ore], ['食物', N.res.food, maxR.food], ['人口', N.pop, maxR.pop]].map(([l, v, m]) => `<span>${l}</span><i><b style="width:${v / m * 100}%;background:${N.color}"></b></i>`).join('');
    return `<button class="nat ${pick === id ? 'on' : ''}" data-nat="${id}"><div class="top" style="background:${N.color}">${portrait(id, gender, 150)}<div><h3>${N.name}</h3><small>首都 ${N.capital}<br>${N.fleet}</small></div></div><div class="bd"><p class="tag">${N.tag}</p><div class="bars">${bars}</div><div class="perk">★ ${N.perk}<br>⚓ 旗艦：${FLAG[id].name}</div></div></button>`; }).join('');
}
$('natGrid').onclick = e => { const b = e.target.closest('[data-nat]'); if (b) { pick = b.dataset.nat; renderSetup(); } };
$('genderSeg').onclick = e => { const b = e.target.closest('[data-g]'); if (!b) return; gender = b.dataset.g; [...$('genderSeg').children].forEach(x => x.classList.toggle('on', x === b)); renderSetup(); };
$('diffSeg').onclick = e => { const b = e.target.closest('[data-d]'); if (!b) return; diff = b.dataset.d; [...$('diffSeg').children].forEach(x => x.classList.toggle('on', x === b)); };
$('startBtn').onclick = () => { newGame(pick, gender, $('capName').value.trim() || '無名船長', diff); enterGame(true); };
function enterGame(fresh) {
  ui = { tab: 'home', fleet: null, port: null, anim: null, reports: [], offers: [] };
  G.st = G.st || {}; G.q = G.q || 0; PGC.clear();
  if (!G.ports.some(p => p.kind === 'lair')) addLairs();
  { const have = new Set(G.ports.map(p => p.name)); for (const [name, lon, lat, kind, size, spec, need] of PORTS_RAW) if (!have.has(name)) { const md = kind === 'city' ? 120 + size * 140 : 50 + size * 70, p = { id: G.ports.length, name, lon, lat, kind, size, owner: null, garrison: 0, def: md, maxDef: md, spec, need, posts: [] }; p.dock = nearestSea(lon, lat); G.ports.push(p); } }
  G.att = G.att || {};
  if (!G.heroes) initHeroes();
  $('setup').classList.add('hide'); $('game').classList.remove('hide');
  resize();
  const p = port(me().cap); cam.x = p.lon + 180; cam.y = LAT0 - p.lat; cam.s = Math.max(ch / 140, Math.min(10, Math.max(cw, ch) / 75)); clampCam();
  const hf = G.fleets.find(f => f.owner === G.player); if (hf) ui.fleet = hf.id;
  render(); draw(); questCheck(); hint('點選艦隊或港口開始冒險'); MUS.play('sea'); MUS.sync();
  checkDaily(!fresh); cloudAuto(true);
  if (fresh) help();
}
window.addEventListener('resize', () => { if (G) resize(); });

/* ================= 啟動 ================= */
renderSetup();
showView('login');
fetch('land.json').then(r => r.json()).then(polys => {
  buildWorld(polys);
  $('loading').classList.add('hide');
  window.__game = { get G() { return G; }, get ui() { return ui; }, render, battleModal, navalBattle, MUS, randomEvents, showQueued, questCheck, pg, findPath, ocean, cellOf, endTurn, port, nearestSea };
}).catch(err => { $('loading').textContent = '地圖載入失敗，請重新整理頁面。'; console.error(err); });
}
