const canvas = document.querySelector("#game");
const ctx = canvas.getContext("2d");

const ui = {
  screen: document.querySelector(".screen"),
  title: document.querySelector("#title-screen"),
  continue: document.querySelector("#continue-save"),
  status: document.querySelector("#status"),
  areaBanner: document.querySelector("#area-banner"),
  screenFlash: document.querySelector("#screen-flash"),
  minimap: document.querySelector("#minimap"),
  clock: document.querySelector("#clock"),
  areaName: document.querySelector("#area-name"),
  weather: document.querySelector("#weather"),
  shop: document.querySelector("#shop"),
  shopItems: document.querySelector("#shop-items"),
  shopClose: document.querySelector("#shop-close"),
  messageBox: document.querySelector("#message-box"),
  messageText: document.querySelector("#message-text"),
  battle: document.querySelector("#battle"),
  battleText: document.querySelector("#battle-text"),
  battleLog: document.querySelector("#battle-log"),
  battleActions: document.querySelector("#battle-actions"),
  enemyName: document.querySelector("#enemy-name"),
  enemyLevel: document.querySelector("#enemy-level"),
  enemyHp: document.querySelector("#enemy-hp"),
  enemyStatus: document.querySelector("#enemy-status"),
  enemySprite: document.querySelector("#enemy-sprite"),
  heroSprite: document.querySelector("#hero-sprite"),
  heroName: document.querySelector("#hero-name"),
  heroLevel: document.querySelector("#hero-level"),
  heroHp: document.querySelector("#hero-hp"),
  heroHpText: document.querySelector("#hero-hp-text"),
  heroXp: document.querySelector("#hero-xp"),
  partyType: document.querySelector("#party-type"),
  partyName: document.querySelector("#party-name"),
  partyHp: document.querySelector("#party-hp"),
  partyHpBar: document.querySelector("#party-hp-bar"),
  partyXpText: document.querySelector("#party-xp-text"),
  partyXpBar: document.querySelector("#party-xp-bar"),
  potions: document.querySelector("#bag-potions"),
  balls: document.querySelector("#bag-balls"),
  antidotes: document.querySelector("#bag-antidotes"),
  money: document.querySelector("#bag-money"),
  badges: document.querySelector("#bag-badges"),
  dexCount: document.querySelector("#dex-count"),
  dexTotal: document.querySelector("#dex-total"),
  caughtCount: document.querySelector("#caught-count"),
  stepCount: document.querySelector("#step-count"),
  caughtList: document.querySelector("#caught-list"),
  questList: document.querySelector("#quest-list"),
  questProgress: document.querySelector("#quest-progress"),
};

const miniCtx = ui.minimap.getContext("2d");

const TILE = 32;
const COLS = 20;
const ROWS = 18;
const SAVE_KEY = "pocket-red-adventure-dx-save";
const keys = new Set();
const typeChart = {
  "불꽃": { "풀": 1.45, "물": .75, "바위": .75, "불꽃": .8 },
  "물": { "불꽃": 1.45, "바위": 1.45, "풀": .75, "물": .8 },
  "풀": { "물": 1.45, "바위": 1.35, "불꽃": .75, "풀": .8 },
  "전기": { "물": 1.35, "비행": 1.45, "풀": .8 },
  "바위": { "비행": 1.45, "불꽃": 1.25 },
  "독": { "풀": 1.25 },
  "비행": { "풀": 1.25 },
  "노말": {},
};

const tileColors = {
  G: "#90c66b",
  T: "#3a7635",
  P: "#d2b46d",
  W: "#5a9cc2",
  F: "#4b9344",
  H: "#ca4a42",
  C: "#d8d7c6",
  D: "#69452f",
  L: "#9a7d54",
  M: "#e2cf79",
  B: "#777d8c",
  Y: "#bc9e4b",
};

const map = [
  "TTTTTTTTTTTTTTTTTTTT",
  "TGGGGGFFFFFGGGGMMGGT",
  "TGGGGGFFFFFGGGGMMGGT",
  "TGGGPPPPPPPPPGGGGGGT",
  "TGGGPFFFFFFFPGGYGYGT",
  "TGGGPFGGGGGFPGGYYYGT",
  "TGGGPFGGCGGFPGGWWWGT",
  "TGGGPPPPDPPPPGGWWWGT",
  "TGGGGGGGPGGGGGGGGGGT",
  "TGGGGGCCPCCGGGLLLGGT",
  "TGGGGGCHDHCGLGGGLGGT",
  "TGGGGGCCPCCGLGGGLGGT",
  "TGGGGGGGPGGGLGGGLGGT",
  "TGGGGGGPPPGGLLLLLGGT",
  "TGGGFFFFFFFGGGGFGGGT",
  "TGGGFFFFFFFGGGGFGGGT",
  "TGGGGGGGGGGGGGGGGGGT",
  "TTTTTTTTTTTTTTTTTTTT",
];

const blockers = new Set(["T", "W", "H", "C", "L", "M", "Y"]);

const starters = {
  flamet: {
    name: "FLAMET",
    type: "불꽃",
    color: "#d6423a",
    maxHp: 36,
    attack: 8,
    defense: 4,
    moves: [
      { id: "scratch", name: "할퀴기", type: "노말", power: 8, pp: 28, maxPp: 28, accuracy: .96 },
      { id: "ember", name: "불꽃세례", type: "불꽃", power: 12, pp: 18, maxPp: 18, accuracy: .9, effect: "burn" },
      { id: "focus", name: "기합", type: "노말", power: 0, pp: 12, maxPp: 12, accuracy: 1, effect: "focus" },
      { id: "quick", name: "전광석화", type: "노말", power: 10, pp: 20, maxPp: 20, accuracy: .95 },
    ],
  },
  sproutle: {
    name: "SPROUTLE",
    type: "풀",
    color: "#5aa85a",
    maxHp: 39,
    attack: 7,
    defense: 5,
    moves: [
      { id: "vine", name: "덩굴채찍", type: "풀", power: 11, pp: 20, maxPp: 20, accuracy: .93 },
      { id: "scratch", name: "몸통박치기", type: "노말", power: 8, pp: 30, maxPp: 30, accuracy: .96 },
      { id: "growl", name: "울음소리", type: "노말", power: 0, pp: 16, maxPp: 16, accuracy: 1, effect: "weaken" },
      { id: "leaf", name: "잎날가르기", type: "풀", power: 13, pp: 14, maxPp: 14, accuracy: .88, effect: "crit" },
    ],
  },
  bubblue: {
    name: "BUBBLUE",
    type: "물",
    color: "#3d78c7",
    maxHp: 38,
    attack: 7,
    defense: 6,
    moves: [
      { id: "bubble", name: "거품", type: "물", power: 11, pp: 22, maxPp: 22, accuracy: .94 },
      { id: "scratch", name: "몸통박치기", type: "노말", power: 8, pp: 30, maxPp: 30, accuracy: .96 },
      { id: "shell", name: "껍질방어", type: "물", power: 0, pp: 12, maxPp: 12, accuracy: 1, effect: "guard" },
      { id: "aqua", name: "아쿠아펀치", type: "물", power: 13, pp: 14, maxPp: 14, accuracy: .9 },
    ],
  },
};

