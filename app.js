"use strict";
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const quieto = matchMedia("(prefers-reduced-motion:reduce)").matches;
const C = CONTENIDO;
const TOTAL = 5;

/* ---------- Estado ---------- */
const guardado = (() => { try { return JSON.parse(localStorage.getItem("biblioteca")) || {}; } catch { return {}; } })();
const estado = {
  halladas: new Set(guardado.halladas || []),
  deseos: guardado.deseos || [],
  posadas: !!guardado.posadas,
  leida: !!guardado.leida,
  viajado: !!guardado.viajado,
  estrella: !!guardado.estrella,
  vela: false
};
const guardar = () => { try {
  localStorage.setItem("biblioteca", JSON.stringify({ halladas: [...estado.halladas], deseos: estado.deseos, posadas: estado.posadas, leida: estado.leida, viajado: estado.viajado, estrella: estado.estrella }));
} catch { /* sin almacenamiento, la visita funciona igual */ } };

/* ---------- Dibujo ---------- */
// Azar con semilla: la estantería es siempre la misma
const azar = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const ALA = "M0 4C10-26 34-30 36-14 37-2 18 4 0 4M0 3C16 4 28 12 22 24 16 32 4 20 0 8";
const mariposa = (color = "#e0a83f", borde = "#6b420d") => `
  <g class="ala">${["", ` transform="scale(-1 1)"`].map(m => `<g${m}><path d="${ALA}" fill="${color}"/><path d="${ALA}" fill="url(#alaLuz)" stroke="${borde}" stroke-width="2"/>
  <path d="M2 1Q14-14 31-18M2 2Q16-8 34-10M3 3Q18-3 28-3M2 4Q14 8 21 14M2 5Q9 13 15 22" stroke="${borde}" stroke-width=".9" opacity=".7" fill="none"/>
  <g fill="#fff4d2" opacity=".85"><circle cx="30" cy="-17" r="1.7"/><circle cx="33" cy="-12" r="1.3"/><circle cx="24" cy="-19" r="1.3"/><circle cx="21" cy="19" r="1.3"/><circle cx="17" cy="23" r="1.1"/></g></g>`).join("")}</g>
  <ellipse cy="4" rx="2.3" ry="13" fill="#2b1912"/><ellipse cx="-.7" cy="1" rx=".7" ry="8" fill="#8a6244"/><path d="M0-8Q-2-16-8-20M0-8Q2-16 8-20" stroke="#2b1912" stroke-width="1.3" stroke-linecap="round" fill="none"/>`;
const boton = (a, id, texto, dentro, clase = "") =>
  `<g data-a="${a}" data-id="${id}" class="${clase}" role="button" tabindex="0" aria-label="${esc(texto)}">${dentro}</g>`;
const img = (src, x, y, w, h, mas = "") => `<image href="${src}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" pointer-events="none" ${mas}/>`;
// Sombra difusa de un objeto rectangular, y sombra de contacto de uno apoyado
const sombra = (x, y, w, h, b, o = .6) => img(Pintura.sombra(w, h, b), x - 2 * b, y - 2 * b, w + 4 * b, h + 4 * b, `opacity="${o}"`);
const apoyo = (x, y, rx, ry = 7, o = .75) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="url(#contacto)" opacity="${o}" pointer-events="none"/>`;
const TONOS = [["#ffc45e", "calida"], ["#ff5a48", "roja"], ["#fff0cc", "blanca"]];
const bombilla = (x, y, i, paso) => { const [c, id] = TONOS[i % 3]; return `<g class="bombilla" style="animation-delay:-${i * paso}s" pointer-events="none"><circle cx="${x}" cy="${y}" r="30" fill="url(#${id})"/><ellipse cx="${x}" cy="${y}" rx="4" ry="5.2" fill="${c}"/><circle cx="${x - 1}" cy="${y - 1.5}" r="1.7" fill="#fff"/></g>`; };

const album = () => C.album.filter(p => !p.futuro || estado.viajado);
const cuadro = () => boton("album", "", "Abrir el álbum de fotos", `${sombra(4, 12, 224, 140, 12, .75)}
  <rect class="foco" width="224" height="140" rx="2" fill="url(#oro)"/><path d="M0 0H224L213 11H11Z" fill="#fff" opacity=".28"/><path d="M0 140H224L213 129H11Z" fill="#000" opacity=".38"/><path d="M224 0V140L213 129V11Z" fill="#000" opacity=".2"/>
  <rect x="4.5" y="4.5" width="215" height="131" fill="none" stroke="#6d4512" stroke-width="1" opacity=".8"/><rect x="10" y="10" width="204" height="120" fill="#1a0e07"/>
  <image href="${esc(album().at(-1).foto)}" x="12" y="12" width="200" height="116" preserveAspectRatio="xMidYMid slice"/><rect x="12" y="12" width="200" height="116" fill="url(#hueco)"/><path d="M12 12H92L42 128H12Z" fill="#fff" opacity=".06"/>`);
// Joel y Andrea en miniatura, como dos figuras de porcelana bajo el árbol
const CUERPO_J = "M-23 0Q-28-42 0-44 28-42 23 0Z", MASCARA = "M-20-78H20V-60Q12-44 0-44-12-44-20-60Z", VELO = "M-27-36Q-24-92 0-92 24-92 27-36L17-40 9-34 0-39-9-34-17-40Z";
const JOEL = `<path class="foco" d="${CUERPO_J}" fill="#a5302b"/><path d="M-25-20H25V-11H-25Z" fill="#17171c"/><path d="M0-43V0" stroke="#4d0f19" stroke-width="1.6"/><path d="M-13-41Q-17-20-15 0M13-41Q17-20 15 0" stroke="#5c1420" stroke-width="1.2" fill="none" opacity=".7"/><path d="${CUERPO_J}" fill="url(#volumen)"/>
  <path d="M-25-58Q-34-88-10-88L-4-96 2-88Q32-90 25-56L16-48H-16Z" fill="#1d1518"/><path d="M-22-62Q-28-80-12-85M20-62Q26-80 10-85" stroke="#5b4148" stroke-width="1.5" fill="none"/><path d="M-27-72L-14-84-18-66ZM20-86L28-66 18-70Z" fill="#c3272b"/>
  <path d="M-17-80L-22-112-5-84ZM5-84L16-116 18-78Z" fill="#fbf4ea" stroke="url(#oro)" stroke-width="4" stroke-linejoin="round"/>
  <path d="${MASCARA}" fill="#e0bda6"/><path d="M-21-78H21V-62Q10-53 0-54-10-53-21-62Z" fill="#fbf7ee"/><path d="${MASCARA}" fill="url(#volumen)"/><path d="M-21-80H21L12-71H-12Z" fill="url(#oro)"/>
  <circle cx="-9" cy="-65" r="4.5" fill="#1a1a1f"/><circle cx="-9" cy="-65" r="1.8" fill="#ff3b30"/><circle cx="10" cy="-65" r="16" fill="url(#roja)" opacity=".6"/><circle cx="10" cy="-65" r="5.5" fill="#ff3b30" stroke="#c4962f" stroke-width="2.5"/><circle cx="8.6" cy="-66.8" r="1.4" fill="#fff"/><path d="M-3-58H3L0-55Z" fill="#c4962f"/>`;
const joel = () => boton("personaje", "joel", "Joel, el conejo", `<g transform="translate(-112 4)"><rect x="-32" y="-112" width="64" height="112" fill="transparent"/>${apoyo(3, 0, 40, 9)}${JOEL}</g>`);
const ANDRE = `<path class="foco" d="M-24 0Q-26-38 0-40V0Z" fill="#a5302b"/><path d="M24 0Q26-38 0-40V0Z" fill="#1c1c22"/><path d="M-4-26L5-29M-4-17L5-20M-4-8L5-11" stroke="#d5d5d5" stroke-width="1.6"/><path d="M-24 0Q-26-38 0-40 26-38 24 0Z" fill="url(#volumen)"/>
  <path d="M-24-32Q0-22 24-32L20-24Q0-16-20-24Z" fill="#000" opacity=".35"/><path d="${VELO}" fill="#f4f2f6"/><path d="M-17-41Q-19-54-13-66M17-41Q19-54 13-66M-7-36Q-9-46-6-54M8-36Q10-46 6-54" stroke="#9c99b3" stroke-width="2" fill="none" stroke-linecap="round" opacity=".75"/><path d="${VELO}" fill="url(#volumen)"/>
  <ellipse cx="-9" cy="-64" rx="5.5" ry="6" fill="#0c0c0f"/><ellipse cx="10" cy="-64" rx="5.5" ry="6" fill="#0c0c0f"/><circle cx="-10.5" cy="-66.5" r="1.3" fill="#fff" opacity=".8"/><circle cx="8.5" cy="-66.5" r="1.3" fill="#fff" opacity=".8"/><path d="M-13-69L-18-73M-14-66L-20-68M14-69L19-73M15-66L21-68" stroke="#111" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M-12-50c-4-5-7 0 0 4 7-4 4-9 0-4" fill="#c3272b"/><ellipse cy="-103" rx="30" ry="14" fill="url(#calida)" opacity=".6"/><ellipse cy="-103" rx="19" ry="5" fill="none" stroke="#7d5410" stroke-width="4.4"/><ellipse cy="-103.6" rx="19" ry="5" fill="none" stroke="#ffd980" stroke-width="2.6"/>`;
