/* "Where am I joining from?" — Lux's life as Magic Maps pins. */
(function () {
  var fig = document.getElementById("journey");
  if (!fig || !window.d3 || !window.topojson) return;
  var NS = "http://www.w3.org/2000/svg";
  var svg = fig.querySelector(".jy-svg"), bub = fig.querySelector(".jy-bubble");
  var items = [].slice.call(fig.querySelectorAll(".jy-stops li")), replay = fig.querySelector(".jy-replay");
  var C = { bom: [72.88, 19.08], dxb: [55.27, 25.2], maa: [80.27, 13.08], ccu: [88.36, 22.57], nj: [-74.55, 40.68] };
  var S = [C.bom, C.dxb, C.maa, C.ccu, C.dxb, C.maa, C.maa, C.nj, C.nj];
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var land = null, proj, path, W = 0, H = 0, cur = -1, timer = null, played = false;
  var gLand, gArcs, gPins;

  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }

  function layout() {
    var r = svg.getBoundingClientRect(); W = r.width; H = r.height;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    var narrow = W < 640;
    var x0 = narrow ? -78 : -84, x1 = narrow ? 92 : 95, y0 = narrow ? 8 : 6, y1 = narrow ? 48 : 54;
    var box = { type: "MultiPoint", coordinates: [[x0, y0], [x0, y1], [x1, y0], [x1, y1]] };
    proj = d3.geoNaturalEarth1().rotate([-5, 0]).fitExtent([[16, 16], [W - 16, H - 16]], box);
    path = d3.geoPath(proj);
    draw(cur, false);
  }

  function arc(a, b) {
    var p = proj(a), q = proj(b), dx = q[0] - p[0], dy = q[1] - p[1], d = Math.sqrt(dx * dx + dy * dy);
    var mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, k = Math.min(0.3, 40 / d + 0.12);
    var nx = dy / d, ny = -dx / d; if (ny > 0) { nx = -nx; ny = -ny; }
    var cx = mx + nx * d * k, cy = Math.max(8, my + ny * d * k);
    return "M" + p[0] + "," + p[1] + " Q" + cx + "," + cy + " " + q[0] + "," + q[1];
  }

  function draw(upto, animate) {
    if (!proj) return;
    svg.textContent = "";
    var defs = el("defs", {}, svg);
    var cp = el("clipPath", { id: "jyClip" }, defs); el("rect", { width: W, height: H }, cp);
    gLand = el("g", { "clip-path": "url(#jyClip)" }, svg);
    el("path", { d: path(d3.geoGraticule10()), class: "jy-grat" }, gLand);
    if (land) el("path", { d: path(land), class: "jy-land" }, gLand);
    gArcs = el("g", {}, svg); gPins = el("g", {}, svg);
    for (var i = 1; i <= upto; i++) {
      if (S[i] === S[i - 1]) continue;
      var p = el("path", { d: arc(S[i - 1], S[i]), class: "jy-arc" }, gArcs);
      if (animate && i === upto) { var L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; p.getBoundingClientRect(); p.style.transition = "stroke-dashoffset 1s ease-in-out"; p.style.strokeDashoffset = 0; }
    }
    var drawn = {};
    for (var k = upto; k >= 0; k--) {
      var key2 = S[k].join(); if (drawn[key2]) continue; drawn[key2] = 1;
      var xy = proj(S[k]), live = k === upto;
      var g = el("g", { class: "jy-pin" + (live ? " is-live" : "") + (k === S.length - 1 ? " is-now" : ""), transform: "translate(" + xy[0] + "," + xy[1] + ")" }, gPins);
      var gi = el("g", { class: "jy-pin-in" }, g);
      if (live) el("circle", { r: 14, class: "jy-halo" }, gi);
      el("circle", { r: live ? 7 : 5, class: "jy-dot" }, gi);
      if (live && animate) { gi.style.animation = "jy-drop .5s cubic-bezier(.3,1.6,.5,1) " + (S[upto] === (S[upto - 1] || []) ? "0s" : ".85s") + " both"; }
    }
    if (upto >= 0) bubble(upto, animate);
  }

  function bubble(i, animate) {
    var li = items[i], xy = proj(S[i]);
    bub.innerHTML = "<b>" + li.querySelector(".where").textContent + "</b><span>" + li.querySelector(".what").textContent + "</span>";
    bub.classList.remove("is-in", "to-left");
    var right = xy[0] > W * 0.62;
    if (right) bub.classList.add("to-left");
    bub.style.left = xy[0] + "px"; bub.style.top = xy[1] + "px";
    var delay = animate && i > 0 && S[i] !== S[i - 1] ? 900 : 60;
    setTimeout(function () { bub.classList.add("is-in"); }, delay);
    items.forEach(function (n, k) { n.classList.toggle("is-on", k === i); n.classList.toggle("is-past", k < i); });
  }

  function go(i, animate) { cur = i; draw(i, animate); }
  function play() {
    clearTimeout(timer); played = true; replay.hidden = true;
    var i = 0;
    (function step() { go(i, true); i++; if (i < S.length) timer = setTimeout(step, S[i] === S[i - 1] ? 1700 : 2300); else replay.hidden = false; })();
  }

  items.forEach(function (n, k) { n.tabIndex = 0; var f = function () { clearTimeout(timer); go(k, !still); replay.hidden = false; }; n.addEventListener("click", f); n.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); f(); } }); });
  replay.addEventListener("click", play);

  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json").then(function (r) { return r.json(); }).then(function (w) {
    land = topojson.feature(w, w.objects.land); layout();
    if (still) { go(S.length - 1, false); replay.hidden = true; return; }
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting && !played) { o.disconnect(); play(); } }, { threshold: 0.45 }).observe(fig);
  });
  var rt; addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(layout, 120); });
})();
