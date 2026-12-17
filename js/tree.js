// Cây thông 3D làm từ ký tự mã. createTree(canvas, { onSignClick }) -> { setSigns(items) }
// setSigns nhận mảng đối tượng { name, ... } (cũ -> mới); mỗi phần tử là một biển gỗ ghi tên.
// Bấm vào biển gỗ thì gọi onSignClick(item).
const CH = "01{}<>/;=()[]$#&|".split("");
const TIERS = [[1.0, 0.35, 0, 0.45], [0.65, -0.15, 0.2, 0.65], [0.25, -0.75, 0.35, 0.92]]; // [yTrên, yDưới, rTrên, rDưới]
const ORN = ["255,80,90", "255,210,90", "110,190,255", "255,140,220"];
const rc = () => CH[(Math.random() * CH.length) | 0];

// bán kính cây tại độ cao y
function radiusAt(y) {
  let m = 0;
  for (const t of TIERS) {
    if (y <= t[0] && y >= t[1]) m = Math.max(m, t[2] + (t[3] - t[2]) * (t[0] - y) / (t[0] - t[1]));
  }
  return m;
}

export function createTree(cv, { onSignClick } = {}) {
  const ctx = cv.getContext("2d");
  let P = [];
  const add = (x, y, z, type, extra) =>
    P.push({ x, y, z, type, ch: rc(), ph: Math.random() * 6.28, sx: 0, sy: 0, d: 0, pf: 1, zz: 0, ...extra });

  // --- Dựng các điểm của cây ---
  for (let i = 0; i < 2700; i++) {
    const u = Math.random(), t = TIERS[u < 0.16 ? 0 : u < 0.5 ? 1 : 2], s = Math.sqrt(Math.random());
    const y = t[0] + (t[1] - t[0]) * s, r = t[2] + (t[3] - t[2]) * s, a = Math.random() * 6.2832;
    const k = Math.random() < 0.72 ? 1 : Math.sqrt(Math.random()) * 0.9;
    add(r * k * Math.cos(a), y, r * k * Math.sin(a), "leaf");
  }
  for (let i = 0; i < 150; i++) {
    const a = Math.random() * 6.2832;
    add(0.1 * Math.cos(a), -0.75 - Math.random() * 0.45, 0.1 * Math.sin(a), "trunk");
  }
  for (let i = 0; i < 14; i++) add((Math.random() - .5) * .14, 1.1 + (Math.random() - .5) * .14, (Math.random() - .5) * .14, "star");
  for (let i = 0; i < 34; i++) {
    const y = 0.9 - Math.random() * 1.6, a = Math.random() * 6.2832, r = radiusAt(y) * 1.03;
    add(r * Math.cos(a), y, r * Math.sin(a), "orn", { ci: i % 4 });
  }
  for (let i = 0; i < 170; i++) {
    const t = i / 170, y = 0.92 - 1.62 * t, r = radiusAt(y) * 1.04 + 0.01, a = t * 30;
    add(r * Math.cos(a), y, r * Math.sin(a), "light");
  }

  // --- Biển gỗ theo tên ---
  function setSigns(items) {
    P = P.filter((p) => p.type !== "sign");
    items.slice(-80).forEach((item, n) => {
      const y = 0.62 - ((n * 0.382) % 1) * 1.2, a = n * 2.4, r = radiusAt(y) + 0.07;
      add(r * Math.cos(a), y, r * Math.sin(a), "sign",
        { item, label: String(item.name || "Bạn").slice(0, 14), tilt: n % 2 ? 0.07 : -0.07, hit: null });
    });
  }

  // Tìm biển gỗ ở vị trí (px,py) trên màn hình: ưu tiên biển gần người xem nhất
  function signAt(px, py) {
    for (let i = P.length - 1; i >= 0; i--) {
      const p = P[i];
      if (p.type !== "sign" || !p.hit || p.zz < -0.15) continue;
      if (Math.abs(px - p.sx) <= p.hit.w / 2 + 4 && Math.abs(py - p.sy) <= p.hit.h / 2 + 4) return p;
    }
    return null;
  }

  // --- Điều khiển xoay bằng chuột / chạm ---
  let W, H, dpr, rx = 0.15, ry = 0.5, vx = 0, vy = 0, drag = false, lx = 0, ly = 0, zoom = 1;
  const fit = () => { dpr = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  addEventListener("resize", fit); fit();
  let downX = 0, downY = 0, moved = 0;
  const local = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener("pointerdown", (e) => { drag = true; lx = downX = e.clientX; ly = downY = e.clientY; moved = 0; vx = vy = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", (e) => {
    if (!drag) { const [px, py] = local(e); cv.style.cursor = signAt(px, py) ? "pointer" : ""; return; }
    moved = Math.max(moved, Math.abs(e.clientX - downX), Math.abs(e.clientY - downY));
    vy = (e.clientX - lx) * 0.008; vx = (e.clientY - ly) * 0.006; lx = e.clientX; ly = e.clientY;
    ry += vy; rx = Math.max(-0.9, Math.min(0.9, rx + vx));
  });
  cv.addEventListener("pointerup", (e) => {
    drag = false;
    if (moved < 6 && onSignClick) { // chạm nhẹ (không kéo) -> bấm biển gỗ
      const [px, py] = local(e), p = signAt(px, py);
      if (p) onSignClick(p.item);
    }
  });
  cv.addEventListener("pointercancel", () => { drag = false; });
  cv.addEventListener("wheel", (e) => { e.preventDefault(); zoom = Math.max(0.6, Math.min(2.2, zoom * (e.deltaY < 0 ? 1.07 : 0.93))); }, { passive: false });

  // --- Vẽ ---
  const mq = matchMedia("(prefers-color-scheme: dark)");
  let lastFont = "";
  const setFont = (sz, w = "600") => { const f = `${w} ${sz}px Consolas,"Courier New",monospace`; if (f !== lastFont) { ctx.font = f; lastFont = f; } };

  function drawSign(p, S, d) {
    const w = S * p.pf * Math.max(0.15, 0.06 + 0.02 * p.label.length), h = S * 0.075 * p.pf;
    p.hit = { w, h };
    ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * d; ctx.translate(p.sx, p.sy); ctx.rotate(p.tilt);
    ctx.strokeStyle = "rgba(60,38,16,.9)"; ctx.lineWidth = Math.max(1, h * 0.06);
    ctx.beginPath(); ctx.moveTo(-w * .2, -h * .5); ctx.lineTo(0, -h * .95); ctx.lineTo(w * .2, -h * .5); ctx.stroke();
    const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, "#cf9455"); g.addColorStop(1, "#9d6633");
    ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.font = `700 ${Math.max(6, (h * 0.55) | 0)}px "Segoe UI",Roboto,Arial,sans-serif`; ctx.fillStyle = "#2b1608"; ctx.fillText(p.label, 0, h * 0.04);
    ctx.restore(); lastFont = "";
  }

  function frame(ms) {
    const t = ms / 1000, dk = mq.matches;
    if (!drag) {
      ry += vy; rx = Math.max(-0.9, Math.min(0.9, rx + vx)); vx *= 0.94; vy *= 0.94;
      if (Math.abs(vy) < 0.003) ry += 0.004; // tự xoay chậm khi không chạm
    }
    const cy = Math.cos(ry), sy = Math.sin(ry), cx = Math.cos(rx), sx = Math.sin(rx);
    const S = Math.min(W, H * 0.9) / 2.5 * zoom, ox = W / 2, oy = H * 0.53;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; lastFont = "";

    for (const p of P) { // chiếu 3D -> 2D
      const x1 = p.x * cy + p.z * sy, z1 = -p.x * sy + p.z * cy;
      const y2 = p.y * cx - z1 * sx, z2 = p.y * sx + z1 * cx, pf = 4 / (4 - z2);
      p.sx = ox + x1 * S * pf; p.sy = oy - y2 * S * pf; p.zz = z2; p.pf = pf; p.d = Math.max(0, Math.min(1, (z2 + 1) / 2));
    }
    P.sort((a, b) => a.zz - b.zz); // xa vẽ trước, gần vẽ sau

    for (const p of P) {
      const d = p.d; let a;
      if (p.type === "leaf") {
        if (Math.random() < 0.002) p.ch = rc();
        a = (0.25 + 0.75 * d) * (0.55 + 0.45 * Math.sin(t * 1.7 + p.ph));
        setFont(Math.max(5, S * 0.05 * p.pf) | 0);
        ctx.fillStyle = `rgba(${dk ? "100,245,155" : "18,115,58"},${a.toFixed(2)})`; ctx.fillText(p.ch, p.sx, p.sy);
      } else if (p.type === "trunk") {
        setFont(Math.max(5, S * 0.05 * p.pf) | 0);
        ctx.fillStyle = `rgba(${dk ? "190,130,70" : "110,70,30"},${(0.4 + 0.5 * d).toFixed(2)})`; ctx.fillText(p.ch, p.sx, p.sy);
      } else if (p.type === "star") {
        setFont(Math.max(8, S * 0.11 * p.pf) | 0, "700");
        ctx.fillStyle = `rgba(255,205,60,${(0.6 + 0.4 * Math.sin(t * 4 + p.ph)).toFixed(2)})`; ctx.fillText("*", p.sx, p.sy);
      } else if (p.type === "orn") {
        a = (0.4 + 0.6 * d) * (0.6 + 0.4 * Math.sin(t * 3.2 + p.ph));
        ctx.fillStyle = `rgba(${ORN[p.ci]},${a.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, Math.max(2, S * 0.02 * p.pf), 0, 6.2832); ctx.fill();
      } else if (p.type === "light") {
        a = (0.2 + 0.6 * d) * (0.5 + 0.5 * Math.sin(t * 5 + p.ph * 3));
        ctx.fillStyle = `rgba(255,236,170,${a.toFixed(2)})`;
        ctx.beginPath(); ctx.arc(p.sx, p.sy, Math.max(1, S * 0.009 * p.pf), 0, 6.2832); ctx.fill();
      } else drawSign(p, S, d);
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  return { setSigns };
}