const andre = () => boton("personaje", "andre", "Andrea, el fantasma", `<g transform="translate(112 4)"><rect x="-32" y="-112" width="64" height="112" fill="transparent"/>${apoyo(3, 0, 40, 9)}${ANDRE}</g>`);
const oculta = (id, x, y, s) => estado.halladas.has(id) ? "" :
  boton("mariposa", id, "Mariposa dorada", `<g transform="translate(${x} ${y}) scale(${s})"><circle r="44" fill="transparent" class="foco"/>${mariposa()}</g>`);

function ventana() {
  let nieve = "";
  for (let i = 0; i < 64; i++) {
    const d = 7 + azar(i + 3) * 9, cerca = azar(i + 9) ** 3;
    nieve += `<circle class="copo" cx="${azar(i) * 270}" cy="${quieto ? azar(i + 50) * 340 : 0}" r="${.7 + cerca * 4.2}" fill="${cerca > .45 ? "url(#copo)" : "#f4f8ff"}" fill-opacity="${cerca > .45 ? .85 : .45 + azar(i + 31) * .5}" style="animation-duration:${d}s;animation-delay:-${azar(i + 20) * d}s"/>`;
  }
  return boton("ventana", "", "Ventana nevada", `${sombra(22, 24, 296, 372, 16, .7)}
    <rect x="22" y="12" width="296" height="366" rx="3" fill="url(#maderaV)" class="foco"/><rect x="22" y="12" width="296" height="366" rx="3" fill="none" stroke="#000" stroke-opacity=".4" stroke-width="2"/>
    <svg x="35" y="25" width="270" height="340" viewBox="0 0 270 340">
      ${img(Pintura.paisaje(), 0, 0, 270, 340)}${nieve}
      <path d="M0 0H92L10 340H0ZM150 0H176L94 340H68Z" fill="#dfeaff" opacity=".05"/><rect width="270" height="340" fill="url(#hueco)"/>
      <path d="M0 340V318Q30 330 62 333T135 335V340ZM139 340V335Q190 336 222 329T270 312V340Z" fill="#eef4fb" opacity=".9"/><path d="M0 170V158Q18 166 60 167L135 168V170ZM139 170V168Q220 168 270 160V170Z" fill="#eef4fb" opacity=".8"/>
    </svg>
    <path d="M165.500 25H174.500V365H165.500Z" fill="url(#maderaV)"/><path d="M35 173.500H305V182.500H35Z" fill="url(#madera)"/><path d="M166.500 25V365M35 174.500H305" stroke="#e0a878" stroke-opacity=".4" stroke-width="1.5"/><path d="M174.500 25V365M35 182.500H305" stroke="#000" stroke-opacity=".5" stroke-width="1.5"/>
    ${img(Pintura.cortinas(), 4, 5, 340, 391, `opacity=".45" style="filter:brightness(0)"`)}${img(Pintura.cortinas(), 0, 0, 340, 391)}
    <path d="M-8 3H348" stroke="#000" stroke-opacity=".45" stroke-width="9" stroke-linecap="round"/><rect x="-12" y="-5" width="364" height="10" rx="5" fill="url(#barraOro)"/><circle cx="-14" r="9" fill="url(#bolaOro)"/><circle cx="354" r="9" fill="url(#bolaOro)"/>
    ${sombra(10, 388, 320, 10, 8, .7)}<rect x="8" y="372" width="324" height="19" rx="2" fill="url(#madera)"/><path d="M9 373.500H331" stroke="#f0bd8c" stroke-opacity=".5" stroke-width="2"/><path d="M8 382H332V391H8Z" fill="#000" opacity=".28"/>`)
    + oculta("ventana", 268, 352, .5);
}

