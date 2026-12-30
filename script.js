const cv = document.getElementById("sky");
const c = cv.getContext("2d");
const W = 1200, H = 860;
let start = null;
const $ = id => document.getElementById(id);
const unlockAt = new Date("2026-12-30T00:00:00+03:00").getTime();
const secret = "https://aliceinchains94.github.io/callobirthday/";

function fit() {
  const d = Math.min(devicePixelRatio || 1, 2);
  cv.width = cv.clientWidth * d;
  cv.height = cv.clientHeight * d;
}
addEventListener("resize", fit);
fit();
cv.addEventListener("click", () => {
  if (start !== null) start = performance.now();
});

const clamp = v => Math.max(0, Math.min(1, v));
const ease = v => 1 - Math.pow(1 - clamp(v), 3);
const rnd = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

function put(x, y, ch, color, size = 12) {
  c.font = "bold " + size + "px Consolas, Menlo, monospace";
  c.fillStyle = color;
  c.fillText(ch, x, y);
}

function stars(t) {
  for (let i = 0; i < 260; i++) {
    c.globalAlpha = .3 + .7 * Math.abs(Math.sin(t * (.4 + rnd(i + 9)) + i));
    put(rnd(i) * W, rnd(i + 500) * H, i % 17 ? "." : "+", "#cfe0ff", 13);
  }
  c.globalAlpha = 1;
}

function aurora(t) {
  const p = clamp((t - 3) / 7);
  if (!p) return;
  const f = DATA.aurora[Math.floor(t * 6) % DATA.aurora.length];
  const cw = W / f.cols, ch = 700 / f.rows;
  c.font = "bold 12px Consolas, Menlo, monospace";
  for (const [x, y, s, col] of f.cells) {
    const a = clamp((p * 1.3 - x / f.cols) * 4) * (y / f.rows > .85 ? 1 - (y / f.rows - .85) * 5 : 1);
    if (a <= 0) continue;
    c.globalAlpha = a * .8;
    c.fillStyle = col;
    c.fillText(s, x * cw, y * ch);
  }
  c.globalAlpha = 1;
}

function blackHole(t) {
  const cx = 960, cy = 190;
  if (t < 2) {
    put(cx, cy, t % .5 < .25 ? "*" : "+", "#fff4dc", 22);
    return;
  }
  const k = .03 + .97 * ease((t - 2) / 6);
  const R = 85 * k;
  c.fillStyle = "#000";
  c.beginPath();
  c.arc(cx, cy, R, 0, 7);
  c.fill();
  const tone = v => v > .75 ? "#fffdf5" : v > .5 ? "#ffd9a8" : v > .25 ? "#e8925a" : "#8a4a38";
  const dot = (x, y, v) => put(cx + x * k, cy + y * k, v > .7 ? "@" : v > .45 ? "#" : v > .25 ? "=" : "-", tone(v), Math.max(5, 11 * k));
  const tilt = -.16, co = Math.cos(tilt), si = Math.sin(tilt);
  const disk = front => {
    for (let i = 0; i < 1100; i++) {
      const r = 95 + Math.pow(rnd(i), 1.6) * 190;
      const a = rnd(i + 77) * 6.283 + t * 70 / r;
      if ((Math.sin(a) > 0) !== front) continue;
      const x = Math.cos(a) * r, y = Math.sin(a) * r * .17;
      dot(x * co - y * si, x * si + y * co, 1 - (r - 95) / 200);
    }
  };
  disk(false);
  for (let i = 0; i < 520; i++) {
    const a = rnd(i + 3) * 6.283 + t * .5;
    const top = Math.sin(a) < 0;
    const r = 90 + rnd(i + 41) * (top ? 38 : 16);
    dot(Math.cos(a) * r, Math.sin(a) * r, 1 - (r - 90) / 45);
  }
  disk(true);
  put(cx - 250 * k, cy - 35 * k, "●", "#56505c", 18 * k);
}

