/* =====================================================
   SETTINGS  -  put YOUR email here
   ===================================================== */
const CONFIG = {
  email: "patilnayan517@gmail.com"   // messages from the contact form arrive here
};

/* ---------- Footer year ---------- */
document.getElementById("year").textContent = new Date().getFullYear();

/* ---------- Header background on scroll ---------- */
const header = document.getElementById("header");
addEventListener("scroll", () => header.classList.toggle("scrolled", scrollY > 30));

/* ---------- Mobile menu ---------- */
const navLinks = document.getElementById("navLinks");
document.getElementById("menuBtn").addEventListener("click", () => navLinks.classList.toggle("open"));
navLinks.querySelectorAll("a").forEach(a => a.addEventListener("click", () => navLinks.classList.remove("open")));

/* ---------- Highlight current section in the menu ---------- */
const links = [...navLinks.querySelectorAll("a")];
const sectionObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
document.querySelectorAll("main section").forEach(s => sectionObserver.observe(s));

/* ---------- Reveal on scroll ---------- */
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add("show"); revealObserver.unobserve(e.target); } });
}, { threshold: .15 });
document.querySelectorAll(".reveal").forEach(el => revealObserver.observe(el));

/* ---------- Contact form: sends to your email via FormSubmit ---------- */
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");
const sendBtn = document.getElementById("sendBtn");

function setStatus(text, type) { statusEl.textContent = text; statusEl.className = type || ""; }

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!form.checkValidity()) { setStatus("Please fill in your name, email and project details.", "err"); shakeBtn(); return; }

  sendBtn.disabled = true;
  sendBtn.classList.add("launch");
  const minWait = new Promise(r => setTimeout(r, reduce ? 0 : 1200));
  let sent = false;
  setStatus("");

  try {
    const data = Object.fromEntries(new FormData(form));
    data._subject = "New project inquiry from " + data.name;
    data._template = "table";

    const res = await fetch("https://formsubmit.co/ajax/" + CONFIG.email, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error("Request failed");

    form.reset(); sent = true;
    setStatus("Thanks! Your message was sent. We will reply soon.", "ok");
  } catch (err) {
    setStatus("Could not send your message. Please try again in a moment.", "err");
  } finally {
    await minWait;
    sendBtn.classList.remove("launch");
    sendBtn.disabled = false;
    if (sent) {
      sendLbl.textContent = "Sent \u2713"; sendBtn.classList.add("done");
      const b = sendBtn.getBoundingClientRect(); burst(b.left + b.width / 2, b.top + b.height / 2);
      setTimeout(() => { sendBtn.classList.remove("done"); sendLbl.textContent = "Send message"; }, 2500);
    } else { shakeBtn(); }
  }
});

/* =====================================================
   FUTURISTIC EFFECTS
   ===================================================== */
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;
const loaderEl = document.getElementById("loader");
const wipe = document.getElementById("wipe"), wctx = wipe.getContext("2d");
const endLoading = () => { document.body.classList.remove("loading"); wipe.remove(); loaderEl.remove(); };

/* Loader counter, then a halftone dot wipe reveals the page */
function runWipe(done) {
  const W = wipe.width = innerWidth, H = wipe.height = innerHeight, size = 36, max = size * .78, dur = 1300, t0 = performance.now();
  (function frame(now) {
    const t = Math.min((now - t0) / dur, 1);
    wctx.clearRect(0, 0, W, H);
    for (let y = 0; y < H + size; y += size) for (let x = 0; x < W + size; x += size) {
      const k = Math.min(Math.max(t * 1.8 - ((x / W + y / H) / 2) * .8, 0), 1), r = max * (1 - k);
      if (r > .5) {
        wctx.fillStyle = "#35e0ff"; wctx.beginPath(); wctx.arc(x, y, r + 3, 0, 7); wctx.fill();
        wctx.fillStyle = "#05060f"; wctx.beginPath(); wctx.arc(x, y, r, 0, 7); wctx.fill();
      }
    }
    t < 1 ? requestAnimationFrame(frame) : done();
  })(t0);
}
if (reduce) { endLoading(); } else {
  const pct = document.getElementById("pct"); let n = 0;
  const count = setInterval(() => {
    n = Math.min(n + Math.ceil(Math.random() * 9), 100); pct.textContent = n + "%";
    if (n >= 100) { clearInterval(count); setTimeout(() => { loaderEl.classList.add("off"); runWipe(endLoading); }, 200); }
  }, 60);
  setTimeout(endLoading, 8000); // safety: never leave the page locked
}