function estanteria(ancho, filas, alto) {
  const colores = ["#7b1f2d", "#2a5645", "#96662a", "#273d57", "#7f4230", "#cdb88c", "#45273f", "#3f5634"];
  const n = C.estanteria.length, porFila = Math.ceil(n / filas), H = filas * alto + 92;
  let s = `${sombra(8, 14, ancho, H, 20, .85)}<rect width="${ancho}" height="${H}" rx="4" fill="url(#maderaV)"/><rect x="1" y="1" width="${ancho - 2}" height="${H - 2}" rx="4" fill="none" stroke="#e8b083" stroke-opacity=".3" stroke-width="2"/>
    <rect x="14" y="14" width="${ancho - 28}" height="${filas * alto}" fill="url(#maderaV)"/><rect x="14" y="14" width="${ancho - 28}" height="${filas * alto}" fill="#0d0503" opacity=".74"/>`;
  for (let f = 0; f < filas; f++) {
    const libros = C.estanteria.slice(f * porFila, (f + 1) * porFila);
    const base = 14 + (f + 1) * alto - 12, util = ancho - 28 - 104;
    const pesos = libros.map((_, i) => .82 + azar(f * 40 + i) * .4), suma = pesos.reduce((a, b) => a + b, 0);
    const adornoIzq = f % 2 === 1;
    let x = adornoIzq ? 114 : 20;
    s += `<rect x="14" y="${base}" width="${ancho - 28}" height="12" fill="url(#madera)"/><path d="M14 ${base + 1}H${ancho - 14}" stroke="#f0bd8c" stroke-opacity=".45" stroke-width="1.6"/><rect x="14" y="${base + 7}" width="${ancho - 28}" height="5" fill="#000" opacity=".35"/>
      <rect x="${x - 4}" y="${base - 7}" width="${util + 8}" height="9" fill="#000" opacity=".5"/>`;
    libros.forEach((l, i) => {
      const k = f * porFila + i, w = pesos[i] / suma * util, h = alto - 40 + azar(k + 70) * 20;
      const c = l.torcido ? "#c9943a" : colores[(k * 3 + f) % 8], claro = c === "#cdb88c" || l.torcido;
      const fs = Math.min(w * .42, 20, (h - 44) / (l.t.length * .46)), a = w - 2, y = base - h;
      const lomo = `M${x} ${base}V${y + 4}Q${x + a / 2} ${y - 3} ${x + a} ${y + 4}V${base}Z`, torcido = l.torcido && !estado.halladas.has("lomo");
      const nervio = v => `<rect x="${x}" y="${v}" width="${a}" height="4" fill="${claro ? "#7b1f2d" : "url(#barraOro)"}"/><path d="M${x} ${v + 5}h${a}" stroke="#000" stroke-opacity=".45" stroke-width="1.6"/>`;
      s += boton("lomo", k, l.t, `<rect x="${x}" y="${y}" width="${a}" height="${h}" fill="transparent"/><g class="lomo" style="transform-origin:${x + w}px ${base}px">
        <path class="foco" d="${lomo}" fill="${c}"/><path d="${lomo}" fill="url(#cuero)"/>${nervio(y + 9)}${nervio(y + 17)}${nervio(base - 14)}
        <text transform="translate(${x + a / 2} ${base - h / 2 + 5}) rotate(-90)" text-anchor="middle" dominant-baseline="central" font-size="${fs}" fill="${claro ? "#35170f" : "#f3dca6"}">${esc(l.t)}</text>
        <path d="${lomo}" fill="url(#lomoLuz)" pointer-events="none"/></g>`, torcido ? "torcido" : "");
      x += w;
    });
    const ax = adornoIzq ? 64 : ancho - 62;
    s += `<g transform="translate(${ax} ${base})">${apoyo(2, 1, 44, 6, .9)}${f ? ADORNOS[f % ADORNOS.length] : boton("reloj", "", "Reloj de arena", `<circle class="brillo-reloj" cy="-42" r="62" fill="url(#calor)" pointer-events="none"/><rect x="-32" y="-90" width="64" height="92" fill="transparent" class="foco"/><g class="arena">${ADORNOS[0]}</g>`, estado.leida ? "despierto" : "")}</g>
      <rect x="14" y="${14 + f * alto}" width="${ancho - 28}" height="46" fill="url(#techo)" pointer-events="none"/><rect x="14" y="${14 + f * alto}" width="26" height="${alto - 12}" fill="url(#ladoI)" pointer-events="none"/><rect x="${ancho - 40}" y="${14 + f * alto}" width="26" height="${alto - 12}" fill="url(#ladoD)" pointer-events="none"/>`;
  }
  // Guirnalda y cajón secreto
  let g = img(Pintura.guirnalda(ancho, 10), -40, -40, ancho + 80, 110);
  for (let i = 0; i < 10; i++) g += bombilla((i + .5) * ancho / 10, 25, i, .5);
  const y = filas * alto + 24, m = ancho / 2;
  s += boton("cajon", "", "Cajón de la estantería", `
    <rect x="${m - 152}" y="${y - 2}" width="304" height="60" fill="#0b0402"/>
    <rect class="brillo-cajon" x="${m - 140}" y="${y}" width="280" height="30" fill="#ffe9b8"/>
    <g class="cajon"><rect class="foco" x="${m - 150}" y="${y}" width="300" height="56" rx="2" fill="url(#madera)" stroke="#1d0d06" stroke-width="2"/><path d="M${m - 149} ${y + 1.5}H${m + 149}" stroke="#f0bd8c" stroke-opacity=".55" stroke-width="2"/>
    <rect x="${m - 138}" y="${y + 10}" width="276" height="36" fill="none" stroke="#1d0d06" stroke-opacity=".75" stroke-width="2"/><rect x="${m - 136.500}" y="${y + 11.500}" width="276" height="36" fill="none" stroke="#f0bd8c" stroke-opacity=".28" stroke-width="1.2"/>
    ${[[2, 31, "#000", .55], [0, 28, "url(#oro)", 1]].map(([dx, dy, c, o]) => `<g transform="translate(${m + dx} ${y + dy}) scale(.62)" fill="${c}" opacity="${o}"><path d="${ALA}"/><path d="${ALA}" transform="scale(-1 1)"/><ellipse cy="4" rx="3" ry="14"/></g>`).join("")}</g>`,
    estado.halladas.size === TOTAL ? "abierto" : "");
  return s + `<g pointer-events="none">${g}</g>`;
}
const HOJA = "M0 0C-13-16-14-40 0-60 14-40 13-16 0 0Z";
const ADORNOS = [
  `<path d="M-24-80V-4M24-80V-4" stroke="url(#barraOroV)" stroke-width="4"/><path d="M-15-6Q-13-22 0-28 13-22 15-6ZM-13-62Q0-58 13-62 10-52 0-45-10-52-13-62Z" fill="url(#arenaOro)"/><path d="M0-46V-26" stroke="#e8bd62" stroke-width="1.6"/>
   <path d="M-18-78H18Q19-54 3-42 19-30 18-6H-18Q-19-30-3-42-19-54-18-78Z" fill="url(#vidrio)" stroke="#dff1f2" stroke-opacity=".5" stroke-width="1.2"/><path d="M-12-73Q-13-58-6-50M-6-33Q-13-25-13-13" stroke="#fff" stroke-width="2.6" stroke-linecap="round" fill="none" opacity=".75"/>
   <rect x="-29" y="-86" width="58" height="9" rx="3" fill="url(#barraOro)"/><rect x="-29" y="-7" width="58" height="9" rx="3" fill="url(#barraOro)"/>`,
  `${[[-52, .95, "#2e5f3d"], [48, .98, "#356b45"], [-24, 1.05, "#3d7a4e"], [22, 1.1, "#46885a"], [0, .8, "#54996a"]].map(([r, e, c]) => `<g transform="translate(0 -36) rotate(${r}) scale(${e})"><path d="${HOJA}" fill="${c}"/><path d="${HOJA}" fill="url(#volumen)"/><path d="M0 0V-54M0-14L-7-24M0-14L7-24M0-28L-8-38M0-28L8-38" stroke="#bfe0b4" stroke-opacity=".45" fill="none"/></g>`).join("")}
   <ellipse cy="-37" rx="21" ry="4" fill="#24140c"/><path d="M-22-38Q0-32 22-38L16-1Q0 2-16-1Z" fill="#b2553b"/><path d="M-22-38Q0-32 22-38L16-1Q0 2-16-1Z" fill="url(#volumen)"/><path d="M-24-40Q0-33 24-40V-31Q0-24-24-31Z" fill="#c4664a"/><path d="M-24-40Q0-33 24-40V-31Q0-24-24-31Z" fill="url(#volumen)"/>`,
  `<path d="M-28-1L-22-14H22L28-1Q0 4-28-1Z" fill="#6d1b28"/><path d="M-28-1L-22-14H22L28-1Q0 4-28-1Z" fill="url(#volumen)"/><path d="M-23-12Q0-8 23-12" stroke="url(#oro)" stroke-width="2" fill="none"/>
   <circle cy="-42" r="33" fill="#1d3850"/><path d="M-31-32Q-8-42 8-36T32-31Q24-10 0-9-24-10-31-32Z" fill="url(#nieveBola)"/><path d="M0-66L6-55H3L10-45H6L14-34H-14L-6-45H-10L-3-55H-6Z" fill="#24573d"/><path d="M0-66L3-60-3-56ZM-7-46L4-48 9-44ZM-11-36L5-38 13-34Z" fill="#eef5fb"/>
   <g fill="#fff">${Array.from({ length: 20 }, (_, i) => { const a = i * 2.4, r = 5 + azar(i + 90) * 23; return `<circle cx="${Math.cos(a) * r}" cy="${-42 + Math.sin(a) * r}" r="${.7 + azar(i) * .8}" opacity=".85"/>`; }).join("")}</g>
   <circle cy="-42" r="33" fill="url(#bolaVidrio)" stroke="#d5ecf5" stroke-opacity=".5"/><path d="M-23-55Q-17-68-5-70" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".85"/>`,
  `<rect x="-30" y="-46" width="60" height="46" fill="#7f1f2e"/><path d="M-30-46H30V0H-30Z" fill="url(#cuero)"/><path d="M-6-46H6V0H-6Z" fill="url(#barraOroV)"/><path d="M-30-28H30V-18H-30Z" fill="url(#barraOro)"/><path d="M-30-46H30V0H-30Z" fill="url(#lomoLuz)"/><rect x="-33" y="-52" width="66" height="12" rx="1" fill="#93273a"/><rect x="-6" y="-52" width="12" height="12" fill="url(#oro)"/><path d="M-33-40H33V-37H-33Z" fill="#000" opacity=".4"/>
   ${["", ` transform="scale(-1 1)"`].map(m => `<g${m}><path d="M0-52C10-78 32-82 34-68 35-56 16-52 0-52Z" fill="url(#oro)"/><path d="M4-54C14-68 25-73 27-66 27-59 14-55 4-54Z" fill="#5d390c" opacity=".75"/></g>`).join("")}<ellipse cy="-54" rx="6" ry="5" fill="url(#bolaOro)"/>`
];