function tier(cx, top, R, h, spin) {
  const e = .28;
  for (let x = -R; x <= R; x += 8) {
    const edge = Math.sqrt(1 - (x / R) ** 2) * R * e;
    for (let y = -edge; y <= h + edge; y += 10) {
      const side = y > edge;
      const light = 1 - Math.abs(x / R + .3) * .5;
      const col = side ? `hsl(197,55%,${38 + light * 32}%)` : "#b9dce8";
      put(cx + x, top + y, side ? "#" : "=", col, 13);
    }
  }
  const ring = (n, rad, dy, fn) => {
    const list = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * 6.283 + spin;
      list.push([cx + Math.cos(a) * rad, top + dy + Math.sin(a) * rad * e, Math.sin(a), i]);
    }
    list.sort((p, q) => p[2] - q[2]).forEach(p => fn(...p));
  };
  ring(64, R, h * .42, (x, y, d) => d > 0 && put(x, y, "o", "#8fd0e8", 13));
  ring(16, R, h * .48, (x, y, d) => d > 0 && put(x - 12, y + 12, "\\ω/", "#fff6e0", 15));
  ring(30, R + 6, h, (x, y, d) => {
    if (d < 0) return;
    put(x - 14, y, "(@@)", "#fffaf0", 14);
    put(x - 8, y + 10, "~~", "#2b6c9e", 14);
  });
  return ring;
}

function berry(x, y) {
  [" .^. ", "(@'@)", "@'@'@", "'@@@'"].reverse().forEach((row, i) => {
    put(x - 20, y - i * 12, row.trim() === ".^." ? "  ▲" : row, i < 3 ? "#e3242b" : "#ff5a52", 15);
  });
}

const face = document.createElement("canvas");
(() => {
  const g = face.getContext("2d");
  const tint = { "%": "#4ab4f0", "#": "#24468f", "&": "#1f66d0", "@": "#ffffff", "*": "#21c795", "o": "#ff3b52", "|": "#a5e2ff" };
  face.width = 126 * 8;
  face.height = CALLOWAY.length * 10;
  g.font = "bold 11px Consolas, Menlo, monospace";
  g.textBaseline = "top";
  g.textAlign = "center";
  CALLOWAY.forEach(([from, row], y) => {
    [...row].forEach((ch, i) => {
      if (ch === " ") return;
      const x = (from + i) * 8;
      g.fillStyle = "#02030a";
      g.fillRect(x, y * 10, 8.5, 10.5);
      g.fillStyle = tint[ch] || "#ffe23d";
      g.fillText(ch, x + 4, y * 10);
      g.fillText(ch, x + 4.6, y * 10);
    });
  });
})();