const dex = [
  { name: "PIKABIT", type: "전기", color: "#e1bd42", baseHp: 19, attack: 5, defense: 3, xp: 11, catchRate: .42, habitats: ["1번 도로", "훈련장"], moves: ["spark", "tackle"] },
  { name: "NIDORAN", type: "독", color: "#8d79bb", baseHp: 22, attack: 6, defense: 4, xp: 12, catchRate: .38, habitats: ["숲 가장자리"], moves: ["poison", "tackle"] },
  { name: "PIDGEY", type: "비행", color: "#c49b68", baseHp: 18, attack: 5, defense: 3, xp: 9, catchRate: .54, habitats: ["1번 도로", "태초마을"], moves: ["gust", "tackle"] },
  { name: "ODDLEAF", type: "풀", color: "#5eaa54", baseHp: 23, attack: 4, defense: 5, xp: 13, catchRate: .37, habitats: ["숲 가장자리"], moves: ["vine", "sleep"] },
  { name: "GEODUDE", type: "바위", color: "#85817b", baseHp: 24, attack: 7, defense: 7, xp: 14, catchRate: .3, habitats: ["훈련장"], moves: ["rock", "tackle"] },
  { name: "MAGMITE", type: "불꽃", color: "#d76744", baseHp: 20, attack: 7, defense: 4, xp: 15, catchRate: .28, habitats: ["체육관 앞"], moves: ["ember", "focus"] },
];

const enemyMoves = {
  tackle: { name: "몸통박치기", type: "노말", power: 8, accuracy: .95 },
  spark: { name: "전기충격", type: "전기", power: 11, accuracy: .9 },
  poison: { name: "독침", type: "독", power: 8, accuracy: .9, effect: "poison" },
  gust: { name: "바람일으키기", type: "비행", power: 9, accuracy: .94 },
  vine: { name: "덩굴채찍", type: "풀", power: 10, accuracy: .92 },
  sleep: { name: "수면가루", type: "풀", power: 0, accuracy: .65, effect: "sleep" },
  rock: { name: "돌떨구기", type: "바위", power: 12, accuracy: .85 },
  ember: { name: "불꽃세례", type: "불꽃", power: 11, accuracy: .9, effect: "burn" },
  focus: { name: "기합", type: "노말", power: 0, accuracy: 1, effect: "focus" },
};

const areas = [
  { name: "1번 도로", x1: 4, y1: 1, x2: 12, y2: 7, rate: .18, levels: [3, 6] },
  { name: "체육관 앞", x1: 14, y1: 4, x2: 17, y2: 5, rate: .06, levels: [6, 8] },
  { name: "숲 가장자리", x1: 3, y1: 14, x2: 10, y2: 15, rate: .24, levels: [5, 8] },
  { name: "훈련장", x1: 13, y1: 9, x2: 17, y2: 14, rate: .07, levels: [6, 8] },
  { name: "태초마을", x1: 1, y1: 8, x2: 13, y2: 16, rate: 0, levels: [1, 1] },
];

const quests = [
  { id: "oak", text: "오박사에게 모험 설명 듣기" },
  { id: "parcel", text: "상점 점원에게 연구용 소포 받기" },
  { id: "catch", text: "야생 몬스터 2종 포획하기" },
  { id: "rival", text: "라이벌과 첫 승부에서 이기기" },
  { id: "gym", text: "체육관장을 쓰러뜨리고 배지 얻기" },
];

const npcs = [
  { id: "oak", x: 8, y: 9, color: "#d7d2a8", label: "O" },
  { id: "nurse", x: 8, y: 6, color: "#ed7f96", label: "+" },
  { id: "rival", x: 16, y: 14, color: "#3567bd", label: "R" },
  { id: "clerk", x: 15, y: 2, color: "#2f9b8a", label: "$" },
  { id: "leader", x: 15, y: 4, color: "#7d4fb0", label: "G" },
  { id: "camper", x: 5, y: 4, color: "#d98b3d", label: "C" },
  { id: "hiker", x: 14, y: 11, color: "#78614d", label: "H" },
];

const fieldItems = [
  { id: "route-potion", x: 11, y: 2, kind: "potions", amount: 1, label: "상처약" },
  { id: "forest-ball", x: 4, y: 15, kind: "balls", amount: 2, label: "몬볼 2개" },
  { id: "gym-antidote", x: 17, y: 13, kind: "antidotes", amount: 1, label: "해독제" },
  { id: "hidden-money", x: 12, y: 8, kind: "money", amount: 250, label: "250원" },
];

const shopCatalog = [
  { id: "potions", label: "상처약", price: 300, desc: "전투 중 HP를 22 회복합니다." },
  { id: "balls", label: "몬볼", price: 200, desc: "야생 몬스터를 잡을 때 사용합니다." },
  { id: "antidotes", label: "해독제", price: 120, desc: "독 상태를 치료합니다." },
];

const signs = new Map([
  ["6,2", "1번 도로: 낮은 레벨의 몬스터가 자주 나옵니다."],
  ["8,7", "포켓몬 센터: 간호사에게 말을 걸면 HP와 PP가 모두 회복됩니다."],
  ["9,10", "오박사 연구소: 도감 완성은 훌륭한 트레이너의 첫 임무."],
  ["15,13", "훈련장: 라이벌이 기다리고 있습니다."],
  ["15,5", "태초 체육관: 레벨 9 이상, 배지 1개 이상이면 도전 추천."],
]);

let player = null;
let battle = null;
let messageQueue = [];
let messageCallback = null;
let messageOpen = false;
let lastArea = "태초마을";
let titleMode = true;
let gameClock = 6 * 60;
let frameCount = 0;
let currentWeather = "맑음";
let areaBannerTimer = 0;

function makePartner(starterId) {
  const base = starters[starterId];
  return {
    id: starterId,
    name: base.name,
    type: base.type,
    color: base.color,
    level: 5,
    hp: base.maxHp,
    maxHp: base.maxHp,
    attack: base.attack,
    defense: base.defense,
    xp: 0,
    nextXp: 20,
    status: "normal",
    statusTurns: 0,
    guard: 0,
    focus: 0,
    moves: base.moves.map((move) => ({ ...move })),
  };
}