const RAMAS = [[-40, -120], [70, -150], [-95, -105], [20, -215], [-60, -225], [85, -100], [-15, -165], [55, -270], [-30, -300], [10, -375], [-25, -430], [115, -92]];
const ESTRELLA = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 12 : 31; return [Math.sin(a) * r, -Math.cos(a) * r].map(v => v.toFixed(1)); });
const PUNTA = ESTRELLA.map((p, i) => `<path d="M0 0L${p}L${ESTRELLA[(i + 1) % 10]}Z" fill="${i % 2 ? "#b9791f" : "#ffe6a0"}"/>`).join("");
// La historieta, apoyada en la maceta
const tebeo = () => boton("comic", "", CONTENIDO.historieta.titulo, `<rect x="-62" y="-92" width="124" height="112" fill="transparent"/><g transform="translate(0 7) rotate(-5)">${apoyo(0, 0, 36, 6, .9)}<rect class="foco" x="-26" y="-68" width="52" height="68" rx="1.5" fill="#fbf4e2" stroke="#17100d" stroke-width="2"/><rect x="-23" y="-65" width="46" height="62" fill="#16204d"/><rect x="-23" y="-65" width="46" height="17" fill="#a5262f"/>
  <text y="-52.500" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="12" fill="#ffd23e">MISTERIO</text><circle cy="-31" r="22" fill="url(#calida)"/><text y="-22" text-anchor="middle" font-family="Bangers,Impact,sans-serif" font-size="25" fill="#ffe08a">?</text><g transform="translate(-13 -4) scale(.17)">${JOEL}</g><g transform="translate(13 -4) scale(.17)">${ANDRE}</g><path d="M-26-68H-6L-20 0H-26Z" fill="#fff" opacity=".12"/></g>`);
function arbol() {
  let luces = "";
  [[-85, -82], [-30, -78], [40, -84], [130, -80], [-120, -78], [-70, -165], [0, -130], [40, -185], [-20, -245], [95, -205], [-90, -205], [30, -330], [-50, -345], [0, -410], [45, -365], [5, -480]]
    .forEach(([x, y], i) => luces += bombilla(x, y, i, .7));
  const maceta = "M-50-46H50L38 0Q0 7-38 0Z";
  return `<g id="arbol" class="${estado.estrella ? "" : "apagado"}"><g transform="translate(0 -330)"><circle id="resplandor" r="430" fill="url(#calor)"/></g>${apoyo(0, 2, 210, 22, .9)}<path d="M-17-90H17V-40H-17Z" fill="url(#maderaV)"/><path d="M-17-90H17V-40H-17Z" fill="url(#volumen)"/><ellipse cy="-46" rx="48" ry="6" fill="#1c0e08"/>
    <path d="${maceta}" fill="#7b1f2d"/><path d="${maceta}" fill="url(#cuero)"/><path d="${maceta}" fill="url(#volumen)"/><path d="M-54-52Q0-44 54-52V-38Q0-30-54-38Z" fill="url(#barraOro)"/><path d="M-54-52Q0-44 54-52V-38Q0-30-54-38Z" fill="url(#volumen)"/>
    ${img(Pintura.abeto(), -220, -600, 440, 640)}${img(Pintura.abetoNoche(), -220, -600, 440, 640, `class="penumbra"`)}<circle class="aura" cy="-558" r="110" fill="url(#calida)" pointer-events="none"/><g transform="translate(0 -558)" pointer-events="none"><circle r="31" fill="transparent"/><g id="punta"><circle r="31" fill="transparent"/>${estado.estrella ? PUNTA : ""}</g></g>
    <g class="luces">${luces}</g><g id="colgados">${colgados()}</g>${oculta("arbol", -72, -262, .48)}${joel()}${andre()}${tebeo()}</g>`;
}
function colgados() {
  let s = estado.deseos.map((d, i) => {
    const [x, y] = RAMAS[i % RAMAS.length];
    return boton("deseo", i, "Deseo colgado en el árbol", `<g transform="translate(${x} ${y})"><ellipse cx="3" cy="5" rx="17" ry="16" fill="#000" opacity=".35"/><path d="M0-24V-14" stroke="#e8bd62" stroke-width="1.5"/><rect x="-4" y="-19" width="8" height="6" rx="1" fill="url(#barraOro)"/><circle class="foco" r="15" fill="${["#a81f30", "#c98f2c", "#dccfb2"][i % 3]}"/><circle r="15" fill="url(#esfera)"/><ellipse cx="-5" cy="-6" rx="4.500" ry="3" transform="rotate(-38 -5 -6)" fill="#fff" opacity=".85"/><path d="M-9 8Q0 15 9 8" stroke="#ffd58c" stroke-width="1.6" fill="none" opacity=".6"/></g>`);
  }).join("");
  if (estado.posadas) [[-110, -140], [98, -240], [-52, -395], [62, -120], [38, -440]].forEach(([x, y], i) =>
    s += `<g transform="translate(${x} ${y}) rotate(${i * 23 - 45}) scale(.55)" pointer-events="none">${mariposa(["#f4e8cc", "#e7b7a5", "#a9c6d3"][i % 3], "#6f5138")}</g>`);
  return s;
}

