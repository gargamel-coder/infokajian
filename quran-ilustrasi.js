/* Info Kajian: ilustrasi kepala surat Al-Qur'an (1-114).
 * Gambar vektor (SVG) dibuat dari kode, tanpa unduhan gambar.
 * Kaidah: tidak menampilkan makhluk bernyawa (manusia, hewan, malaikat),
 * tidak ada wajah, tidak ada teks ayat sebagai hiasan. Yang digambar hanya
 * alam (langit, gunung, laut, tumbuhan), bangunan, dan benda yang disebut
 * atau berkaitan dengan surat. Keterangan (cap) menjelaskan gambarnya;
 * nomor ayat hanya dicantumkan bila gambar memang merujuk ayat tersebut.
 */
(function (root) {
  'use strict';
  var W = 400, H = 220;

  var SKY = {
    night: ['#06121F', '#0F2B47', '#1C4A70'],
    deep: ['#040B14', '#0A1C30', '#122E4A'],
    fajr: ['#121C38', '#45467A', '#E0907A'],
    day: ['#2C79B2', '#6FB0DA', '#CFE8F4'],
    duha: ['#3A8CC4', '#8DC6E5', '#F4E3BE'],
    dusk: ['#20234A', '#8A4C6C', '#F2A35C'],
    asr: ['#36709E', '#9FB3B4', '#EEC27A'],
    storm: ['#18222F', '#2E3E52', '#56697F'],
    garden: ['#0C3644', '#1D6466', '#86C6A2'],
    gold: ['#1E150A', '#4A3416', '#A87B36'],
    inner: ['#13243A', '#1F3D5C', '#2F5C80'],
    teal: ['#0A2A3A', '#145060', '#3E8A8C']
  };

  function rng(seed) {
    return function () {
      seed |= 0; seed = seed + 0x6D2B79F5 | 0;
      var t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function f1(n) { return Math.round(n * 10) / 10; }
  function op(o) { return o == null || o === 1 ? '' : ' opacity="' + o + '"'; }
  function P(d, f, o) { return '<path d="' + d + '" fill="' + f + '"' + op(o) + '/>'; }
  function S(d, col, w, o, cap) { return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="' + w + '"' + (cap ? ' stroke-linecap="round" stroke-linejoin="round"' : '') + op(o) + '/>'; }
  function C(x, y, r, f, o) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + f + '"' + op(o) + '/>'; }
  function E(x, y, rx, ry, f, o) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="' + f + '"' + op(o) + '/>'; }
  function R(x, y, w, h, f, o, rx) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '"' + (rx ? ' rx="' + rx + '"' : '') + ' fill="' + f + '"' + op(o) + '/>'; }

  function Ctx(n, sky) {
    this.n = n; this.r = rng(n * 7919 + 13); this.k = 0;
    this.pre = 'qi' + n + '_'; this.defs = []; this.out = []; this.sky = SKY[sky] || SKY.night;
  }
  Ctx.prototype.id = function () { return this.pre + (this.k++); };
  Ctx.prototype.add = function () { for (var i = 0; i < arguments.length; i++) this.out.push(arguments[i]); return this; };
  Ctx.prototype.rr = function (a, b) { return a + (b - a) * this.r(); };
  Ctx.prototype.radial = function (col, o0, o1) {
    var id = this.id();
    this.defs.push('<radialGradient id="' + id + '"><stop offset="0" stop-color="' + col + '" stop-opacity="' + (o0 == null ? .6 : o0) + '"/><stop offset="1" stop-color="' + col + '" stop-opacity="' + (o1 || 0) + '"/></radialGradient>');
    return 'url(#' + id + ')';
  };
  Ctx.prototype.linear = function (stops, vertical) {
    var id = this.id();
    this.defs.push('<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (vertical === false ? 1 : 0) + '" y2="' + (vertical === false ? 0 : 1) + '">'
      + stops.map(function (s) { return '<stop offset="' + s[0] + '" stop-color="' + s[1] + '"' + (s[2] != null ? ' stop-opacity="' + s[2] + '"' : '') + '/>'; }).join('') + '</linearGradient>');
    return 'url(#' + id + ')';
  };

  /* ---------- Motif dasar ---------- */
  function glow(c, x, y, r, col, o) { c.add(C(x, y, r, c.radial(col, o == null ? .55 : o))); }
  function stars(c, n, y0, y1, o) {
    for (var i = 0; i < n; i++) {
      var x = c.rr(4, W - 4), y = c.rr(y0 == null ? 4 : y0, y1 == null ? 110 : y1), r = c.rr(.4, 1.5);
      c.add(C(x, y, r, '#FFFFFF', f1(c.rr(.35, 1) * (o == null ? 1 : o) * 100) / 100));
    }
  }
  function sparkle(c, x, y, s, col, o) {
    c.add(P('M' + x + ',' + (y - s) + 'Q' + x + ',' + y + ' ' + (x + s) + ',' + y + 'Q' + x + ',' + y + ' ' + x + ',' + (y + s) + 'Q' + x + ',' + y + ' ' + (x - s) + ',' + y + 'Q' + x + ',' + y + ' ' + x + ',' + (y - s) + 'Z', col || '#FFF6D8', o));
  }
  function sun(c, x, y, r, col, gl) {
    glow(c, x, y, r * 3.4, gl || col || '#FFD27A', .5);
    c.add(C(x, y, r, col || '#FFE6A6'));
  }
  function moon(c, x, y, r, col) {
    var id = c.id();
    c.defs.push('<mask id="' + id + '"><rect width="' + W + '" height="' + H + '" fill="#fff"/><circle cx="' + f1(x + r * .45) + '" cy="' + f1(y - r * .25) + '" r="' + f1(r * .86) + '" fill="#000"/></mask>');
    glow(c, x, y, r * 3, '#F7E7B0', .28);
    c.add('<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + (col || '#F7E9BC') + '" mask="url(#' + id + ')"/>');
  }
  function fullMoon(c, x, y, r) {
    glow(c, x, y, r * 3, '#F3EBCB', .4);
    c.add(C(x, y, r, '#F4EED6'), C(x - r * .3, y - r * .2, r * .22, '#D9D2B6', .6), C(x + r * .28, y + r * .25, r * .16, '#D9D2B6', .55), C(x + r * .1, y - r * .42, r * .1, '#D9D2B6', .5));
  }
  function cloud(c, x, y, s, col, o) {
    col = col || '#FFFFFF';
    c.add('<g' + op(o == null ? .85 : o) + '>' + E(x, y, s * 1.6, s * .55, col) + C(x - s * .6, y - s * .25, s * .55, col) + C(x + s * .1, y - s * .45, s * .75, col) + C(x + s * .8, y - s * .15, s * .5, col) + '</g>');
  }
  function rain(c, n, x0, x1, y0, y1, col, o) {
    var d = '';
    for (var i = 0; i < n; i++) { var x = c.rr(x0, x1), y = c.rr(y0, y1), l = c.rr(7, 14); d += 'M' + f1(x) + ',' + f1(y) + 'l-' + f1(l * .3) + ',' + f1(l); }
    c.add(S(d, col || '#CFE4F5', 1, o == null ? .55 : o, true));
  }
  function hills(c, y, amp, col, seg, o) {
    seg = seg || 4; var step = W / seg, d = 'M0,' + H + 'L0,' + f1(y + (c.r() - .5) * amp);
    d += 'Q' + f1(step / 2) + ',' + f1(y + (c.r() - .5) * amp * 2) + ' ' + f1(step) + ',' + f1(y + (c.r() - .5) * amp);
    for (var i = 2; i <= seg; i++) d += 'T' + f1(i * step) + ',' + f1(y + (c.r() - .5) * amp);
    c.add(P(d + 'L' + W + ',' + H + 'Z', col, o));
  }
  function mountains(c, list, col, shade, base) {
    base = base == null ? H : base;
    list.forEach(function (m) {
      var x = m[0], py = m[1], hw = m[2];
      c.add(P('M' + (x - hw) + ',' + base + 'L' + x + ',' + py + 'L' + (x + hw) + ',' + base + 'Z', col));
      c.add(P('M' + x + ',' + py + 'L' + (x + hw) + ',' + base + 'L' + f1(x + hw * .18) + ',' + base + 'Z', shade || '#000', .22));
    });
  }
  function softMountains(c, list, col, o) {
    list.forEach(function (m) {
      var x = m[0], py = m[1], hw = m[2];
      c.add(P('M' + (x - hw) + ',' + H + 'C' + f1(x - hw * .45) + ',' + f1(py + 10) + ' ' + f1(x - hw * .2) + ',' + py + ' ' + x + ',' + py + 'C' + f1(x + hw * .2) + ',' + py + ' ' + f1(x + hw * .45) + ',' + f1(py + 10) + ' ' + (x + hw) + ',' + H + 'Z', col, o));
    });
  }
  function sea(c, y, top, bottom, lines) {
    c.add(R(0, y, W, H - y, c.linear([[0, top], [1, bottom]])));
    var d = '';
    for (var i = 0; i < (lines || 14); i++) { var x = c.rr(0, W), yy = c.rr(y + 4, H), l = c.rr(14, 40); d += 'M' + f1(x) + ',' + f1(yy) + 'q' + f1(l / 4) + ',-2.5 ' + f1(l / 2) + ',0t' + f1(l / 2) + ',0'; }
    c.add(S(d, '#FFFFFF', 1, .22, true));
  }
  function waves(c, y, col, amp, o) {
    var d = 'M0,' + H + 'L0,' + y;
    for (var x = 0; x < W; x += 40) d += 'q10,-' + amp + ' 20,0t20,0';
    c.add(P(d + 'L' + W + ',' + H + 'Z', col, o));
  }
  function dunes(c, y, cols) {
    cols.forEach(function (col, i) {
      var yy = y + i * 18, a = c.rr(-14, 14);
      c.add(P('M0,' + H + 'L0,' + f1(yy + a) + 'C' + f1(c.rr(60, 140)) + ',' + f1(yy - 22) + ' ' + f1(c.rr(160, 240)) + ',' + f1(yy + 20) + ' ' + f1(c.rr(260, 320)) + ',' + f1(yy - 6) + 'S' + W + ',' + f1(yy + c.rr(-12, 8)) + ' ' + W + ',' + f1(yy) + 'L' + W + ',' + H + 'Z', col));
    });
  }
  function palm(c, x, y, h, col, lean, dates) {
    col = col || '#0E2A22'; lean = lean || 0;
    var tx = x + lean, ty = y - h;
    c.add(P('M' + (x - 3.2) + ',' + y + 'Q' + f1(x + lean * .4 - 2.4) + ',' + f1(y - h * .55) + ' ' + f1(tx - 1.4) + ',' + ty + 'L' + f1(tx + 1.4) + ',' + ty + 'Q' + f1(x + lean * .4 + 2.4) + ',' + f1(y - h * .55) + ' ' + (x + 3.2) + ',' + y + 'Z', col));
    var L = h * .42;
    [-172, -148, -122, -96, -70, -42, -10].forEach(function (a) {
      var rad = a * Math.PI / 180, ex = tx + Math.cos(rad) * L, ey = ty + Math.sin(rad) * L * .55 + L * .32;
      var mx = (tx + ex) / 2, my = (ty + ey) / 2 - L * .32;
      c.add(P('M' + f1(tx) + ',' + f1(ty) + 'Q' + f1(mx) + ',' + f1(my - 3) + ' ' + f1(ex) + ',' + f1(ey) + 'Q' + f1(mx) + ',' + f1(my + 5) + ' ' + f1(tx) + ',' + f1(ty + 2) + 'Z', col));
    });
    if (dates) for (var i = 0; i < 7; i++) c.add(C(tx + c.rr(-6, 6), ty + c.rr(3, 10), 1.9, dates));
  }
  function tree(c, x, y, h, r, col, hi, fruit) {
    c.add(P('M' + (x - 2.5) + ',' + y + 'L' + (x - 1.5) + ',' + (y - h) + 'L' + (x + 1.5) + ',' + (y - h) + 'L' + (x + 2.5) + ',' + y + 'Z', '#2A1E14'));
    var cy = y - h - r * .5;
    [[0, 0, 1], [-.7, .25, .7], [.7, .25, .72], [-.35, -.45, .7], [.4, -.4, .66]].forEach(function (p) { c.add(C(x + p[0] * r, cy + p[1] * r, r * p[2], col)); });
    if (hi) c.add(P('M' + f1(x - r * .85) + ',' + f1(cy - r * .1) + 'Q' + f1(x - r * .6) + ',' + f1(cy - r * 1.15) + ' ' + f1(x + r * .3) + ',' + f1(cy - r * 1.05) + 'Q' + f1(x - r * .45) + ',' + f1(cy - r * .75) + ' ' + f1(x - r * .85) + ',' + f1(cy - r * .1) + 'Z', hi, .55));
    if (fruit) for (var i = 0; i < 16; i++) c.add(C(x + c.rr(-r, r) * 1.1, cy + c.rr(-r * .8, r * .9), r * .075, fruit));
  }
  function kaaba(c, x, y, s) {
    var dx = s * .38, dy = s * .2;
    glow(c, x + dx / 2, y - s / 2, s * 1.6, '#FFE7A8', .22);
    c.add(P('M' + (x - s / 2) + ',' + (y - s) + 'L' + (x - s / 2 + dx) + ',' + (y - s - dy) + 'L' + (x + s / 2 + dx) + ',' + (y - s - dy) + 'L' + (x + s / 2) + ',' + (y - s) + 'Z', '#2B2B2B'));
    c.add(R(x - s / 2, y - s, s, s, '#121212'));
    c.add(P('M' + (x + s / 2) + ',' + (y - s) + 'L' + (x + s / 2 + dx) + ',' + (y - s - dy) + 'L' + (x + s / 2 + dx) + ',' + (y - dy) + 'L' + (x + s / 2) + ',' + y + 'Z', '#060606'));
    var b = y - s * .78, bh = s * .09;
    c.add(R(x - s / 2, b, s, bh, '#C9A24A'));
    c.add(P('M' + (x + s / 2) + ',' + b + 'L' + (x + s / 2 + dx) + ',' + (b - dy) + 'L' + (x + s / 2 + dx) + ',' + (b - dy + bh) + 'L' + (x + s / 2) + ',' + (b + bh) + 'Z', '#9C7B33'));
    c.add(R(x + s * .1, y - s * .58, s * .22, s * .4, '#C9A24A', null, 1));
    c.add(R(x + s * .14, y - s * .54, s * .14, s * .32, '#8C6A26', null, 1));
  }
  function archPath(x, y, w, h) {
    return 'M' + (x - w / 2) + ',' + y + 'L' + (x - w / 2) + ',' + f1(y - h * .62) + 'Q' + (x - w / 2) + ',' + f1(y - h * .95) + ' ' + x + ',' + (y - h) + 'Q' + (x + w / 2) + ',' + f1(y - h * .95) + ' ' + (x + w / 2) + ',' + f1(y - h * .62) + 'L' + (x + w / 2) + ',' + y + 'Z';
  }
  function mosque(c, x, y, s, col, win) {
    col = col || '#0B1A2A';
    c.add(R(x - s * 1.1, y - s * .7, s * 2.2, s * .7, col));
    c.add(P('M' + (x - s * .62) + ',' + (y - s * .7) + 'C' + (x - s * .62) + ',' + (y - s * 1.45) + ' ' + (x - s * .06) + ',' + (y - s * 1.5) + ' ' + x + ',' + (y - s * 1.78) + 'C' + (x + s * .06) + ',' + (y - s * 1.5) + ' ' + (x + s * .62) + ',' + (y - s * 1.45) + ' ' + (x + s * .62) + ',' + (y - s * .7) + 'Z', col));
    c.add(R(x - .6, y - s * 1.98, 1.2, s * .22, col));
    [-1, 1].forEach(function (k) {
      var mx = x + k * s * 1.35;
      c.add(R(mx - s * .09, y - s * 2.05, s * .18, s * 2.05, col));
      c.add(R(mx - s * .14, y - s * 1.55, s * .28, s * .07, col));
      c.add(P('M' + (mx - s * .1) + ',' + (y - s * 2.05) + 'L' + mx + ',' + (y - s * 2.4) + 'L' + (mx + s * .1) + ',' + (y - s * 2.05) + 'Z', col));
    });
    if (win) [-.7, -.35, 0, .35, .7].forEach(function (k) { c.add(P(archPath(x + k * s, y - s * .12, s * .16, s * .34), win, .9)); });
  }
  function lantern(c, x, y, s, top) {
    if (top != null) c.add(S('M' + x + ',' + top + 'L' + x + ',' + (y - s * 1.1), '#C9A24A', 1, .8));
    glow(c, x, y, s * 3, '#FFD889', .55);
    c.add(P('M' + (x - s * .5) + ',' + (y - s * .8) + 'L' + x + ',' + (y - s * 1.15) + 'L' + (x + s * .5) + ',' + (y - s * .8) + 'Z', '#C9A24A'));
    c.add(P('M' + (x - s * .55) + ',' + (y - s * .8) + 'L' + (x + s * .55) + ',' + (y - s * .8) + 'L' + (x + s * .4) + ',' + (y + s * .6) + 'L' + (x - s * .4) + ',' + (y + s * .6) + 'Z', '#FFE3A1'));
    c.add(S('M' + (x - s * .55) + ',' + (y - s * .8) + 'L' + (x + s * .55) + ',' + (y - s * .8) + 'L' + (x + s * .4) + ',' + (y + s * .6) + 'L' + (x - s * .4) + ',' + (y + s * .6) + 'ZM' + x + ',' + (y - s * .8) + 'L' + x + ',' + (y + s * .6), '#B08A3A', 1.2));
    c.add(R(x - s * .45, y + s * .6, s * .9, s * .14, '#C9A24A'));
  }
  function houses(c, list, col, win) {
    list.forEach(function (h) {
      var x = h[0], w = h[1], hh = h[2], y = h[3] || H - 18;
      c.add(R(x, y - hh, w, hh, col));
      if (h[4]) c.add(P('M' + x + ',' + (y - hh) + 'Q' + (x + w / 2) + ',' + (y - hh - w * .55) + ' ' + (x + w) + ',' + (y - hh) + 'Z', col));
      if (win) c.add(P(archPath(x + w / 2, y - hh * .35, Math.max(3, w * .22), hh * .32), win, .85));
    });
  }
  function flowers(c, n, y0, y1, cols) {
    for (var i = 0; i < n; i++) {
      var x = c.rr(0, W), y = c.rr(y0, y1), r = c.rr(1.2, 2.6), col = cols[i % cols.length];
      [0, 72, 144, 216, 288].forEach(function (a) { var rad = a * Math.PI / 180; c.add(C(x + Math.cos(rad) * r, y + Math.sin(rad) * r, r * .7, col, .9)); });
      c.add(C(x, y, r * .5, '#FFE08A'));
    }
  }
  function grass(c, n, y0, col) {
    var d = '';
    for (var i = 0; i < n; i++) { var x = c.rr(0, W), y = c.rr(y0, H), l = c.rr(4, 10); d += 'M' + f1(x) + ',' + f1(y) + 'q' + f1(c.rr(-2, 2)) + ',-' + f1(l / 2) + ' ' + f1(c.rr(-3, 3)) + ',-' + f1(l); }
    c.add(S(d, col, 1.1, .7, true));
  }
  function ground(c, y, col) { c.add(R(0, y, W, H - y, col)); }
  function rays(c, x, y, n, len, col, o, a0, a1) {
    a0 = a0 == null ? 180 : a0; a1 = a1 == null ? 360 : a1;
    var d = '';
    for (var i = 0; i < n; i++) {
      var a = (a0 + (a1 - a0) * (i + .5) / n) * Math.PI / 180, b = a + .045;
      d += 'M' + x + ',' + y + 'L' + f1(x + Math.cos(a) * len) + ',' + f1(y + Math.sin(a) * len) + 'L' + f1(x + Math.cos(b) * len) + ',' + f1(y + Math.sin(b) * len) + 'Z';
    }
    c.add(P(d, col || '#FFF3CF', o == null ? .12 : o));
  }
  function star8(c, x, y, r, col, w, o) {
    var d = '';
    [0, 45].forEach(function (rot) {
      for (var i = 0; i < 4; i++) {
        var a = (rot + i * 90) * Math.PI / 180;
        d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * r) + ',' + f1(y + Math.sin(a) * r);
      }
      d += 'Z';
    });
    c.add(S(d, col, w || 1.4, o));
  }
  function scroll(c, x, y, w, h) {
    c.add(R(x, y, w, h, '#F1E4C3', null, 2));
    c.add(R(x - 5, y - 4, 6, h + 8, '#C9A24A', null, 3), R(x + w - 1, y - 4, 6, h + 8, '#C9A24A', null, 3));
    var d = '';
    for (var i = 0; i < 6; i++) { var yy = y + 10 + i * (h - 18) / 5; d += 'M' + (x + 10) + ',' + f1(yy) + 'q' + f1((w - 20) / 4) + ',-2 ' + f1((w - 20) / 2) + ',0t' + f1((w - 20) / 2) + ',0'; }
    c.add(S(d, '#8C6A36', 1.1, .55, true));
  }
  function horizonGlow(c, y, col, o) { c.add(E(W / 2, y, W * .75, 60, c.radial(col, o == null ? .5 : o))); }

  /* ---------- Adegan per surat ---------- */
  // [langit, keterangan, gambar]
  var SC = {};
  function def(n, sky, cap, fn) { SC[n] = { sky: sky, cap: cap, fn: fn }; }

  def(1, 'fajr', 'Gerbang pembuka bercahaya', function (c) {
    horizonGlow(c, 150, '#FFD9A0', .6); stars(c, 30, 4, 70, .6);
    var gx = 200;
    c.add(P(archPath(gx, 200, 120, 170), '#0F1C33'));
    c.add(P(archPath(gx, 200, 92, 148), c.linear([[0, '#FFF1CF'], [.6, '#F7C98A'], [1, '#E7946E']])));
    rays(c, gx, 190, 9, 130, '#FFF6DA', .14, 200, 340);
    star8(c, gx, 72, 12, '#C9A24A', 1.4, .9);
    ground(c, 198, '#0F1C33');
  });
  def(2, 'day', "Ka'bah, kiblat kaum mukmin (2:144)", function (c) {
    cloud(c, 80, 40, 16, '#FFFFFF', .7); cloud(c, 320, 28, 12, '#FFFFFF', .6);
    c.add(E(200, 160, 150, 26, 'none'));
    c.add(S('M60,150A140,30 0 0 1 340,150', '#FFFFFF', 1.2, .5)); c.add(S('M90,138A110,24 0 0 1 310,138', '#FFFFFF', 1, .35));
    softMountains(c, [[60, 120, 110], [340, 112, 120]], '#8A7A64', .7);
    ground(c, 170, '#D9C9A8'); c.add(E(200, 172, 120, 14, '#EDE3CC'));
    kaaba(c, 196, 170, 52);
  });
  def(3, 'inner', 'Mihrab dengan rezeki buah-buahan (3:37)', function (c) {
    c.add(R(0, 0, W, H, c.linear([[0, '#132B45'], [1, '#22476A']])));
    c.add(P(archPath(200, 210, 150, 200), '#0C1D30')); c.add(P(archPath(200, 210, 120, 176), c.linear([[0, '#3C6E92'], [1, '#18324D']])));
    lantern(c, 200, 70, 13, 10);
    c.add(E(200, 150, 46, 9, '#C9A24A')); c.add(E(200, 147, 40, 6, '#E5C77A'));
    [[178, 138, '#7A2E4A'], [190, 134, '#C0392B'], [204, 132, '#E67E22'], [218, 137, '#6C3483'], [212, 140, '#C0392B']].forEach(function (f) { c.add(C(f[0], f[1], 7, f[2])); });
    for (var i = 0; i < 9; i++) c.add(C(226 + (i % 3) * 3.5, 128 + Math.floor(i / 3) * 3.5, 2.2, '#5B2C6F'));
    star8(c, 60, 50, 14, '#C9A24A', 1.2, .5); star8(c, 340, 50, 14, '#C9A24A', 1.2, .5);
  });
  def(4, 'dusk', 'Taman berpagar dengan air mancur di senja hari', function (c) {
    sun(c, 300, 92, 16, '#FFD08A');
    c.add(R(0, 118, W, 102, '#3A2840'));
    [70, 200, 330].forEach(function (x) { c.add(P(archPath(x, 190, 70, 66), '#24182B')); });
    tree(c, 26, 190, 38, 20, '#2F4A34', '#4E7A55', '#C0392B'); tree(c, 374, 190, 36, 19, '#2F4A34', '#4E7A55', '#C0392B');
    ground(c, 188, '#2A1E30');
    c.add(E(200, 196, 58, 9, '#1C1422')); c.add(E(200, 192, 52, 7, '#4E7FA0'));
    c.add(R(196, 162, 8, 30, '#6B5A70')); c.add(E(200, 162, 18, 4, '#6B5A70'));
    c.add(S('M200,150Q186,154 182,168M200,150Q214,154 218,168M200,150L200,140', '#BFE3F5', 1.6, .8));
    flowers(c, 26, 192, 214, ['#E8A0B4', '#F3D38A', '#F2F2F2']);
  });
  def(5, 'fajr', 'Hidangan yang diturunkan dari langit (5:114)', function (c) {
    rays(c, 200, -20, 12, 200, '#FFF1CF', .12, 60, 120); stars(c, 20, 4, 60, .5);
    c.add(E(200, 150, 120, 20, '#5C3B2A')); c.add(E(200, 146, 112, 16, '#F3E7CF'));
    c.add(E(160, 140, 20, 6, '#C9A24A')); for (var i = 0; i < 8; i++) c.add(E(150 + (i % 4) * 6, 136 - Math.floor(i / 4) * 3, 3, 2, '#6B3A1E'));
    c.add(E(208, 138, 18, 9, '#D9A15A')); c.add(E(208, 135, 14, 6, '#E9BE7A'));
    c.add(P('M246,128L262,128L258,146L250,146Z', '#C9A24A')); c.add(E(254, 128, 8, 2, '#E5C77A'));
    ground(c, 170, '#1B2033'); c.add(E(200, 170, 140, 10, '#2A2F48'));
  });
  def(6, 'day', 'Padang rumput yang luas', function (c) {
    cloud(c, 90, 45, 18, '#FFF', .8); cloud(c, 300, 35, 14, '#FFF', .7);
    hills(c, 120, 22, '#8CC084'); hills(c, 145, 26, '#5E9E5F'); hills(c, 175, 20, '#3F7F48');
    tree(c, 320, 150, 18, 18, '#2F6B3A', '#4E8F52');
    c.add(S('M0,190L400,175M30,193l0,-14M90,190l0,-14M150,187l0,-14M210,184l0,-14M270,181l0,-14M330,179l0,-14M390,176l0,-14M0,184L400,169', '#6B4F2E', 1.6, .8));
    grass(c, 60, 160, '#2C5E33');
  });
  def(7, 'asr', 'Tempat yang tinggi di antara surga dan neraka (7:46)', function (c) {
    sun(c, 90, 60, 14, '#FFE6A6');
    c.add(R(0, 150, 170, 70, '#5E9E5F')); tree(c, 40, 160, 14, 14, '#2F6B3A'); tree(c, 100, 165, 12, 12, '#3B7A44'); palm(c, 140, 165, 40, '#2E5A34', 3);
    c.add(R(170, 150, 230, 70, '#4A3B36'));
    c.add(P('M150,200L150,104L250,104L250,200Z', '#3A3440'));
    for (var i = 0; i < 9; i++) c.add(R(150 + i * 11.5, 96, 6, 9, '#3A3440'));
    c.add(R(150, 104, 100, 4, '#C9A24A', .55));
  });
  def(8, 'storm', 'Hujan penenang di Badar (8:11)', function (c) {
    cloud(c, 120, 40, 22, '#AFC0D2', .6); cloud(c, 280, 30, 26, '#AFC0D2', .55);
    rain(c, 70, 40, 380, 50, 170, '#D6E6F5', .5);
    dunes(c, 140, ['#B48E5E', '#9A774B', '#7F6140']);
    [[110, 182], [250, 190]].forEach(function (w) { c.add(E(w[0], w[1], 16, 5, '#5A5048'), E(w[0], w[1] - 1, 12, 3, '#3D6E8F')); });
  });
  def(9, 'fajr', 'Menara masjid di waktu fajar', function (c) {
    horizonGlow(c, 175, '#FFC08A', .55); stars(c, 40, 4, 90, .6); moon(c, 330, 40, 10);
    hills(c, 170, 14, '#1A2340');
    mosque(c, 150, 190, 34, '#0E152A', '#FFC57A');
    ground(c, 188, '#0E152A');
  });
  def(10, 'night', 'Bahtera berlayar di lautan (10:22)', function (c) {
    stars(c, 60, 4, 110); moon(c, 80, 40, 12);
    sea(c, 140, '#14385A', '#081A2C', 18);
    c.add(P('M150,150L250,150L236,168L166,168Z', '#3A2617'));
    c.add(R(198, 88, 3, 62, '#3A2617'));
    c.add(P('M202,92Q236,112 230,146L202,146Z', '#E9DFC6')); c.add(P('M198,98Q176,118 180,146L198,146Z', '#D8CDB2'));
    c.add(E(200, 172, 70, 4, '#FFFFFF', .12));
  });
  def(11, 'storm', 'Bahtera di tengah gelombang (11:42)', function (c) {
    cloud(c, 90, 32, 24, '#7F90A6', .6); cloud(c, 300, 40, 28, '#7F90A6', .55);
    rain(c, 90, 0, 400, 20, 160, '#C3D3E3', .45);
    waves(c, 160, '#1B3550', 12);
    c.add(P('M120,150L280,150L262,176L138,176Z', '#4A3220')); c.add(R(150, 128, 100, 22, '#5E4029')); c.add(P('M150,128L200,112L250,128Z', '#3A2617'));
    for (var i = 0; i < 6; i++) c.add(R(160 + i * 15, 136, 6, 6, '#D9A55A', .7));
    waves(c, 172, '#0F2438', 10); waves(c, 192, '#0A1A2A', 8);
  });
  def(12, 'dusk', 'Matahari, bulan, dan sebelas bintang dalam mimpi (12:4)', function (c) {
    sun(c, 60, 120, 18, '#FFC98A', '#FFB070'); moon(c, 330, 46, 12);
    var st = [[120, 30], [150, 52], [178, 24], [206, 46], [234, 22], [262, 42], [288, 70], [110, 70], [140, 92], [360, 96], [380, 30]];
    st.forEach(function (s) { sparkle(c, s[0], s[1], 5, '#FFF3CF', .95); });
    dunes(c, 160, ['#7A4E4A', '#5A3A3E']);
    c.add(E(200, 186, 26, 7, '#3A2A28')); c.add(R(174, 170, 52, 16, '#4E3A34')); c.add(E(200, 170, 26, 6, '#1B1416'));
    c.add(R(178, 140, 4, 32, '#2A1C14'), R(218, 140, 4, 32, '#2A1C14'), R(176, 138, 48, 4, '#2A1C14'));
    c.add(S('M200,142L200,160', '#C9A24A', 1)); c.add(R(196, 160, 8, 6, '#6B4A2E'));
  });
  def(13, 'storm', 'Kilat dan guruh (13:12-13)', function (c) {
    cloud(c, 110, 40, 30, '#3E5068', .9); cloud(c, 260, 30, 34, '#3E5068', .9); cloud(c, 340, 52, 22, '#4A5E78', .8);
    glow(c, 230, 90, 60, '#CFE2FF', .3);
    c.add(P('M236,46L214,98L232,98L210,150L250,86L230,86L250,46Z', '#FFF6C9'));
    rain(c, 80, 0, 400, 60, 180, '#B9CCE0', .5);
    hills(c, 175, 16, '#1A2433');
  });
  def(14, 'dusk', "Ka'bah di lembah yang tandus (14:37)", function (c) {
    sun(c, 320, 110, 16, '#FFC98A');
    mountains(c, [[60, 90, 110], [170, 110, 90], [290, 96, 110], [380, 120, 80]], '#5A3B3A', '#000', 200);
    ground(c, 175, '#6E4E40'); c.add(E(200, 176, 110, 10, '#8A6A54'));
    kaaba(c, 196, 176, 46);
  });
  def(15, 'asr', 'Rumah-rumah yang dipahat di bukit batu (15:82)', function (c) {
    sun(c, 340, 50, 14);
    c.add(P('M0,60Q80,40 150,58L260,64Q330,52 400,70L400,220L0,220Z', '#B5774E'));
    c.add(P('M0,60Q80,40 150,58L260,64Q330,52 400,70L400,90Q300,80 200,92Q100,80 0,84Z', '#C98B5E'));
    [[70, 112, 50, 70], [180, 106, 46, 76], [292, 116, 44, 66]].forEach(function (f) {
      var x = f[0], y = f[1], w = f[2], h = f[3];
      c.add(R(x - w / 2, y, w, h, '#A0663F'));
      c.add(P('M' + (x - w / 2) + ',' + y + 'l6,-8l6,8l6,-8l6,8M' + (x + w / 2) + ',' + y + 'l-6,-8l-6,8l-6,-8l-6,8', '#A0663F'));
      c.add(R(x - w * .14, y + h * .42, w * .28, h * .58, '#3A2216'));
      c.add(R(x - w / 2 + 4, y + 8, w - 8, 4, '#8A5434'));
    });
    ground(c, 196, '#8A5434');
  });
  def(16, 'duha', 'Sarang lebah dan bunga-bunga (16:68-69)', function (c) {
    hills(c, 150, 18, '#89B87A'); hills(c, 175, 16, '#5E9A5E');
    var s = 11, h = s * Math.sqrt(3);
    for (var row = 0; row < 5; row++) for (var col = 0; col < 7; col++) {
      var x = 150 + col * s * 1.5, y = 24 + row * h + (col % 2 ? h / 2 : 0), d = '';
      for (var k = 0; k < 6; k++) { var a = k * Math.PI / 3; d += (k ? 'L' : 'M') + f1(x + Math.cos(a) * s) + ',' + f1(y + Math.sin(a) * s); }
      c.add(P(d + 'Z', (row + col) % 3 ? '#E7A93B' : '#F3C35E', .92)); c.add(S(d + 'Z', '#B07A1E', 1, .8));
    }
    flowers(c, 26, 160, 215, ['#F7F2E8', '#F6C6D9', '#E9D5F5', '#FFE29A']);
  });
  def(17, 'night', 'Masjidil Aqsa di malam hari (17:1)', function (c) {
    stars(c, 70, 4, 120); moon(c, 320, 40, 12);
    c.add(R(120, 160, 160, 40, '#0D1B2E'));
    c.add(P('M150,160L150,128L170,120L230,120L250,128L250,160Z', '#173A5E'));
    for (var i = 0; i < 6; i++) c.add(P(archPath(158 + i * 17, 156, 7, 18), '#2C5E86'));
    c.add(R(176, 108, 48, 12, '#173A5E'));
    glow(c, 200, 92, 50, '#FFD27A', .35);
    c.add(P('M174,108C174,78 192,70 200,64C208,70 226,78 226,108Z', '#E2B24C'));
    c.add(R(199.3, 54, 1.4, 10, '#E2B24C'));
    ground(c, 198, '#0D1B2E');
  });
  def(18, 'duha', 'Gua di pegunungan, disinggahi cahaya matahari (18:17)', function (c) {
    sun(c, 340, 44, 16);
    mountains(c, [[90, 50, 170], [300, 80, 150]], '#7A6A5C', '#000', 220);
    c.add(P('M150,200L150,150Q150,118 180,118Q210,118 210,150L210,200Z', '#20180F'));
    c.add(P('M210,140L330,40L340,52L218,150Z', '#FFF1C6', .2));
    ground(c, 198, '#5E5146');
  });
  def(19, 'asr', 'Pohon kurma dan anak sungai (19:24-25)', function (c) {
    sun(c, 320, 60, 15);
    dunes(c, 150, ['#D2B07E', '#B8935F']);
    c.add(P('M0,196Q100,184 200,192T400,186L400,200Q300,198 200,204T0,206Z', '#5FA6C9'));
    palm(c, 180, 186, 104, '#2B4A2C', 14, '#B5651D'); palm(c, 250, 190, 70, '#35583A', -8, '#B5651D');
    grass(c, 30, 176, '#4D7A45');
  });
  def(20, 'night', 'Api di lereng bukit pada malam hari (20:10)', function (c) {
    stars(c, 70, 4, 110);
    mountains(c, [[120, 70, 170], [320, 100, 140]], '#14233A', '#000', 220);
    glow(c, 150, 108, 40, '#FFB15C', .55);
    c.add(P('M144,112Q146,96 152,90Q150,100 158,104Q160,112 150,114Q142,114 144,112Z', '#FFC46B'));
    c.add(P('M148,112Q149,104 152,100Q152,106 155,108Q155,113 150,113Z', '#FFF0B8'));
    hills(c, 190, 10, '#0B1626');
  });
  def(21, 'deep', 'Matahari dan bulan beredar pada garis edarnya (21:33)', function (c) {
    stars(c, 90, 4, 216);
    c.add(S('M40,110A160,60 0 1 0 360,110A160,60 0 1 0 40,110Z', '#8FB8DA', 1, .45)); c.add(S('M90,110A110,38 0 1 0 310,110A110,38 0 1 0 90,110Z', '#8FB8DA', 1, .35));
    sun(c, 200, 110, 18, '#FFD98A');
    c.add(C(310, 110, 6, '#D8DDE6')); c.add(C(78, 140, 5, '#E9E2CF'));
  });
  def(22, 'night', "Ka'bah di Masjidil Haram (22:26)", function (c) {
    stars(c, 40, 4, 80, .7);
    c.add(E(200, 175, 160, 34, '#E9E3D3'));
    [140, 110, 84, 60].forEach(function (r, i) { c.add(S('M' + (200 - r) + ',175A' + r + ',' + (r * .22) + ' 0 1 0 ' + (200 + r) + ',175A' + r + ',' + (r * .22) + ' 0 1 0 ' + (200 - r) + ',175', '#C9B996', 1, .5 + i * .1)); });
    houses(c, [[0, 400, 26, 150]], '#0D1B2E');
    [40, 120, 280, 360].forEach(function (x) { c.add(R(x - 3, 70, 6, 80, '#0D1B2E'), P('M' + (x - 4) + ',70L' + x + ',58L' + (x + 4) + ',70Z', '#0D1B2E')); });
    for (var i = 0; i < 20; i++) c.add(P(archPath(10 + i * 20, 146, 8, 12), '#FFD07A', .8));
    kaaba(c, 196, 178, 48);
  });
  def(23, 'dusk', 'Masjid di waktu senja', function (c) {
    sun(c, 90, 130, 16, '#FFC98A'); stars(c, 20, 4, 60, .5);
    hills(c, 172, 14, '#3A2742');
    mosque(c, 230, 194, 40, '#1C1426', '#FFC57A');
    palm(c, 70, 196, 70, '#1C1426', 6); palm(c, 370, 196, 60, '#1C1426', -6);
    ground(c, 192, '#1C1426');
  });
  def(24, 'inner', 'Pelita dalam ceruk, bersinar dari minyak zaitun (24:35)', function (c) {
    c.add(R(0, 0, W, H, c.linear([[0, '#0B1A2C'], [1, '#183550']])));
    c.add(P(archPath(200, 214, 170, 210), '#081320')); c.add(P(archPath(200, 214, 140, 186), c.linear([[0, '#1F4568'], [1, '#0F243A']])));
    glow(c, 200, 96, 90, '#FFE3A1', .45);
    c.add(S('M200,30L200,66', '#C9A24A', 1.2));
    c.add(P('M188,66L212,66L208,74L192,74Z', '#C9A24A'));
    c.add(P('M190,74C176,84 176,112 200,118C224,112 224,84 210,74Z', '#FFF2C8', .92));
    c.add(C(200, 98, 6, '#FFFFFF')); sparkle(c, 200, 98, 14, '#FFFFFF', .9);
    tree(c, 60, 212, 22, 20, '#2E4A2E', '#4D6E44', '#2B2B1E'); tree(c, 340, 212, 22, 20, '#2E4A2E', '#4D6E44', '#2B2B1E');
  });
  def(25, 'dusk', 'Matahari sebagai pelita dan bulan yang bercahaya (25:61)', function (c) {
    sun(c, 90, 110, 20, '#FFC98A'); fullMoon(c, 320, 46, 14); stars(c, 30, 4, 80, .6);
    dunes(c, 150, ['#5E3A4A', '#43293A']);
  });
  def(26, 'fajr', 'Laut terbelah menjadi jalan (26:63)', function (c) {
    horizonGlow(c, 120, '#FFC08A', .5);
    c.add(R(0, 100, W, 120, '#14385A'));
    c.add(P('M0,100L170,100Q160,150 150,220L0,220Z', '#1B4A73')); c.add(P('M400,100L230,100Q240,150 250,220L400,220Z', '#1B4A73'));
    c.add(P('M170,100L230,100Q240,150 250,220L150,220Q160,150 170,100Z', '#C9AE84'));
    c.add(S('M168,104Q158,150 150,218M232,104Q242,150 250,218', '#BFE3F5', 2, .7));
    for (var i = 0; i < 8; i++) c.add(S('M' + (20 + i * 18) + ',' + (110 + i * 12) + 'q10,-4 20,0', '#BFE3F5', 1, .35), S('M' + (380 - i * 18) + ',' + (110 + i * 12) + 'q-10,-4 -20,0', '#BFE3F5', 1, .35));
  });
  def(27, 'duha', 'Lembah yang hijau (27:18)', function (c) {
    sun(c, 70, 40, 14); cloud(c, 300, 40, 14, '#FFF', .7);
    softMountains(c, [[60, 80, 140], [340, 76, 150]], '#7FAE7C');
    c.add(P('M140,220Q190,140 200,110Q210,140 260,220Z', '#B9D3A0'));
    hills(c, 170, 10, '#4F8A52', 3);
    flowers(c, 30, 175, 215, ['#F6C6D9', '#FFE29A', '#FFFFFF']);
  });
  def(28, 'asr', 'Aliran sungai (28:7)', function (c) {
    sun(c, 320, 70, 15);
    c.add(R(0, 140, W, 80, '#7E9F6A'));
    c.add(P('M0,170Q120,150 200,166T400,160L400,198Q300,190 200,198T0,204Z', '#3E7FA6'));
    var d = '';
    for (var i = 0; i < 40; i++) { var x = c.rr(0, 400), y = c.rr(150, 172); d += 'M' + f1(x) + ',' + f1(y) + 'q2,-14 ' + f1(c.rr(-3, 6)) + ',-30'; }
    c.add(S(d, '#556B2F', 1.6, .9, true));
    palm(c, 40, 150, 60, '#3A5A30', 5, '#B5651D'); palm(c, 360, 150, 50, '#3A5A30', -4, '#B5651D');
  });
  def(29, 'dusk', 'Sarang laba-laba, rumah yang paling rapuh (29:41)', function (c) {
    sun(c, 330, 130, 16, '#FFC98A');
    c.add(S('M40,0Q70,90 30,220M372,0Q340,80 380,220', '#2A1C24', 6, 1, true));
    var cx = 205, cy = 92, d = '';
    for (var k = 0; k < 12; k++) { var a = k * Math.PI / 6; d += 'M' + cx + ',' + cy + 'L' + f1(cx + Math.cos(a) * 150) + ',' + f1(cy + Math.sin(a) * 90); }
    for (var r = 12; r < 150; r += 14) { for (var k2 = 0; k2 <= 12; k2++) { var a2 = k2 * Math.PI / 6; d += (k2 ? 'L' : 'M') + f1(cx + Math.cos(a2) * r) + ',' + f1(cy + Math.sin(a2) * r * .6); } }
    c.add(S(d, '#F2E6D8', .8, .55));
    hills(c, 190, 10, '#2A1C24');
  });
  def(30, 'fajr', 'Reruntuhan pilar, isyarat kekalahan Romawi (30:2)', function (c) {
    horizonGlow(c, 160, '#FFC08A', .5); stars(c, 20, 4, 60, .5);
    [80, 56, 92, 40, 70, 30, 84].forEach(function (h, i) { var x = 86 + i * 38, y = 184 - h; c.add(R(x, y, 14, h, '#4A4566')); c.add(R(x - 3, y, 20, 5, '#3A3550')); c.add(R(x - 3, 180, 20, 5, '#3A3550')); });
    c.add(R(250, 176, 30, 9, '#3A3550')); c.add(R(118, 178, 22, 7, '#3A3550'));
    c.add(R(50, 185, 300, 10, '#2A2640')); ground(c, 195, '#1E1B30');
  });
  def(31, 'day', 'Pohon-pohon dan lautan luas (31:27)', function (c) {
    cloud(c, 100, 36, 16, '#FFF', .8);
    sea(c, 120, '#2E78A8', '#174A72', 16);
    c.add(P('M0,220L0,150Q90,130 180,160L200,220Z', '#5E9A5E'));
    tree(c, 40, 160, 22, 20, '#2F6B3A', '#4E8F52'); tree(c, 100, 162, 26, 22, '#2B5F35', '#4E8F52'); tree(c, 150, 170, 18, 16, '#3B7A44');
  });
  def(32, 'inner', 'Sajadah di depan mihrab', function (c) {
    c.add(R(0, 0, W, H, c.linear([[0, '#132B45'], [1, '#1E4466']])));
    c.add(P(archPath(200, 172, 120, 160), '#0C1D30')); c.add(P(archPath(200, 172, 96, 140), c.linear([[0, '#4A7EA4'], [1, '#1A3854']])));
    star8(c, 200, 74, 16, '#C9A24A', 1.4, .9); star8(c, 200, 74, 8, '#C9A24A', 1, .7);
    lantern(c, 120, 70, 9, 0); lantern(c, 280, 70, 9, 0);
    c.add(R(0, 172, W, 48, '#2A1E2E'));
    c.add(P('M150,214L250,214L236,176L164,176Z', '#8E2B3A')); c.add(S('M156,210L244,210L232,180L168,180Z', '#E5C77A', 1.4));
    c.add(P(archPath(200, 198, 22, 18), '#E5C77A', .6));
  });
  def(33, 'asr', 'Parit dan kemah-kemah (Perang Khandaq)', function (c) {
    sun(c, 80, 50, 14);
    softMountains(c, [[320, 90, 140]], '#8A7360');
    ground(c, 150, '#C2A47A');
    [[210, 150], [256, 152], [300, 150]].forEach(function (t) { c.add(P('M' + (t[0] - 20) + ',' + t[1] + 'L' + t[0] + ',' + (t[1] - 28) + 'L' + (t[0] + 20) + ',' + t[1] + 'Z', '#E9DFC6'), P('M' + t[0] + ',' + (t[1] - 28) + 'L' + (t[0] + 20) + ',' + t[1] + 'L' + (t[0] + 4) + ',' + t[1] + 'Z', '#B9A988')); });
    c.add(P('M0,176L400,166L400,186L0,198Z', '#5E4630')); c.add(P('M0,176L400,166L400,170L0,181Z', '#3A2A1C'));
    ground(c, 198, '#A8885E'); c.add(P('M0,198L400,186L400,198Z', '#A8885E'));
  });
  def(34, 'day', 'Bendungan dan dua kebun di kanan-kiri (34:15)', function (c) {
    cloud(c, 300, 34, 14, '#FFF', .7);
    mountains(c, [[110, 60, 90], [290, 60, 90]], '#8A7A64', '#000', 160);
    c.add(R(150, 70, 100, 90, '#3E7FA6')); c.add(R(150, 70, 100, 6, '#9FD0EA', .6));
    c.add(R(160, 112, 80, 48, '#B4A386')); for (var i = 0; i < 4; i++) c.add(R(164 + i * 19, 118, 14, 36, '#9A8A6E'));
    ground(c, 160, '#6FA45E');
    tree(c, 50, 200, 16, 18, '#2F6B3A', '#4E8F52', '#C0392B'); tree(c, 100, 196, 14, 15, '#3B7A44', null, '#E67E22'); tree(c, 300, 198, 14, 16, '#2F6B3A', '#4E8F52', '#C0392B'); tree(c, 354, 200, 16, 18, '#3B7A44', null, '#E67E22');
    c.add(P('M188,160L212,160L230,220L170,220Z', '#5FA6C9'));
  });
  def(35, 'asr', 'Gunung dengan jalur putih, merah, dan hitam (35:27)', function (c) {
    sun(c, 330, 40, 13);
    [[100, 50, 150], [290, 64, 150]].forEach(function (m) {
      var x = m[0], py = m[1], hw = m[2];
      c.add(P('M' + (x - hw) + ',220L' + x + ',' + py + 'L' + (x + hw) + ',220Z', '#7A5A4A'));
      ['#EFE6DA', '#B0473A', '#2A2226', '#D98C5F', '#EFE6DA'].forEach(function (col, i) {
        var t = .25 + i * .14, y = py + (220 - py) * t, w = hw * t;
        c.add(P('M' + f1(x - w) + ',' + f1(y) + 'L' + f1(x + w) + ',' + f1(y) + 'L' + f1(x + w + hw * .07) + ',' + f1(y + 12) + 'L' + f1(x - w - hw * .07) + ',' + f1(y + 12) + 'Z', col, .85));
      });
    });
    rain(c, 30, 200, 260, 30, 90, '#CFE4F5', .4); cloud(c, 230, 30, 16, '#E9EEF3', .8);
  });
  def(36, 'night', 'Bulan dan manzilah-manzilahnya (36:39)', function (c) {
    stars(c, 60, 4, 120);
    [[60, 90, 1], [120, 62, .8], [180, 48, .55], [240, 48, .35], [300, 62, .2], [350, 90, .1]].forEach(function (m, i) {
      var x = m[0], y = m[1];
      if (i === 0) { fullMoon(c, x, y, 11); return; }
      var id = c.id();
      c.defs.push('<mask id="' + id + '"><rect width="400" height="220" fill="#fff"/><circle cx="' + (x + 22 * (1 - m[2])) + '" cy="' + y + '" r="11" fill="#000"/></mask>');
      c.add('<circle cx="' + x + '" cy="' + y + '" r="11" fill="#F7E9BC" mask="url(#' + id + ')"/>');
    });
    dunes(c, 160, ['#1A2A44', '#101C30']);
    palm(c, 70, 200, 70, '#081220', 5); palm(c, 330, 200, 60, '#081220', -5);
  });
  def(37, 'deep', 'Langit dunia dihiasi bintang-bintang (37:6)', function (c) {
    stars(c, 120, 4, 216, .8);
    for (var row = 0; row < 4; row++) for (var i = 0; i < 9; i++) sparkle(c, 30 + i * 43 + (row % 2) * 20, 30 + row * 34, 3.5 + (row % 2), '#FFF3CF', .8);
    hills(c, 190, 10, '#081220');
  });
  def(38, 'fajr', 'Gunung-gunung bertasbih di pagi hari (38:18)', function (c) {
    horizonGlow(c, 140, '#FFC08A', .55); stars(c, 20, 4, 50, .4);
    mountains(c, [[70, 90, 110], [200, 60, 130], [330, 86, 110]], '#4A4A78', '#000', 220);
    mountains(c, [[130, 130, 110], [290, 124, 110]], '#2E3058', '#000', 220);
  });
  def(39, 'teal', 'Pintu-pintu yang terbuka (39:73)', function (c) {
    for (var i = 0; i < 5; i++) {
      var x = 40 + i * 80, h = i === 2 ? 150 : 120;
      c.add(P(archPath(x, 210, 58, h), '#0A2230'));
      c.add(P(archPath(x, 210, 42, h - 18), c.linear([[0, '#FFF3CF'], [1, '#A8D8B0']])));
    }
    rays(c, 200, 210, 8, 200, '#FFF6DA', .1, 210, 330);
    ground(c, 208, '#0A2230');
  });
  def(40, 'fajr', 'Gunung dan danau di waktu fajar', function (c) {
    horizonGlow(c, 130, '#FFC08A', .6); stars(c, 30, 4, 60, .5);
    mountains(c, [[90, 70, 120], [260, 80, 140]], '#3A3866', '#000', 140);
    c.add(R(0, 140, W, 80, c.linear([[0, '#B07A80'], [1, '#2A2A50']])));
    c.add('<g transform="translate(0,280) scale(1,-1)" opacity=".25">' + P('M-30,140L90,70L210,140Z', '#3A3866') + P('M120,140L260,80L400,140Z', '#3A3866') + '</g>');
    c.add(S('M60,160h60M200,170h90M120,186h70', '#FFFFFF', 1, .3, true));
  });
  def(41, 'deep', 'Langit dan bumi (41:11)', function (c) {
    stars(c, 80, 4, 120);
    [0, 1, 2, 3, 4, 5, 6].forEach(function (i) { c.add(S('M-20,' + (150 - i * 18) + 'Q200,' + (60 - i * 18) + ' 420,' + (150 - i * 18), '#8FB8DA', 1, .12 + i * .03)); });
    c.add(E(200, 290, 300, 120, '#1F4A3A')); c.add(E(200, 290, 300, 116, '#2E6B4A', .6));
    c.add(E(200, 172, 260, 6, '#BFE3C8', .25));
  });
  def(42, 'inner', 'Majelis musyawarah (42:38)', function (c) {
    c.add(R(0, 0, W, H, c.linear([[0, '#1A2E44'], [1, '#2A4A66']])));
    for (var i = 0; i < 5; i++) c.add(P(archPath(40 + i * 80, 140, 60, 110), '#2F5878', .8));
    lantern(c, 200, 50, 10, 0);
    c.add(R(0, 140, W, 80, '#3A2630'));
    c.add(E(200, 178, 140, 26, '#8E2B3A')); c.add(E(200, 178, 132, 22, 'none')); c.add(S('M60,178A140,26 0 1 0 340,178A140,26 0 1 0 60,178', '#E5C77A', 1.4));
    for (var k = 0; k < 10; k++) { var a = k / 10 * Math.PI * 2; c.add(E(200 + Math.cos(a) * 150, 178 + Math.sin(a) * 32, 14, 6, k % 2 ? '#1F5A7A' : '#2E7A5E')); }
  });
  def(43, 'gold', 'Perhiasan emas (43:35)', function (c) {
    for (var y = 0; y < 5; y++) for (var x = 0; x < 9; x++) star8(c, 20 + x * 46 + (y % 2) * 23, 20 + y * 46, 16, '#E5C77A', 1, .45);
    glow(c, 200, 110, 120, '#FFE3A1', .35);
    c.add(P(archPath(200, 200, 110, 150), '#2A1E0E', .7)); c.add(S(archPath(200, 200, 110, 150), '#E5C77A', 2));
    star8(c, 200, 110, 26, '#F3D88A', 2); star8(c, 200, 110, 14, '#F3D88A', 1.4);
  });
  def(44, 'storm', 'Langit yang membawa kabut asap (44:10)', function (c) {
    for (var i = 0; i < 9; i++) { var y = 20 + i * 18, x = c.rr(-40, 60); c.add(S('M' + f1(x) + ',' + y + 'q60,-18 120,0t120,0t120,0t120,0', '#B4BDC7', c.rr(6, 14), .18, true)); }
    hills(c, 180, 14, '#141C26');
  });
  def(45, 'deep', 'Langit malam dan bintang di atas padang pasir (45:3)', function (c) {
    c.add(P('M-20,190Q160,40 420,10L420,60Q200,80 -20,220Z', '#8FB8DA', .1));
    stars(c, 140, 4, 180);
    dunes(c, 170, ['#1B2336', '#121A2A']);
  });
  def(46, 'dusk', 'Bukit-bukit pasir yang melengkung (46:21)', function (c) {
    sun(c, 300, 100, 18, '#FFC98A');
    dunes(c, 110, ['#C9865A', '#B06E48', '#8E5638', '#6E422C']);
  });
  def(47, 'garden', 'Sungai-sungai di surga (47:15)', function (c) {
    glow(c, 200, 40, 120, '#FFF3CF', .35);
    ground(c, 120, '#4C8A5C');
    var cols = ['#7FC4E6', '#F6F1E6', '#9E3346', '#E2A33A'];
    cols.forEach(function (col, i) { var x = 120 + i * 54; c.add(P('M' + (200 + (i - 1.5) * 8) + ',120Q' + (x - 20) + ',170 ' + (x - 70 + i * 30) + ',220L' + (x - 50 + i * 30) + ',220Q' + (x - 6) + ',170 ' + (206 + (i - 1.5) * 8) + ',120Z', col, .92)); });
    tree(c, 50, 150, 22, 20, '#1F5A3A', '#3E8A5A'); tree(c, 350, 150, 22, 20, '#1F5A3A', '#3E8A5A'); palm(c, 100, 134, 60, '#1F4A30', 4); palm(c, 300, 134, 60, '#1F4A30', -4);
  });
  def(48, 'fajr', "Ka'bah di pagi hari kemenangan (48:27)", function (c) {
    horizonGlow(c, 160, '#FFC98A', .6); sun(c, 200, 150, 22, '#FFE0A0');
    rays(c, 200, 150, 14, 260, '#FFF3CF', .1);
    mountains(c, [[60, 110, 110], [340, 104, 110]], '#3A3058', '#000', 200);
    ground(c, 186, '#E3D8C2');
    kaaba(c, 196, 192, 48);
  });
  def(49, 'duha', 'Kamar-kamar di Madinah (49:4)', function (c) {
    sun(c, 340, 40, 13);
    palm(c, 40, 160, 80, '#2B4A2C', 5, '#B5651D'); palm(c, 370, 160, 70, '#2B4A2C', -5);
    for (var i = 0; i < 6; i++) { var x = 70 + i * 46; c.add(R(x, 118, 42, 54, '#D7C3A0')); c.add(R(x, 112, 42, 7, '#8A6A44')); c.add(R(x + 14, 140, 14, 32, '#6B4A2E')); c.add(C(x + 25, 156, 1.2, '#C9A24A')); }
    ground(c, 172, '#C8AE84');
  });
  def(50, 'day', 'Pohon kurma yang tinggi dengan mayang bersusun (50:10)', function (c) {
    cloud(c, 90, 40, 14, '#FFF', .7);
    mountains(c, [[70, 90, 120], [330, 80, 130]], '#8FA6B8', '#000', 180);
    ground(c, 180, '#B9A478');
    palm(c, 150, 196, 150, '#2B4A2C', 6, '#B5651D'); palm(c, 210, 198, 130, '#35583A', -4, '#B5651D'); palm(c, 265, 196, 110, '#2B4A2C', 5, '#B5651D');
  });
  def(51, 'asr', 'Angin yang menerbangkan debu (51:1)', function (c) {
    sun(c, 330, 50, 12, '#FFE6A6');
    for (var i = 0; i < 8; i++) { var y = 30 + i * 20; c.add(S('M' + f1(c.rr(-30, 40)) + ',' + y + 'c60,-18 120,18 180,0s100,-16 150,4', '#FFF3DA', 1.6, .45, true)); }
    for (var k = 0; k < 120; k++) c.add(C(c.rr(0, 400), c.rr(60, 200), c.rr(.4, 1.3), '#F0D7A8', .6));
    dunes(c, 165, ['#C89F6A', '#A98250']);
  });
  def(52, 'night', 'Bukit Tur (52:1)', function (c) {
    stars(c, 80, 4, 120);
    glow(c, 200, 52, 60, '#CFE2FF', .25);
    mountains(c, [[200, 50, 160]], '#1E3654', '#000', 220);
    mountains(c, [[60, 120, 100], [350, 116, 110]], '#132740', '#000', 220);
  });
  def(53, 'deep', 'Bintang ketika terbenam (53:1)', function (c) {
    stars(c, 90, 4, 150, .7);
    glow(c, 290, 140, 70, '#CFE2FF', .45);
    sparkle(c, 290, 140, 26, '#FFFFFF'); c.add(C(290, 140, 4, '#FFFFFF'));
    c.add(S('M180,40L280,130', '#FFFFFF', 1, .2, true));
    hills(c, 168, 10, '#0C1A2C');
  });
  def(54, 'night', 'Bulan di malam hari (54:1)', function (c) {
    stars(c, 50, 4, 140, .6);
    fullMoon(c, 200, 74, 40);
    dunes(c, 168, ['#1E2C46', '#141F34']);
  });
  def(55, 'garden', 'Dua lautan dengan batas di antaranya (55:19-20)', function (c) {
    sun(c, 330, 40, 13, '#FFF1C6');
    c.add(R(0, 110, 200, 110, c.linear([[0, '#3FA4C9'], [1, '#1E6E96']]))); c.add(R(200, 110, 200, 110, c.linear([[0, '#2E7E80'], [1, '#14505A']])));
    c.add(R(196, 110, 8, 110, '#E9F5F2', .35));
    c.add(P('M0,110L0,92Q60,80 120,96L160,110Z', '#4C8A5C')); c.add(P('M400,110L400,90Q340,80 280,96L240,110Z', '#4C8A5C'));
    palm(c, 40, 104, 60, '#1F4A30', 4, '#B5651D'); tree(c, 360, 104, 16, 16, '#1F5A3A', '#3E8A5A', '#C0392B');
  });
  def(56, 'garden', 'Pohon bidara yang tak berduri dan air yang mengalir (56:28-31)', function (c) {
    glow(c, 200, 30, 120, '#FFF3CF', .3);
    hills(c, 150, 16, '#3E7E58');
    [[70, 170, 30, 30], [180, 160, 34, 36], [310, 170, 30, 32]].forEach(function (t) { tree(c, t[0], t[1], t[2], t[3], '#1F5A3A', '#3E8A5A', '#E2C04A'); });
    c.add(P('M0,200Q120,186 220,196T400,190L400,210Q300,206 220,212T0,216Z', '#7FC4E6'));
  });
  def(57, 'storm', 'Besi yang memiliki kekuatan hebat (57:25)', function (c) {
    glow(c, 200, 190, 120, '#FF9A4A', .35);
    mountains(c, [[100, 70, 140], [310, 80, 140]], '#3A4452', '#000', 220);
    for (var i = 0; i < 4; i++) for (var j = 0; j < 4 - i; j++) { var x = 150 + j * 28 + i * 14, y = 196 - i * 14; c.add(P('M' + x + ',' + y + 'L' + (x + 24) + ',' + y + 'L' + (x + 20) + ',' + (y - 12) + 'L' + (x + 4) + ',' + (y - 12) + 'Z', '#8A949E')); c.add(R(x + 4, y - 12, 16, 3, '#C3CAD1')); }
    for (var k = 0; k < 30; k++) c.add(C(c.rr(140, 260), c.rr(110, 180), c.rr(.5, 1.4), '#FFC46B', .8));
  });
  def(58, 'inner', 'Majelis yang lapang (58:11)', function (c) {
    c.add(R(0, 0, W, H, c.linear([[0, '#16304A'], [1, '#27506E']])));
    for (var i = 0; i < 6; i++) { var x = 20 + i * 72; c.add(R(x - 5, 40, 10, 130, '#0F2236')); }
    for (var k = 0; k < 5; k++) c.add(P('M' + (20 + k * 72) + ',60Q' + (56 + k * 72) + ',20 ' + (92 + k * 72) + ',60', 'none'), S('M' + (20 + k * 72) + ',60Q' + (56 + k * 72) + ',20 ' + (92 + k * 72) + ',60', '#0F2236', 6));
    c.add(R(0, 170, W, 50, '#5C2632'));
    for (var r = 0; r < 2; r++) for (var j = 0; j < 6; j++) c.add(E(40 + j * 64 + r * 32, 186 + r * 18, 14, 5, '#2E7A5E'));
    lantern(c, 92, 80, 8, 0); lantern(c, 308, 80, 8, 0);
  });
  def(59, 'duha', 'Benteng-benteng dan pohon kurma (59:2,5)', function (c) {
    sun(c, 60, 40, 13);
    c.add(R(100, 100, 220, 80, '#A88B64'));
    [[100, 80, 40], [200, 70, 44], [300, 84, 40]].forEach(function (t) { c.add(R(t[0] - t[2] / 2, t[1], t[2], 100, '#B89A72')); for (var i = 0; i < 4; i++) c.add(R(t[0] - t[2] / 2 + i * (t[2] / 4) + 1, t[1] - 7, t[2] / 4 - 3, 8, '#B89A72')); c.add(R(t[0] - 4, t[1] + 20, 8, 12, '#3A2A1C')); });
    c.add(P(archPath(200, 180, 22, 34), '#3A2A1C'));
    palm(c, 40, 196, 70, '#2B4A2C', 4, '#B5651D'); palm(c, 360, 196, 70, '#2B4A2C', -4, '#B5651D');
    ground(c, 180, '#C8AE84');
  });
  def(60, 'fajr', 'Jalan hijrah menuju negeri yang aman', function (c) {
    horizonGlow(c, 130, '#FFC08A', .55); sun(c, 290, 118, 14, '#FFE0A0');
    dunes(c, 140, ['#7A5A6A', '#5E4456']);
    c.add(P('M150,220Q200,170 280,132L292,134Q220,176 220,220Z', '#D9C2A4', .85));
    palm(c, 300, 134, 34, '#2A2238', 3); palm(c, 318, 136, 26, '#2A2238', -3);
  });
  def(61, 'day', 'Bangunan yang tersusun kokoh (61:4)', function (c) {
    cloud(c, 300, 34, 14, '#FFF', .7);
    var y0 = 60;
    for (var r = 0; r < 9; r++) for (var i = -1; i < 12; i++) { var x = 30 + i * 32 + (r % 2) * 16, y = y0 + r * 15; if (x < 30 || x > 340) continue; c.add(R(x, y, 30, 13, r % 3 ? '#C9A27A' : '#B88E66', null, 1)); }
    c.add(R(30, y0 - 6, 340, 6, '#8E6A48')); ground(c, 196, '#8E7A5C');
  });
  def(62, 'duha', 'Masjid di siang hari Jumat (62:9)', function (c) {
    sun(c, 200, 24, 15, '#FFF1C6'); cloud(c, 80, 50, 14, '#FFF', .8); cloud(c, 330, 56, 12, '#FFF', .7);
    mosque(c, 200, 196, 44, '#F2EBDD');
    c.add(P('M156,165C156,130 196,128 200,118C204,128 244,130 244,165Z', '#4C9A6A', .9));
    ground(c, 194, '#D7C9A8');
  });
  def(63, 'dusk', 'Kayu-kayu yang tersandar (63:4)', function (c) {
    sun(c, 90, 140, 16, '#FFC98A');
    c.add(R(200, 90, 180, 110, '#3A2836'));
    [[214, 196, 230, 100], [236, 196, 252, 104], [260, 196, 270, 96], [288, 196, 296, 106], [314, 196, 318, 100]].forEach(function (b) { c.add(S('M' + b[0] + ',' + b[1] + 'L' + b[2] + ',' + b[3], '#6B4A3A', 7, 1, true)); c.add(S('M' + b[0] + ',' + b[1] + 'L' + b[2] + ',' + b[3], '#8A6450', 2, .6, true)); });
    ground(c, 196, '#2A1E28');
  });
  def(64, 'storm', 'Cahaya yang diturunkan (64:8)', function (c) {
    cloud(c, 120, 40, 30, '#5E7187', .9); cloud(c, 290, 34, 34, '#5E7187', .9);
    c.add(P('M180,50L220,50L300,220L100,220Z', '#FFF1C6', .28)); c.add(P('M192,50L208,50L250,220L150,220Z', '#FFF6DA', .3));
    hills(c, 180, 14, '#1E2A38'); c.add(E(200, 200, 90, 14, '#FFF1C6', .2));
  });
  def(65, 'storm', 'Jalan keluar yang terang (65:2)', function (c) {
    c.add(R(0, 0, W, H, '#1E2A38'));
    c.add(R(0, 40, W, 180, '#2E3E52'));
    c.add(P(archPath(200, 200, 70, 140), c.linear([[0, '#FFF6DA'], [1, '#F2C98A']])));
    rays(c, 200, 200, 7, 220, '#FFF6DA', .12, 200, 340);
    c.add(P('M165,200L235,200L320,220L80,220Z', '#F2C98A', .5));
  });
  def(66, 'night', 'Cahaya yang memancar di hadapan (66:8)', function (c) {
    stars(c, 60, 4, 100);
    hills(c, 140, 14, '#14233A');
    c.add(P('M180,220Q196,170 200,140Q204,170 220,220Z', '#2A3E58'));
    [[186, 204, 7], [214, 204, 7], [192, 178, 5], [208, 178, 5], [197, 158, 3.5], [203, 158, 3.5]].forEach(function (l) { glow(c, l[0], l[1], l[2] * 4, '#FFD889', .55); c.add(C(l[0], l[1], l[2] * .45, '#FFF1C6')); });
  });
  def(67, 'deep', 'Tujuh langit berlapis dan bintang sebagai pelita (67:3,5)', function (c) {
    for (var i = 0; i < 7; i++) c.add(S('M' + (20 + i * 4) + ',220A' + (180 - i * 22) + ',' + (190 - i * 22) + ' 0 0 1 ' + (380 - i * 4) + ',220', '#8FB8DA', 1.2, .15 + i * .05));
    stars(c, 70, 4, 200);
    [[90, 70], [150, 40], [250, 50], [320, 80], [200, 100]].forEach(function (s) { glow(c, s[0], s[1], 12, '#FFE3A1', .6); c.add(C(s[0], s[1], 2, '#FFF6DA')); });
  });
  def(68, 'inner', 'Pena dan tinta (68:1)', function (c) {
    c.add(R(0, 0, W, H, c.linear([[0, '#1B2C40'], [1, '#2A4560']])));
    c.add(P('M110,190L120,70L300,64L300,186Z', '#F1E4C3'));
    var d = '';
    for (var i = 0; i < 7; i++) { var y = 88 + i * 14; d += 'M136,' + y + 'q30,-4 60,0t60,0t26,0'; }
    c.add(S(d, '#3A2A1C', 1.4, .35, true));
    c.add(P('M300,180Q290,168 296,150L324,150Q330,168 320,180Z', '#1A1A22')); c.add(E(310, 150, 15, 4, '#C9A24A')); c.add(E(310, 150, 10, 2.5, '#0A0A10'));
    c.add(P('M232,186L330,52L338,58L242,190Z', '#B38B5D')); c.add(P('M232,186L238,176L242,190Z', '#2A1C14'));
  });
  def(69, 'storm', 'Angin badai dan batang kurma yang tumbang (69:6-7)', function (c) {
    for (var i = 0; i < 10; i++) { var y = 20 + i * 16; c.add(S('M' + f1(c.rr(-40, 80)) + ',' + y + 'q50,-10 100,0t100,0t100,0t100,0', '#C3D3E3', 1.4, .35, true)); }
    dunes(c, 160, ['#6E5E54', '#54463E']);
    [[80, 188, 150, 196], [190, 192, 270, 186], [290, 198, 360, 194]].forEach(function (t) { c.add(S('M' + t[0] + ',' + t[1] + 'L' + t[2] + ',' + t[3], '#3A2A1C', 7, 1, true)); });
  });
  def(70, 'fajr', 'Tangga-tangga naik ke langit (70:3-4)', function (c) {
    glow(c, 200, 10, 150, '#FFF3CF', .5); stars(c, 30, 30, 120, .5);
    for (var i = 0; i < 12; i++) { var y = 200 - i * 15, w = 120 - i * 8; c.add(R(200 - w / 2, y, w, 9, '#F3E6D2', .2 + i * .06)); }
    hills(c, 196, 8, '#1A2340');
  });
  def(71, 'storm', 'Hujan lebat, kebun, dan sungai (71:11-12)', function (c) {
    cloud(c, 120, 30, 28, '#9FB0C4', .8); cloud(c, 290, 36, 30, '#9FB0C4', .8);
    rain(c, 90, 30, 380, 40, 150, '#D6E6F5', .5);
    hills(c, 150, 16, '#3E7E58');
    c.add(P('M0,190Q120,170 200,182T400,176L400,196Q300,194 200,200T0,206Z', '#5FA6C9'));
    tree(c, 70, 160, 14, 16, '#1F5A3A', '#3E8A5A'); tree(c, 320, 158, 16, 18, '#1F5A3A', '#3E8A5A'); palm(c, 230, 164, 46, '#1F4A30', 3);
  });
  def(72, 'deep', 'Panah api yang menjaga langit (72:8-9)', function (c) {
    stars(c, 110, 4, 170);
    [[60, 20, 140, 70], [210, 10, 300, 60], [300, 70, 370, 110], [110, 80, 170, 115]].forEach(function (m) { c.add(S('M' + m[0] + ',' + m[1] + 'L' + m[2] + ',' + m[3], '#FFE3A1', 1.6, .7, true)); c.add(C(m[2], m[3], 2.2, '#FFF6DA')); });
    mountains(c, [[90, 150, 120], [300, 140, 130]], '#0C1828', '#000', 220);
  });
  def(73, 'deep', 'Malam yang tenang untuk salat malam (73:2)', function (c) {
    stars(c, 80, 4, 120); moon(c, 300, 44, 13);
    hills(c, 160, 14, '#0C1828');
    houses(c, [[60, 40, 40, 198], [110, 34, 56, 198, 1], [150, 46, 36, 198], [214, 40, 46, 198], [270, 52, 34, 198, 1]], '#081220');
    glow(c, 127, 172, 20, '#FFD889', .5); c.add(P(archPath(127, 182, 9, 14), '#FFD889'));
  });
  def(74, 'fajr', 'Subuh ketika mulai terang (74:34)', function (c) {
    horizonGlow(c, 170, '#FFD0A0', .7);
    rays(c, 200, 190, 11, 230, '#FFF3CF', .1);
    hills(c, 170, 18, '#2A2E58'); hills(c, 190, 14, '#1A1E3E');
  });
  def(75, 'dusk', 'Matahari dan bulan dikumpulkan (75:9)', function (c) {
    glow(c, 200, 80, 90, '#FFC98A', .45);
    c.add(C(200, 80, 26, '#FFD98A')); c.add(C(214, 76, 24, '#2A2240', .92));
    dunes(c, 160, ['#4A2E44', '#341E32']);
  });
  def(76, 'garden', 'Mata air Salsabil dan bejana perak (76:15-18)', function (c) {
    glow(c, 200, 40, 140, '#FFF3CF', .35);
    ground(c, 160, '#3E7E58');
    c.add(E(200, 176, 70, 14, '#D9DDE3')); c.add(E(200, 172, 62, 10, '#7FC4E6'));
    c.add(R(194, 120, 12, 52, '#D9DDE3')); c.add(E(200, 120, 24, 6, '#D9DDE3')); c.add(E(200, 118, 20, 4, '#7FC4E6'));
    c.add(S('M200,110Q180,96 170,120M200,110Q220,96 230,120M200,110L200,92', '#BFE6F7', 2, .9, true));
    [[110, 186], [290, 186]].forEach(function (v) { c.add(P('M' + (v[0] - 8) + ',' + (v[1] - 18) + 'L' + (v[0] + 8) + ',' + (v[1] - 18) + 'L' + (v[0] + 5) + ',' + (v[1] - 6) + 'L' + (v[0] + 2) + ',' + v[1] + 'L' + (v[0] - 2) + ',' + v[1] + 'L' + (v[0] - 5) + ',' + (v[1] - 6) + 'Z', '#E3E7EC')); });
    tree(c, 50, 160, 22, 20, '#1F5A3A', '#3E8A5A'); tree(c, 350, 160, 22, 20, '#1F5A3A', '#3E8A5A');
  });
  def(77, 'day', 'Gunung yang tinggi dan air tawar (77:27)', function (c) {
    cloud(c, 300, 40, 14, '#FFF', .7);
    mountains(c, [[150, 30, 150], [300, 60, 130]], '#6A7F96', '#000', 220);
    c.add(P('M150,30L170,60L160,58L150,64L140,56L130,58Z', '#F4F8FB'));
    c.add(P('M156,70Q150,120 170,150T150,220L172,220Q186,170 174,140T164,70Z', '#8FD0EE'));
    ground(c, 200, '#5E9A5E');
  });
  def(78, 'duha', 'Gunung sebagai pasak, pelita yang terang, dan hujan (78:7,13-14)', function (c) {
    sun(c, 320, 40, 18, '#FFF1C6');
    cloud(c, 120, 40, 18, '#E9EEF3', .85); rain(c, 20, 90, 160, 50, 110, '#AFCBE3', .6);
    mountains(c, [[60, 100, 90], [170, 80, 100], [280, 96, 100], [370, 110, 70]], '#7A6A5C', '#000', 200);
    ground(c, 196, '#6FA45E');
  });
  def(79, 'deep', 'Malam yang gelap dan siang yang terang (79:29)', function (c) {
    c.add(R(200, 0, 200, 220, c.linear([[0, '#3A8CC4'], [1, '#CFE8F4']])));
    stars(c, 50, 4, 200); c.add(R(200, 0, 200, 220, c.linear([[0, '#3A8CC4'], [1, '#CFE8F4']])));
    moon(c, 100, 50, 12); sun(c, 300, 50, 14, '#FFF1C6');
    c.add(R(198, 0, 4, 220, '#FFFFFF', .25));
    hills(c, 180, 14, '#1A2A3A');
  });
  def(80, 'day', 'Biji-bijian, anggur, zaitun, dan kurma (80:27-29)', function (c) {
    cloud(c, 320, 36, 14, '#FFF', .7);
    ground(c, 150, '#7FB06A');
    var d = '';
    for (var i = 0; i < 14; i++) { var x = 20 + i * 8; d += 'M' + x + ',200Q' + (x + 2) + ',170 ' + (x + 4) + ',140'; }
    c.add(S(d, '#C8A44A', 1.6, 1, true));
    for (var j = 0; j < 14; j++) c.add(E(24 + j * 8, 140, 2.4, 8, '#E0B85A'));
    for (var k = 0; k < 12; k++) c.add(C(160 + (k % 4) * 6 - Math.floor(k / 4) * 3, 120 + Math.floor(k / 4) * 6, 3.4, '#5B2C6F'));
    c.add(S('M168,116Q172,104 180,100', '#3A5A30', 2, 1, true)); c.add(E(184, 102, 8, 3, '#4D7A45'));
    tree(c, 250, 170, 18, 18, '#56704A', '#7E9A6A', '#2B2B1E');
    palm(c, 340, 196, 110, '#2B4A2C', -4, '#B5651D');
  });
  def(81, 'storm', 'Matahari yang digulung dan bintang berjatuhan (81:1-2)', function (c) {
    glow(c, 200, 70, 70, '#C96A3A', .3); c.add(C(200, 70, 24, '#6A3A2A')); c.add(C(200, 70, 24, 'none')); c.add(S('M176,70A24,24 0 0 1 224,70', '#C9874A', 2, .6));
    [[60, 40], [120, 70], [290, 50], [340, 90], [250, 110]].forEach(function (s) { c.add(S('M' + s[0] + ',' + s[1] + 'l-10,-18', '#E9DCC0', 1, .5, true)); c.add(C(s[0], s[1], 1.6, '#E9DCC0')); });
    hills(c, 180, 14, '#121A24');
  });
  def(82, 'deep', 'Langit terbelah dan bintang-bintang berserakan (82:1-2)', function (c) {
    stars(c, 70, 4, 200);
    c.add(P('M160,0L196,60L176,90L214,140L200,220L220,220L232,140L198,92L220,60L186,0Z', '#FFF1C6', .35));
    for (var i = 0; i < 20; i++) sparkle(c, c.rr(20, 380), c.rr(20, 180), c.rr(2, 4), '#FFF3CF', .7);
  });
  def(83, 'inner', 'Takaran dan timbangan (83:1-3)', function (c) {
    c.add(R(0, 0, W, H, c.linear([[0, '#1A2E44'], [1, '#2C4E6C']])));
    c.add(R(197, 50, 6, 130, '#C9A24A')); c.add(P('M180,196L220,196L210,180L190,180Z', '#C9A24A'));
    c.add(R(120, 56, 160, 4, '#C9A24A')); c.add(C(200, 50, 6, '#E5C77A'));
    [140, 260].forEach(function (x) { c.add(S('M' + x + ',60L' + (x - 24) + ',120M' + x + ',60L' + (x + 24) + ',120', '#E5C77A', 1)); c.add(P('M' + (x - 30) + ',120L' + (x + 30) + ',120Q' + x + ',140 ' + (x - 30) + ',120Z', '#C9A24A')); });
    ground(c, 196, '#13243A');
  });
  def(84, 'dusk', 'Cahaya merah di waktu senja dan bulan (84:16,18)', function (c) {
    horizonGlow(c, 190, '#E8604A', .6); fullMoon(c, 300, 50, 14); stars(c, 20, 4, 60, .5);
    hills(c, 180, 14, '#2A1A30');
  });
  def(85, 'deep', 'Langit yang mempunyai gugusan bintang (85:1)', function (c) {
    stars(c, 80, 4, 200, .6);
    [[[40, 40], [70, 60], [100, 46], [130, 70], [120, 100]], [[180, 30], [210, 50], [240, 34], [260, 60], [230, 80]], [[290, 90], [320, 70], [350, 96], [380, 70]], [[80, 140], [120, 130], [150, 150], [190, 132]]].forEach(function (g) {
      c.add(S('M' + g.map(function (p) { return p.join(','); }).join('L'), '#BFD7EE', .8, .45));
      g.forEach(function (p) { c.add(C(p[0], p[1], 2, '#FFF6DA')); });
    });
  });
  def(86, 'deep', 'Bintang yang cahayanya menembus (86:3)', function (c) {
    stars(c, 90, 4, 200, .6);
    glow(c, 200, 80, 70, '#DCEBFF', .5);
    rays(c, 200, 80, 16, 120, '#EAF3FF', .18, 0, 360);
    sparkle(c, 200, 80, 30, '#FFFFFF'); c.add(C(200, 80, 5, '#FFFFFF'));
    hills(c, 190, 10, '#081220');
  });
  def(87, 'asr', 'Rumput hijau yang kemudian mengering (87:4-5)', function (c) {
    sun(c, 320, 50, 14);
    c.add(P('M0,220L0,150Q100,130 200,150L200,220Z', '#5E9A5E')); c.add(P('M200,220L200,150Q300,170 400,146L400,220Z', '#8A7A52'));
    grass(c, 40, 160, '#2C5E33');
    var d = ''; for (var i = 0; i < 40; i++) { var x = c.rr(205, 400), y = c.rr(160, 220); d += 'M' + f1(x) + ',' + f1(y) + 'q3,-5 1,-9'; }
    c.add(S(d, '#5A4A2E', 1.1, .7, true));
  });
  def(88, 'day', 'Langit ditinggikan, gunung ditegakkan, bumi dihamparkan (88:18-20)', function (c) {
    glow(c, 200, -20, 160, '#FFFFFF', .4);
    mountains(c, [[110, 70, 110], [290, 80, 110]], '#7A8A9E', '#000', 170);
    c.add(R(0, 170, W, 50, '#C9B48A')); c.add(S('M0,190L400,190M0,205L400,205', '#B39E74', 1, .7));
  });
  def(89, 'fajr', 'Waktu fajar (89:1)', function (c) {
    horizonGlow(c, 175, '#FFC89A', .7); stars(c, 40, 4, 90, .7);
    dunes(c, 170, ['#3A2E50', '#261E3A']);
    palm(c, 300, 192, 70, '#161226', -4); palm(c, 330, 192, 56, '#161226', 5);
  });
  def(90, 'dusk', 'Kota Makkah di antara bukit-bukit (90:1)', function (c) {
    sun(c, 90, 120, 15, '#FFC98A');
    mountains(c, [[60, 100, 110], [200, 80, 120], [340, 96, 110]], '#4A2F44', '#000', 220);
    houses(c, [[90, 20, 22, 200], [112, 18, 30, 200], [132, 22, 20, 200], [160, 20, 26, 200], [236, 22, 28, 200], [260, 18, 20, 200], [280, 24, 30, 200]], '#2A1A2A', '#FFCB7A');
    kaaba(c, 196, 204, 26);
    ground(c, 200, '#2A1A2A');
  });
  def(91, 'duha', 'Matahari dan cahayanya di pagi hari (91:1)', function (c) {
    sun(c, 200, 80, 34, '#FFE6A6', '#FFD27A'); rays(c, 200, 80, 18, 200, '#FFF6DA', .12, 0, 360);
    hills(c, 180, 14, '#5E9A5E');
  });
  def(92, 'deep', 'Malam yang menutupi (92:1)', function (c) {
    stars(c, 60, 4, 140, .5); moon(c, 90, 46, 9);
    hills(c, 150, 18, '#0C1626'); hills(c, 180, 16, '#060C16');
  });
  def(93, 'duha', 'Waktu duha (93:1)', function (c) {
    sun(c, 110, 70, 22, '#FFF1C6'); cloud(c, 290, 50, 16, '#FFF', .8);
    hills(c, 160, 18, '#8CC084'); hills(c, 185, 14, '#5E9E5F');
    tree(c, 300, 172, 16, 16, '#2F6B3A', '#4E8F52');
  });
  def(94, 'fajr', 'Cahaya yang meluas di cakrawala', function (c) {
    horizonGlow(c, 200, '#FFE0A8', .8);
    rays(c, 200, 210, 16, 260, '#FFF6DA', .14, 180, 360);
    hills(c, 200, 8, '#1A1E3E');
  });
  def(95, 'day', 'Pohon tin, pohon zaitun, dan Bukit Sinai (95:1-2)', function (c) {
    mountains(c, [[200, 50, 160]], '#9A8A7A', '#000', 200);
    ground(c, 190, '#B9A478');
    tree(c, 100, 196, 24, 26, '#3D6B2F', '#5E8A44', '#5B2C6F');
    tree(c, 300, 196, 22, 22, '#6E8462', '#93A887', '#2B2B1E');
  });
  def(96, 'night', 'Gua Hira, tempat wahyu pertama turun', function (c) {
    stars(c, 70, 4, 120);
    mountains(c, [[190, 40, 160]], '#1E3050', '#000', 220);
    glow(c, 186, 84, 30, '#FFE3A1', .55);
    c.add(P('M178,92L184,78L196,80L198,94Z', '#FFE3A1', .9));
    hills(c, 196, 8, '#0B1626');
  });
  def(97, 'night', 'Malam kemuliaan sampai terbit fajar (97:5)', function (c) {
    stars(c, 90, 4, 140);
    c.add(P('M170,0L230,0L290,220L110,220Z', '#FFF3CF', .1)); c.add(P('M188,0L212,0L240,220L160,220Z', '#FFF6DA', .12));
    horizonGlow(c, 220, '#FFB88A', .35);
    hills(c, 196, 10, '#0A1626');
  });
  def(98, 'inner', 'Lembaran-lembaran yang disucikan (98:2)', function (c) {
    c.add(R(0, 0, W, H, c.linear([[0, '#16304A'], [1, '#2A4A66']])));
    glow(c, 200, 100, 110, '#FFE3A1', .3);
    scroll(c, 130, 50, 140, 110);
    star8(c, 60, 60, 12, '#C9A24A', 1, .5); star8(c, 340, 160, 12, '#C9A24A', 1, .5);
  });
  def(99, 'storm', 'Bumi diguncangkan (99:1)', function (c) {
    mountains(c, [[90, 90, 120], [300, 96, 130]], '#3A4250', '#000', 150);
    c.add(P('M0,150L400,140L400,220L0,220Z', '#7A5E44'));
    c.add(P('M0,150L400,140L400,146L0,157Z', '#5E4632'));
    c.add(S('M60,152L84,176L72,194L104,220M84,176L112,184M200,146L190,170L214,190L198,220M214,190L240,196M320,144L338,168L318,192L346,220M338,168L364,172', '#2A1E14', 3, 1, true));
    c.add(S('M60,152L84,176L72,194L104,220M200,146L190,170L214,190L198,220M320,144L338,168L318,192L346,220', '#C98A4A', 1, .35, true));
    c.add(S('M40,96l6,-6M52,92l6,-6M276,100l6,-6M288,96l6,-6', '#C3D3E3', 1.2, .45, true));
  });
  def(100, 'fajr', 'Debu dan percikan api di waktu subuh (100:2-4)', function (c) {
    horizonGlow(c, 160, '#FFB07A', .55);
    for (var i = 0; i < 10; i++) cloud(c, c.rr(20, 380), c.rr(120, 170), c.rr(10, 20), '#C9A98A', .35);
    for (var k = 0; k < 40; k++) c.add(C(c.rr(40, 360), c.rr(140, 200), c.rr(.6, 1.6), '#FFD27A', .8));
    dunes(c, 180, ['#6E4E4A']);
  });
  def(101, 'day', 'Gunung-gunung seperti bulu yang dihambur-hamburkan (101:5)', function (c) {
    for (var i = 0; i < 16; i++) cloud(c, c.rr(10, 390), c.rr(80, 200), c.rr(10, 22), ['#F5F1EA', '#E7E1D6', '#D9D2C6'][i % 3], .9);
  });
  def(102, 'dusk', 'Jam pasir, waktu yang terus berjalan', function (c) {
    sun(c, 320, 150, 14, '#FFC98A');
    c.add(R(160, 40, 80, 8, '#6B4A2E', null, 2)); c.add(R(160, 186, 80, 8, '#6B4A2E', null, 2));
    c.add(R(164, 48, 4, 138, '#6B4A2E')); c.add(R(232, 48, 4, 138, '#6B4A2E'));
    c.add(P('M174,48L226,48Q226,100 204,117Q226,134 226,186L174,186Q174,134 196,117Q174,100 174,48Z', '#E9F0F5', .5));
    c.add(P('M184,84L216,84Q212,100 200,112Q188,100 184,84Z', '#E2B46A')); c.add(P('M182,186L218,186Q212,160 200,152Q188,160 182,186Z', '#E2B46A'));
    c.add(S('M200,112L200,170', '#E2B46A', 1.2));
    ground(c, 194, '#2A1A2A');
  });
  def(103, 'asr', 'Waktu asar (103:1)', function (c) {
    sun(c, 300, 110, 20, '#FFD08A', '#FFC06A');
    dunes(c, 150, ['#B8935F', '#9E7A4C']);
    palm(c, 80, 196, 80, '#3A3022', 4);
  });
  def(104, 'gold', 'Harta yang dikumpulkan dan dihitung (104:2)', function (c) {
    glow(c, 200, 150, 120, '#FFD27A', .3);
    [[150, 7], [200, 10], [250, 6]].forEach(function (s) { for (var i = 0; i < s[1]; i++) { var y = 190 - i * 7; c.add(E(s[0], y, 18, 5, '#B08A3A')); c.add(E(s[0], y - 1.5, 18, 4.5, '#E5C77A')); } });
    c.add(P('M300,196Q280,190 288,160Q292,150 304,148L316,148Q328,150 332,160Q340,190 320,196Z', '#6B4A2E')); c.add(R(300, 142, 20, 8, '#8A6A44'));
    ground(c, 196, '#1E150A');
  });
  def(105, 'night', "Ka'bah di malam hari", function (c) {
    stars(c, 70, 4, 120); moon(c, 320, 40, 11);
    mountains(c, [[70, 110, 110], [330, 104, 110]], '#14233A', '#000', 200);
    ground(c, 180, '#2A3448'); c.add(E(200, 182, 110, 10, '#3A4660'));
    kaaba(c, 196, 182, 48);
  });
  def(106, 'asr', 'Jalur perjalanan musim dingin dan musim panas (106:2)', function (c) {
    sun(c, 340, 40, 13); moon(c, 60, 40, 10);
    dunes(c, 130, ['#C9A06A', '#B08A58']);
    c.add(S('M196,170Q120,150 40,120M204,170Q280,150 360,118', '#F3E6D2', 2.4, .8, true));
    c.add(S('M196,170Q120,150 40,120M204,170Q280,150 360,118', '#8A6A44', 1, .6, true));
    kaaba(c, 196, 180, 26);
  });
  def(107, 'duha', 'Bejana air dan mangkuk untuk berbagi (107:7)', function (c) {
    sun(c, 330, 40, 13);
    ground(c, 160, '#D7C9A8');
    c.add(P('M140,196Q120,170 130,140Q134,124 150,118L150,104L166,104L166,118Q182,124 186,140Q196,170 176,196Z', '#B5733E'));
    c.add(S('M186,136Q204,140 196,160', '#B5733E', 4, 1, true));
    c.add(P('M220,190Q218,174 232,170L272,170Q286,174 284,190Z', '#E9E3D3')); c.add(E(252, 170, 32, 6, '#F6F1E6')); c.add(E(252, 170, 26, 4, '#C9A24A', .6));
  });
  def(108, 'garden', 'Sungai Al-Kautsar (108:1)', function (c) {
    glow(c, 200, 30, 140, '#FFF3CF', .4);
    ground(c, 120, '#3E7E58');
    c.add(P('M180,120Q170,160 110,220L290,220Q230,160 220,120Z', '#9FD8F0'));
    c.add(S('M196,130Q190,170 160,214M206,130Q214,170 240,214', '#FFFFFF', 1.2, .5, true));
    for (var i = 0; i < 12; i++) sparkle(c, c.rr(140, 260), c.rr(140, 210), c.rr(2, 3.5), '#FFFFFF', .8);
    tree(c, 70, 150, 22, 20, '#1F5A3A', '#3E8A5A'); tree(c, 330, 150, 22, 20, '#1F5A3A', '#3E8A5A');
  });
  def(109, 'asr', 'Dua jalan yang berbeda (109:6)', function (c) {
    sun(c, 200, 70, 14);
    ground(c, 120, '#9A8A64');
    softMountains(c, [[70, 104, 110], [330, 100, 110]], '#7A6E5A');
    ground(c, 140, '#9A8A64');
    c.add(P('M170,220L186,180Q150,150 70,140L84,138Q170,146 200,172Q230,146 316,138L330,140Q250,150 214,180L230,220Z', '#E3D3B0'));
    c.add(S('M200,176L200,220', '#C9B58E', 1.2, .6));
  });
  def(110, 'duha', 'Gerbang kota yang terbuka (110:1)', function (c) {
    sun(c, 200, 40, 14, '#FFF1C6');
    c.add(R(40, 90, 320, 110, '#C2A47A'));
    for (var i = 0; i < 12; i++) c.add(R(40 + i * 27, 82, 16, 9, '#C2A47A'));
    c.add(P(archPath(200, 200, 70, 100), c.linear([[0, '#FFF3CF'], [1, '#F2C98A']])));
    [[90, '#1F6B4A'], [310, '#1F6B4A']].forEach(function (b) { c.add(R(b[0] - 1, 40, 2, 50, '#5A4632')); c.add(P('M' + (b[0] + 1) + ',42L' + (b[0] + 26) + ',48L' + (b[0] + 1) + ',56Z', b[1])); });
    ground(c, 198, '#A8885E');
  });
  def(111, 'asr', 'Tali dari sabut (111:5)', function (c) {
    sun(c, 330, 40, 12);
    ground(c, 150, '#B8935F');
    palm(c, 60, 196, 100, '#3A3022', 4); palm(c, 350, 196, 80, '#3A3022', -4);
    [46, 38, 30, 22, 14].forEach(function (r, i) {
      var y = 170 - i * 6;
      c.add(E(200, y, r * 1.7, r * .5, 'none'));
      c.add('<ellipse cx="200" cy="' + y + '" rx="' + f1(r * 1.7) + '" ry="' + f1(r * .5) + '" fill="none" stroke="#7A5230" stroke-width="7"/>');
      c.add('<ellipse cx="200" cy="' + y + '" rx="' + f1(r * 1.7) + '" ry="' + f1(r * .5) + '" fill="none" stroke="#B5844A" stroke-width="2.4" stroke-dasharray="3 4"/>');
    });
    c.add(S('M278,168Q310,176 330,196', '#7A5230', 7, 1, true)); c.add(S('M278,168Q310,176 330,196', '#B5844A', 2.4, 1, false));
  });
  def(112, 'deep', 'Ornamen bintang segi delapan', function (c) {
    stars(c, 40, 4, 216, .5);
    star8(c, 200, 96, 70, '#E5C77A', 2); star8(c, 200, 96, 48, '#E5C77A', 1.4, .8); star8(c, 200, 96, 28, '#E5C77A', 1.2, .7);
    c.add(C(200, 96, 8, '#E5C77A'));
  });
  def(113, 'fajr', 'Waktu subuh di tepi laut (113:1)', function (c) {
    horizonGlow(c, 130, '#FFC08A', .7); sun(c, 200, 132, 16, '#FFE0A0');
    sea(c, 132, '#6A5A86', '#1E2446', 16);
    c.add(R(160, 140, 80, 2, '#FFE0A0', .5)); c.add(R(176, 150, 48, 2, '#FFE0A0', .35));
  });
  def(114, 'deep', 'Pelita di malam yang tenang', function (c) {
    stars(c, 60, 4, 140, .7);
    hills(c, 180, 12, '#081220');
    lantern(c, 200, 96, 18, 0);
  });

  function svg(n) {
    n = parseInt(n, 10);
    var sc = SC[n]; if (!sc) return '';
    var c = new Ctx(n, sc.sky), s = c.sky;
    var skyId = c.id();
    c.defs.push('<linearGradient id="' + skyId + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + s[0] + '"/><stop offset=".55" stop-color="' + s[1] + '"/><stop offset="1" stop-color="' + s[2] + '"/></linearGradient>');
    c.add(R(0, 0, W, H, 'url(#' + skyId + ')'));
    try { sc.fn(c); } catch (e) { return ''; }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false"><defs>' + c.defs.join('') + '</defs>' + c.out.join('') + '</svg>';
  }
  function caption(n) { var sc = SC[parseInt(n, 10)]; return sc ? sc.cap : ''; }

  root.IKQuranIlustrasi = { svg: svg, caption: caption, count: function () { return Object.keys(SC).length; } };
})(typeof window !== 'undefined' ? window : this);