function defaultPlayer(starterId = "flamet") {
  return {
    x: 9,
    y: 13,
    px: 9 * TILE,
    py: 13 * TILE,
    dir: "down",
    moving: false,
    step: 0,
    potions: 3,
    balls: 5,
    antidotes: 1,
    badges: 0,
    money: 800,
    steps: 0,
    clock: 6 * 60,
    weatherSeed: rand(1, 9999),
    quests: { oak: false, parcel: false, catch: false, rival: false, gym: false },
    flags: { clerkGift: false, rivalWon: false, gymWon: false },
    collectedItems: {},
    defeatedTrainers: {},
    partner: makePartner(starterId),
    seen: [starters[starterId].name],
    caught: [],
  };
}

function loadGame() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!saved?.partner) return null;
    saved.px = saved.x * TILE;
    saved.py = saved.y * TILE;
    saved.moving = false;
    saved.clock ??= 6 * 60;
    saved.weatherSeed ??= rand(1, 9999);
    saved.partner.guard ??= 0;
    saved.partner.focus ??= 0;
    saved.partner.status ??= "normal";
    saved.partner.moves?.forEach((move) => {
      move.maxPp ??= move.pp;
    });
    saved.steps ??= 0;
    saved.collectedItems ??= {};
    saved.defeatedTrainers ??= {};
    return saved;
  } catch {
    return null;
  }
}

function saveGame() {
  if (!player) return;
  localStorage.setItem(SAVE_KEY, JSON.stringify({ ...player, moving: false }));
}

function startNewGame(starterId) {
  player = defaultPlayer(starterId);
  gameClock = player.clock;
  currentWeather = weatherForTime(gameClock);
  titleMode = false;
  ui.title.classList.add("hidden");
  ui.continue.disabled = false;
  syncHud();
  setStatus("태초마을에서 모험을 시작했습니다.");
  showAreaBanner("태초마을");
  queueMessages([
    `당신은 ${player.partner.name}을(를) 파트너로 골랐다!`,
    "오박사를 찾아가 모험의 목적을 들어보세요.",
  ], syncAndSave);
}

function continueSave() {
  const saved = loadGame();
  if (!saved) {
    setStatus("저장된 모험이 없습니다. 스타터를 골라 시작하세요.");
    return;
  }
  player = saved;
  gameClock = player.clock;
  currentWeather = weatherForTime(gameClock);
  titleMode = false;
  ui.title.classList.add("hidden");
  lastArea = areaAt(player.x, player.y).name;
  setStatus(`${lastArea}에서 모험을 이어갑니다.`);
  showAreaBanner(lastArea);
  syncHud();
}

function resetGame() {
  localStorage.removeItem(SAVE_KEY);
  player = null;
  gameClock = 6 * 60;
  currentWeather = "맑음";
  battle = null;
  titleMode = true;
  messageQueue = [];
  messageOpen = false;
  ui.battle.classList.add("hidden");
  ui.messageBox.classList.add("hidden");
  ui.title.classList.remove("hidden");
  ui.continue.disabled = true;
  setStatus("저장을 지웠습니다. 새 스타터를 골라주세요.");
  syncHud();
}

function setStatus(text) {
  ui.status.textContent = text;
}

function advanceWorldClock() {
  if (!player || titleMode || battle || messageOpen) return;
  frameCount += 1;
  if (frameCount % 45 !== 0) return;
  gameClock = (gameClock + 1) % (24 * 60);
  player.clock = gameClock;
  currentWeather = weatherForTime(gameClock + player.weatherSeed);
  ui.clock.textContent = timeLabel(gameClock);
  ui.areaName.textContent = areaAt(player.x, player.y).name;
  ui.weather.textContent = currentWeather;
}

function weatherForTime(value) {
  const block = Math.floor(value / 180) % 6;
  return ["맑음", "맑음", "바람", "흐림", "맑음", "안개"][block];
}

function timePeriod(minutes) {
  const hour = Math.floor(minutes / 60);
  if (hour >= 5 && hour < 11) return "아침";
  if (hour >= 11 && hour < 18) return "낮";
  if (hour >= 18 && hour < 21) return "저녁";
  return "밤";
}

function timeLabel(minutes) {
  const hour = Math.floor(minutes / 60).toString().padStart(2, "0");
  const minute = (minutes % 60).toString().padStart(2, "0");
  return `${timePeriod(minutes)} ${hour}:${minute}`;
}

function showAreaBanner(text) {
  ui.areaBanner.textContent = text;
  ui.areaBanner.classList.remove("hidden");
  areaBannerTimer = 110;
}

function updateAreaBanner() {
  if (areaBannerTimer <= 0) return;
  areaBannerTimer -= 1;
  if (areaBannerTimer === 0) ui.areaBanner.classList.add("hidden");
}

function flashScreen() {
  ui.screenFlash.classList.remove("hidden");
  ui.screenFlash.style.animation = "none";
  ui.screenFlash.offsetHeight;
  ui.screenFlash.style.animation = "";
  setTimeout(() => ui.screenFlash.classList.add("hidden"), 380);
}

function shakeScreen() {
  ui.screen.classList.remove("shake");
  ui.screen.offsetHeight;
  ui.screen.classList.add("shake");
  setTimeout(() => ui.screen.classList.remove("shake"), 190);
}

function battleMessage(text) {
  ui.battleText.textContent = text;
  if (!ui.battleLog) return;
  const entry = document.createElement("div");
  entry.textContent = text;
  ui.battleLog.prepend(entry);
  while (ui.battleLog.children.length > 3) ui.battleLog.lastChild.remove();
}

function queueMessages(lines, callback = null) {
  messageQueue = [...lines];
  messageCallback = callback;
  messageOpen = true;
  showNextMessage();
}

function showNextMessage() {
  if (messageQueue.length === 0) {
    ui.messageBox.classList.add("hidden");
    messageOpen = false;
    const callback = messageCallback;
    messageCallback = null;
    if (callback) callback();
    return;
  }
  ui.messageText.textContent = messageQueue.shift();
  ui.messageBox.classList.remove("hidden");
}

function continueMessage() {
  if (!messageOpen) return false;
  showNextMessage();
  return true;
}

function tileAt(x, y) {
  return map[y]?.[x] || "T";
}

function npcAt(x, y) {
  return npcs.find((npc) => npc.x === x && npc.y === y);
}

function canMove(x, y) {
  return !blockers.has(tileAt(x, y)) && !npcAt(x, y);
}

function areaAt(x, y) {
  return areas.find((area) => x >= area.x1 && x <= area.x2 && y >= area.y1 && y <= area.y2) || areas[4];
}