function mesa() {
  const tapa = (id, x, color, texto, dibujo) => boton("tapa", id, texto, `<g transform="translate(${x} 0)"><rect y="-172" width="126" height="172" fill="transparent"/>${apoyo(66, 1, 80, 8, .95)}<g class="cubierta">
    <path d="M4 0V-168H127V-2Z" fill="url(#cantos)"/><path d="M120-172L129-168V0H120Z" fill="${color}"/><path d="M120-172L129-168V0H120Z" fill="#000" opacity=".45"/><path d="M120-166H126V-4H120Z" fill="url(#cantos)"/>
    <rect class="foco" y="-172" width="120" height="172" rx="2" fill="${color}"/><rect y="-172" width="120" height="172" rx="2" fill="url(#cuero)"/><rect x="8" y="-164" width="104" height="156" fill="none" stroke="#000" stroke-opacity=".5" stroke-width="3"/><rect x="8" y="-164" width="104" height="156" fill="none" stroke="url(#oro)" stroke-width="1.8"/><rect x="12" y="-160" width="96" height="148" fill="none" stroke="url(#oro)" stroke-width=".7"/>
    ${dibujo}<rect y="-172" width="120" height="172" rx="2" fill="url(#tapaLuz)" pointer-events="none"/></g></g>`);
  const lineas = (a, y, fs) => a.map((t, i) => `<text x="60" y="${y + i * (fs + 3)}" text-anchor="middle" font-size="${fs}" fill="#f6dfaa">${esc(t)}</text>`).join("");
  const nom = C.nombre ? C.nombre.split(" ") : ["Para ti"], fsn = Math.min(28, 185 / Math.max(...nom.map(p => p.length)), 50 / nom.length);
  const pano = "M-215-7H205V24L-5 74-215 24Z", pata = "M-262 20H-234L-242 190H-258ZM262 20H234L242 190H258Z", TAZA = "M-28-52Q-28-8-18-2 0 3 16-2 26-8 26-52Z";
  return `${apoyo(-250, 190, 40, 8)}${apoyo(250, 190, 40, 8)}${apoyo(0, 178, 330, 34, .8)}<path d="${pata}" fill="url(#maderaV)"/><path d="M-248 20H-234L-242 190H-250ZM262 20H250L250 190H258Z" fill="#000" opacity=".4"/><rect x="-236" y="24" width="472" height="30" fill="url(#madera)"/><rect x="-236" y="24" width="472" height="30" fill="#000" opacity=".45"/><rect x="-236" y="24" width="472" height="16" fill="url(#techo)"/>
    <path d="M-284-12H284L300 5H-300Z" fill="url(#madera)"/><path d="M-284-12H284L300 5H-300Z" fill="#ffd9a8" opacity=".16"/><rect x="-300" y="4" width="600" height="21" rx="2" fill="url(#madera)"/><path d="M-300 5H300" stroke="#ffd2a0" stroke-opacity=".6" stroke-width="2"/><rect x="-300" y="14" width="600" height="11" fill="#000" opacity=".35"/>
    <path d="M-212 30L-2 84 212 28V24H-212Z" fill="#000" opacity=".35"/><path d="${pano}" fill="#7b1f2d"/><path d="${pano}" fill="url(#cuero)"/><path d="M-215 5H205V24L-5 74-215 24Z" fill="url(#caida)"/><path d="M-215 19L-5 69 205 19" stroke="#000" stroke-opacity=".4" stroke-width="6" fill="none"/><path d="M-215 18L-5 67 205 18" stroke="url(#oro)" stroke-width="4" fill="none"/><path d="M-215 26L-5 76 205 26" stroke="#e0ad4e" stroke-width="7" stroke-dasharray="1.6 2.2" fill="none"/>
    ${tapa("jardin", -205, "#1b3646", "Abrir El jardín de las mariposas", lineas(["El jardín", "de las", "mariposas"], -138, 19) + `<g transform="translate(60 -56) scale(1.05)">${mariposa("#e7b7a5", "#6d3524")}</g><text x="60" y="-17" text-anchor="middle" font-size="11" fill="#f6dfaa">Dot Hutchison</text>`)}
    ${tapa("dedicatoria", -65, "#741b29", "Abrir el libro dedicado", `<path d="M60-156v38M41-137h38M47-150l26 26M73-150l-26 26" stroke="url(#oroFijo)" stroke-width="3" stroke-linecap="round"/>` + lineas(nom, -58 - (nom.length - 1) * (fsn + 3), fsn) + `<rect x="35" y="-45" width="50" height="2" fill="url(#oro)"/>`)}
    ${tapa("deseos", 75, "#285443", "Abrir el libro de los deseos", lineas(["Nuestro", "próximo", "capítulo"], -112, 21) + `<path d="M60-42l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z" fill="url(#oro)"/>`)}
    ${boton("vela", "", "Vela", `<g id="vela" class="${estado.vela ? "vela-on" : ""}" transform="translate(-256 0)">${apoyo(2, 0, 42, 7, .9)}<circle class="halo" cy="-100" r="190" fill="url(#calor)" pointer-events="none"/><rect x="-32" y="-128" width="64" height="128" fill="transparent"/>
      <path d="M-28-9Q0-2 28-9L20-1Q0 4-20-1Z" fill="url(#barraOro)"/><ellipse cy="-9" rx="28" ry="5" fill="url(#oro)"/><ellipse cy="-9" rx="20" ry="3" fill="#6b4310" opacity=".7"/>
      <path class="foco" d="M-15-77Q-15-81 0-81 15-81 15-77V-10Q0-5-15-10Z" fill="#f1e2c2"/><path d="M-15-77V-10Q0-5 15-10V-77Z" fill="url(#cera)"/><ellipse cy="-77" rx="15" ry="4" fill="#fff6de"/><ellipse cy="-77" rx="9" ry="2.2" fill="#d9bd88"/>
      <path d="M-14-77Q-16-62-13-54-9-50-9-58-9-70-6-74M8-74Q8-52 11-44 15-42 15-52V-77" fill="#fbefd2" stroke="#c7ab78" stroke-opacity=".5" stroke-width=".8"/><path d="M0-77Q1-84-.5-90" stroke="#1f130d" stroke-width="2.4" fill="none"/>
      <g class="llama" transform="translate(0 -84)"><circle cy="-16" r="34" fill="url(#calida)"/><path d="M0 2C-13-7-8-24 0-42 8-24 13-7 0 2Z" fill="url(#fuego)"/><path d="M0-1C-6-7-4-15 0-24 4-15 6-7 0-1Z" fill="#fffbe6"/><ellipse cy="0" rx="4" ry="4" fill="#4f7fe0" opacity=".55"/></g></g>`)}
    <g id="junto-vela">${estado.vela ? oculta("vela", -256, -160, .6) : ""}</g>
    ${boton("taza", "", "Taza de chocolate", `<g transform="translate(248 0)">${apoyo(4, 1, 46, 7, .9)}<path class="vapor" d="M-10-64q-9-12 0-22t0-22M8-64q-9-12 0-22t0-22" stroke="#fff" stroke-opacity=".5" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M22-42c26-5 26 30-3 28" fill="none" stroke="#a8977a" stroke-width="9"/><path d="M22-43c26-5 26 30-3 28" fill="none" stroke="#f6ecd6" stroke-width="6"/>
      <path class="foco" d="${TAZA}" fill="#f6ecd6"/><path d="M-27-38Q0-31 25-38L24-24Q0-17-26-24Z" fill="#a92a39"/><path d="M-22-31l4-4 4 5 4-4 4 5 4-5 4 5 4-5 4 4 4-5 4 4" stroke="#f6ecd6" stroke-width="1.6" fill="none"/><path d="${TAZA}" fill="url(#volumen)"/>
      <ellipse cx="-1" cy="-52" rx="27" ry="6.500" fill="#fffaf0"/><ellipse cx="-1" cy="-51.500" rx="23.500" ry="4.900" fill="#4a2413"/><ellipse cx="-6" cy="-52.500" rx="12" ry="1.8" fill="#8a4c2b" opacity=".8"/><g fill="#fff7ee" stroke="#cbb299" stroke-width=".6"><rect x="-14" y="-57" width="9" height="6" rx="2.500"/><rect x="-2" y="-55" width="9" height="6" rx="2.500"/><rect x="6" y="-58" width="8" height="6" rx="2.500"/></g></g>`)}`;
}

