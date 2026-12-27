// Animated library background. Wrapped in a function so its names don't clash with app.js
(() => {
const canvas = document.getElementById("library");
const ctx = canvas.getContext("2d");
const still = document.createElement("canvas");   // holds the parts that never move
const INK = "#140d08";
const BOOKS = ["#5a1f1c", "#1f3a32", "#1e2a45", "#6b4423", "#3c2618", "#8a6a3f"];
let W, H, floaters, motes;
let mx = 0, my = 0, aimX = 0, aimY = 0;           // mouse position, from -1 to 1

const rand = (a, b) => a + Math.random() * (b - a);

// Fill a path, with a faint edge so shapes stay distinct
function shape(c, fill, draw) {
  c.beginPath(); draw(); c.closePath();
  c.fillStyle = fill; c.fill();
  c.strokeStyle = INK; c.lineWidth = 0.8; c.stroke();
}

function glow(x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color); g.addColorStop(1, "transparent");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

// Thin random streaks look like wood grain
function wood(c, x, y, w, h, base) {
  c.fillStyle = base; c.fillRect(x, y, w, h);
  for (let i = 0; i < w * h / 180; i++) {
    c.fillStyle = Math.random() < 0.5 ? "#0003" : "#c8905018";
    c.fillRect(rand(x, x + w - 20), rand(y, y + h - 1), rand(8, 20), 1);
  }
}

// Dark edges and a soft highlight make a flat spine look rounded
function spine(c, x, y, w, h) {
  c.fillStyle = BOOKS[Math.floor(rand(0, BOOKS.length))]; c.fillRect(x, y, w, h);
  const g = c.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "#000a"); g.addColorStop(0.4, "#fff2"); g.addColorStop(1, "#000b");
  c.fillStyle = g; c.fillRect(x, y, w, h);
  c.fillStyle = "#c9a45a99";   // gold bands
  for (const by of [8, 13, h - 12]) c.fillRect(x + 1, y + by, w - 2, 1.5);
}

function shelves(c, x, width, h) {
  wood(c, x, 0, width, h, "#1c120c");
  for (let y = h - 14; y > 0; y -= 90) {
    let bx = x + 6;
    while (bx < x + width - 16) {
      const bw = rand(9, 20), bh = rand(50, 72);
      if (Math.random() > 0.05) spine(c, bx, y - bh, bw, bh);
      bx += bw + 0.5;
    }
    const shadow = c.createLinearGradient(0, y - 90, 0, y - 45);
    shadow.addColorStop(0, "#000c"); shadow.addColorStop(1, "transparent");
    c.fillStyle = shadow; c.fillRect(x, y - 76, width, 35);
    wood(c, x, y, width, 14, "#4b2f1c");
  }
}

function paintStill() {
  const c = still.getContext("2d");
  const wall = c.createLinearGradient(0, 0, 0, H);
  wall.addColorStop(0, "#0f0b0a"); wall.addColorStop(1, "#3a2619");
  c.fillStyle = wall; c.fillRect(0, 0, W, H);

  // Arched window with a night sky and moon
  const cx = W / 2, r = Math.min(W * 0.22, H * 0.28), top = H * 0.08 + r, floor = H * 0.82;
  const arch = () => { c.moveTo(cx - r, floor); c.lineTo(cx - r, top);
    c.arc(cx, top, r, Math.PI, 0); c.lineTo(cx + r, floor); };
  const sky = c.createLinearGradient(0, top - r, 0, floor);
  sky.addColorStop(0, "#0b1530"); sky.addColorStop(1, "#4a6384");
  shape(c, sky, arch);
  c.shadowColor = "#cfe0ff"; c.shadowBlur = 40;
  shape(c, "#e8edf5", () => c.arc(cx + r * 0.35, top - r * 0.2, r * 0.25, 0, 7));
  c.shadowBlur = 0;
  c.strokeStyle = "#2a1b11"; c.lineWidth = 12;
  c.beginPath(); arch(); c.closePath();
  c.moveTo(cx, top - r); c.lineTo(cx, floor);
  c.moveTo(cx - r, top); c.lineTo(cx + r, top); c.stroke();

  const side = Math.max(70, W * 0.22);
  // Floor boards all aim at one vanishing point
  const vy = H * 0.45, near = vy + (floor - vy) * 1.4;
  shape(c, "#2b1a10", () => { c.moveTo(0, near); c.lineTo(side, floor);
    c.lineTo(W - side, floor); c.lineTo(W, near); c.lineTo(W, H); c.lineTo(0, H); });
  c.save(); c.beginPath(); c.rect(0, floor, W, H - floor); c.clip();
  c.strokeStyle = "#120a06"; c.lineWidth = 2; c.beginPath();
  for (let x = -W; x <= W * 2; x += 90) {
    c.moveTo(W / 2, vy); c.lineTo(W / 2 + (x - W / 2) * 3, vy + (H - vy) * 3);
  }
  c.stroke(); c.restore();

  // Paint one flat bookcase, then stretch it strip by strip: taller = closer
  const flat = document.createElement("canvas");
  flat.width = side; flat.height = floor;
  shelves(flat.getContext("2d"), 0, side, floor);
  for (let i = 0; i < side; i += 2) {
    const k = 1.4 - 0.4 * (i / side);
    const top = vy * (1 - k), tall = floor * k;
    for (const x of [i, W - i - 2]) {
      c.drawImage(flat, i, 0, 2, floor, x, top, 2.5, tall);
      c.fillStyle = `rgba(20,12,45,${0.45 * i / side})`;   // farther = darker
      c.fillRect(x, top, 2, tall);
    }
  }
}

function resize() {
  W = canvas.width = still.width = innerWidth;
  H = canvas.height = still.height = innerHeight;
  floaters = Array.from({ length: W < 600 ? 4 : 8 }, () => ({
    x: rand(W * 0.2, W * 0.8), y: rand(H * 0.1, H * 0.7),
    s: rand(0.6, 1.2), p: rand(0, 7), color: BOOKS[Math.floor(rand(0, 5))]
  }));
  motes = Array.from({ length: 60 }, () => ({ x: rand(0, W), y: rand(0, H), p: rand(0, 7) }));
  paintStill();
}

function flyingBook(b, t) {
  const flap = Math.sin(t * 3 + b.p) * 9;
  ctx.save();
  ctx.translate(b.x + Math.sin(t * 0.4 + b.p) * 30, b.y + Math.sin(t + b.p) * 14);
  ctx.rotate(Math.sin(t * 0.7 + b.p) * 0.2);
  ctx.scale(b.s, b.s);
  for (const d of [-1, 1]) {   // left half, then right half
    shape(ctx, b.color, () => { ctx.moveTo(0, 6); ctx.lineTo(d * 34, -flap);
      ctx.lineTo(d * 34, 20 - flap); ctx.lineTo(0, 26); });
    shape(ctx, "#d9c7a0", () => { ctx.moveTo(0, 2); ctx.quadraticCurveTo(d * 16, -12, d * 31, -4 - flap);
      ctx.lineTo(d * 31, 14 - flap); ctx.quadraticCurveTo(d * 16, 8, 0, 21); });
  }
  ctx.restore();
}

function lantern(x, y, t) {
  const sway = Math.sin(t + x) * 8;
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + sway, y); ctx.stroke();
  glow(x + sway, y + 20, 110 + Math.sin(t * 4 + x) * 6, "rgba(255,190,90,.4)");
  shape(ctx, "#ffdca0", () => ctx.ellipse(x + sway, y + 22, 17, 23, 0, 0, 7));
  shape(ctx, "#6d5230", () => ctx.rect(x + sway - 10, y - 3, 20, 7));
}