function drawWorld() {
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) drawTile(map[y][x], x * TILE, y * TILE);
  }
  drawSign(6, 2);
  drawSign(8, 7);
  drawSign(9, 10);
  drawSign(15, 13);
  drawSign(15, 5);
  drawFieldItems();
  npcs.forEach(drawNpc);
  if (player) drawPlayer();
  drawLighting();
  drawMinimap();
}

function drawFieldItems() {
  if (!player) return;
  for (const item of fieldItems) {
    if (player.collectedItems[item.id]) continue;
    const px = item.x * TILE;
    const py = item.y * TILE;
    ctx.fillStyle = "#f5f1e3";
    ctx.fillRect(px + 9, py + 10, 14, 12);
    ctx.fillStyle = "#d6423a";
    ctx.fillRect(px + 9, py + 10, 14, 5);
    ctx.strokeStyle = "#202020";
    ctx.strokeRect(px + 9, py + 10, 14, 12);
  }
}

function drawLighting() {
  if (!player) return;
  const period = timePeriod(gameClock);
  const shade = period === "밤" ? "rgba(15, 24, 55, .32)" : period === "저녁" ? "rgba(124, 70, 60, .16)" : "";
  if (shade) {
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (currentWeather === "안개") {
    ctx.fillStyle = "rgba(240, 240, 220, .18)";
    for (let y = 0; y < canvas.height; y += 52) ctx.fillRect(0, y + (frameCount % 52), canvas.width, 12);
  }
}

function drawMinimap() {
  miniCtx.clearRect(0, 0, ui.minimap.width, ui.minimap.height);
  const sx = ui.minimap.width / COLS;
  const sy = ui.minimap.height / ROWS;
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      miniCtx.fillStyle = tileColors[map[y][x]] || tileColors.G;
      miniCtx.fillRect(x * sx, y * sy, Math.ceil(sx), Math.ceil(sy));
    }
  }
  npcs.forEach((npc) => {
    miniCtx.fillStyle = npc.id === "leader" ? "#7d4fb0" : "#202020";
    miniCtx.fillRect(npc.x * sx + 1, npc.y * sy + 1, Math.max(2, sx - 2), Math.max(2, sy - 2));
  });
  if (player) {
    miniCtx.fillStyle = "#f2f0e6";
    miniCtx.fillRect(player.x * sx - 1, player.y * sy - 1, sx + 2, sy + 2);
    miniCtx.fillStyle = "#d6423a";
    miniCtx.fillRect(player.x * sx + 1, player.y * sy + 1, Math.max(2, sx - 2), Math.max(2, sy - 2));
  }
}

function drawTile(tile, x, y) {
  ctx.fillStyle = tileColors[tile] || tileColors.G;
  ctx.fillRect(x, y, TILE, TILE);

  if (tile === "P") {
    ctx.fillStyle = "rgba(255,255,255,.24)";
    ctx.fillRect(x, y + 14, TILE, 4);
  }
  if (tile === "F") {
    ctx.fillStyle = "#5b9d45";
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 5 + i * 7, y + 6 + (i % 2) * 6, 4, 20);
  }
  if (tile === "T") {
    ctx.fillStyle = "#204d2b";
    ctx.beginPath();
    ctx.arc(x + 16, y + 18, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#4c2d1f";
    ctx.fillRect(x + 13, y + 21, 6, 11);
  }
  if (tile === "W") {
    ctx.strokeStyle = "rgba(255,255,255,.58)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 4, y + 18);
    ctx.quadraticCurveTo(x + 12, y + 10, x + 20, y + 18);
    ctx.quadraticCurveTo(x + 25, y + 23, x + 30, y + 18);
    ctx.stroke();
  }
  if (tile === "C" || tile === "H") {
    ctx.fillStyle = tile === "H" ? "#cf4b43" : "#d9d7c7";
    ctx.fillRect(x + 3, y + 4, 26, 23);
    ctx.fillStyle = tile === "H" ? "#fff1c2" : "#b7d3df";
    ctx.fillRect(x + 8, y + 9, 16, 9);
  }
  if (tile === "D") {
    ctx.fillStyle = "#2a2017";
    ctx.fillRect(x + 10, y + 9, 12, 19);
  }
  if (tile === "L") {
    ctx.fillStyle = "#6e5539";
    ctx.fillRect(x + 3, y + 11, 26, 12);
  }
  if (tile === "M") {
    ctx.fillStyle = "#c28d2f";
    ctx.fillRect(x + 6, y + 8, 20, 17);
    ctx.fillStyle = "#fff5ba";
    ctx.fillRect(x + 10, y + 12, 12, 7);
  }
  if (tile === "Y") {
    ctx.fillStyle = "#5d3e7d";
    ctx.fillRect(x + 4, y + 7, 24, 18);
    ctx.fillStyle = "#f0dc75";
    ctx.fillRect(x + 9, y + 11, 14, 6);
  }
}

function drawSign(x, y) {
  const px = x * TILE;
  const py = y * TILE;
  ctx.fillStyle = "#8a5f32";
  ctx.fillRect(px + 14, py + 16, 4, 14);
  ctx.fillStyle = "#e7d889";
  ctx.fillRect(px + 6, py + 6, 20, 12);
  ctx.strokeStyle = "#202020";
  ctx.strokeRect(px + 6, py + 6, 20, 12);
}

function drawNpc(npc) {
  if (!player && npc.id !== "oak") return;
  const px = npc.x * TILE;
  const py = npc.y * TILE;
  ctx.fillStyle = npc.color;
  ctx.fillRect(px + 8, py + 8, 16, 19);
  ctx.fillStyle = "#f1c28b";
  ctx.fillRect(px + 10, py + 3, 12, 9);
  ctx.fillStyle = "#111";
  ctx.font = "bold 12px monospace";
  ctx.fillText(npc.label, px + 12, py + 23);
}

function drawPlayer() {
  const x = player.px;
  const y = player.py;
  ctx.fillStyle = "#df453d";
  ctx.fillRect(x + 7, y + 5, 18, 9);
  ctx.fillStyle = "#f1c28b";
  ctx.fillRect(x + 10, y + 12, 12, 9);
  ctx.fillStyle = "#3464b7";
  ctx.fillRect(x + 9, y + 21, 14, 8);
  ctx.fillStyle = "#111";
  ctx.fillRect(x + 8, y + 29, 6, 3);
  ctx.fillRect(x + 18, y + 29, 6, 3);
}