/* Metales, vidrios y luces. Cada parada: [posición, color, opacidad] */
function materiales() {
  const p = a => a.map(([o, c, k = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${k}"/>`).join("");
  const lin = (id, a, dir = `x2="1" y2="0"`) => `<linearGradient id="${id}" ${dir}>${p(a)}</linearGradient>`, V = `x2="0" y2="1"`;
  const rad = (id, a, dir = "") => `<radialGradient id="${id}" ${dir}>${p(a)}</radialGradient>`;
  const halo = (id, c) => rad(id, [[0, c, .85], [.18, c, .38], [.5, c, .1], [1, c, 0]]);
  const oro = [[0, "#8a5a17"], [.22, "#f7d98c"], [.42, "#c98f2f"], [.6, "#fbe6a8"], [.8, "#a8701f"], [1, "#6d4310"]];
  const tubo = [[0, "#7a4c12"], [.28, "#ffe9ae"], [.5, "#d39a38"], [1, "#54320a"]];
  const pat = (id, src, w, h, t = "") => `<pattern id="${id}" width="${w}" height="${h}" patternUnits="userSpaceOnUse" patternTransform="${t}"><image href="${src}" width="${w}" height="${h}" preserveAspectRatio="none"/></pattern>`;
  return pat("madera", Pintura.madera(), 420, 210) + pat("maderaV", Pintura.madera(), 420, 210, "rotate(90)") + pat("cuero", Pintura.cuero(), 96, 96) + pat("pared", Pintura.pared(), 132, 176)
    + lin("oro", oro, `x2="1" y2="1"`) + lin("oroFijo", oro, `gradientUnits="userSpaceOnUse" x1="40" y1="-157" x2="80" y2="-117"`) + lin("barraOro", tubo, V) + lin("barraOroV", tubo) + lin("arenaOro", [[0, "#a8701f"], [.4, "#f5cf7a"], [1, "#94611b"]])
    + rad("bolaOro", [[0, "#fff3c4"], [.35, "#dba441"], [1, "#5f390b"]], `cx=".35" cy=".3" r=".75"`)
    + lin("volumen", [[0, "#000", .5], [.2, "#000", .1], [.36, "#fff", .26], [.52, "#fff", 0], [.8, "#000", .22], [1, "#000", .58]])
    + lin("lomoLuz", [[0, "#000", .62], [.16, "#000", .12], [.32, "#fff", .24], [.5, "#fff", 0], [.8, "#000", .22], [1, "#000", .7]])
    + lin("tapaLuz", [[0, "#000", .5], [.035, "#fff", .16], [.075, "#000", .42], [.12, "#fff", .1], [.45, "#fff", .1], [1, "#000", .3]], `x2="1" y2=".25"`)
    + `<linearGradient id="cantos" gradientUnits="userSpaceOnUse" x1="0" x2="2.2" spreadMethod="repeat">${p([[0, "#f3e6c6"], [.6, "#e2d0a6"], [1, "#a98f63"]])}</linearGradient>`
    + lin("caida", [[0, "#fff", .1], [.12, "#000", .1], [.24, "#fff", .1], [.42, "#000", .28], [.55, "#fff", .1], [.74, "#000", .25], [.88, "#fff", .06], [1, "#000", .35]])
    + lin("techo", [[0, "#000", .75], [1, "#000", 0]], V) + lin("ladoI", [[0, "#000", .6], [1, "#000", 0]]) + lin("ladoD", [[0, "#000", 0], [1, "#000", .6]])
    + lin("cera", [[0, "#7a5a30", .5], [.3, "#fff", .4], [.6, "#d8b478", .1], [1, "#6b4a24", .62]])
    + lin("fuego", [[0, "#ff7a1c", .25], [.35, "#ffa531"], [.75, "#ffe07a"], [1, "#ffb84a", .8]], V)
    + lin("vidrio", [[0, "#dff3f5", .5], [.3, "#dff3f5", .1], [.7, "#9cc4cc", .1], [1, "#dff3f5", .42]]) + lin("nieveBola", [[0, "#ffffff"], [1, "#8fa9c4"]], V)
    + rad("bolaVidrio", [[0, "#fff", .3], [.5, "#bfe0ee", .04], [.85, "#8fc0d6", .22], [1, "#e8f7ff", .6]], `cx=".38" cy=".32" r=".72"`) + rad("esfera", [[0, "#fff", .45], [.4, "#fff", 0], [1, "#1a0205", .75]], `cx=".34" cy=".3" r=".78"`)
    + rad("alaLuz", [[0, "#3a1d06", .7], [.3, "#fff", .22], [.75, "#7a3d08", .12], [1, "#2a1204", .75]], `gradientUnits="userSpaceOnUse" cx="0" cy="3" r="40"`)
    + `<pattern id="trama" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="2.5" cy="2.5" r="1.1" fill="#000"/></pattern>` + rad("contacto", [[0, "#000", .85], [.45, "#000", .5], [1, "#000", 0]]) + rad("copo", [[0, "#fff"], [.4, "#fff", .6], [1, "#fff", 0]]) + rad("hueco", [[0, "#000", 0], [.72, "#000", 0], [1, "#02060f", .55]], `r=".78"`)
    + halo("calida", "#ffb347") + halo("roja", "#ff4a38") + halo("blanca", "#ffe9bd") + rad("calor", [[0, "#ffd27d", .9], [.25, "#ffb655", .42], [.6, "#ff9d3c", .1], [1, "#ff9d3c", 0]]) + rad("lunar", [[0, "#8fb8d8", .26], [1, "#8fb8d8", 0]]);
}

let vertical;
function pintar() {
  vertical = innerWidth < innerHeight;
  const L = vertical
    ? { vb: "0 0 900 1700", suelo: 1330, v: "translate(60 150)", c: "translate(125 549)", a: "translate(670 692) scale(.95)", e: "translate(40 690)", args: [820, 3, 160], m: "translate(450 1510) scale(1.34)", luna: [230, 340], luz: [670, 420], cx: 450, cy: 800, r: 1150 }
    : { vb: "0 0 1600 900", suelo: 715, v: "translate(752 66)", c: "translate(1112 168)", a: "translate(1415 800) scale(1.15)", e: "translate(50 62)", args: [580, 4, 148], m: "translate(930 700)", luna: [922, 260], luz: [1415, 440], cx: 800, cy: 420, r: 1080 };
  const S = L.suelo, svg = $("#escena"), largo = `x="-1500" width="4700"`;
  svg.setAttribute("viewBox", L.vb);
  svg.innerHTML = `<defs>${materiales()}<radialGradient id="penumbra" gradientUnits="userSpaceOnUse" cx="${L.cx}" cy="${L.cy}" r="${L.r}"><stop offset=".35" stop-color="#020806" stop-opacity="0"/><stop offset=".75" stop-color="#020806" stop-opacity=".42"/><stop offset="1" stop-color="#020806" stop-opacity=".72"/></radialGradient></defs>
    <rect ${largo} y="-1500" height="${S + 1500}" fill="url(#pared)"/><ellipse cx="${L.luna[0]}" cy="${L.luna[1]}" rx="420" ry="400" fill="url(#lunar)"/><circle cx="${L.luz[0]}" cy="${L.luz[1]}" r="560" fill="url(#calor)" opacity=".34"/>
    <rect ${largo} y="${S}" height="2000" fill="#0d0603"/>${img(Pintura.suelo(L.cx), -700, S, 3000, 860)}
    <rect ${largo} y="${S - 46}" height="46" fill="url(#madera)"/><path d="M-1500 ${S - 45}H3200M-1500 ${S - 32}H3200" stroke="#f0bd8c" stroke-opacity=".4" stroke-width="2"/><path d="M-1500 ${S - 34}H3200M-1500 ${S - 47}H3200" stroke="#000" stroke-opacity=".55" stroke-width="2.500"/><rect ${largo} y="${S - 8}" height="26" fill="url(#techo)"/>
    <ellipse cx="${L.luz[0]}" cy="${S + 100}" rx="430" ry="120" fill="url(#calor)" opacity=".38"/><ellipse cx="${L.luna[0]}" cy="${S + 110}" rx="330" ry="80" fill="url(#lunar)"/>
    <g font-family="'IM Fell English',Georgia,serif"><g transform="${L.v}">${ventana()}</g>
    ${vertical ? `<g transform="${L.e}">${estanteria(...L.args)}</g><g transform="${L.a}">${arbol()}</g>` : `<g transform="${L.a}">${arbol()}</g><g transform="${L.e}">${estanteria(...L.args)}</g>`}
    <g transform="${L.c}">${cuadro()}</g><g transform="${L.m}">${mesa()}</g></g>
    <rect ${largo} y="-1500" height="4700" fill="url(#penumbra)" pointer-events="none"/>`;
}

/* ---------- Notas ---------- */
let relojNota;
function nota(texto, titulo, cerca) {
  const n = $("#nota");
  n.innerHTML = (titulo ? `<b>${esc(titulo)}</b>` : "") + esc(texto);
  const r = cerca ? cerca.getBoundingClientRect() : { left: innerWidth / 2, width: 0, top: innerHeight * .45, bottom: innerHeight * .45 };
  const w = n.offsetWidth, h = n.offsetHeight;
  const x = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2));
  let y = r.top - h - 18;
  if (y < 66) y = Math.min(innerHeight - h - 12, r.bottom + 14);
  n.style.transform = `translate(${x}px,${y}px)`;
  n.classList.add("ver");
  clearTimeout(relojNota);
  relojNota = setTimeout(callar, 9000);
}
const callar = () => { $("#nota").classList.remove("ver"); document.querySelectorAll(".sacado").forEach(e => e.classList.remove("sacado")); };

/* ---------- Mariposas ---------- */
const PISTAS = {
  ventana: "Una tiene frío: se ha posado en el alféizar de la ventana.",
  arbol: "Una se hace pasar por adorno entre las ramas del árbol.",
  jardin: "Una vive en la última página del libro que lleva su nombre.",
  lomo: "En la estantería hay un libro torcido. Colócalo bien.",
  vela: "A una solo le gusta la luz. Enciende la vela de la mesa."
};
function contador() {
  const n = estado.halladas.size;
  $("#contador").innerHTML = Array.from({ length: TOTAL }, (_, i) =>
    `<svg viewBox="-40 -34 80 68" class="${i < n ? "si" : ""}"><path d="${ALA}"/><path d="${ALA}" transform="scale(-1 1)"/></svg>`).join("");
  $("#contador").setAttribute("aria-label", `${n} de ${TOTAL} mariposas`);
  $("#pista").textContent = n === TOTAL ? "Carta" : "Pista";
}
function volar(r, destino, color, retraso = 0, padre = document.body) {
  if (quieto) return;
  const s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  s.setAttribute("viewBox", "-40 -36 80 72"); s.setAttribute("class", "vuela"); s.setAttribute("aria-hidden", "true");
  s.innerHTML = mariposa(color); padre.append(s);
  const medio = [(r[0] + destino[0]) / 2 + (Math.random() - .5) * 320, (r[1] + destino[1]) / 2 - 60 - Math.random() * 120];
  const p = ([x, y], g, e) => `translate(${x - 23}px,${y - 21}px) rotate(${g}deg) scale(${e})`;
  s.animate([{ transform: p(r, 0, .6), opacity: 0 }, { transform: p(medio, 24, 1.3), opacity: 1, offset: .5 }, { transform: p(destino, -10, .7), opacity: 0 }],
    { duration: 1900 + Math.random() * 900, delay: retraso, easing: "ease-in-out", fill: "both" }).onfinish = () => s.remove();
}
function hallar(id, origen, padre) {
  if (estado.halladas.has(id)) return;
  const r = origen.getBoundingClientRect(), c = $("#contador").getBoundingClientRect();
  volar([r.left + r.width / 2, r.top + r.height / 2], [c.left + c.width / 2, c.top + 14], "#d9a441", 0, padre);
  estado.halladas.add(id); guardar(); contador(); campana();
  const n = estado.halladas.size;
  if (n === TOTAL) {
    $("[data-a=cajon]").classList.add("abierto");
    if (!padre) nota("Ya están las cinco. El cajón de la estantería se ha abierto.", "Clic", $("[data-a=cajon]"));
  } else if (!padre) nota(n === TOTAL - 1 ? "Solo queda una." : `Quedan ${TOTAL - n}.`, "Una mariposa", origen);
}

/* ---------- Libros ---------- */
const TAPAS = { jardin: "#1f3d4d", dedicatoria: "#7b1f2d", deseos: "#2f5d4c", comic: "#17100d", album: "#3a2358" };
let abierto, pagina = 0;
const porVista = () => abierto !== "album" && matchMedia("(max-width:720px)").matches ? 1 : 2;
const paginas = () => abierto === "deseos" ? [C.deseos, { formulario: true }] : abierto === "album" ? C.album : abierto === "comic" ? Array.from({ length: Historieta.total }, (_, i) => i) : C[abierto];
function abrirLibro(id) {
  callar(); abierto = id; pagina = 0;
  $("#libro").classList.toggle("de-fotos", id === "album");
  $("#libro").classList.toggle("de-comic", id === "comic");
  $("#tomo").style.setProperty("--tapa", TAPAS[id]);
  hojas(); $("#libro").showModal(); if (id === "album") Musica.poner("album"); $(id === "album" || id === "comic" ? "#despues" : "#cerrar").focus();
  if (id === "jardin") {
    for (let i = 0; i < 16; i++) volar([innerWidth / 2, innerHeight / 2], [Math.random() * innerWidth, -40], ["#f4e8cc", "#e7b7a5", "#a9c6d3"][i % 3], 300 + i * 110, $("#libro"));
    estado.posadas = true; guardar(); $("#colgados").innerHTML = colgados();
  }
}
function hojas() {
  const v = porVista(), ps = paginas();
  pagina -= pagina % v;
  if (abierto === "album") {
    $("#tomo").innerHTML = ps.slice(pagina, pagina + v).map((p, i) => `<section class="hoja">${p.futuro && !estado.viajado
      ? `<div class="hueco"><b>?</b><p>${esc(C.albumVacio)}</p></div>`
      : `<figure><button type="button" class="foto" data-foto="${pagina + i}" aria-label="Ampliar: ${esc(p.pie)}"><img src="${esc(p.foto)}" alt="${esc(p.alt || p.pie)}"></button><figcaption>${esc(p.pie)}</figcaption></figure>`}</section>`).join("");
  } else if (abierto === "comic") $("#tomo").innerHTML = ps.slice(pagina, pagina + v).map(Historieta.pagina).join("");
  else $("#tomo").innerHTML = ps.slice(pagina, pagina + v).map(p => p.formulario ? `<section class="hoja"><form>
      <label for="deseo">Mi deseo</label><textarea id="deseo" maxlength="160" required></textarea>
      <button>Colgar en el árbol</button><p class="aviso" role="status"></p></form></section>`
    : `<section class="hoja"><h2>${esc(p.titulo)}</h2>${p.parrafos.map(t => `<p>${esc(t)}</p>`).join("")}${p.mariposa && !estado.halladas.has("jardin")
      ? `<button type="button" class="suelta" aria-label="Mariposa dorada"><svg viewBox="-40 -36 80 72">${mariposa()}</svg></button>` : ""}</section>`).join("");
  $("#antes").disabled = pagina === 0;
  $("#despues").disabled = pagina + v >= ps.length;
}
$("#antes").onclick = () => { pagina -= porVista(); hojas(); };
$("#despues").onclick = () => { pagina += porVista(); hojas(); };
$("#cerrar").onclick = () => $("#libro").close();
$("#libro").addEventListener("keydown", e => {
  if (e.target.matches("textarea")) return;
  if (e.key === "ArrowLeft") $("#antes").click();
  if (e.key === "ArrowRight") $("#despues").click();
});
$("#libro").addEventListener("close", () => {
  Musica.poner("sala");
  document.querySelectorAll("#libro .vuela").forEach(e => e.remove());
  if (estado.halladas.size === TOTAL && abierto === "jardin") nota("El cajón de la estantería está abierto.", "Las cinco mariposas", $("[data-a=cajon]"));
});
$("#tomo").addEventListener("click", e => {
  const b = e.target.closest(".suelta");
  if (b) { hallar("jardin", b, $("#libro")); b.remove(); $("#cerrar").focus(); }
});
$("#tomo").addEventListener("submit", e => {
  e.preventDefault();
  const t = $("#deseo").value.trim();
  if (!t) return;
  estado.deseos.push(t);
  if (estado.deseos.length > RAMAS.length) estado.deseos.shift();
  guardar(); $("#colgados").innerHTML = colgados(); campana();
  $("#deseo").value = "";
  $("#tomo .aviso").textContent = "Ya cuelga del árbol. Toca el adorno para releerlo.";
});

/* ---------- Foto ampliada ---------- */
let ampliada = 0;
function ampliar(i, desde) {
  const p = C.album[i], d = $("#ampliada"), f = $("#marco");
  ampliada = i;
  f.innerHTML = `<div><img src="${esc(p.foto)}" alt="${esc(p.alt || p.pie)}"><p>${esc(p.pie)}</p></div>`;
  const ver = k => !!C.album[k] && (!C.album[k].futuro || estado.viajado);
  $("#previa").disabled = !ver(i - 1); $("#proxima").disabled = !ver(i + 1);
  if (!d.open) d.showModal();
  if (!desde || quieto) return;
  // Crece desde el sitio que ocupa en el álbum
  const crecer = () => { const a = desde.getBoundingClientRect(), b = f.getBoundingClientRect(); if (b.width) f.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px,${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})`, opacity: .4 }, { transform: "none", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.2,.8,.3,1)" }); };
  const im = f.querySelector("img"); im.complete ? crecer() : im.onload = crecer;
}
$("#tomo").addEventListener("click", e => { const b = e.target.closest(".foto"); if (b) ampliar(+b.dataset.foto, b); });
$("#previa").onclick = () => ampliar(ampliada - 1);
$("#proxima").onclick = () => ampliar(ampliada + 1);
$("#ampliada").addEventListener("click", e => { if (!e.target.closest("#previa,#proxima")) $("#ampliada").close(); });
$("#ampliada").addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") $("#previa").click();
  if (e.key === "ArrowRight") $("#proxima").click();
});
// Al cerrar, el álbum queda en la página de la última foto vista
$("#ampliada").addEventListener("close", () => { if (abierto !== "album" || !$("#libro").open) return; if (ampliada < pagina || ampliada >= pagina + 2) { pagina = ampliada; hojas(); } $(`[data-foto="${ampliada}"]`)?.focus({ preventScroll: true }); });

function abrirCarta() {
  callar(); estado.leida = true; guardar(); $("[data-a=reloj]").classList.add("despierto");
  $("#papel").innerHTML = `<h2>${C.nombre ? `Querida ${esc(C.nombre)}:` : "Querida lectora:"}</h2>${C.carta.map(t => `<p>${esc(t)}</p>`).join("")}
    ${C.firma ? `<p class="firma">${esc(C.firma)}</p>` : ""}<div class="botones"><button type="button" data-c="cerrar">Volver a la biblioteca</button><button type="button" data-c="otra">Esconder las mariposas otra vez</button></div>`;
  $("#carta").showModal(); $("#carta").scrollTop = 0; Musica.poner("carta");
}
$("#papel").addEventListener("click", e => {
  const c = e.target.dataset.c;
  if (!c) return;
  if (c === "otra") { estado.halladas.clear(); estado.vela = estado.leida = estado.viajado = estado.estrella = false; guardar(); contador(); pintar(); }
  $("#carta").close();
});
$("#carta").addEventListener("close", () => { Musica.poner("sala"); if (estado.leida) nota("La arena ha empezado a brillar. Gíralo.", "El reloj se ha despertado", $("[data-a=reloj]")); });

/* ---------- Sala ---------- */
const acciones = {
  lomo(g, id) {
    const l = C.estanteria[id];
    callar();
    if (g.classList.contains("torcido")) { g.classList.remove("torcido"); hallar("lomo", g); if (estado.halladas.size < TOTAL) nota(l.f, "Había una mariposa detrás", g); return; }
    g.classList.add("sacado"); nota(l.f, l.t, g);
  },
  tapa: (g, id) => abrirLibro(id),
  mariposa(g, id) { hallar(id, g); g.remove(); },
  reloj(g) {
    if (!estado.leida) return nota("La arena está quieta. Quizá despierte cuando leas la carta del cajón.", "El reloj de arena", g);
    if (document.body.classList.contains("viajando")) return;
    callar();
    const r = g.getBoundingClientRect();
    $("#escena").style.transformOrigin = `${r.left + r.width / 2}px ${r.top + r.height / 2}px`;
    document.body.classList.add("viajando");
    setTimeout(() => { Viaje.empezar(); document.body.classList.remove("viajando"); }, quieto ? 0 : 1700);
  },
  album: () => abrirLibro("album"),
  comic: () => abrirLibro("comic"),
  personaje: (g, id) => nota(C.personajes[id].f + (estado.estrella ? "" : " " + C.historieta.aviso), C.personajes[id].t, g),
  deseo: (g, id) => nota(estado.deseos[id], "Un deseo", g),
  ventana: g => nota("Sigue nevando. No hay ningún sitio adonde ir y eso es una suerte.", "Al otro lado del cristal", g),
  taza: g => nota("Chocolate caliente. Dura exactamente un capítulo.", "La taza", g),
  vela(g) {
    estado.vela = !estado.vela;
    $("#vela").classList.toggle("vela-on", estado.vela);
    $("#junto-vela").innerHTML = estado.vela ? oculta("vela", -256, -160, .6) : "";
    if (estado.vela && !estado.halladas.has("vela")) nota("Algo se ha acercado a la luz.", "La vela", g);
  },
  cajon(g) {
    if (estado.halladas.size === TOTAL) abrirCarta();
    else nota(`La cerradura tiene forma de mariposa. Faltan ${TOTAL - estado.halladas.size}.`, "Cerrado", g);
  }
};
$("#escena").addEventListener("click", e => {
  const g = e.target.closest("[data-a]");
  if (g) acciones[g.dataset.a](g, g.dataset.id); else callar();
});
$("#escena").addEventListener("keydown", e => {
  if (e.key !== "Enter" && e.key !== " ") return;
  const g = e.target.closest("[data-a]");
  if (g) { e.preventDefault(); acciones[g.dataset.a](g, g.dataset.id); }
});
$("#pista").onclick = () => {
  if (estado.halladas.size === TOTAL) return abrirCarta();
  const id = Object.keys(PISTAS).find(k => !estado.halladas.has(k));
  nota(PISTAS[id], "Pista", $("#pista"));
};

/* ---------- Sonido: «Noche de paz» en caja de música ---------- */
let audio, salida, timbre, sonando = false, compas = 0, siguiente = 0, relojMusica;
const MELODIA = "G3A1G2|E6|G3A1G2|E6|d4d2|B6|c4c2|G6|A4A2|c3B1A2|G3A1G2|E6|A4A2|c3B1A2|G3A1G2|E6|d4d2|f3d1B2|c6|e6|c2G2E2|G3F1D2|C6|".split("|");
const ACORDES = "CCCCGGCCFFCCFFCCGGCCCGCC";
const NOTAS = { C: 60, D: 62, E: 64, F: 65, G: 67, A: 69, B: 71, c: 72, d: 74, e: 76, f: 77 };
const BAJOS = { C: [48, 55, 60], F: [53, 57, 60], G: [43, 55, 59] };
function iniciarAudio() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    salida = audio.createGain(); salida.gain.value = 0; salida.connect(audio.destination);
    timbre = audio.createGain(); timbre.gain.value = .5; timbre.connect(audio.destination);
  }
  audio.resume();
}
function tocar(midi, t, vol, dur, a) {
  [[1, vol], [3, vol * .16]].forEach(([k, v]) => {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.value = 440 * 2 ** ((midi - 69) / 12) * k;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(a); o.start(t); o.stop(t + dur);
  });
}
function programar() {
  const u = .3;
  while (siguiente < audio.currentTime + 1.5) {
    let t = siguiente;
    for (const [, n, d] of MELODIA[compas].matchAll(/([A-Ga-f])(\d)/g)) { tocar(NOTAS[n] + 12, t, .22, 2.2, salida); t += d * u; }
    BAJOS[ACORDES[compas]].forEach((m, i) => tocar(m, siguiente + i * 2 * u, .09, 2, salida));
    siguiente += 6 * u; compas = (compas + 1) % MELODIA.length;
  }
}
function campana() { if (sonando) [84, 88, 91].forEach((m, i) => tocar(m, audio.currentTime + i * .09, .2, 1.4, timbre)); }
function cajaDeMusica(si) {
  if (!audio) return;
  salida.gain.setTargetAtTime(si ? .5 : 0, audio.currentTime, .15);
  clearInterval(relojMusica);
  if (si) { siguiente = Math.max(siguiente, audio.currentTime + .1); programar(); relojMusica = setInterval(programar, 400); }
}
function sonido(si) {
  iniciarAudio(); sonando = si;
  $("#musica").setAttribute("aria-pressed", si);
  $("#musica").textContent = si ? "Silenciar" : "Música";
  Musica.encender(si);
}
$("#musica").onclick = () => sonido(!sonando);

/* ---------- Inicio ---------- */
$("#para").textContent = C.nombre ? `Para ${C.nombre}` : "Para ti";
$("#encender").onclick = () => { document.body.classList.add("encendida"); $("#sala").inert = false; Musica.poner("sala"); sonido(true); $("#pista").focus({ preventScroll: true }); };
let relojTam;
addEventListener("resize", () => {
  clearTimeout(relojTam);
  relojTam = setTimeout(() => {
    if ((innerWidth < innerHeight) !== vertical && !$("#deseo")?.matches(":focus")) pintar();
    if ($("#libro").open && abierto !== "deseos") hojas();
  }, 150);
});
contador(); pintar();
for (const m of ["papel", "cuero", "madera"]) document.documentElement.style.setProperty("--" + m, `url(${Pintura[m]()})`);
