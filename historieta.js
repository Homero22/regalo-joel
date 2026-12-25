"use strict";
/* «El misterio de la estrella»: las viñetas se dibujan aquí y los diálogos están en contenido.js.
   Cada página mide 400 x 560. */
const Historieta = (() => {
  const H = CONTENIDO.historieta, D = H.dialogos, NEGRO = "#17100d", MARCA = "<!--texto-->";
  const partir = (t, n) => t.split(" ").reduce((a, p) => { const u = a.at(-1); if (u && (u + " " + p).length <= n) a[a.length - 1] = u + " " + p; else a.push(p); return a; }, []);
  const ancho = (l, fs) => Math.max(...l.map(t => t.length)) * fs * .46;
  const lineas = (l, x, y, fs, mas = "") => l.map((t, i) => `<text x="${x}" y="${y + i * fs * 1.08}" text-anchor="middle" font-size="${fs}" ${mas}>${esc(t)}</text>`).join("");
  // Bocadillo centrado en x, con el borde superior en y, y el rabillo hacia (rx, ry)
  function globo(t, x, y, rx, ry, n = 18, oscuro = false) {
    if (!t) return "";
    const fs = 16.5, l = partir(t, n), w = ancho(l, fs) + 26, h = l.length * fs * 1.08 + 15, cy = y + h / 2, a = Math.atan2(ry - cy, rx - x), nx = -Math.sin(a) * 9, ny = Math.cos(a) * 9;
    const cola = `M${x + nx} ${cy + ny}L${rx} ${ry}L${x - nx} ${cy - ny}Z`, f = oscuro ? "#20242f" : "#fffdf6";
    return `${MARCA}<path d="${cola}" fill="${f}" stroke="${NEGRO}" stroke-width="4" stroke-linejoin="round"/><rect x="${x - w / 2}" y="${y}" width="${w}" height="${h}" rx="${Math.min(20, h / 2)}" fill="${f}" stroke="${NEGRO}" stroke-width="2.4"/><path d="${cola}" fill="${f}"/>${lineas(l, x, y + 20, fs, `fill="${oscuro ? "#fff" : NEGRO}"`)}`;
  }
  const cartela = (t, x, y, n = 30) => { if (!t) return ""; const l = partir(t, n), w = ancho(l, 15) + 20; return `${MARCA}<rect x="${x}" y="${y}" width="${w}" height="${l.length * 16.5 + 10}" fill="#ffe39a" stroke="${NEGRO}" stroke-width="2.2"/>${lineas(l, x + w / 2, y + 18, 15, `fill="${NEGRO}"`)}`; };
  const ruido = (t, x, y, fs, giro, c = "#ffd23e") => `<text transform="translate(${x} ${y}) rotate(${giro})" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="${fs}" fill="${c}" stroke="${NEGRO}" stroke-width="${fs * .13}" stroke-linejoin="round" paint-order="stroke">${esc(t)}</text>`;
  // La trama de puntos cubre el dibujo, pero no los textos (que empiezan en la primera marca)
  const vineta = (x, y, w, h, dentro) => { const i = dentro.indexOf(MARCA), c = i < 0 ? dentro.length : i; return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${dentro.slice(0, c)}<rect width="${w}" height="${h}" fill="url(#trama)" opacity=".16"/>${dentro.slice(c)}</svg><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${NEGRO}" stroke-width="4"/>`; };

  /* ---------- Decorados ---------- */
  const sala = (w, h, suelo) => `<rect width="${w}" height="${suelo}" fill="url(#pared)"/><rect y="${suelo}" width="${w}" height="${h - suelo}" fill="url(#madera)"/><rect y="${suelo}" width="${w}" height="${h - suelo}" fill="#1d0d06" opacity=".5"/><rect y="${suelo - 10}" width="${w}" height="10" fill="url(#madera)"/><path d="M0 ${suelo}H${w}M0 ${suelo - 10}H${w}" stroke="${NEGRO}" stroke-width="1.6"/>`;
  const noche = (w, h, o = .5) => `<rect width="${w}" height="${h}" fill="#070b24" opacity="${o}"/>`;
  const foco = (x, y, r, c = "calor", o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#${c})" opacity="${o}"/>`;
  const arbolito = (x, pie, e) => `<g transform="translate(${x} ${pie}) scale(${e})"><path d="M-17-90H17V-40H-17Z" fill="#4a2a1a"/><path d="M-50-46H50L38 0H-38Z" fill="#7b1f2d" stroke="${NEGRO}" stroke-width="4"/><path d="M-54-52H54V-38H-54Z" fill="url(#oro)" stroke="${NEGRO}" stroke-width="3"/>${img(Pintura.abeto(), -220, -600, 440, 640)}</g>`;
  const tonos = ["#7b1f2d", "#2a5645", "#96662a", "#273d57", "#7f4230", "#45273f", "#3f5634"];
  const balda = (x, y, w, h, s) => {
    let r = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#160a06"/>`, k = x + 3, i = s;
    while (k < x + w - 8) { const a = 15 + azar(i) * 13, b = h * (.68 + azar(i + 40) * .24), q = `x="${k}" y="${y + h - 8 - b}" width="${a}" height="${b}"`; r += `<rect ${q} fill="${tonos[i % 7]}"/><rect ${q} fill="url(#lomoLuz)" stroke="${NEGRO}"/><path d="M${k} ${y + h - b}h${a}M${k} ${y + h - 18}h${a}" stroke="#d9a441" stroke-width="2"/>`; k += a + 1; i++; }
    return r + `<rect x="${x}" y="${y + h - 8}" width="${w}" height="8" fill="url(#madera)" stroke="${NEGRO}" stroke-width="1.4"/>`;
  };
  const polvo = (n, f, e = 1) => Array.from({ length: n }, (_, i) => { const [x, y] = f(i / n, azar(i + 5), azar(i + 77)); return `<circle cx="${x}" cy="${y}" r="${(1 + azar(i) * 2.4) * e}" fill="${i % 3 ? "#ffd766" : "#fff6cf"}"/>`; }).join("");
  const estrella = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})">${ESTRELLA.map((p, i) => `<path d="M0 0L${p}L${ESTRELLA[(i + 1) % 10]}Z" fill="${i % 2 ? "#d8952c" : "#ffe9a6"}"/>`).join("")}<path d="M${ESTRELLA.join("L")}Z" fill="none" stroke="${NEGRO}" stroke-width="1.6" stroke-linejoin="round"/></g>`;

  /* ---------- Personajes ---------- */
  const figura = (arte, x, y, e, giro = 0, mas = "") => `<g transform="translate(${x} ${y}) rotate(${giro}) scale(${e < 0 ? e : e} ${Math.abs(e)})">${arte}${mas}</g>`;
  const SOMBRERO = `<path d="M-25-85Q0-78 25-85 24-91 14-91L11-104Q0-109-11-104L-14-91Q-24-91-25-85Z" fill="#7a5a38" stroke="${NEGRO}" stroke-width="1.8" stroke-linejoin="round"/><path d="M-13.500-94Q0-90 13.500-94L12.500-99Q0-95-12.500-99Z" fill="#7b1f2d"/>`;
  const brazo = (c, d, mx, my) => `<path d="${d}" stroke="${NEGRO}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="5" fill="#e0bda6" stroke="${NEGRO}" stroke-width="1.4"/>`;
  const lupa = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})"><path d="M7 9L18 24" stroke="${NEGRO}" stroke-width="7" stroke-linecap="round"/><path d="M8 10L17 23" stroke="#7a4a24" stroke-width="4" stroke-linecap="round"/><circle r="12" fill="#cfeaf5" fill-opacity=".45" stroke="${NEGRO}" stroke-width="5"/><circle r="12" fill="none" stroke="#e2b04a" stroke-width="2.6"/><path d="M-7-3Q-5-8 0-8" stroke="#fff" stroke-width="2" fill="none"/></g>`;
  const joelD = (x, y, e, giro, mas = "") => figura(JOEL, x, y, e, giro, SOMBRERO + mas);
  const joelLupa = (x, y, e, giro) => joelD(x, y, e, giro, brazo("#a5302b", "M20-32Q34-28 38-42", 38, -44) + lupa(36, -66));
  const andreA = (x, y, e, giro, mas = "") => figura(ANDRE, x, y, e, giro, mas);
  const ojos = (x, y, e, c = "#fff") => `<g transform="translate(${x} ${y}) scale(${e})"><ellipse cx="-9" rx="6.5" ry="8" fill="${c}"/><ellipse cx="9" rx="6.5" ry="8" fill="${c}"/><circle cx="-8" cy="1" r="3" fill="#000"/><circle cx="10" cy="1" r="3" fill="#000"/></g>`;

  const paginas = [
    // Portada
    () => `<rect width="400" height="560" fill="#101a3d"/>${img(Pintura.paisaje(), -40, 0, 480, 604)}${noche(400, 560, .42)}${foco(200, 330, 260, "calida", .5)}
      ${arbolito(200, 500, .56)}<text x="200" y="196" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="58" fill="#fff" stroke="${NEGRO}" stroke-width="8" paint-order="stroke">?</text>
      <path d="M0 482Q200 462 400 482V560H0Z" fill="#e8eff8"/><path d="M0 482Q200 462 400 482" stroke="${NEGRO}" stroke-width="3" fill="none"/>
      ${joelLupa(98, 520, 1.45, -3)}${andreA(306, 520, 1.45, 3)}
      <rect width="400" height="142" fill="#7b1f2d"/><path d="M0 142H400" stroke="#ffd23e" stroke-width="5"/>${partir(H.titulo, 14).slice(0, 2).map((t, i) => ruido(t, 200, 60 + i * 52, 50, -2)).join("")}
      <rect x="112" y="528" width="176" height="24" fill="#ffe39a" stroke="${NEGRO}" stroke-width="2"/>${lineas([H.autores], 200, 545, 15, `fill="${NEGRO}"`)}<rect x="2" y="2" width="396" height="556" fill="none" stroke="${NEGRO}" stroke-width="4"/>`,
    // 1. Falta la estrella
    () => vineta(12, 12, 376, 236, `${sala(376, 236, 178)}${arbolito(188, 212, .37)}${noche(376, 236, .22)}${foco(188, 5, 60, "blanca", .5)}${ruido("?", 188, 30, 34, 0, "#fff")}${figura(JOEL, 74, 218, .92)}${andreA(306, 218, .92)}${cartela(D[0], 8, 8, 14)}${globo(D[1], 304, 44, 304, 116, 14)}`)
      + vineta(12, 256, 158, 292, `<rect width="158" height="292" fill="#c33b2f"/><g stroke="#e8674f" stroke-width="7">${Array.from({ length: 16 }, (_, i) => `<path d="M79 190L${79 + Math.cos(i * .3927) * 300} ${190 + Math.sin(i * .3927) * 300}"/>`).join("")}</g>${figura(JOEL, 79, 352, 2.3)}${globo(D[2], 79, 12, 82, 98, 15)}`)
      + vineta(178, 256, 210, 292, `${sala(210, 292, 226)}${foco(66, 170, 150, "calida", .5)}${joelLupa(62, 272, 1.25)}${andreA(158, 272, 1.15, 5)}${globo(D[3], 86, 10, 62, 128, 18)}${globo(D[4], 150, 88, 158, 140, 13)}`),
    // 2. Polvo dorado y ojos en la oscuridad
    () => vineta(12, 12, 222, 236, `<rect width="222" height="236" fill="url(#madera)"/>${noche(222, 236, .35)}${foco(112, 150, 130, "calor", .8)}${polvo(90, (t, a, b) => [20 + t * 190 + a * 14, 196 - Math.sin(t * 2.6) * 70 + b * 26])}<g transform="translate(128 142) scale(3.1)">${`<circle r="12" fill="#ffe39a" opacity=".35"/>`}${polvo(16, (t, a, b) => [(a - .5) * 14, (b - .5) * 14], .35)}</g>${lupa(128, 142, 3.1)}${cartela(D[5], 8, 8, 24)}`)
      + vineta(242, 12, 146, 236, `<rect width="146" height="236" fill="#1e2b52"/>${foco(73, 190, 130, "calida", .7)}${joelD(73, 330, 2.05, 0)}${globo(D[6], 73, 10, 76, 100, 13)}`)
      + vineta(12, 256, 376, 292, `${balda(0, 0, 376, 96, 1)}${balda(0, 96, 376, 100, 21)}<rect y="196" width="376" height="96" fill="url(#madera)"/>${noche(376, 292, .68)}${foco(300, 142, 90, "calida", .5)}<rect x="262" y="104" width="76" height="82" fill="#05060d"/>${ojos(300, 142, 1.35, "#ffe46b")}${joelLupa(70, 280, 1.1)}${andreA(158, 280, 1.1, -5)}${ruido(D[7], 292, 74, 46, -8)}${globo(D[8], 66, 92, 76, 150, 14)}${globo(D[9], 184, 106, 164, 162, 13)}`),
    // 3. Era una mariposa, y trae una nota
    () => vineta(12, 12, 376, 214, `<rect width="376" height="214" fill="#234f45"/><g stroke="#2f6658" stroke-width="9">${Array.from({ length: 20 }, (_, i) => `<path d="M188 96L${188 + Math.cos(i * .314) * 420} ${96 + Math.sin(i * .314) * 420}"/>`).join("")}</g>${foco(188, 96, 130, "calor", .9)}<g transform="translate(188 98) scale(2)">${mariposa()}</g>${joelD(58, 236, 1.3, -4)}${andreA(320, 236, 1.3, 4)}${globo(D[10], 88, 10, 62, 76, 16)}${globo(D[11], 304, 10, 312, 84, 14)}`)
      + vineta(12, 234, 184, 314, `<rect width="184" height="314" fill="#4a2a55"/>${foco(92, 150, 150, "calida", .6)}<g transform="rotate(-5 92 150)"><path d="M22 62L160 58 166 118 158 150 166 236 96 230 30 240 20 180 28 130Z" fill="#f1e2bd" stroke="${NEGRO}" stroke-width="3"/>${lineas(partir(D[12], 14), 94, 104, 20, `fill="#5a1a22" font-style="italic"`)}<g transform="translate(94 212) scale(.42)">${mariposa()}</g></g>${cartela(D[13], 8, 8, 22)}${brazo("#a5302b", "M-10 330Q30 300 48 250", 48, 246)}${brazo("#1c1c22", "M196 330Q160 300 146 252", 146, 246)}`)
      + vineta(204, 234, 184, 314, `${sala(184, 314, 262)}<rect x="22" y="70" width="140" height="150" fill="url(#maderaV)" stroke="${NEGRO}" stroke-width="3"/>${img(Pintura.paisaje(), 31, 79, 122, 132)}<path d="M92 79V211M31 145H153" stroke="#5b3521" stroke-width="6"/>${noche(184, 314, .15)}${joelLupa(56, 306, 1.1)}${andreA(132, 306, 1.05)}${globo(D[14], 92, 40, 60, 182, 21)}`),
    // 4. Se apaga la luz
    () => vineta(12, 12, 376, 150, `<rect width="376" height="150" fill="#04050c"/>${ruido(D[15], 188, 66, 62, -4)}${ojos(96, 112, 1.2)}${ojos(280, 112, 1.2)}<circle cx="107" cy="112" r="26" fill="url(#roja)"/>${globo(D[16], 188, 94, 256, 112, 14)}`)
      + vineta(12, 170, 376, 210, `${balda(0, 0, 376, 100, 50)}${balda(0, 100, 376, 110, 70)}${noche(376, 210, .74)}${foco(272, 146, 150, "calor", 1)}<g transform="rotate(4 272 160)"><rect x="252" y="112" width="40" height="88" rx="2" fill="#b98a2f" stroke="${NEGRO}" stroke-width="2.4"/><rect x="252" y="112" width="40" height="88" fill="url(#lomoLuz)"/><path d="M252 122h40M252 190h40" stroke="#7b1f2d" stroke-width="4"/><path d="M292 116V196" stroke="#fffbe0" stroke-width="4"/></g><g stroke="#ffeaa0" stroke-width="3" stroke-linecap="round">${Array.from({ length: 10 }, (_, i) => { const a = i * .628, c = Math.cos(a), s = Math.sin(a); return `<path d="M${272 + c * 60} ${152 + s * 62}L${272 + c * 78} ${152 + s * 80}"/>`; }).join("")}</g>${joelD(54, 224, 1.02)}${andreA(136, 224, 1.02, 6)}${globo(D[17], 128, 12, 134, 114, 19)}`)
      + vineta(12, 388, 376, 160, `<rect width="376" height="160" fill="#7b1f2d"/>${foco(188, 190, 230, "calor", 1)}${joelD(96, 226, 1.45, 8)}${andreA(282, 226, 1.45, -8)}<path d="M140 160L148 128 188 134 228 128 236 160Z" fill="#c9943a" stroke="${NEGRO}" stroke-width="3"/>${globo(D[18], 62, 8, 82, 72, 12)}${globo(D[19], 306, 8, 290, 72, 12)}`),
    // 5. La estrella
    () => vineta(12, 12, 376, 536, `<rect width="376" height="536" fill="#16204d"/><g fill="#ffd766" opacity=".2" class="rayos">${Array.from({ length: 14 }, (_, i) => { const a = i * .4488, p = q => `${188 + Math.cos(q) * 620} ${262 + Math.sin(q) * 620}`; return `<path d="M188 262L${p(a)}L${p(a + .2)}Z"/>`; }).join("")}</g>${foco(188, 262, 300, "calor", 1)}${polvo(70, (t, a, b) => [a * 376, 90 + b * 330])}
      <path d="M40 440Q120 372 188 412 256 372 336 440L346 500Q256 446 188 478 120 446 30 500Z" fill="#7b1f2d" stroke="${NEGRO}" stroke-width="3"/><path d="M48 432Q122 366 188 406V466Q120 436 40 486Z" fill="#f6e9c8" stroke="${NEGRO}" stroke-width="2.4"/><path d="M328 432Q254 366 188 406V466Q256 436 336 486Z" fill="#f1e0b8" stroke="${NEGRO}" stroke-width="2.4"/><g stroke="#b59c6c" stroke-width="2" fill="none">${[0, 1, 2].map(i => `<path d="M66 ${440 + i * 11}Q124 ${396 + i * 11} 174 ${418 + i * 11}M310 ${440 + i * 11}Q252 ${396 + i * 11} 202 ${418 + i * 11}"/>`).join("")}</g>
      ${joelD(60, 540, 1.5, 6)}${andreA(318, 540, 1.5, -6)}${cartela(D[20], 10, 10, 44)}${globo(D[21], 82, 316, 66, 374, 15)}${globo(D[22], 297, 262, 314, 386, 16)}
      <g class="la-estrella" data-estrella role="button" tabindex="0" aria-label="${esc(H.toca)}"><circle cx="188" cy="262" r="86" fill="transparent"/>${foco(188, 262, 120, "calida", 1)}${estrella(188, 262, 2)}<g class="toca">${lineas([estado.estrella ? "" : H.toca], 188, 164, 21, `fill="#fff" stroke="${NEGRO}" stroke-width="4" paint-order="stroke"`)}</g></g>`)
  ];
  const lectura = [[], [0, 1, 2, 3, 4], [5, 6, 7, 8, 9], [10, 11, 12, 13, 14], [15, 16, 17, 18, 19], [20, 21, 22]];
  const pagina = i => `<section class="hoja"><svg viewBox="0 0 400 560" role="${i === 5 ? "group" : "img"}" aria-label="${esc(i ? lectura[i].map(k => D[k]).join(" ") : H.titulo + ". " + H.autores)}" font-family="'Patrick Hand','Comic Sans MS',sans-serif"><rect width="400" height="560" fill="#fbf4e2"/>${paginas[i]()}</svg></section>`;

  /* ---------- La estrella vuelve al árbol ---------- */
  const espera = ms => new Promise(r => setTimeout(r, ms));
  async function devolver(g) {
    if (estado.estrella) { $("#libro").close(); return; }
    const o = g.querySelector("g[transform]").getBoundingClientRect();
    estado.estrella = true; guardar(); $("#libro").close(); callar();
    const punta = $("#punta"), arbolG = $("#arbol"), f = punta.getBoundingClientRect(), de = [o.left + o.width / 2, o.top + o.height / 2], a = [f.left + f.width / 2, f.top + f.height / 2];
    const llegar = () => { punta.innerHTML = PUNTA; arbolG.classList.remove("apagado"); };
    if (quieto) { llegar(); nota(H.fin, H.titulo, $("[data-a=taza]")); return; }
    const s = document.createElementNS("http://www.w3.org/2000/svg", "svg"), chispa = (x, y, c, t, dx, dy, d) => {
      const e = document.createElement("i"); e.className = "chispa"; e.style.setProperty("--c", c); document.body.append(e);
      e.animate([{ transform: `translate(${x}px,${y}px) scale(${t})`, opacity: 1 }, { transform: `translate(${x + dx}px,${y + dy}px) scale(0)`, opacity: 0 }], { duration: d, easing: "cubic-bezier(.2,.7,.5,1)", fill: "both" }).onfinish = () => e.remove();
    };
    s.setAttribute("viewBox", "-60 -60 120 120"); s.setAttribute("class", "volando"); s.setAttribute("aria-hidden", "true"); s.innerHTML = `${foco(0, 0, 60, "calida")}${estrella(0, 0, 1)}`; document.body.append(s);
    // Sube en curva y va dejando un rastro
    const T = 2600, t0 = performance.now(), alto = Math.min(de[1], a[1]) - innerHeight * .12, m = [(de[0] + a[0]) / 2 - innerWidth * .12, Math.max(-20, alto)], fin = Math.max(.35, f.width / 62);
    let ultima = 0;
    await new Promise(r => { const paso = t => {
      const u = Math.min(1, (t - t0) / T), k = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, q = 1 - k;
      const x = q * q * de[0] + 2 * q * k * m[0] + k * k * a[0], y = q * q * de[1] + 2 * q * k * m[1] + k * k * a[1], e = (o.width / 62) * q + fin * k;
      s.style.transform = `translate(${x - 60}px,${y - 60}px) rotate(${k * 720}deg) scale(${e})`;
      if (t - ultima > 28) { ultima = t; chispa(x, y, k * 7 % 2 > 1 ? "#fff3c2" : "#ffc94d", .5 + Math.random(), (Math.random() - .5) * 60, 30 + Math.random() * 70, 900 + Math.random() * 700); }
      u < 1 ? requestAnimationFrame(paso) : r();
    }; requestAnimationFrame(paso); });
    s.remove(); llegar(); campana();
    const luz = $("#resplandor"); luz.animate([{ opacity: 0, transform: "scale(.1)" }, { opacity: 1, transform: "scale(1.25)", offset: .35 }, { opacity: .9, transform: "scale(1)" }], { duration: 2600, easing: "ease-out" });
    for (let i = 0; i < 34; i++) { const g2 = i / 34 * 6.283; chispa(a[0], a[1], i % 2 ? "#ffd766" : "#fff", 1.4, Math.cos(g2) * (90 + Math.random() * 90), Math.sin(g2) * (90 + Math.random() * 90), 1300); }
    // Polvo de estrella cayendo en espiral por las ramas
    const r = arbolG.querySelector("image").getBoundingClientRect();
    for (let i = 0; i < 70; i++) { await espera(26); const k = i / 70, w = r.width * .4 * k; chispa(r.left + r.width / 2 + Math.sin(i * .55) * w, r.top + r.height * (.08 + k * .78), ["#ffd766", "#fff", "#ff8a6b"][i % 3], 1.3, (Math.random() - .5) * 30, 40, 1500); if (i % 23 === 0) campana(); }
    nota(H.fin, H.titulo, $("[data-a=taza]"));
  }
  $("#tomo").addEventListener("click", e => { const g = e.target.closest("[data-estrella]"); if (g) devolver(g); });
  $("#tomo").addEventListener("keydown", e => { const g = e.target.closest("[data-estrella]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); devolver(g); } });
  return { pagina, total: paginas.length };
})();