function frame(ms) {
  const t = ms / 1000;
  ctx.drawImage(still, 0, 0);
  glow(W / 2, H * 0.3, H * 0.5, "rgba(130,170,230,.14)");
  // Slowly shimmering moonbeams falling from the window
  for (let i = -1; i <= 1; i++) {
    ctx.fillStyle = `rgba(170,200,255,${0.045 + Math.sin(t * 0.5 + i * 2) * 0.015})`;
    const x = W / 2 + i * W * 0.07;
    ctx.beginPath(); ctx.moveTo(x - 15, H * 0.25); ctx.lineTo(x + 15, H * 0.25);
    ctx.lineTo(x - W * 0.08 + i * 60, H); ctx.lineTo(x - W * 0.2 + i * 60, H); ctx.fill();
  }
  mx += (aimX - mx) * 0.05;   // ease toward the mouse
  my += (aimY - my) * 0.05;
  ctx.save(); ctx.translate(mx * 14, 0);
  lantern(W * 0.27, H * 0.16, t);
  lantern(W * 0.73, H * 0.23, t);
  ctx.restore();
  for (const b of floaters) {   // bigger (closer) books move more
    ctx.save(); ctx.translate(mx * b.s * b.s * 35, my * b.s * b.s * 20);
    flyingBook(b, t);
    ctx.restore();
  }
  for (const m of motes) {   // dust drifting in the light
    const y = (m.y - t * 6 % H + H) % H;
    ctx.fillStyle = `rgba(255,230,190,${0.2 + 0.2 * Math.sin(t + m.p)})`;
    ctx.beginPath(); ctx.arc(m.x + Math.sin(t * 0.3 + m.p) * 20, y, 1.3, 0, 7); ctx.fill();
  }
  // Darkened corners, like a camera lens
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
  v.addColorStop(0, "transparent"); v.addColorStop(1, "#000b");
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// Respect people who have asked their device for less motion
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
function loop(ms) { frame(ms); if (!calm) requestAnimationFrame(loop); }

addEventListener("pointermove", e => {
  aimX = e.clientX / W * 2 - 1;
  aimY = e.clientY / H * 2 - 1;
});
addEventListener("resize", () => { resize(); if (calm) frame(0); });
resize();
requestAnimationFrame(loop);
})();