function updateMovement() {
  if (!player || titleMode || battle || messageOpen || player.moving || !ui.shop.classList.contains("hidden")) return;
  const dirs = [
    ["ArrowUp", "w", 0, -1, "up"],
    ["ArrowDown", "s", 0, 1, "down"],
    ["ArrowLeft", "a", -1, 0, "left"],
    ["ArrowRight", "d", 1, 0, "right"],
  ];

  for (const [arrow, wasd, dx, dy, dir] of dirs) {
    if (!keys.has(arrow) && !keys.has(wasd)) continue;
    player.dir = dir;
    const nx = player.x + dx;
    const ny = player.y + dy;
    if (canMove(nx, ny)) {
      player.x = nx;
      player.y = ny;
      player.moving = true;
      player.step = 0;
    }
    break;
  }
}

function advanceAnimation() {
  if (!player?.moving) return;
  const targetX = player.x * TILE;
  const targetY = player.y * TILE;
  player.px += (targetX - player.px) * .35;
  player.py += (targetY - player.py) * .35;
  if (Math.abs(player.px - targetX) < .5 && Math.abs(player.py - targetY) < .5) {
    player.px = targetX;
    player.py = targetY;
    player.moving = false;
    player.steps += 1;
    afterStep();
  }
}

function afterStep() {
  const area = areaAt(player.x, player.y);
  if (area.name !== lastArea) {
    lastArea = area.name;
    showAreaBanner(area.name);
    setStatus(`${area.name}에 들어왔습니다.`);
  }
  const item = fieldItems.find((entry) => entry.x === player.x && entry.y === player.y && !player.collectedItems[entry.id]);
  if (item) {
    collectFieldItem(item);
    return;
  }
  saveGame();
  const weatherBonus = currentWeather === "바람" ? .04 : currentWeather === "안개" ? .02 : 0;
  const nightBonus = timePeriod(gameClock) === "밤" ? .03 : 0;
  if (tileAt(player.x, player.y) === "F" && Math.random() < area.rate + weatherBonus + nightBonus) {
    flashScreen();
    setTimeout(() => startBattle(randomEncounter(area)), 250);
  }
}

function collectFieldItem(item) {
  player.collectedItems[item.id] = true;
  player[item.kind] += item.amount;
  queueMessages([`필드에서 ${item.label}을(를) 주웠다!`], syncAndSave);
}

function interact() {
  if (titleMode || battle || !ui.shop.classList.contains("hidden")) return;
  if (continueMessage()) return;
  const [dx, dy] = directionDelta(player.dir);
  const tx = player.x + dx;
  const ty = player.y + dy;
  const npc = npcAt(tx, ty);
  if (npc) return talkToNpc(npc.id);
  const sign = signs.get(`${tx},${ty}`);
  if (sign) return queueMessages([sign]);
  if (tileAt(tx, ty) === "D") return healAll(["포켓몬 센터에서 모두 회복했습니다."]);
  queueMessages(["특별한 것은 없어 보입니다."]);
}

function talkToNpc(id) {
  if (id === "oak") {
    player.quests.oak = true;
    return queueMessages([
      "오박사: 이 세계에는 수많은 몬스터가 숨어 있단다.",
      "오박사: 도감을 채우고, 배지를 얻고, 너만의 모험 기록을 만들어 보렴.",
    ], syncAndSave);
  }
  if (id === "nurse") return healAll(["간호사: 잠시만 기다려주세요.", "간호사: 모두 건강해졌어요. 좋은 여행 되세요!"]);
  if (id === "clerk") {
    if (!player.flags.clerkGift) {
      player.flags.clerkGift = true;
      player.quests.parcel = true;
      player.potions += 2;
      player.balls += 3;
      player.antidotes += 1;
      return queueMessages([
        "점원: 오박사님께 전할 연구용 소포를 맡아줘.",
        "점원: 답례로 상처약 2개, 몬볼 3개, 해독제 1개를 줄게.",
      ], syncAndSave);
    }
    return openShop();
  }
  if (id === "rival") {
    if (player.flags.rivalWon) return queueMessages(["라이벌: 다음엔 체육관장에서 만나자. 이번엔 네가 조금 빨랐을 뿐이야."]);
    return queueMessages(["라이벌: 드디어 왔네. 네 파트너가 얼마나 컸는지 보여줘!"], () => startBattle(rivalEncounter()));
  }
  if (id === "leader") {
    if (player.flags.gymWon) return queueMessages(["체육관장: 배지를 가진 트레이너답게 더 넓은 길로 나아가라."]);
    if (!player.flags.rivalWon) return queueMessages(["체육관장: 먼저 훈련장의 라이벌에게 승리하고 오세요."]);
    return queueMessages(["체육관장: 태초 체육관의 시험을 시작하겠습니다."], () => startBattle(gymEncounter()));
  }
  if (id === "camper") {
    if (player.defeatedTrainers.camper) return queueMessages(["캠퍼: 덕분에 좋은 훈련이 됐어. 풀숲 아이템은 잘 챙겨!"]);
    return queueMessages(["캠퍼: 지나가려면 한 판 붙어야지!"], () => startBattle(trainerEncounter("camper")));
  }
  if (id === "hiker") {
    if (player.defeatedTrainers.hiker) return queueMessages(["등산가: 바위 타입은 물과 풀에 약하다는 걸 배웠다네."]);
    return queueMessages(["등산가: 훈련장에서 단련한 힘을 보여주지!"], () => startBattle(trainerEncounter("hiker")));
  }
}

function openShop() {
  renderShop();
  ui.shop.classList.remove("hidden");
}

function closeShop() {
  ui.shop.classList.add("hidden");
}

function renderShop() {
  ui.shopItems.innerHTML = shopCatalog.map((item) => `
    <div class="shop-item">
      <div>
        <strong>${item.label} · ${item.price}원</strong>
        <small>${item.desc}</small>
      </div>
      <button data-buy="${item.id}" ${player.money < item.price ? "disabled" : ""}>구매</button>
    </div>
  `).join("");
}

function buyItem(id) {
  const item = shopCatalog.find((entry) => entry.id === id);
  if (!item || player.money < item.price) return;
  player.money -= item.price;
  player[id] += 1;
  renderShop();
  syncAndSave();
  setStatus(`${item.label}을(를) 구입했습니다.`);
}

function healAll(lines) {
  player.partner.hp = player.partner.maxHp;
  player.partner.status = "normal";
  player.partner.statusTurns = 0;
  player.partner.guard = 0;
  player.partner.focus = 0;
  player.partner.moves.forEach((move) => move.pp = move.maxPp);
  queueMessages(lines, syncAndSave);
}

