/* ==========================================================================
   Bloch sphere — dependency-free.
   Canvas 2D with a hand-rolled orthographic projection. No three.js, no CDN.

   State:  |psi> = cos(t/2)|0> + e^{i p} sin(t/2)|1>
   Bloch:  (sin t cos p, sin t sin p, cos t)
   ========================================================================== */
(function () {
  "use strict";

  var root = document.getElementById("bloch");
  if (!root) return;

  var cv = root.querySelector(".bloch-canvas");
  var ctx = cv.getContext("2d");

  // ---- state -------------------------------------------------------------
  var theta = Math.PI / 2;   // polar, 0..pi
  var phi = 0;               // azimuth, 0..2pi
  var az = 0.62;             // camera azimuth
  var el = 0.32;             // camera elevation above the equator
  var zoom = 1;
  var R = 1;                 // sphere radius in world units

  // ---- complex helpers ---------------------------------------------------
  function C(re, im) { return { re: re, im: im || 0 }; }
  function cmul(a, b) { return C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re); }
  function cadd(a, b) { return C(a.re + b.re, a.im + b.im); }
  function cabs(a) { return Math.hypot(a.re, a.im); }
  function carg(a) { return Math.atan2(a.im, a.re); }

  function amplitudes() {
    var a = C(Math.cos(theta / 2), 0);
    var b = C(Math.cos(phi) * Math.sin(theta / 2), Math.sin(phi) * Math.sin(theta / 2));
    return [a, b];
  }

  function setFromAmplitudes(a, b) {
    // strip global phase so a is real and non-negative
    var g = carg(a);
    var ph = C(Math.cos(-g), Math.sin(-g));
    a = cmul(a, ph); b = cmul(b, ph);
    var n = Math.hypot(cabs(a), cabs(b));
    if (n > 1e-12) { a = C(a.re / n, a.im / n); b = C(b.re / n, b.im / n); }
    var ca = Math.min(1, Math.max(-1, cabs(a)));
    theta = 2 * Math.acos(ca);
    phi = (cabs(b) < 1e-9) ? 0 : carg(b);
    if (phi < 0) phi += 2 * Math.PI;
  }

  var S2 = Math.SQRT1_2, T8 = Math.PI / 4;
  var GATES = {
    X: [C(0), C(1), C(1), C(0)],
    Y: [C(0), C(0, -1), C(0, 1), C(0)],
    Z: [C(1), C(0), C(0), C(-1)],
    H: [C(S2), C(S2), C(S2), C(-S2)],
    S: [C(1), C(0), C(0), C(0, 1)],
    T: [C(1), C(0), C(0), C(Math.cos(T8), Math.sin(T8))]
  };

  function applyGate(name) {
    var m = GATES[name], st = amplitudes(), a = st[0], b = st[1];
    setFromAmplitudes(
      cadd(cmul(m[0], a), cmul(m[1], b)),
      cadd(cmul(m[2], a), cmul(m[3], b))
    );
    sync();
  }

  // ---- projection --------------------------------------------------------
  function project(p) {
    // Turntable camera, the same convention plotly's 3-D scenes use.
    //   right  r = (-sin az,  cos az, 0)
    //   up     u = (-sin el cos az, -sin el sin az, cos el)
    //   toward c = ( cos el cos az,  cos el sin az, sin el)
    // depth > 0 means the point is on the near side of the sphere.
    var ca = Math.cos(az), sa = Math.sin(az);
    var ce = Math.cos(el), se = Math.sin(el);
    var sx = -sa * p[0] + ca * p[1];
    var su = -se * ca * p[0] - se * sa * p[1] + ce * p[2];
    var d  =  ce * ca * p[0] + ce * sa * p[1] + se * p[2];
    return { x: sx, y: -su, depth: d };
  }

  var W = 0, H = 0, cx = 0, cy0 = 0, scale = 1;

  function toScreen(p) {
    var q = project(p);
    return { x: cx + q.x * scale, y: cy0 + q.y * scale, d: q.depth };
  }

  function css(name, fallback) {
    var v = getComputedStyle(root).getPropertyValue(name);
    return v && v.trim() ? v.trim() : fallback;
  }

  // ---- drawing -----------------------------------------------------------
  function ring(axis, steps) {
    var pts = [], i, a;
    for (i = 0; i <= steps; i++) {
      a = (i / steps) * Math.PI * 2;
      if (axis === "z") pts.push([Math.cos(a), Math.sin(a), 0]);
      else if (axis === "x") pts.push([0, Math.cos(a), Math.sin(a)]);
      else pts.push([Math.cos(a), 0, Math.sin(a)]);
    }
    return pts;
  }

  function strokePath(pts, colFront, colBack, width, dash) {
    var i, prev = null;
    ctx.lineWidth = width;
    if (dash) ctx.setLineDash(dash); else ctx.setLineDash([]);
    for (i = 0; i < pts.length; i++) {
      var s = toScreen(pts[i]);
      var back = s.d < 0;
      if (prev === null || prev.back !== back) {
        if (prev !== null) ctx.stroke();
        ctx.beginPath();
        ctx.strokeStyle = back ? colBack : colFront;
        ctx.moveTo(prev ? prev.x : s.x, prev ? prev.y : s.y);
      }
      ctx.lineTo(s.x, s.y);
      prev = { x: s.x, y: s.y, back: back };
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function arrow(vec, color) {
    var tip = toScreen(vec);
    var o = toScreen([0, 0, 0]);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(o.x, o.y);
    ctx.lineTo(tip.x, tip.y);
    ctx.stroke();

    var ang = Math.atan2(tip.y - o.y, tip.x - o.x);
    var hl = 13 * (scale / 190);
    hl = Math.max(8, Math.min(16, 14 * scale / 190));
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.lineTo(tip.x - hl * Math.cos(ang - 0.42), tip.y - hl * Math.sin(ang - 0.42));
    ctx.lineTo(tip.x - hl * Math.cos(ang + 0.42), tip.y - hl * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(tip.x, tip.y, 3, 0, 7);
    ctx.fill();
  }

  function axis(dir, label, colFront, colBack, textCol) {
    var neg = [-dir[0], -dir[1], -dir[2]];
    var a = toScreen(neg), b = toScreen(dir);
    ctx.lineWidth = 1;
    ctx.setLineDash([]);
    ctx.strokeStyle = a.d < 0 ? colBack : colFront;
    ctx.beginPath(); ctx.moveTo(a.x, a.y);
    var mid = toScreen([0, 0, 0]);
    ctx.lineTo(mid.x, mid.y); ctx.stroke();
    ctx.strokeStyle = b.d < 0 ? colBack : colFront;
    ctx.beginPath(); ctx.moveTo(mid.x, mid.y); ctx.lineTo(b.x, b.y); ctx.stroke();

    var lp = toScreen([dir[0] * 1.17, dir[1] * 1.17, dir[2] * 1.17]);
    ctx.fillStyle = textCol;
    ctx.font = "italic 600 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = lp.d < 0 ? 0.45 : 1;
    ctx.fillText(label, lp.x, lp.y);
    ctx.globalAlpha = 1;
  }

  function ketLabel(vec, text, col) {
    var p = toScreen([vec[0] * 1.2, vec[1] * 1.2, vec[2] * 1.2]);
    ctx.fillStyle = col;
    ctx.font = "600 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = p.d < 0 ? 0.45 : 1;
    ctx.fillText(text, p.x, p.y);
    ctx.globalAlpha = 1;
  }

  var lastW = 0, lastH = 0, lastDpr = 0, pending = false;

  function draw() {
    pending = false;
    var dpr = window.devicePixelRatio || 1;
    var rect = cv.getBoundingClientRect();
    W = Math.max(240, Math.round(rect.width));
    H = Math.max(240, Math.round(rect.height));

    // Writing to cv.width/height is expensive and re-triggers ResizeObserver,
    // which is what made dragging feel unstable. Only do it when it changed.
    if (W !== lastW || H !== lastH || dpr !== lastDpr) {
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);
      lastW = W; lastH = H; lastDpr = dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);

    cx = W / 2; cy0 = H / 2;
    scale = Math.min(W, H) * 0.36 * zoom;

    var wire = css("--bloch-wire", "#c9cfd8");
    var wireBack = css("--bloch-wire-back", "#e8ebef");
    var fill = css("--bloch-fill", "rgba(130,150,175,.10)");
    var axisC = css("--bloch-axis", "#8b94a3");
    var axisBack = css("--bloch-axis-back", "#d8dde4");
    var textC = css("--bloch-text", "#3d4450");
    var vecC = css("--bloch-vector", "#1e3a8a");

    // sphere body
    ctx.beginPath();
    ctx.arc(cx, cy0, scale, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();

    // wireframe: equator + two meridians + a few latitude lines
    strokePath(ring("z", 90), wire, wireBack, 1.2, null);
    strokePath(ring("x", 90), wire, wireBack, 1, null);
    strokePath(ring("y", 90), wire, wireBack, 1, null);
    [0.5, -0.5].forEach(function (z) {
      var r = Math.sqrt(1 - z * z), pts = [], i, a;
      for (i = 0; i <= 90; i++) { a = i / 90 * Math.PI * 2; pts.push([r * Math.cos(a), r * Math.sin(a), z]); }
      strokePath(pts, wireBack, wireBack, 0.8, [3, 4]);
    });

    axis([1.02, 0, 0], "x", axisC, axisBack, textC);
    axis([0, 1.02, 0], "y", axisC, axisBack, textC);
    axis([0, 0, 1.02], "z", axisC, axisBack, textC);

    ketLabel([0, 0, 1.14], "|0\u27E9", textC);
    ketLabel([0, 0, -1.14], "|1\u27E9", textC);

    // outline
    ctx.beginPath();
    ctx.arc(cx, cy0, scale, 0, Math.PI * 2);
    ctx.strokeStyle = wire;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // state vector
    var v = [
      Math.sin(theta) * Math.cos(phi),
      Math.sin(theta) * Math.sin(phi),
      Math.cos(theta)
    ];
    arrow(v, vecC);
  }

  // ---- readout -----------------------------------------------------------
  function fmt(x) {
    if (Math.abs(x) < 5e-4) return "0";
    if (Math.abs(x - 1) < 5e-4) return "1";
    return x.toFixed(3).replace(/0+$/, "").replace(/\.$/, "");
  }

  function fmtComplex(c) {
    var re = c.re, im = c.im;
    if (Math.abs(im) < 5e-4) return fmt(re);
    if (Math.abs(re) < 5e-4) return (im < 0 ? "\u2212" : "") + fmt(Math.abs(im)) + "i";
    return "(" + fmt(re) + (im < 0 ? " \u2212 " : " + ") + fmt(Math.abs(im)) + "i)";
  }

  var ketEl = root.querySelector(".bloch-ket");
  var angEl = root.querySelector(".bloch-angles");
  var probEl = root.querySelector(".bloch-probs");
  var tIn = root.querySelector("#bloch-theta");
  var pIn = root.querySelector("#bloch-phi");
  var tOut = root.querySelector("#bloch-theta-out");
  var pOut = root.querySelector("#bloch-phi-out");

  function sync(fromSlider) {
    var st = amplitudes(), a = st[0], b = st[1];
    ketEl.innerHTML =
      '<span class="kv">|\u03C8\u27E9</span> = ' +
      '<span class="amp">' + fmtComplex(a) + '</span>|0\u27E9 ' +
      '<span class="op">+</span> ' +
      '<span class="amp">' + fmtComplex(b) + '</span>|1\u27E9';

    angEl.innerHTML =
      '<span>\u03B8 = ' + (theta / Math.PI).toFixed(2) + '\u03C0</span>' +
      '<span>\u03C6 = ' + (phi / Math.PI).toFixed(2) + '\u03C0</span>';

    var p0 = Math.cos(theta / 2) * Math.cos(theta / 2);
    probEl.innerHTML =
      '<span>P(0) = ' + p0.toFixed(3) + '</span>' +
      '<span>P(1) = ' + (1 - p0).toFixed(3) + '</span>';

    if (!fromSlider) {
      tIn.value = (theta / Math.PI).toFixed(3);
      pIn.value = (phi / Math.PI).toFixed(3);
    }
    tOut.textContent = (theta / Math.PI).toFixed(2) + "\u03C0";
    pOut.textContent = (phi / Math.PI).toFixed(2) + "\u03C0";
    draw();
  }

  // ---- interaction -------------------------------------------------------
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(draw);
  }

  var dragging = false, lastX = 0, lastY = 0, pinch = 0;

  function down(e) {
    dragging = true;
    var t = e.touches ? e.touches[0] : e;
    lastX = t.clientX; lastY = t.clientY;
    cv.style.cursor = "grabbing";
  }
  function move(e) {
    if (e.touches && e.touches.length === 2) {
      var d = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY);
      if (pinch) { zoom = Math.min(2.2, Math.max(0.55, zoom * d / pinch)); schedule(); }
      pinch = d;
      e.preventDefault();
      return;
    }
    if (!dragging) return;
    var t = e.touches ? e.touches[0] : e;
    az -= (t.clientX - lastX) * 0.01;
    el += (t.clientY - lastY) * 0.01;          // drag up tips the sphere up
    el = Math.max(-1.45, Math.min(1.45, el));  // stop short of the poles
    lastX = t.clientX; lastY = t.clientY;
    if (e.touches) e.preventDefault();
    schedule();
  }
  function up() { dragging = false; pinch = 0; cv.style.cursor = "grab"; }

  cv.addEventListener("mousedown", down);
  window.addEventListener("mousemove", move);
  window.addEventListener("mouseup", up);
  cv.addEventListener("touchstart", down, { passive: true });
  cv.addEventListener("touchmove", move, { passive: false });
  cv.addEventListener("touchend", up);
  cv.addEventListener("wheel", function (e) {
    e.preventDefault();
    zoom = Math.min(2.2, Math.max(0.55, zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
    schedule();
  }, { passive: false });

  cv.style.cursor = "grab";
  cv.setAttribute("tabindex", "0");
  cv.addEventListener("keydown", function (e) {
    var k = e.key, step = 0.12;
    if (k === "ArrowLeft") az += step;
    else if (k === "ArrowRight") az -= step;
    else if (k === "ArrowUp") el = Math.max(-1.45, el - step);
    else if (k === "ArrowDown") el = Math.min(1.45, el + step);
    else if (k === "+" || k === "=") zoom = Math.min(2.2, zoom * 1.1);
    else if (k === "-") zoom = Math.max(0.55, zoom / 1.1);
    else return;
    e.preventDefault();
    schedule();
  });

  tIn.addEventListener("input", function () {
    theta = parseFloat(tIn.value) * Math.PI;
    sync(true);
  });
  pIn.addEventListener("input", function () {
    phi = parseFloat(pIn.value) * Math.PI;
    sync(true);
  });

  root.querySelectorAll("[data-gate]").forEach(function (b) {
    b.addEventListener("click", function () { applyGate(b.dataset.gate); });
  });

  root.querySelector("[data-reset]").addEventListener("click", function () {
    theta = 0; phi = 0; az = 0.62; el = 0.32; zoom = 1;
    sync();
  });

  var ro = window.ResizeObserver ? new ResizeObserver(schedule) : null;
  if (ro) ro.observe(cv.parentNode); else window.addEventListener("resize", schedule);

  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    try { mq.addEventListener("change", schedule); } catch (e) { }
  }

  theta = 0; phi = 0;
  sync();
})();
