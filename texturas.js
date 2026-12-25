"use strict";
/* Materiales de la sala: se pintan una vez en un lienzo y se usan como imágenes.
   Así no hay que descargar nada y la animación no tiene que recalcularlos. */
const Pintura = (() => {
  // Azar con semilla: todo sale igual en cada visita
  let sem = 7;
  const rnd = () => { sem = (sem * 1664525 + 1013904223) >>> 0; return sem / 4294967296; };
  const entre = (a, b) => a + rnd() * (b - a);
  const T = new Float32Array(65536).map(rnd);
  const mezcla = (a, b, t) => a + (b - a) * t;
  const lim = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  const suave = (a, b, x) => { x = lim((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  // Ruido que se repite sin costuras cada px, py celdas
  function ruido(x, y, px = 256, py = 256) {
    const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
    const x0 = ((xi % px) + px) % px, x1 = (x0 + 1) % px, y0 = (((yi % py) + py) % py) << 8, y1 = ((((yi + 1) % py) + py) % py) << 8;
    return mezcla(mezcla(T[y0 + x0], T[y0 + x1], u), mezcla(T[y1 + x0], T[y1 + x1], u), v);
  }
  function nubes(x, y, oct, px = 256, py = 256) {
    let s = 0, a = .5, n = 0;
    for (let i = 0; i < oct; i++) { s += a * ruido(x, y, px, py); n += a; a /= 2; x *= 2; y *= 2; px = Math.min(256, px * 2); py = Math.min(256, py * 2); }
    return s / n;
  }
  const lienzo = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
  function pixeles(w, h, f) {
    const [c, g] = lienzo(w, h), im = g.createImageData(w, h), o = [0, 0, 0, 255];
    for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++, k += 4) {
      o[3] = 255; f(x, y, o); im.data[k] = o[0]; im.data[k + 1] = o[1]; im.data[k + 2] = o[2]; im.data[k + 3] = o[3];
    }
    g.putImageData(im, 0, 0); return c;
  }
  const url = (c, opaca) => opaca ? c.toDataURL("image/jpeg", .88) : c.toDataURL("image/webp", .9);
  const guardadas = {};
  const una = (clave, f) => guardadas[clave] || (guardadas[clave] = f());

  /* ---------- Madera, cuero, papel, pared ---------- */
  // Veta a lo largo de x. u, v entre 0 y 1; devuelve luz entre 0 y 1
  function veta(u, v) {
    const onda = nubes(u * 2, v * 5, 3, 2, 5), anillo = .5 + .5 * Math.sin(6.2832 * (v * 7 + onda * 4));
    const fibra = ruido(u * 10, v * 256, 10, 256), poro = ruido(u * 24, v * 200 + 31, 24, 200);
    return lim(.34 + anillo * .26 + (fibra - .5) * .3 + (onda - .5) * .5 - (poro > .82 ? .16 : 0));
  }
  const tono = (o, l, a, b) => { o[0] = mezcla(a[0], b[0], l); o[1] = mezcla(a[1], b[1], l); o[2] = mezcla(a[2], b[2], l); };
  const madera = () => una("madera", () => url(pixeles(512, 512, (x, y, o) => tono(o, veta(x / 512, y / 512), [48, 23, 12], [154, 94, 56])), true));

  function lienzoCuero() {
    const N = 28, P = Array.from({ length: N * N }, () => [rnd(), rnd()]);
    return pixeles(256, 256, (x, y, o) => {
      const u = x / 256 * N, v = y / 256 * N, i = Math.floor(u), j = Math.floor(v); let a = 9, b = 9;
      for (let dj = -1; dj < 2; dj++) for (let di = -1; di < 2; di++) {
        const p = P[((j + dj + N) % N) * N + (i + di + N) % N], dx = i + di + p[0] - u, dy = j + dj + p[1] - v, d = Math.sqrt(dx * dx + dy * dy);
        if (d < a) { b = a; a = d; } else if (d < b) b = d;
      }
      const borde = suave(0, .28, b - a), mancha = nubes(x / 256 * 4, y / 256 * 4, 3, 4, 4) - .5;
      const l = borde * .5 - .32 + mancha * .5;
      o[0] = o[1] = o[2] = l > 0 ? 255 : 0; o[3] = Math.min(120, Math.abs(l) * (l > 0 ? 95 : 300));
    });
  }
  const cuero = () => una("cuero", () => url(lienzoCuero()));

  const papel = () => una("papel", () => url(pixeles(384, 384, (x, y, o) => {
    const l = 1 - (nubes(x / 384 * 5, y / 384 * 5, 5, 5, 5) - .5) * .16 - (ruido(x / 1.5, y / 1.5, 256, 256) - .5) * .05;
    o[0] = 243 * l; o[1] = 230 * l; o[2] = 202 * l;
  }), true));

  const pared = () => una("pared", () => {
    const W = 240, H = 320, [c, g] = lienzo(W, H), base = pixeles(W, H, (x, y, o) => {
      const n = (nubes(x / W * 6, y / H * 8, 4, 6, 8) - .5) * 12 + (ruido(x / W * 240, y / H * 80, 240, 80) - .5) * 8;
      o[0] = 21 + n * .7; o[1] = 53 + n; o[2] = 43 + n * .9;
    });
    g.drawImage(base, 0, 0);
    // Motivo de damasco, con un filo de luz y otro de sombra para que parezca en relieve
    const medio = new Path2D("M0-92C16-70 22-52 8-34 26-52 54-46 52-22 50-6 30-2 24-14 28 4 48 10 62 0 60 26 36 38 14 26 26 44 22 66 0 84ZM0-124C8-116 10-106 0-98ZM0 92C10 100 9 112 0 122ZM70-30C80-22 80-8 70 0 62-10 62-20 70-30Z");
    const hueco = new Path2D("M0-66C8-54 9-44 0-34ZM0 34C10 44 9 58 0 68ZM30-30C40-30 42-18 34-16 28-18 26-24 30-30Z");
    const motivo = (x, y) => [[-.9, -.9, "rgba(120,176,146,.30)"], [.9, .9, "rgba(2,14,10,.55)"], [0, 0, "#1d483a"]].forEach(([dx, dy, f]) => {
      for (const s of [1, -1]) { g.save(); g.translate(x + dx, y + dy); g.scale(s, 1); g.fillStyle = f; g.fill(medio); if (f[0] === "#") { g.fillStyle = "#143629"; g.fill(hueco); } g.restore(); }
    });
    motivo(W / 2, H / 2); for (const x of [0, W]) for (const y of [0, H]) motivo(x, y);
    g.globalAlpha = .35; g.drawImage(base, 0, 0); return url(c, true);
  });

  // Tarima en perspectiva: 3000 x 860 unidades, a media resolución
  const suelo = cx => una("suelo" + cx, () => url(pixeles(1500, 430, (px, py, o) => {
    const X0 = px * 2 - 700 - cx, Y = py * 2, z = 260 / (Y + 260), X = X0 * z / 74 + 200, n = Math.floor(X), f = X - n, V = z * 3.4 + T[n & 1023] * 5;
    const tabla = T[(n * 37 + Math.floor(V) * 101) & 65535], l = veta(V * .7 + tabla, (f + tabla * 9) * .16);
    const junta = Math.min(suave(0, .03, f), suave(0, .03, 1 - f), suave(0, .006, V - Math.floor(V)));
    const luz = (.52 + tabla * .3) * (.35 + .65 * junta) * (1 - suave(120, 620, Y) * .6);
    tono(o, l, [44, 22, 12], [150, 90, 52]); o[0] *= luz; o[1] *= luz; o[2] *= luz;
  }), true));

  // Sombra difusa de un rectángulo; sobra un margen de 2b a cada lado
  const sombra = (w, h, b) => una(`sombra${w}|${h}|${b}`, () => {
    const e = .5, [c, g] = lienzo((w + 4 * b) * e, (h + 4 * b) * e);
    g.shadowColor = "#000"; g.shadowBlur = b * 1.6 * e; g.shadowOffsetX = 5000; g.fillRect(2 * b * e - 5000, 2 * b * e, w * e, h * e); return url(c);
  });

  /* ---------- Abeto ---------- */
  // Una ramita: curva con agujas a los lados. luz de 0 a 1
  function ramita(g, x, y, dx, dy, cae, luz, largo) {
    const pasos = Math.max(5, Math.hypot(dx, dy) / 1.7), punto = t => [x + dx * t, y + dy * t + cae * 4 * t * (1 - t)];
    g.lineCap = "round";
    for (let capa = 0; capa < 3; capa++) {
      const l = luz * (.42 + capa * .34) * entre(.85, 1.15), cal = suave(.5, 1.1, l);
      g.strokeStyle = `rgb(${18 + 62 * l + cal * 34},${44 + 92 * l},${34 + 48 * l - cal * 10})`; g.lineWidth = capa ? .75 : 1.2; g.beginPath();
      for (let i = 0; i <= pasos; i++) {
        const t = i / pasos, [a, b] = punto(t), [c, d] = punto(t + .05), ang = Math.atan2(d - b, c - a), r = largo * (1 - t * .45) * entre(.7, 1.1);
        for (const s of [-1, 1]) { const q = ang + s * entre(.35, 1.05); g.moveTo(a, b); g.lineTo(a + Math.cos(q) * r, b + Math.sin(q) * r); }
      }
      g.stroke();
    }
  }
  const brillito = (g, x, y, r, c) => { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, `rgba(${c},.75)`); k.addColorStop(.25, `rgba(${c},.25)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); };
  // 440 x 640 unidades; el pie del tronco queda en (220, 600)
  let lienzoAbeto;
  const abeto = () => una("abeto", () => {
    const E = 2, [c, g] = lienzo(440 * E, 640 * E); g.scale(E, E); g.translate(220, 600);
    const ancho = y => 7 + 166 * ((y + 552) / 470) ** .92;
    g.fillStyle = "#0a1d15"; g.beginPath(); g.moveTo(0, -545); g.quadraticCurveTo(66, -330, 128, -96); g.quadraticCurveTo(0, -62, -128, -96); g.quadraticCurveTo(-66, -330, 0, -545); g.fill();
    for (let y = -92; y > -548; y -= 10.5) {
      const w = ancho(y), n = Math.round(5 + w / 15), orden = Array.from({ length: n }, (_, i) => (i + entre(.1, .9)) / n * 2 - 1).sort((a, b) => Math.abs(b) - Math.abs(a));
      for (const d of orden) {
        const L = w * entre(.86, 1.08), frente = 1 - d * d, tx = d * L, ty = 8 + frente * w * .24 + entre(-5, 5), ini = .22;
        const luz = lim(.42 + frente * .2 - d * .24 + entre(-.12, .16), .12, 1), ox = tx * ini, oy = y - w * .16 + ty * ini;
        const vx = tx - ox, vy = y + ty - oy;
        for (const [t, s] of [[.25, 1], [.35, -1], [.55, 1], [.62, -1]]) {
          const a = Math.atan2(vy, vx) + s * .62, r = Math.hypot(vx, vy) * (1 - t) * .55;
          if (r > 5) ramita(g, ox + vx * t, oy + vy * t, Math.cos(a) * r, Math.sin(a) * r, 2, luz * .82, 7);
        }
        ramita(g, ox, oy, vx, vy, w * .035, luz, 8);
      }
      // Lucecitas lejanas, entre las ramas
      if (rnd() < .85) { const x = entre(-.8, .8) * w; brillito(g, x, y + 12, 11, "255,196,104"); g.fillStyle = "#ffe9bd"; g.beginPath(); g.arc(x, y + 12, 1.3, 0, 7); g.fill(); }
    }
    ramita(g, 0, -530, 0, -34, 0, .8, 7);
    lienzoAbeto = c; return url(c);
  });
  // El mismo abeto a oscuras, para encenderlo cuando vuelve la estrella
  const abetoNoche = () => una("abetoNoche", () => {
    const [c, g] = lienzo(880, 1280); g.drawImage(lienzoAbeto, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(4,14,20,.62)"; g.fillRect(0, 0, 880, 1280); return url(c);
  });
  // Guirnalda de n ondas; 40 unidades de margen
  const guirnalda = (ancho, n) => una("guirnalda" + ancho, () => {
    const E = 2, [c, g] = lienzo((ancho + 80) * E, 110 * E); g.scale(E, E); g.translate(40, 40);
    const paso = ancho / n;
    g.shadowColor = "rgba(0,0,0,.5)"; g.shadowBlur = 5; g.shadowOffsetY = 6;
    for (let x = 0; x <= ancho; x += 3.2) {
      const t = (x % paso) / paso, y = 4 + 34 * 2 * t * (1 - t);
      for (let k = 0; k < 2; k++) { const a = entre(-.5, .5) + (rnd() < .5 ? Math.PI : 0) + (rnd() < .4 ? entre(.5, 1.2) : 0); ramita(g, x, y + entre(-3, 3), Math.cos(a) * 14, Math.sin(a) * 11, 1, entre(.35, .95), 6); }
    }
    return url(c);
  });

  /* ---------- Paisaje de la ventana (270 x 340) ---------- */
  const paisaje = () => una("paisaje", () => {
    const E = 2, W = 270, H = 340, [c, g] = lienzo(W * E, H * E); g.scale(E, E);
    const cielo = g.createLinearGradient(0, 0, 0, 260); cielo.addColorStop(0, "#070f22"); cielo.addColorStop(.55, "#1d3558"); cielo.addColorStop(1, "#6d87a4"); g.fillStyle = cielo; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(255,250,235,${entre(.15, .9)})`; g.beginPath(); g.arc(entre(0, W), entre(0, 170) ** 1.02, entre(.25, .8), 0, 7); g.fill(); }
    brillito(g, 196, 72, 120, "214,226,250"); brillito(g, 196, 72, 56, "250,240,214");
    const luna = pixeles(112, 112, (x, y, o) => {
      const dx = (x - 56) / 54, dy = (y - 56) / 54, r = dx * dx + dy * dy, m = suave(.45, .66, nubes(x / 24 + 9, y / 24 + 3, 4)), l = (1 - m * .24) * (1 - r * .16) * (.9 + ruido(x / 3, y / 3) * .12);
      o[0] = 252 * l; o[1] = 243 * l; o[2] = 218 * l; o[3] = 255 * suave(1, .94, r);
    }); g.drawImage(luna, 168, 44, 56, 56);
    // Nubes finas
    g.drawImage(pixeles(270, 200, (x, y, o) => { const n = nubes(x / 90 + 4, y / 22 + 8, 5); o[0] = 170; o[1] = 188; o[2] = 214; o[3] = 105 * suave(.5, .78, n) * suave(0, 40, y) * suave(200, 130, y); }), 0, 0);
    const perfil = (base, amp, esc, fase) => x => base - amp * (nubes(x / esc + fase, fase, 5) - .5) * 2;
    const loma = (f, a, b) => { const k = g.createLinearGradient(0, 200, 0, 340); k.addColorStop(0, a); k.addColorStop(1, b); g.fillStyle = k; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x++) g.lineTo(x, f(x)); g.lineTo(W, H); g.fill(); };
    // Sierra nevada
    const s1 = perfil(206, 52, 62, 21); loma(s1, "#6f88a6", "#8fa6bf");
    for (let x = 0; x < W; x += .5) { const y = s1(x), l = nubes(x / 9, 3, 4), sol = s1(x + 2) < s1(x - 2) ? .4 : .85, h = 12 + l * 40, k = g.createLinearGradient(0, y, 0, y + h); k.addColorStop(0, `rgba(236,243,252,${sol})`); k.addColorStop(.35, `rgba(225,234,246,${sol * .55})`); k.addColorStop(1, "rgba(225,234,246,0)"); g.fillStyle = k; g.fillRect(x, y, .6, h); }
    const neblina = y => { const k = g.createLinearGradient(0, y - 34, 0, y + 14); k.addColorStop(0, "rgba(150,172,200,0)"); k.addColorStop(1, "rgba(158,180,206,.6)"); g.fillStyle = k; g.fillRect(0, y - 34, W, 48); };
    const pino = (x, y, h, osc) => {
      for (let i = 0; i < h * 1.5; i++) {
        const t = i / (h * 1.5), w = h * .24 * t * entre(.6, 1.1), yy = y - h + h * t;
        g.strokeStyle = `rgba(${mezcla(18, 86, osc)},${mezcla(38, 112, osc)},${mezcla(46, 138, osc)},.95)`; g.lineWidth = 1; g.beginPath(); g.moveTo(x - w, yy + w * .45); g.lineTo(x, yy); g.lineTo(x + w, yy + w * .45); g.stroke();
        if (i % 3 === 0) { g.strokeStyle = `rgba(226,236,248,${mezcla(.8, .35, osc)})`; g.lineWidth = .8; const s = rnd() < .5 ? -1 : 1; g.beginPath(); g.moveTo(x + s * w * .25, yy + w * .06); g.lineTo(x + s * w, yy + w * .36); g.stroke(); }
      }
    };
    neblina(226);
    const s2 = perfil(238, 12, 80, 5); loma(s2, "#93a9c2", "#b6c7d9"); for (let x = -4; x < W + 6; x += entre(4, 9)) pino(x, s2(x) + 4, entre(18, 36), .62);
    neblina(250);
    const s3 = x => 258 - 9 * Math.sin(x / 48 + .4) + 3 * Math.sin(x / 17); loma(s3, "#c4d2e2", "#dfe7f0");
    [[16, 60], [38, 78], [60, 52], [186, 54], [208, 80], [232, 62], [256, 88]].forEach(([x, h]) => pino(x, s3(x) + 6, h, .12));
    // Cabaña con las luces encendidas
    brillito(g, 121, 254, 60, "255,186,92");
    const pr = g.createLinearGradient(98, 0, 142, 0); pr.addColorStop(0, "#5d3b28"); pr.addColorStop(1, "#2c1a12"); g.fillStyle = pr; g.beginPath(); g.moveTo(98, 266); g.lineTo(98, 234); g.lineTo(120, 215); g.lineTo(142, 234); g.lineTo(142, 266); g.fill();
    g.strokeStyle = "rgba(15,7,3,.55)"; g.lineWidth = .7; for (let y = 226; y < 266; y += 4) { g.beginPath(); g.moveTo(98, y); g.lineTo(142, y); g.stroke(); }
    for (const x of [104, 124]) { const v = g.createRadialGradient(x + 6, 248, 0, x + 6, 248, 10); v.addColorStop(0, "#fff0b8"); v.addColorStop(1, "#f29a37"); g.fillStyle = v; g.fillRect(x, 241, 12, 12); g.strokeStyle = "#2a170d"; g.lineWidth = 1; g.strokeRect(x, 241, 12, 12); g.beginPath(); g.moveTo(x + 6, 241); g.lineTo(x + 6, 253); g.moveTo(x, 247); g.lineTo(x + 12, 247); g.stroke(); }
    const te = g.createLinearGradient(0, 206, 0, 240); te.addColorStop(0, "#fbfdff"); te.addColorStop(1, "#a9bdd4"); g.strokeStyle = te; g.lineWidth = 7; g.lineCap = g.lineJoin = "round"; g.beginPath(); g.moveTo(93, 236); g.lineTo(120, 212); g.lineTo(147, 236); g.stroke();
    g.fillStyle = "#4a3027"; g.fillRect(130, 206, 7, 14); g.fillStyle = "#eef4fa"; g.fillRect(129, 203, 9, 4);
    for (let i = 0; i < 12; i++) brillito(g, 134 + i * 2.4 + Math.sin(i) * 2, 200 - i * 6, 5 + i * 1.3, "190,200,218");
    // Nieve en primer plano, con sombras azules y reflejo cálido de la cabaña
    g.drawImage(pixeles(270, 90, (x, y, o) => {
      const top = 26 - 8 * Math.sin(x / 60 + 2.2) - 4 * Math.sin(x / 23), d = y - top, n = nubes(x / 44, y / 12 + 40, 5), l = .9 + (n - .5) * .24 + suave(9, 0, d) * .1 - d * .0014;
      const cal = Math.exp(-(((x - 121) / 42) ** 2) - ((y - 14) / 22) ** 2) * .6;
      o[0] = Math.min(255, 214 * l + 80 * cal); o[1] = Math.min(255, 226 * l + 34 * cal); o[2] = Math.min(255, 246 * l - 20 * cal); o[3] = 255 * suave(-.8, .8, d);
    }), 0, 250);
    return url(c, true);
  });

  /* ---------- Cortinas de terciopelo (340 x 391) ---------- */
  const cortinas = () => una("cortinas", () => url(pixeles(680, 782, (px, py, o) => {
    let x = px / 2; const y = py / 2; if (x > 170) x = 340 - x;
    const t = Math.min(1, y / 372), der = (1 - t) ** 2 * 112 + 2 * t * (1 - t) * 104 + t * t * 22, u = (x - 6) / (der - 6), bajo = 372 + 3 * Math.sin(u * 30);
    if (x < 5 || u > 1.02 || y > bajo) { o[3] = 0; return; }
    const f = u * 5.4 + .22 * Math.sin(y / 46 + u * 4) + (nubes(u * 3 + 2, y / 150, 2) - .5) * .7, s = .5 + .5 * Math.sin(f * 6.2832);
    const l = .16 + .62 * s ** 1.7 + .16 * suave(.86, 1, s) + (ruido(px / 1.4, py / 3) - .5) * .06 - suave(26, 0, y) * .16 - suave(.95, 1.02, u) * .2;
    o[0] = 14 + 172 * l; o[1] = 3 + 36 * l * l * 1.5; o[2] = 9 + 48 * l; o[3] = 255 * suave(1.02, 1, u) * suave(5, 6, x);
  })));

  // Cielo del viaje y hoja impresa, como lienzos para Three.js
  const nebulosa = () => pixeles(512, 512, (x, y, o) => {
    const dx = x / 256 - 1, dy = y / 256 - 1, q = nubes(x / 128, y / 128, 4), n = nubes(x / 90 + q * 2.4, y / 90 + q * 2.4 + 7, 6), m = nubes(x / 140 + 30, y / 140 + q * 2, 4);
    const k = suave(.42, .82, n) * suave(1, .15, dx * dx + dy * dy); o[0] = mezcla(110, 255, m); o[1] = mezcla(52, 128, m * m); o[2] = mezcla(210, 120, m); o[3] = 200 * k;
  });
  const impresa = () => {
    const [c, g] = lienzo(128, 176); g.fillStyle = "#f1e4c6"; g.fillRect(0, 0, 128, 176); g.fillStyle = "rgba(50,32,24,.62)";
    g.fillRect(42, 16, 44, 5); for (let y = 32; y < 158; y += 6.5) g.fillRect(16, y, rnd() < .16 ? entre(30, 70) : 96, 2);
    return c;
  };
  return { madera, cuero, papel, pared, suelo, sombra, abeto, abetoNoche, guirnalda, paisaje, cortinas, nebulosa, impresa, lienzoCuero };
})();
