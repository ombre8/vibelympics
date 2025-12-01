// Build a large emoji pool from common Unicode emoji blocks.
function buildEmojiPool() {
  const ranges = [
    [0x2194, 0x21AA], // arrows subset
    [0x231A, 0x231B], // watch/hourglass
    [0x23E9, 0x23FA], // AV symbols
    [0x2460, 0x24FF], // enclosed alphanum
    [0x25A0, 0x25FF], // geometric shapes
    [0x2600, 0x27BF], // misc symbols + dingbats
    [0x2900, 0x297F], // arrows B
    [0x2B00, 0x2BFF], // misc symbols and arrows
    [0x3030, 0x303D], // wavy dash, part alternation
    [0x3297, 0x3299], // circled ideographs
    [0x1F000, 0x1F02F], // mahjong
    [0x1F0A0, 0x1F0FF], // playing cards
    [0x1F100, 0x1F1FF], // enclosed alphanum
    [0x1F300, 0x1F5FF], // misc symbols and pictographs
    [0x1F600, 0x1F64F], // emoticons
    [0x1F680, 0x1F6FF], // transport and map
    [0x1F700, 0x1F77F], // alchemical
    [0x1F780, 0x1F7FF], // geometric extended
    [0x1F800, 0x1F8FF], // supplemental arrows C
    [0x1F900, 0x1F9FF], // supplemental symbols and pictographs
    [0x1FA70, 0x1FAFF], // symbols & pictographs extended-A
  ];
  const re = /\p{Extended_Pictographic}/u;
  const pool = [];
  for (const [a, b] of ranges) {
    for (let cp = a; cp <= b; cp++) {
      const ch = String.fromCodePoint(cp);
      if (re.test(ch)) pool.push(ch);
    }
  }
  // Deduplicate and filter invisible/VS
  const uniq = Array.from(new Set(pool)).filter(ch => ch !== "\uFE0F");
  return uniq;
}

const EMOJI_POOL = buildEmojiPool();
const PAGE_SIZE = 120;
let page = 0;

const slots = { i1: null, i2: null, i3: null, result: "🎲" };
let active = "i1";

function encodeState() {
  const v = [slots.i1, slots.i2, slots.i3].map(e => e ?? "").join(",");
  history.replaceState(null, "", `#${encodeURIComponent(v)}`);
}

function decodeState() {
  if (!location.hash) return;
  try {
    const [a, b, c] = decodeURIComponent(location.hash.slice(1)).split(",");
    slots.i1 = a || null;
    slots.i2 = b || null;
    slots.i3 = c || null;
  } catch {}
}

function renderSlots() {
  for (const k of ["i1","i2","i3"]) {
    const el = document.querySelector(`.slot[data-slot="${k}"]`);
    el.textContent = slots[k] ?? "▫️";
  }
  document.querySelector(`.slot[data-slot="result"]`).textContent = slots.result ?? "🎲";
}

function setActive(next) {
  active = next;
  document.querySelectorAll(".tab").forEach(b => b.classList.toggle("active", b.dataset.slot === active));
}

function randomFromPool() {
  if (EMOJI_POOL.length === 0) return "🎲";
  const buf = new Uint32Array(1);
  crypto.getRandomValues(buf);
  return EMOJI_POOL[buf[0] % EMOJI_POOL.length];
}

function recomputeResult() {
  // Pure randomness whenever inputs change
  slots.result = randomFromPool();
  renderSlots();
}

function onPick(emoji) {
  slots[active] = emoji;
  renderSlots();
  encodeState();
  recomputeResult();
}

function backspace() {
  slots[active] = null;
  renderSlots();
  encodeState();
  recomputeResult();
}

function clearAll() {
  slots.i1 = slots.i2 = slots.i3 = null;
  slots.result = "🎲";
  renderSlots();
  encodeState();
}

function renderPicker() {
  const root = document.getElementById("picker");
  root.innerHTML = "";
  const start = page * PAGE_SIZE;
  const slice = EMOJI_POOL.slice(start, start + PAGE_SIZE);
  slice.forEach(e => {
    const btn = document.createElement("button");
    btn.className = "emoji";
    btn.textContent = e;
    btn.addEventListener("click", () => onPick(e));
    root.appendChild(btn);
  });
}

function hookControls() {
  document.querySelectorAll(".tab").forEach(btn => {
    btn.addEventListener("click", () => setActive(btn.dataset.slot));
  });
  document.getElementById("back").addEventListener("click", backspace);
  document.getElementById("clear").addEventListener("click", clearAll);
  document.getElementById("reroll").addEventListener("click", () => { slots.result = randomFromPool(); renderSlots(); });
  const prev = document.getElementById("prev");
  const next = document.getElementById("next");
  prev?.addEventListener("click", () => { if (page > 0) { page--; renderPicker(); } });
  next?.addEventListener("click", () => { if ((page + 1) * PAGE_SIZE < EMOJI_POOL.length) { page++; renderPicker(); } });
}

function init() {
  decodeState();
  renderSlots();
  renderPicker();
  hookControls();
}

init();