function cake(t) {
  const p = ease((t - 9) / 3);
  if (t < 9) return;
  const cx = 600, top = 560 + (1 - p) * 600, R = 270;
  const spin = t * .55 + (1 - p) * 12;
  c.fillStyle = "#56657d";
  c.beginPath();
  c.ellipse(cx, top + 190, R + 60, 100, 0, 0, 7);
  c.fill();
  const ring = tier(cx, top, R, 180, spin);
  ring(26, R - 14, 0, (x, y, d, i) => {
    put(x - 16, y, i % 2 ? "{@@}" : "(&&)", "#fff3d6", 16);
    put(x - 8, y - 11, "@@", "#fffdf6", 14);
  });
  ring(6, R * .66, -6, (x, y, d) => d <= 0 && berry(x, y));
  const hw = 640, hh = hw * face.height / face.width, unit = hw / 126;
  const x0 = cx - 58 * unit, hy = top - 348 + Math.sin(t * 2) * 3;
  for (let y = hy + hh; y < top + 14; y += 9)
    put(cx - 8, y, Math.floor(y / 9) % 2 ? "|/|" : "|\\|", "#6cc4f0", 13);
  c.drawImage(face, x0, hy, hw, hh);
  [[20, 16], [58, 0], [107, 8]].forEach(([col, down], n) => {
    const fx = x0 + col * unit, fy = hy + down - 8, flick = Math.sin(t * 13 + n * 5) * 3;
    const glow = c.createRadialGradient(fx, fy - 16, 2, fx, fy - 16, 55);
    glow.addColorStop(0, "rgba(255,200,80,.55)");
    glow.addColorStop(1, "rgba(255,200,80,0)");
    c.fillStyle = glow;
    c.fillRect(fx - 55, fy - 71, 110, 110);
    put(fx - 4 + flick, fy - 28, ")", "#ffb02e", 18);
    put(fx - 9 + flick / 2, fy - 14, "(@)", "#ffd84a", 16);
    put(fx - 4, fy, "|", "#fff1b8", 14);
  });
  ring(6, R * .66, -6, (x, y, d) => d > 0 && berry(x, y));
  if (t > 12) {
    const msg = "happy birthday vance ♡";
    const shown = msg.slice(0, Math.floor((t - 12) * 10));
    c.font = "bold 32px Consolas, Menlo, monospace";
    const x = cx - c.measureText(msg).width / 2;
    c.lineWidth = 7;
    c.strokeStyle = "#12365c";
    c.strokeText(shown, x, top + 142);
    c.fillStyle = "#fff";
    c.fillText(shown, x, top + 142);
  }
}

function sparkles(t) {
  if (t < 9) return;
  for (let i = 0; i < 70; i++) {
    const life = (t * (.3 + rnd(i) * .5) + rnd(i + 20)) % 1;
    const gen = Math.floor(t * (.3 + rnd(i) * .5) + rnd(i + 20));
    c.globalAlpha = Math.sin(life * 3.14);
    put(180 + rnd(i + gen * 31) * 840, 220 + rnd(i + gen * 57) * 560,
      ["✦", "✧", "*", "+"][i % 4], ["#fff", "#ffe27a", "#9fe4ff", "#ffb3d1"][i % 4], 10 + life * 14);
  }
  c.globalAlpha = 1;
}

function frame(now) {
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const t = start === null ? 0 : still ? 17 : Math.max(0, (now - start) / 1000);
  if (start !== null) {
    $("lockText").textContent = t > 16 ? "HAPPY BIRTHDAY!!!!! HAPPY 31ST!!!!" : t < 3 ? "almost.." : "";
    $("heart").classList.toggle("hidden", t <= 16);
    $("link").classList.toggle("hidden", t <= 16);
  }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = "#02030a";
  c.fillRect(0, 0, cv.width, cv.height);
  const tall = cv.width < cv.height;
  const view = (scale, x, y, px, py) =>
    c.setTransform(scale, 0, 0, scale, px - x * scale, py - y * scale);
  const mid = cv.width / 2, half = cv.height / 2;
  view(Math.max(cv.width / W, cv.height / H), W / 2, H / 2, mid, half);
  stars(t);
  aurora(t);
  const fitAll = Math.min(cv.width / W, cv.height / H);
  const close = Math.min(cv.width / 690, cv.height / 900);
  if (tall) view(close, 960, 190, mid + cv.width * .06, cv.height * .17);
  else view(fitAll, W / 2, H / 2, mid, half);
  blackHole(t);
  if (tall) view(close, 600, 525, mid, cv.height * .64);
  else view(fitAll, W / 2, H / 2, mid, half);
  cake(t);
  sparkles(t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function tick() {
  if (start !== null) return;
  const left = unlockAt - Date.now();
  if (left <= 0) {
    start = performance.now();
    $("count").textContent = "";
    $("link").href = secret;
    return;
  }
  const total = Math.ceil(left / 1000);
  const parts = [Math.floor(total / 3600), Math.floor(total / 60) % 60, total % 60];
  $("count").textContent = parts.map(n => String(n).padStart(2, "0")).join(":");
  setTimeout(tick, 1000);
}
tick();