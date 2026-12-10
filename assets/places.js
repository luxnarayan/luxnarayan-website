/* Places widget: a list of places/hats that steps along as you scroll the story, with a map that jumps to each one. */
(function () {
  var fig = document.getElementById("places");
  if (!fig || !window.d3 || !window.topojson) return;
  var cv = fig.querySelector(".pl-map"), ctx = cv.getContext("2d");
  var list = fig.querySelector(".pl-list"), rows = [].slice.call(list.children);
  var story = fig.closest(".split-story");
  var C = rows.map(function (r) { return [+r.dataset.lon, +r.dataset.lat]; });
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var land, W, H, proj = d3.geoNaturalEarth1(), path = d3.geoPath(proj, ctx);
  var cen = C[0].slice(), from = cen, to = cen, t0 = 0, dur = 700, i = -1, raf = 0, auto = null, visible = false;

  function size() {
    var r = cv.getBoundingClientRect(), d = devicePixelRatio || 1; W = r.width; H = r.height;
    cv.width = W * d; cv.height = H * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    proj.scale(W * 0.6); draw(); place();
  }
  function draw() {
    if (!land || !W) return;
    proj.rotate([-cen[0], 0]).translate([W / 2, H / 2]);
    var p = proj(cen); proj.translate([W / 2, H - p[1]]);
    ctx.fillStyle = "#0e1626"; ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); path(land); ctx.fillStyle = "#2a3b55"; ctx.fill();
    for (var k = 0; k < C.length; k++) { if (k && C.slice(0, k).some(function (c) { return c[0] === C[k][0]; })) continue; var q = proj(C[k]); ctx.beginPath(); ctx.arc(q[0], q[1], 2.5, 0, 7); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fill(); }
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 6, 0, 7); ctx.fillStyle = "#ff0064"; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = "#fff"; ctx.stroke();
  }
  function place() { // keep the active row in the middle of the 3-row window
    if (i < 0) return;
    var row = rows[i], h = row.offsetHeight, win = list.parentNode.clientHeight;
    list.style.transform = "translateY(" + (win / 2 - row.offsetTop - h / 2) + "px)";
  }
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function tick(now) {
    var x = Math.min(1, (now - t0) / dur), e = ease(x);
    cen = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e]; draw();
    if (x < 1) raf = requestAnimationFrame(tick); else raf = 0;
  }
  function go(n) {
    if (n === i) return; i = n;
    rows.forEach(function (r, k) { r.classList.toggle("is-on", k === n); });
    place();
    from = cen; to = C[n]; t0 = performance.now();
    if (still) { cen = to; draw(); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function stacked() { return getComputedStyle(story).gridTemplateColumns.split(" ").length < 2; }
  function onScroll() { // desktop: the reader's scroll through the story drives the stop
    if (stacked()) return;
    var r = story.getBoundingClientRect(), vh = innerHeight;
    var start = vh * 0.55, end = fig.offsetTop - story.offsetTop + fig.offsetHeight; // finish just before the widget unsticks
    var stick = parseFloat(getComputedStyle(fig).top) || 0, endTop = stick + fig.offsetHeight - r.height + 24;
    var prog = (start - r.top) / Math.max(1, start - endTop);
    go(Math.max(0, Math.min(C.length - 1, Math.floor(prog * C.length))));
  }
  function loop() { // phones: the story sits above the widget, so step on a timer while it's on screen
    clearInterval(auto); if (!stacked() || still) return;
    auto = setInterval(function () { if (visible) go((i + 1) % C.length); }, i === C.length - 1 ? 3000 : 1900);
  }
  rows.forEach(function (r, k) { r.addEventListener("click", function () { go(k); }); });
  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json").then(function (r) { return r.json(); }).then(function (w) {
    land = topojson.feature(w, w.objects.land);
    size(); go(0); onScroll(); loop();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", function () { size(); onScroll(); loop(); });
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(fig);
  });
})();
