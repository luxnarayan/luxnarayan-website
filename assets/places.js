/* A small map that flits between the places Lux has lived and the hats he's worn. */
(function () {
  var fig = document.getElementById("places");
  if (!fig || !window.d3 || !window.topojson) return;
  var cv = fig.querySelector(".pl-map"), ctx = cv.getContext("2d");
  var whereEl = fig.querySelector(".pl-where"), whatEl = fig.querySelector(".pl-what"), cap = fig.querySelector(".pl-cap");
  var S = [
    [72.88, 19.08, "Bombay", "Born here"],
    [55.27, 25.2, "Dubai", "School"],
    [80.27, 13.08, "Madras", "IIT"],
    [88.36, 22.57, "Calcutta", "IIM"],
    [55.27, 25.2, "Dubai", "Advertising"],
    [80.27, 13.08, "Chennai", "Vembu, founding team"],
    [80.27, 13.08, "Chennai", "Unmetric, co-founder"],
    [-74.55, 40.68, "New Jersey", "StreamAlive, co-founder"]
  ];
  var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var land, W, H, dpr, proj = d3.geoNaturalEarth1(), path = d3.geoPath(proj, ctx);
  var cen = [S[0][0], S[0][1]], from = cen, to = cen, t0 = 0, dur = 900, i = 0, visible = false, raf = 0, hold = 0;

  function size() {
    var r = cv.getBoundingClientRect(); dpr = devicePixelRatio || 1; W = r.width; H = r.height;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    proj.scale(W * 0.7);
    draw();
  }
  function aim(c) {
    proj.rotate([-c[0], 0]).translate([W / 2, H / 2]);
    var p = proj([c[0], c[1]]); proj.translate([W / 2, H / 2 - (p[1] - H / 2)]);
  }
  function draw() {
    if (!land || !W) return;
    aim(cen);
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#0e1626"; ctx.fillRect(0, 0, W, H);
    ctx.beginPath(); path(land); ctx.fillStyle = "#2a3b55"; ctx.fill();
    for (var k = 0; k < S.length; k++) { // quiet dots for every place
      var q = proj(S[k]); ctx.beginPath(); ctx.arc(q[0], q[1], 1.8, 0, 7); ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fill();
    }
    ctx.beginPath(); ctx.arc(W / 2, H / 2, 4, 0, 7); ctx.fillStyle = "#ff0064"; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = "#fff"; ctx.stroke();
  }
  function ease(x) { return x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; }
  function show(n) {
    i = n; from = cen; to = [S[n][0], S[n][1]]; t0 = performance.now();
    cap.classList.remove("is-in"); setTimeout(function () { whereEl.textContent = S[n][2]; whatEl.textContent = S[n][3]; cap.classList.add("is-in"); }, 250);
  }
  function frame(now) {
    var x = Math.min(1, (now - t0) / dur), e = ease(x);
    cen = [from[0] + (to[0] - from[0]) * e, from[1] + (to[1] - from[1]) * e];
    draw();
    if (x >= 1 && now > hold) { hold = now + (i === S.length - 1 ? 3600 : 1900); }
    if (x >= 1 && hold && now >= hold) { hold = 0; show((i + 1) % S.length); }
    if (visible) raf = requestAnimationFrame(frame);
  }
  fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json").then(function (r) { return r.json(); }).then(function (w) {
    land = topojson.feature(w, w.objects.land);
    size(); cap.classList.add("is-in");
    addEventListener("resize", size);
    if (still) { var last = S[S.length - 1]; cen = [last[0], last[1]]; whereEl.textContent = last[2]; whatEl.textContent = last[3]; draw(); return; }
    t0 = performance.now() - dur; hold = 0;
    new IntersectionObserver(function (e) { visible = e[0].isIntersecting; cancelAnimationFrame(raf); if (visible) raf = requestAnimationFrame(frame); }).observe(fig);
  });
})();