/* Neon comet trail that follows the pointer (desktop only) */
const trailCanvas = document.getElementById("trail");
if (finePointer && !reduce) {
  const tx = trailCanvas.getContext("2d"); let pts = [], mx = 0, my = 0, px = 0, py = 0, on = false;
  const fit = () => { trailCanvas.width = innerWidth; trailCanvas.height = innerHeight; };
  fit(); addEventListener("resize", fit);
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; if (!on) { px = mx; py = my; } on = true; });
  (function loop() {
    px += (mx - px) * .25; py += (my - py) * .25;
    if (on) pts.push({ x: px, y: py, l: 1 });
    tx.clearRect(0, 0, trailCanvas.width, trailCanvas.height); tx.lineCap = "round";
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i]; b.l -= .04; if (b.l <= 0) continue;
      tx.strokeStyle = "hsla(" + (190 + (1 - b.l) * 90) + ",100%,65%," + b.l + ")";
      tx.lineWidth = b.l * 10; tx.beginPath(); tx.moveTo(a.x, a.y); tx.lineTo(b.x, b.y); tx.stroke();
    }
    pts = pts.filter(p => p.l > 0); requestAnimationFrame(loop);
  })();
} else { trailCanvas.remove(); }

/* Hero window tilts in 3D toward the pointer */
if (!reduce) {
  const win = document.querySelector(".window"); let rx = 0, ry = 0, tX = 0, tY = 0;
  addEventListener("pointermove", e => { tY = (e.clientX / innerWidth - .5) * 28; tX = -(e.clientY / innerHeight - .5) * 20; });
  (function tilt() {
    rx += (tX - rx) * .08; ry += (tY - ry) * .08;
    win.style.setProperty("--rx", rx + "deg"); win.style.setProperty("--ry", ry + "deg");
    requestAnimationFrame(tilt);
  })();
}

/* Light that follows the pointer inside service cards */
document.querySelectorAll(".card").forEach(c => c.addEventListener("pointermove", e => {
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", (e.clientX - r.left) + "px"); c.style.setProperty("--my", (e.clientY - r.top) + "px");
}));

/* Showreel frame opens as you scroll */
const reel = document.getElementById("reel"), reelFrame = document.getElementById("reelFrame");
function growReel() {
  const r = reel.getBoundingClientRect();
  const p = Math.min(Math.max(-r.top / (r.height - innerHeight) * 1.6 + .15, 0), 1);
  reelFrame.style.setProperty("--c", (28 * (1 - p)) + "%");
}
addEventListener("scroll", growReel, { passive: true }); growReel();

/* Send button helpers */
const sendLbl = sendBtn.querySelector(".lbl");
function shakeBtn() { sendBtn.classList.remove("shake"); void sendBtn.offsetWidth; sendBtn.classList.add("shake"); }
function burst(x, y) {
  if (reduce) return;
  const c = document.createElement("canvas");
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:70";
  c.width = innerWidth; c.height = innerHeight; document.body.appendChild(c);
  const g = c.getContext("2d"), cols = ["#35e0ff", "#8b5cff", "#ffffff", "#4dffa6"];
  const ps = Array.from({ length: 70 }, () => { const a = Math.random() * 6.283, v = 3 + Math.random() * 7;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, r: 2 + Math.random() * 3, c: cols[Math.random() * 4 | 0], l: 1 }; });
  (function f() {
    g.clearRect(0, 0, c.width, c.height); let alive = false;
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .18; p.vx *= .99; p.l -= .015;
      if (p.l > 0) { alive = true; g.globalAlpha = p.l; g.fillStyle = g.shadowColor = p.c; g.shadowBlur = 12; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); } });
    alive ? requestAnimationFrame(f) : c.remove();
  })();
}

/* =====================================================
   3D CODE BACKGROUND: falling code in real 3D space + rotating wireframe globe
   ===================================================== */