function directionDelta(dir) {
  return { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[dir];
}

function randomEncounter(area) {
  const candidates = dex.filter((entry) => entry.habitats.includes(area.name));
  const base = candidates.length ? candidates[rand(0, candidates.length - 1)] : dex[0];
  const level = rand(area.levels[0], area.levels[1]);
  return makeEnemy(base, level, false, "야생");
}

function rivalEncounter() {
  return makeBoss("RIVAL EEVEE", "노말", "#b9855d", Math.max(7, player.partner.level), 43, 8, 5, ["tackle", "gust", "focus"], 28, "라이벌");
}

function gymEncounter() {
  return makeBoss("LEADER ONIX", "바위", "#7f817d", Math.max(9, player.partner.level + 1), 58, 10, 8, ["rock", "tackle", "focus"], 42, "체육관장");
}

function trainerEncounter(id) {
  if (id === "camper") {
    return makeBoss("CAMPER PIDGEY", "비행", "#c49b68", Math.max(5, player.partner.level), 32, 7, 4, ["gust", "tackle"], 20, "캠퍼");
  }
  return makeBoss("HIKER GEODUDE", "바위", "#85817b", Math.max(7, player.partner.level), 44, 9, 7, ["rock", "tackle"], 30, "등산가");
}

function makeBoss(name, type, color, level, hp, attack, defense, moves, xp, label) {
  markSeen(name);
  return { name, type, color, level, hp, maxHp: hp, attack, defense, moves, xp, catchRate: 0, boss: label, status: "normal", attackDown: 0, focus: 0 };
}

function makeEnemy(base, level, isBoss, label) {
  markSeen(base.name);
  const hp = base.baseHp + level * 3;
  return {
    name: base.name,
    type: base.type,
    color: base.color,
    level,
    hp,
    maxHp: hp,
    attack: base.attack + Math.floor(level / 2),
    defense: base.defense + Math.floor(level / 3),
    moves: base.moves,
    xp: base.xp + level * 2,
    catchRate: base.catchRate,
    boss: isBoss ? label : "",
    status: "normal",
    attackDown: 0,
    focus: 0,
  };
}

function startBattle(enemy) {
  battle = { enemy, locked: false, turn: 1 };
  ui.battle.classList.remove("hidden");
  ui.battleLog.innerHTML = "";
  ui.enemySprite.style.setProperty("--sprite-color", enemy.color);
  ui.heroSprite.style.setProperty("--partner-color", player.partner.color);
  renderBattleActions();
  updateBattleBars();
  battleMessage(`${enemy.boss ? enemy.boss + "의" : "야생의"} ${enemy.name}이(가) 나타났다!`);
  setStatus("전투 중입니다. 행동을 골라보세요.");
  syncAndSave();
}

function renderBattleActions() {
  const moveButtons = player.partner.moves.map((move, index) => (
    `<button data-action="move" data-index="${index}" ${move.pp <= 0 ? "disabled" : ""}>${move.name}<br><small>${move.type} PP ${move.pp}/${move.maxPp}</small></button>`
  )).join("");
  ui.battleActions.innerHTML = `${moveButtons}<button data-action="potion">상처약</button><button data-action="ball">몬볼</button><button data-action="antidote">해독제</button><button data-action="run">도망</button>`;
}

function updateBattleBars() {
  if (!battle) return;
  const p = player.partner;
  const e = battle.enemy;
  ui.enemyName.textContent = e.name;
  ui.enemyLevel.textContent = `Lv${e.level}`;
  ui.enemyStatus.textContent = `${e.boss || "야생"} · ${e.type} · ${statusText(e.status)}`;
  ui.enemyHp.style.width = `${percent(e.hp, e.maxHp)}%`;
  ui.heroName.textContent = p.name;
  ui.heroLevel.textContent = `Lv${p.level}`;
  ui.heroHp.style.width = `${percent(p.hp, p.maxHp)}%`;
  ui.heroHpText.textContent = `${Math.max(0, p.hp)}/${p.maxHp} · ${statusText(p.status)}`;
  ui.heroXp.style.width = `${percent(p.xp, p.nextXp)}%`;
  renderBattleActions();
  syncHud();
}

function playerAction(action, index = 0) {
  if (!battle || battle.locked) return;
  battle.locked = true;
  if (action === "potion") return usePotion();
  if (action === "ball") return throwBall();
  if (action === "antidote") return useAntidote();
  if (action === "run") return tryRun();
  const move = player.partner.moves[index];
  if (!move) return unlockBattle("기술을 선택할 수 없습니다.");
  useMove(move);
}

function useMove(move) {
  if (player.partner.status === "sleep") {
    player.partner.statusTurns -= 1;
    if (player.partner.statusTurns <= 0) {
      player.partner.status = "normal";
      battleMessage(`${player.partner.name}은(는) 잠에서 깨어났다!`);
    } else {
      battleMessage(`${player.partner.name}은(는) 잠들어 있다...`);
      updateBattleBars();
      return setTimeout(enemyTurn, 850);
    }
  }
  if (move.pp <= 0) return unlockBattle(`${move.name}의 PP가 없습니다.`);
  move.pp -= 1;
  if (Math.random() > move.accuracy) {
    battleMessage(`${player.partner.name}의 ${move.name}! 그러나 빗나갔다!`);
    updateBattleBars();
    return setTimeout(enemyTurn, 900);
  }
  if (move.effect === "guard") {
    player.partner.guard = 2;
    battleMessage(`${player.partner.name}은(는) 방어 자세를 취했다!`);
    updateBattleBars();
    return setTimeout(enemyTurn, 850);
  }
  if (move.effect === "focus") {
    player.partner.focus += 1;
    battleMessage(`${player.partner.name}은(는) 힘을 모았다! 다음 공격이 강해진다.`);
    updateBattleBars();
    return setTimeout(enemyTurn, 850);
  }
  if (move.effect === "weaken") {
    battle.enemy.attackDown += 1;
    battleMessage(`${player.partner.name}의 ${move.name}! 상대 공격이 낮아졌다.`);
    updateBattleBars();
    return setTimeout(enemyTurn, 850);
  }

  let damage = calcDamage(player.partner, battle.enemy, move);
  const effect = typeEffectiveness(move.type, battle.enemy.type);
  const critical = move.effect === "crit" || Math.random() < .08;
  if (critical) damage = Math.floor(damage * 1.5);
  battle.enemy.hp -= damage;
  let text = `${player.partner.name}의 ${move.name}! ${damage}의 데미지!`;
  if (effect > 1.1) text += " 효과가 굉장했다!";
  if (effect < .9) text += " 효과가 별로인 듯하다.";
  if (critical) text += " 급소에 맞았다!";
  if (move.effect === "burn" && Math.random() < .28 && battle.enemy.status === "normal") {
    battle.enemy.status = "burn";
    text += ` ${battle.enemy.name}은(는) 화상을 입었다!`;
  }
  player.partner.focus = 0;
  battleMessage(text);
  shakeScreen();
  updateBattleBars();
  if (battle.enemy.hp <= 0) return setTimeout(winBattle, 900);
  setTimeout(enemyTurn, 950);
}

function calcDamage(attacker, defender, move) {
  const typeBonus = move.type === attacker.type ? 3 : 0;
  const focusBonus = (attacker.focus || 0) * 5;
  const raw = move.power + attacker.attack + typeBonus + focusBonus + rand(0, 5) - defender.defense;
  return Math.max(1, Math.floor(raw * typeEffectiveness(move.type, defender.type)));
}

function typeEffectiveness(attackType, defendType) {
  return typeChart[attackType]?.[defendType] || 1;
}

function usePotion() {
  if (player.potions <= 0) return unlockBattle("상처약이 없습니다.");
  player.potions -= 1;
  player.partner.hp = Math.min(player.partner.maxHp, player.partner.hp + 22);
  battleMessage("상처약을 사용했다. HP가 회복됐다.");
  updateBattleBars();
  syncAndSave();
  setTimeout(enemyTurn, 850);
}

function useAntidote() {
  if (player.antidotes <= 0) return unlockBattle("해독제가 없습니다.");
  if (player.partner.status !== "poison") return unlockBattle("지금은 해독제가 필요 없습니다.");
  player.antidotes -= 1;
  player.partner.status = "normal";
  battleMessage("해독제를 사용했다. 독이 사라졌다.");
  updateBattleBars();
  syncAndSave();
  setTimeout(enemyTurn, 850);
}

function throwBall() {
  const e = battle.enemy;
  if (e.boss) return unlockBattle("트레이너의 몬스터는 잡을 수 없습니다.");
  if (player.balls <= 0) return unlockBattle("몬볼이 없습니다.");
  player.balls -= 1;
  const hpBonus = 1 - e.hp / e.maxHp;
  const statusBonus = e.status === "normal" ? 0 : .12;
  const chance = e.catchRate + hpBonus * .38 + statusBonus;
  battleMessage("몬볼을 던졌다...");
  updateBattleBars();
  syncAndSave();
  setTimeout(() => {
    if (Math.random() < chance) {
      player.caught.push({ name: e.name, level: e.level, type: e.type });
      markSeen(e.name);
      updateCatchQuest();
      battleMessage(`${e.name}을(를) 잡았다!`);
      syncAndSave();
      return setTimeout(endBattle, 950);
    }
    battleMessage("아깝다! 몬스터가 빠져나왔다!");
    setTimeout(enemyTurn, 850);
  }, 850);
}

function tryRun() {
  if (battle.enemy.boss) return unlockBattle("중요한 승부에서는 도망칠 수 없습니다.");
  const chance = .72 + (player.partner.level - battle.enemy.level) * .04;
  if (Math.random() < chance) {
    battleMessage("무사히 도망쳤다!");
    return setTimeout(endBattle, 700);
  }
  battleMessage("도망칠 수 없었다!");
  setTimeout(enemyTurn, 750);
}

function enemyTurn() {
  if (!battle) return;
  const p = player.partner;
  const e = battle.enemy;
  applyStatusTick(e, "enemy");
  if (!battle || e.hp <= 0) return setTimeout(winBattle, 650);

  const moveId = e.moves[rand(0, e.moves.length - 1)];
  const move = enemyMoves[moveId] || enemyMoves.tackle;
  if (Math.random() > move.accuracy) {
    battleMessage(`${e.name}의 ${move.name}! 그러나 빗나갔다!`);
    updateBattleBars();
    return finishEnemyTurn();
  }
  if (move.effect === "sleep" && p.status === "normal") {
    p.status = "sleep";
    p.statusTurns = rand(1, 2);
    battleMessage(`${e.name}의 ${move.name}! ${p.name}은(는) 잠들었다.`);
    updateBattleBars();
    return finishEnemyTurn();
  }
  if (move.effect === "focus") {
    e.focus += 1;
    battleMessage(`${e.name}은(는) 힘을 모았다!`);
    updateBattleBars();
    return finishEnemyTurn();
  }
  const effect = typeEffectiveness(move.type, p.type);
  let damage = Math.max(1, Math.floor((move.power + e.attack + e.focus * 4 + rand(0, 4) - p.defense - e.attackDown * 2) * effect));
  if (p.guard > 0) damage = Math.ceil(damage / 2);
  p.hp -= damage;
  e.focus = 0;
  let text = `${e.name}의 ${move.name}! ${damage}의 데미지!`;
  if (effect > 1.1) text += " 효과가 굉장했다!";
  if (effect < .9) text += " 효과가 별로인 듯하다.";
  if (move.effect === "poison" && Math.random() < .32 && p.status === "normal") {
    p.status = "poison";
    text += ` ${p.name}은(는) 독에 걸렸다!`;
  }
  if (move.effect === "burn" && Math.random() < .25 && p.status === "normal") {
    p.status = "burn";
    text += ` ${p.name}은(는) 화상을 입었다!`;
  }
  battleMessage(text);
  shakeScreen();
  updateBattleBars();
  if (p.hp <= 0) return setTimeout(loseBattle, 900);
  finishEnemyTurn();
}

function finishEnemyTurn() {
  setTimeout(() => {
    if (!battle) return;
    applyStatusTick(player.partner, "player");
    if (player.partner.hp <= 0) return setTimeout(loseBattle, 650);
    if (player.partner.guard > 0) player.partner.guard -= 1;
    battle.turn += 1;
    battle.locked = false;
    updateBattleBars();
    battleMessage("무엇을 할까?");
  }, 900);
}

function applyStatusTick(target, side) {
  if (target.status !== "poison" && target.status !== "burn") return;
  const loss = Math.max(1, Math.floor(target.maxHp * .08));
  target.hp -= loss;
  if (side === "player") battleMessage(`${target.name}은(는) ${statusText(target.status)} 때문에 ${loss} 데미지를 입었다.`);
}

function winBattle() {
  const e = battle.enemy;
  const xp = e.xp;
  player.partner.xp += xp;
  let reward = 0;
  if (e.boss === "라이벌") {
    player.flags.rivalWon = true;
    player.quests.rival = true;
    if (player.badges < 1) player.badges = 1;
    reward = 300;
  }
  if (e.boss === "체육관장") {
    player.flags.gymWon = true;
    player.quests.gym = true;
    if (player.badges < 2) player.badges = 2;
    reward = 900;
  }
  if (e.boss === "캠퍼") {
    player.defeatedTrainers.camper = true;
    reward = 180;
  }
  if (e.boss === "등산가") {
    player.defeatedTrainers.hiker = true;
    reward = 260;
  }
  player.money += reward;
  battleMessage(`${e.name}을(를) 쓰러뜨렸다! 경험치 ${xp} 획득.`);
  syncAndSave();

  setTimeout(() => {
    const lines = applyLevelUps();
    if (reward) lines.push(`상금 ${reward}원을 받았다.`);
    if (e.boss === "라이벌") lines.push("라이벌 배지를 얻었다. 이제 체육관에 도전할 수 있다!");
    if (e.boss === "체육관장") lines.push("태초 배지를 얻었다. 태초마을의 챔피언이다!");
    if (e.boss === "캠퍼") lines.push("캠퍼가 길을 비켜줬다.");
    if (e.boss === "등산가") lines.push("등산가가 훈련장 아이템 위치를 알려줬다.");
    endBattle();
    queueMessages(lines.length ? lines : ["승리했습니다. 모험을 계속하세요."], syncAndSave);
  }, 1000);
}

function applyLevelUps() {
  const p = player.partner;
  const lines = [];
  while (p.xp >= p.nextXp) {
    p.xp -= p.nextXp;
    p.level += 1;
    p.nextXp = Math.floor(p.nextXp * 1.38 + 10);
    p.maxHp += 5;
    p.attack += 2;
    p.defense += 1;
    p.hp = p.maxHp;
    lines.push(`${p.name}은(는) Lv${p.level}이 되었다!`);
    if (p.level === 8) lines.push(`${p.name}의 공격과 방어가 크게 안정됐다.`);
  }
  return lines;
}

function loseBattle() {
  battleMessage("눈앞이 깜깜해졌다...");
  setTimeout(() => {
    endBattle();
    player.x = 9;
    player.y = 13;
    player.px = player.x * TILE;
    player.py = player.y * TILE;
    healPartnerOnly();
    queueMessages(["집 앞에서 다시 정신을 차렸습니다.", "파트너가 모두 회복됐지만 상금 일부를 잃었습니다."], syncAndSave);
  }, 1000);
}

function healPartnerOnly() {
  player.partner.hp = player.partner.maxHp;
  player.partner.status = "normal";
  player.partner.statusTurns = 0;
  player.partner.guard = 0;
  player.partner.focus = 0;
  player.partner.moves.forEach((move) => move.pp = move.maxPp);
  player.money = Math.max(0, player.money - 120);
}

function endBattle() {
  battle = null;
  ui.battle.classList.add("hidden");
  setStatus(`${areaAt(player.x, player.y).name}을 탐험 중입니다.`);
  updateCatchQuest();
  syncAndSave();
}

function unlockBattle(text) {
  battleMessage(text);
  battle.locked = false;
  updateBattleBars();
}

function markSeen(name) {
  if (!player.seen.includes(name)) player.seen.push(name);
}

function updateCatchQuest() {
  const uniqueCaught = new Set(player.caught.map((mon) => mon.name));
  if (uniqueCaught.size >= 2) player.quests.catch = true;
}

function statusText(status) {
  return { normal: "정상", poison: "독", burn: "화상", sleep: "수면" }[status] || "정상";
}

function syncHud() {
  if (!player) {
    ui.partyType.textContent = "-";
    ui.partyName.textContent = "-";
    ui.partyHp.textContent = "-";
    ui.partyHpBar.style.width = "0%";
    ui.partyXpText.textContent = "-";
    ui.partyXpBar.style.width = "0%";
    ui.potions.textContent = "0";
    ui.balls.textContent = "0";
    ui.antidotes.textContent = "0";
    ui.money.textContent = "0";
    ui.badges.textContent = "0";
    ui.dexCount.textContent = "0";
    ui.dexTotal.textContent = String(dex.length + 3);
    ui.caughtCount.textContent = "0";
    ui.stepCount.textContent = "0";
    ui.caughtList.textContent = "아직 없습니다.";
    ui.clock.textContent = timeLabel(gameClock);
    ui.areaName.textContent = "태초마을";
    ui.weather.textContent = currentWeather;
    renderQuests({});
    return;
  }
  updateCatchQuest();
  const p = player.partner;
  ui.partyType.textContent = `${p.type} · ${statusText(p.status)}`;
  ui.partyName.textContent = `${p.name} Lv${p.level}`;
  ui.partyHp.textContent = `${Math.max(0, p.hp)}/${p.maxHp}`;
  ui.partyHpBar.style.width = `${percent(p.hp, p.maxHp)}%`;
  ui.partyXpText.textContent = `${p.xp}/${p.nextXp}`;
  ui.partyXpBar.style.width = `${percent(p.xp, p.nextXp)}%`;
  ui.potions.textContent = player.potions;
  ui.balls.textContent = player.balls;
  ui.antidotes.textContent = player.antidotes;
  ui.money.textContent = player.money;
  ui.badges.textContent = player.badges;
  ui.dexCount.textContent = player.seen.length;
  ui.dexTotal.textContent = String(dex.length + 3);
  ui.caughtCount.textContent = player.caught.length;
  ui.stepCount.textContent = player.steps;
  ui.caughtList.innerHTML = player.caught.length
    ? player.caught.map((mon) => `<span>${mon.name} Lv${mon.level}</span>`).join("")
    : "아직 없습니다.";
  ui.clock.textContent = timeLabel(gameClock);
  ui.areaName.textContent = areaAt(player.x, player.y).name;
  ui.weather.textContent = currentWeather;
  renderQuests(player.quests);
}

function renderQuests(progress) {
  ui.questList.innerHTML = quests.map((quest) => `<li class="${progress[quest.id] ? "done" : ""}">${quest.text}</li>`).join("");
  const done = quests.filter((quest) => progress[quest.id]).length;
  ui.questProgress.textContent = `${Math.round((done / quests.length) * 100)}%`;
}

function syncAndSave() {
  syncHud();
  saveGame();
}

function percent(value, max) {
  return Math.max(0, Math.min(100, (value / max) * 100));
}

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function loop() {
  advanceWorldClock();
  updateAreaBanner();
  updateMovement();
  advanceAnimation();
  drawWorld();
  requestAnimationFrame(loop);
}

document.querySelectorAll("[data-starter]").forEach((button) => {
  button.addEventListener("click", () => startNewGame(button.dataset.starter));
});

ui.continue.addEventListener("click", continueSave);

window.addEventListener("keydown", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " ", "Enter"].includes(event.key)) event.preventDefault();
  if (key === "escape") closeShop();
  if (key === "r") resetGame();
  if (key === " " || key === "Enter" || key === "z") interact();
  keys.add(key);
});

window.addEventListener("keyup", (event) => {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  keys.delete(key);
});

ui.battleActions.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;
  playerAction(button.dataset.action, Number(button.dataset.index || 0));
});

ui.shopClose.addEventListener("click", closeShop);

ui.shopItems.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-buy]");
  if (button) buyItem(button.dataset.buy);
});

const saved = loadGame();
ui.continue.disabled = !saved;
syncHud();
drawWorld();
loop();