(function () {
  const cv = document.getElementById("code3d"), g = cv.getContext("2d");
  let W, H, dpr;
  const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); };
  fit(); addEventListener("resize", fit);

  const glyphs = "{}[]()<>/=;:+*#$%&01abcdefxyz".split("").concat(["=>", "fn", "</>", "&&", "if", "0x"]);
  const rnd = a => a[Math.random() * a.length | 0];
  const N = innerWidth < 700 ? 55 : 120, L = 14, GAP = 26, FOV = 700;
  const streams = Array.from({ length: N }, () => ({
    x: (Math.random() - .5) * 2600, z: Math.random() * 1500 - 500, y: (Math.random() - .5) * 1600,
    v: 1.5 + Math.random() * 3.5, hue: Math.random() < .7 ? 188 : 268,
    ch: Array.from({ length: L }, () => rnd(glyphs))
  }));
  let mx = 0, my = 0, tx = 0, ty = 0, t = 0;
  addEventListener("pointermove", e => { tx = e.clientX / W - .5; ty = e.clientY / H - .5; });

  function globe(cy, sy, cp, sp) {
    const R = Math.min(W, H) * .3, cx = W > 860 ? W * .68 : W / 2, cyy = H * .46, rot = t * 2.2, cr = Math.cos(rot), sr = Math.sin(rot);
    const pt = (lat, lon) => {
      let x = Math.cos(lat) * Math.cos(lon), y = Math.sin(lat), z = Math.cos(lat) * Math.sin(lon);
      const x1 = x * cr - z * sr, z1 = x * sr + z * cr;          // spin
      const y2 = y * .92 - z1 * .39, z2 = y * .39 + z1 * .92;    // tilt
      const x3 = x1 * cy - z2 * sy, z3 = x1 * sy + z2 * cy;      // follow camera yaw
      const k = 900 / (900 + z3 * R);
      return [cx + x3 * R * k, cyy + y2 * R * k, z3];
    };
    g.lineWidth = 1;
    const draw = (fn, n) => { let prev = fn(0); for (let i = 1; i <= n; i++) { const c = fn(i / n);
      const a = .06 + (1 - (prev[2] + c[2] + 2) / 4) * .3;
      g.strokeStyle = "rgba(53,224,255," + a + ")"; g.beginPath(); g.moveTo(prev[0], prev[1]); g.lineTo(c[0], c[1]); g.stroke(); prev = c; } };
    for (let i = -3; i <= 3; i++) draw(u => pt(i * .36, u * 6.283), 48);
    for (let j = 0; j < 12; j++) draw(u => pt(-1.5708 + u * 3.1416, j * .5236), 40);
  }

  function frame() {
    mx += (tx - mx) * .04; my += (ty - my) * .04; t += .005;
    g.clearRect(0, 0, W, H);
    const yaw = Math.sin(t) * .5 + mx * .6, pitch = my * .25;
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    globe(cy, sy, cp, sp);
    g.textAlign = "center"; g.textBaseline = "middle"; let last = 0;
    for (const s of streams) {
      if (!reduce) { s.y += s.v; if (s.y - L * GAP > 800) { s.y = -800; s.ch[0] = rnd(glyphs); } if (Math.random() < .02) s.ch[Math.random() * L | 0] = rnd(glyphs); }
      for (let i = 0; i < L; i++) {
        const yy = s.y - i * GAP;
        const x1 = s.x * cy - s.z * sy, z1 = s.x * sy + s.z * cy;
        const y1 = yy * cp - z1 * sp, z2 = yy * sp + z1 * cp;
        const d = FOV + z2 + 400; if (d < 60) continue;
        const k = FOV / d, sx = W / 2 + x1 * k, sy2 = H / 2 + y1 * k;
        if (sx < -40 || sx > W + 40 || sy2 < -40 || sy2 > H + 40) continue;
        const size = Math.max(7, Math.round(17 * k));
        if (size !== last) { g.font = size + "px ui-monospace,Menlo,Consolas,monospace"; last = size; }
        const a = (i === 0 ? 1 : (1 - i / L) * .7) * Math.min(1, k * .9);
        g.fillStyle = i === 0 ? "hsla(" + s.hue + ",100%,88%," + a + ")" : "hsla(" + s.hue + ",100%,62%," + a * .75 + ")";
        g.fillText(s.ch[i], sx, sy2);
      }
    }
    if (!reduce) requestAnimationFrame(frame);
  }
  frame();
})();

/* Typing code panel in the hero */
(function () {
  const el = document.getElementById("codeType");
  const text = 'const site = {\n  name: "Nova Digital",\n  speed: "instant",\n  mobile: true,\n};\n\nlaunch(site);';
  const hl = t => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/("[^"]*"?)|\b(const|true|false)\b|\b(launch)\b/g,
    (m, str, kw, fn) => str ? '<i class="s">' + str + '</i>' : kw ? '<i class="k">' + kw + '</i>' : '<i class="f">' + fn + '</i>');
  if (reduce) { el.innerHTML = hl(text); return; }
  let i = 0;
  (function tick() {
    el.innerHTML = hl(text.slice(0, i));
    if (i < text.length) { i++; setTimeout(tick, 70); } else { i = 0; setTimeout(tick, 3000); }
  })();
})();
