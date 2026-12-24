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
  vela: false
};
const guardar = () => { try {
  localStorage.setItem("biblioteca", JSON.stringify({ halladas: [...estado.halladas], deseos: estado.deseos, posadas: estado.posadas, leida: estado.leida, viajado: estado.viajado }));
} catch { /* sin almacenamiento, la visita funciona igual */ } };

/* ---------- Dibujo ---------- */
// Azar con semilla: la estantería es siempre la misma
const azar = n => { const x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); };
const ALA = "M0 4C10-26 34-30 36-14 37-2 18 4 0 4M0 3C16 4 28 12 22 24 16 32 4 20 0 8";
const mariposa = (color = "#d9a441", borde = "#7a4f12") => `
  <g class="ala"><path d="${ALA}" fill="${color}" stroke="${borde}" stroke-width="1.5"/>
  <path d="${ALA}" transform="scale(-1 1)" fill="${color}" stroke="${borde}" stroke-width="1.5"/>
  <g fill="#fff4d2" opacity=".75"><circle cx="25" cy="-14" r="3.5"/><circle cx="-25" cy="-14" r="3.5"/><circle cx="15" cy="15" r="2.5"/><circle cx="-15" cy="15" r="2.5"/></g></g>
  <path d="M0-9V17M0-9L-7-20M0-9L7-20" stroke="#35211a" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
const boton = (a, id, texto, dentro, clase = "") =>
  `<g data-a="${a}" data-id="${id}" class="${clase}" role="button" tabindex="0" aria-label="${esc(texto)}">${dentro}</g>`;
const album = () => C.album.filter(p => !p.futuro || estado.viajado);
const cuadro = () => boton("album", "", "Abrir el álbum de fotos", `
  <rect class="foco" width="224" height="140" rx="3" fill="#d9a441"/><rect x="7" y="7" width="210" height="126" fill="#7a4f12"/>
  <image href="${esc(album().at(-1).foto)}" x="11" y="11" width="202" height="118" preserveAspectRatio="xMidYMid slice"/>`);
// Joel y Andre en miniatura, sentados bajo el árbol
const joel = boton("personaje", "joel", "Joel, el conejo", `<g transform="translate(-112 4)"><rect x="-32" y="-112" width="64" height="112" fill="transparent"/>
  <path class="foco" d="M-23 0Q-28-42 0-44 28-42 23 0Z" fill="#9c2f2b"/><path d="M-25-20H25V-11H-25Z" fill="#1a1a1f"/><path d="M0-43V0" stroke="#5c1420" stroke-width="2"/>
  <path d="M-25-58Q-34-88-10-88L-4-96 2-88Q32-90 25-56L16-48H-16Z" fill="#1d1518"/><path d="M-27-72L-14-84-18-66ZM20-86L28-66 18-70Z" fill="#c3272b"/>
  <path d="M-17-80L-22-112-5-84ZM5-84L16-116 18-78Z" fill="#fff" stroke="#c4962f" stroke-width="4" stroke-linejoin="round"/>
  <path d="M-20-78H20V-60Q12-44 0-44-12-44-20-60Z" fill="#e0bda6"/><path d="M-21-78H21V-62Q10-53 0-54-10-53-21-62Z" fill="#fbf7ee"/><path d="M-21-80H21L12-71H-12Z" fill="#c4962f"/>
  <circle cx="-9" cy="-65" r="4.5" fill="#1a1a1f"/><circle cx="-9" cy="-65" r="1.8" fill="#ff3b30"/><circle cx="10" cy="-65" r="5.5" fill="#ff3b30" stroke="#c4962f" stroke-width="2.5"/><path d="M-3-58H3L0-55Z" fill="#c4962f"/></g>`);
const andre = boton("personaje", "andre", "Andre, el fantasma", `<g transform="translate(112 4)"><rect x="-32" y="-112" width="64" height="112" fill="transparent"/>
  <path class="foco" d="M-24 0Q-26-38 0-40V0Z" fill="#9c2f2b"/><path d="M24 0Q26-38 0-40V0Z" fill="#1a1a1f"/><path d="M-4-26L5-29M-4-17L5-20M-4-8L5-11" stroke="#d5d5d5" stroke-width="2"/>
  <path d="M-27-36Q-24-92 0-92 24-92 27-36L17-40 9-34 0-39-9-34-17-40Z" fill="#f1f0f4"/><path d="M-17-41L-14-62M17-41L14-62" stroke="#b9b7c9" stroke-width="2"/>
  <ellipse cx="-9" cy="-64" rx="5.5" ry="6" fill="#111"/><ellipse cx="10" cy="-64" rx="5.5" ry="6" fill="#111"/><path d="M-13-69L-18-73M-14-66L-20-68M14-69L19-73M15-66L21-68" stroke="#111" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M-12-50c-4-5-7 0 0 4 7-4 4-9 0-4" fill="#c3272b"/><ellipse cy="-103" rx="19" ry="5" fill="none" stroke="#e8bd55" stroke-width="3.5"/></g>`);
const oculta = (id, x, y, s) => estado.halladas.has(id) ? "" :
  boton("mariposa", id, "Mariposa dorada", `<g transform="translate(${x} ${y}) scale(${s})"><circle r="44" fill="transparent" class="foco"/>${mariposa()}</g>`);

function ventana() {
  let nieve = "";
  for (let i = 0; i < 46; i++) {
    const d = 7 + azar(i + 3) * 9;
    nieve += `<circle class="copo" cx="${azar(i) * 270}" cy="${quieto ? azar(i + 50) * 340 : 0}" r="${1.3 + azar(i + 9) * 2.6}" fill="#fff" style="animation-duration:${d}s;animation-delay:-${azar(i + 20) * d}s"/>`;
  }
  return boton("ventana", "", "Ventana nevada", `
    <rect x="22" y="12" width="296" height="366" rx="4" fill="#6b4029" class="foco"/>
    <svg x="35" y="25" width="270" height="340" viewBox="0 0 270 340">
      <rect width="270" height="340" fill="url(#cielo)"/>
      <circle cx="196" cy="72" r="28" fill="#fbf1d0"/>
      <path d="M0 250Q70 200 140 244T270 226V340H0Z" fill="#8fa9bd"/>
      <path d="M44 252l18-46 18 46zM206 246l15-40 15 40z" fill="#23443f"/>
      <path d="M98 262v-30l22-18 22 18v30z" fill="#513426"/><path d="M92 236l28-25 28 25-4 4-24-20-24 20z" fill="#eef3f5"/><rect x="113" y="240" width="14" height="13" fill="#ffcf70"/>
      <path d="M0 278Q90 236 170 268T270 262V340H0Z" fill="#e4ecf0"/>${nieve}
    </svg>
    <path d="M170 25V365M35 178H305" stroke="#6b4029" stroke-width="9"/>
    <path d="M6 0H112Q104 190 22 372L6 372ZM334 0H228Q236 190 318 372L334 372Z" fill="#7b1f2d"/>
    <path d="M38 6Q34 180 14 366M72 6Q62 170 24 340M302 6Q306 180 326 366M268 6Q278 170 316 340" stroke="#5c1420" stroke-width="4" fill="none"/>
    <path d="M-8 0H348" stroke="#d9a441" stroke-width="9" stroke-linecap="round"/>
    <rect x="8" y="374" width="324" height="17" rx="3" fill="#7d4c31"/>`)
    + oculta("ventana", 268, 352, .5);
}

function estanteria(ancho, filas, alto) {
  const colores = ["#7b1f2d", "#2f5d4c", "#a8762c", "#2c4460", "#8d4a35", "#d8c49a", "#4b2a44", "#46603a"];
  const n = C.estanteria.length, porFila = Math.ceil(n / filas), H = filas * alto + 92;
  let s = `<rect width="${ancho}" height="${H}" rx="5" fill="#5b3521"/><rect x="14" y="14" width="${ancho - 28}" height="${filas * alto}" fill="#2b1710"/>`;
  for (let f = 0; f < filas; f++) {
    const libros = C.estanteria.slice(f * porFila, (f + 1) * porFila);
    const base = 14 + (f + 1) * alto - 12, util = ancho - 28 - 104;
    const pesos = libros.map((_, i) => .82 + azar(f * 40 + i) * .4), suma = pesos.reduce((a, b) => a + b, 0);
    const adornoIzq = f % 2 === 1;
    let x = adornoIzq ? 114 : 20;
    s += `<rect x="14" y="${base}" width="${ancho - 28}" height="12" fill="#7d4c31"/>`;
    libros.forEach((l, i) => {
      const k = f * porFila + i, w = pesos[i] / suma * util, h = alto - 40 + azar(k + 70) * 20;
      const c = l.torcido ? "#d9a441" : colores[(k * 3 + f) % 8], t = c === "#d8c49a" || c === "#d9a441" ? "#35211a" : "#f4e8cc";
      const fs = Math.min(w * .42, 20, (h - 30) / (l.t.length * .46));
      const torcido = l.torcido && !estado.halladas.has("lomo");
      s += boton("lomo", k, l.t, `<rect x="${x}" y="${base - h}" width="${w - 3}" height="${h}" fill="transparent"/><g class="lomo" style="transform-origin:${x + w}px ${base}px">
        <rect class="foco" x="${x}" y="${base - h}" width="${w - 3}" height="${h}" rx="3" fill="${c}"/>
        <path d="M${x} ${base - h + 9}h${w - 3}M${x} ${base - 9}h${w - 3}" stroke="${l.torcido ? "#7b1f2d" : "#d9a441"}" stroke-width="2.5"/>
        <text transform="translate(${x + w / 2 - 1.5} ${base - h / 2}) rotate(-90)" text-anchor="middle" dominant-baseline="central" font-size="${fs}" fill="${t}">${esc(l.t)}</text></g>`, torcido ? "torcido" : "");
      x += w;
    });
    s += `<g transform="translate(${adornoIzq ? 64 : ancho - 62} ${base})">${f ? ADORNOS[f % ADORNOS.length] : boton("reloj", "", "Reloj de arena", `<circle class="brillo-reloj" cy="-42" r="62" fill="url(#calor)" pointer-events="none"/><rect x="-32" y="-90" width="64" height="92" fill="transparent" class="foco"/><g class="arena">${ADORNOS[0]}</g>`, estado.leida ? "despierto" : "")}</g>`;
  }
  // Guirnalda y cajón secreto
  let g = "", paso = ancho / 10;
  for (let i = 0; i < 10; i++) {
    g += `<path d="M${i * paso} 4q${paso / 2} 34 ${paso} 0" stroke="#3d7a56" stroke-width="11" fill="none" stroke-linecap="round"/><circle class="bombilla" cx="${(i + .5) * paso}" cy="25" r="6" fill="${["#ffcf70", "#e8574f", "#fff1c9"][i % 3]}" style="animation-delay:-${i * .5}s"/>`;
  }
  const y = filas * alto + 24, m = ancho / 2;
  s += boton("cajon", "", "Cajón de la estantería", `
    <rect x="${m - 150}" y="${y}" width="300" height="56" fill="#1c0e09"/>
    <rect class="brillo-cajon" x="${m - 140}" y="${y}" width="280" height="30" fill="#f4e8cc"/>
    <g class="cajon"><rect class="foco" x="${m - 150}" y="${y}" width="300" height="56" rx="3" fill="#7d4c31" stroke="#3b2013" stroke-width="3"/>
    <g transform="translate(${m} ${y + 28}) scale(.62)"><path d="${ALA}" fill="#d9a441"/><path d="${ALA}" transform="scale(-1 1)" fill="#d9a441"/></g></g>`,
    estado.halladas.size === TOTAL ? "abierto" : "");
  return s + `<g pointer-events="none">${g}</g>`;
}
const ADORNOS = [
  `<path d="M-26 0V-6H26V0ZM-26-84V-78H26V-84Z" fill="#a8762c"/><path d="M-19-78H19Q19-54 3-42 19-30 19-6H-19Q-19-30-3-42-19-54-19-78Z" fill="#cfe0dd" opacity=".55"/><path d="M-15-6Q0-28 15-6ZM-10-62H10L0-46Z" fill="#d9a441"/>`,
  `<path d="M-22-38H22L16 0H-16Z" fill="#b5533c"/><path d="M0-38C-8-70-34-66-36-88-14-90-2-74 0-52 2-80 14-98 34-96 34-72 10-66 0-38Z" fill="#4d8a5f"/>`,
  `<circle cy="-36" r="34" fill="#a9c6d3" opacity=".55"/><path d="M-32-24Q0-36 32-24 22-2 0-2-22-2-32-24Z" fill="#f2f6f7"/><path d="M0-62l15 34H-15Z" fill="#2f6b4c"/><path d="M-30 0L-24-12H24L30 0Z" fill="#7b1f2d"/>`,
  `<rect x="-30" y="-46" width="60" height="46" fill="#7b1f2d"/><path d="M-6-46H6V0H-6ZM-30-28H30V-18H-30Z" fill="#d9a441"/><path d="M0-46C-30-76-34-42 0-46 34-42 30-76 0-46Z" fill="none" stroke="#d9a441" stroke-width="6"/>`
];

const RAMAS = [[-40, -120], [70, -150], [-95, -105], [20, -215], [-60, -225], [85, -100], [-15, -165], [55, -270], [-30, -300], [10, -375], [-25, -430], [115, -92]];
function arbol() {
  const nivel = (a, b, w, c) => `<path d="M0 ${a}Q${w * .35} ${(a + b) / 2} ${w} ${b}Q${w * .75} ${b + 20} ${w * .5} ${b + 4}Q${w * .25} ${b + 26} 0 ${b + 8}Q${-w * .25} ${b + 26} ${-w * .5} ${b + 4}Q${-w * .75} ${b + 20} ${-w} ${b}Q${-w * .35} ${(a + b) / 2} 0 ${a}Z" fill="${c}"/>`;
  let luces = "";
  [[-85, -82], [-30, -78], [40, -84], [130, -80], [-120, -78], [-70, -165], [0, -130], [40, -185], [-20, -245], [95, -205], [-90, -205], [30, -330], [-50, -345], [0, -410], [45, -365], [5, -480]]
    .forEach(([x, y], i) => luces += `<circle class="bombilla" cx="${x}" cy="${y}" r="6" fill="${["#ffcf70", "#e8574f", "#fff1c9"][i % 3]}" style="animation-delay:-${i * .7}s"/>`);
  return `<path d="M-17-80H17V-30H-17Z" fill="#4a2a1a"/><path d="M-50-46H50L38 0H-38Z" fill="#7b1f2d"/><path d="M-54-52H54V-38H-54Z" fill="#d9a441"/>
    ${nivel(-330, -78, 165, "#24583f")}${nivel(-440, -205, 128, "#2c684a")}${nivel(-540, -345, 88, "#357856")}
    <path d="M0-582l9 21 23 2-17 15 5 23-20-12-20 12 5-23-17-15 23-2z" fill="#ffcf70"/>${luces}<g id="colgados">${colgados()}</g>${oculta("arbol", -72, -262, .48)}${joel}${andre}`;
}
function colgados() {
  let s = estado.deseos.map((d, i) => {
    const [x, y] = RAMAS[i % RAMAS.length];
    return boton("deseo", i, "Deseo colgado en el árbol", `<g transform="translate(${x} ${y})"><path d="M0-22V-12" stroke="#d9a441" stroke-width="2"/><circle class="foco" r="15" fill="${["#b52f3d", "#d9a441", "#e9dcc0"][i % 3]}"/><path d="M-6-6Q-3-11 3-10" stroke="#fff" stroke-width="2.5" fill="none" opacity=".8"/></g>`);
  }).join("");
  if (estado.posadas) [[-110, -140], [98, -240], [-52, -395], [62, -120], [38, -440]].forEach(([x, y], i) =>
    s += `<g transform="translate(${x} ${y}) rotate(${i * 23 - 45}) scale(.55)" pointer-events="none">${mariposa(["#f4e8cc", "#e7b7a5", "#a9c6d3"][i % 3], "#8b6b4a")}</g>`);
  return s;
}

function mesa() {
  const tapa = (id, x, color, texto, dibujo) => boton("tapa", id, texto, `<g transform="translate(${x} 0)"><rect y="-172" width="126" height="172" fill="transparent"/><g class="cubierta"><path d="M4 0V-168H126V0Z" fill="#e9dcc0"/><rect class="foco" y="-172" width="120" height="172" rx="3" fill="${color}"/><rect x="8" y="-164" width="104" height="156" fill="none" stroke="#d9a441" stroke-width="1.5"/>${dibujo}</g></g>`);
  const lineas = (a, y, fs) => a.map((t, i) => `<text x="60" y="${y + i * (fs + 3)}" text-anchor="middle" font-size="${fs}" fill="#f4e8cc">${esc(t)}</text>`).join("");
  const nom = C.nombre ? C.nombre.split(" ") : ["Para ti"], fsn = Math.min(28, 185 / Math.max(...nom.map(p => p.length)), 50 / nom.length);
  return `<path d="M-262 20H-236L-244 190H-258ZM262 20H236L244 190H258Z" fill="#4a2a1a"/>
    <rect x="-300" y="0" width="600" height="24" rx="4" fill="#7d4c31"/><path d="M-215 0H205V24L-5 74-215 24Z" fill="#7b1f2d"/><path d="M-215 20L-5 69 205 20" stroke="#d9a441" stroke-width="4" fill="none"/>
    ${tapa("jardin", -205, "#1f3d4d", "Abrir El jardín de las mariposas", lineas(["El jardín", "de las", "mariposas"], -138, 19) + `<g transform="translate(60 -56) scale(1.05)">${mariposa("#e7b7a5", "#8d4a35")}</g><text x="60" y="-16" text-anchor="middle" font-size="11" fill="#f4e8cc">Dot Hutchison</text>`)}
    ${tapa("dedicatoria", -65, "#7b1f2d", "Abrir el libro dedicado", `<path d="M60-156v38M41-137h38M47-150l26 26M73-150l-26 26" stroke="#d9a441" stroke-width="3" stroke-linecap="round"/>` + lineas(nom, -58 - (nom.length - 1) * (fsn + 3), fsn) + `<path d="M35-44H85" stroke="#d9a441" stroke-width="2"/>`)}
    ${tapa("deseos", 75, "#2f5d4c", "Abrir el libro de los deseos", lineas(["Nuestro", "próximo", "capítulo"], -112, 21) + `<path d="M60-42l4 10 11 1-8 7 2 11-9-6-9 6 2-11-8-7 11-1z" fill="#d9a441"/>`)}
    ${boton("vela", "", "Vela", `<g id="vela" class="${estado.vela ? "vela-on" : ""}" transform="translate(-256 0)"><circle class="halo" cy="-100" r="190" fill="url(#calor)" pointer-events="none"/><rect x="-32" y="-128" width="64" height="128" fill="transparent"/><rect class="foco" x="-15" y="-78" width="30" height="72" rx="3" fill="#f4e8cc"/><path d="M0-78V-90" stroke="#35211a" stroke-width="3"/><path d="M-28-8H28L20 0H-20Z" fill="#d9a441"/><g class="llama" transform="translate(0 -86)"><path d="M0 0C-14-10-7-24 0-38 7-24 14-10 0 0Z" fill="#ffb545"/></g></g>`)}
    <g id="junto-vela">${estado.vela ? oculta("vela", -256, -160, .6) : ""}</g>
    ${boton("taza", "", "Taza de chocolate", `<g transform="translate(248 0)"><path class="vapor" d="M-10-64q-9-12 0-22t0-22M8-64q-9-12 0-22t0-22" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M22-42c26-4 26 30-2 28" fill="none" stroke="#f4e8cc" stroke-width="8"/><path class="foco" d="M-28-54H26L20 0H-22Z" fill="#f4e8cc"/><path d="M-26-36H24L22-24H-25Z" fill="#b52f3d"/></g>`)}`;
}

let vertical;
function pintar() {
  vertical = innerWidth < innerHeight;
  const L = vertical
    ? { vb: "0 0 900 1700", suelo: 1330, v: "translate(60 150)", c: "translate(125 549)", a: "translate(670 692) scale(.95)", e: "translate(40 690)", args: [820, 3, 160], m: "translate(450 1510) scale(1.34)" }
    : { vb: "0 0 1600 900", suelo: 715, v: "translate(752 66)", c: "translate(1112 168)", a: "translate(1415 800) scale(1.15)", e: "translate(50 62)", args: [580, 4, 148], m: "translate(930 700)" };
  let papel = "";
  for (let x = -1500; x < 3200; x += 60) papel += `M${x} -1500V${L.suelo}`;
  const svg = $("#escena");
  svg.setAttribute("viewBox", L.vb);
  svg.innerHTML = `<defs>
      <linearGradient id="cielo" x2="0" y2="1"><stop stop-color="#101f3d"/><stop offset="1" stop-color="#4c6b8c"/></linearGradient>
      <radialGradient id="calor"><stop stop-color="#ffc766" stop-opacity=".9"/><stop offset="1" stop-color="#ffc766" stop-opacity="0"/></radialGradient></defs>
    <rect x="-1500" y="-1500" width="4700" height="${L.suelo + 1500}" fill="#17382e"/><path d="${papel}" stroke="#1d4337" stroke-width="16"/>
    <rect x="-1500" y="${L.suelo}" width="4700" height="2000" fill="#3f2417"/><rect x="-1500" y="${L.suelo - 24}" width="4700" height="24" fill="#5b3521"/>
    <g font-family="'IM Fell English',Georgia,serif"><g transform="${L.v}">${ventana()}</g>
    ${vertical ? `<g transform="${L.e}">${estanteria(...L.args)}</g><g transform="${L.a}">${arbol()}</g>` : `<g transform="${L.a}">${arbol()}</g><g transform="${L.e}">${estanteria(...L.args)}</g>`}
    <g transform="${L.c}">${cuadro()}</g><g transform="${L.m}">${mesa()}</g></g>`;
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
const TAPAS = { jardin: "#1f3d4d", dedicatoria: "#7b1f2d", deseos: "#2f5d4c", album: "#3a2358" };
let abierto, pagina = 0;
const porVista = () => abierto === "album" || matchMedia("(max-width:720px)").matches ? 1 : 2;
const paginas = () => abierto === "deseos" ? [C.deseos, { formulario: true }] : abierto === "album" ? album() : C[abierto];
function abrirLibro(id) {
  callar(); abierto = id; pagina = 0;
  $("#libro").classList.toggle("de-fotos", id === "album");
  $("#tomo").style.setProperty("--tapa", TAPAS[id]);
  hojas(); $("#libro").showModal(); $(id === "album" ? "#despues" : "#cerrar").focus();
  if (id === "jardin") {
    for (let i = 0; i < 16; i++) volar([innerWidth / 2, innerHeight / 2], [Math.random() * innerWidth, -40], ["#f4e8cc", "#e7b7a5", "#a9c6d3"][i % 3], 300 + i * 110, $("#libro"));
    estado.posadas = true; guardar(); $("#colgados").innerHTML = colgados();
  }
}
function hojas() {
  const v = porVista(), ps = paginas();
  pagina -= pagina % v;
  if (abierto === "album") {
    const p = ps[pagina], foto = (f, alt) => `<figure><img src="${esc(f.foto)}" alt="${esc(alt || f.pie)}"><figcaption>${esc(f.pie)}</figcaption></figure>`;
    $("#tomo").innerHTML = `<section class="hoja">${p.retratos ? `<h2>${esc(p.titulo)}</h2><div class="retratos">${p.retratos.map(r => foto(r)).join("")}</div>` : foto(p, p.alt)}</section>`;
  } else $("#tomo").innerHTML = ps.slice(pagina, pagina + v).map(p => p.formulario ? `<section class="hoja"><form>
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

function abrirCarta() {
  callar(); estado.leida = true; guardar(); $("[data-a=reloj]").classList.add("despierto");
  $("#papel").innerHTML = `<h2>${C.nombre ? `Querida ${esc(C.nombre)}:` : "Querida lectora:"}</h2>${C.carta.map(t => `<p>${esc(t)}</p>`).join("")}
    ${C.firma ? `<p class="firma">${esc(C.firma)}</p>` : ""}<div class="botones"><button type="button" data-c="cerrar">Volver a la biblioteca</button><button type="button" data-c="otra">Esconder las mariposas otra vez</button></div>`;
  $("#carta").showModal(); $("#carta").scrollTop = 0;
}
$("#papel").addEventListener("click", e => {
  const c = e.target.dataset.c;
  if (!c) return;
  if (c === "otra") { estado.halladas.clear(); estado.vela = estado.leida = estado.viajado = false; guardar(); contador(); pintar(); }
  $("#carta").close();
});
$("#carta").addEventListener("close", () => { if (estado.leida) nota("La arena ha empezado a brillar. Gíralo.", "El reloj se ha despertado", $("[data-a=reloj]")); });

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
  personaje: (g, id) => nota(C.personajes[id].f, C.personajes[id].t, g),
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
$("#musica").onclick = e => {
  iniciarAudio(); sonando = !sonando;
  e.currentTarget.setAttribute("aria-pressed", sonando);
  e.currentTarget.textContent = sonando ? "Silenciar" : "Música";
  salida.gain.setTargetAtTime(sonando ? .5 : 0, audio.currentTime, .15);
  clearInterval(relojMusica);
  if (sonando) { siguiente = Math.max(siguiente, audio.currentTime + .1); programar(); relojMusica = setInterval(programar, 400); }
};

/* ---------- Inicio ---------- */
$("#para").textContent = C.nombre ? `Para ${C.nombre}` : "Para ti";
$("#encender").onclick = () => { document.body.classList.add("encendida"); $("#sala").inert = false; $("#pista").focus({ preventScroll: true }); };
let relojTam;
addEventListener("resize", () => {
  clearTimeout(relojTam);
  relojTam = setTimeout(() => {
    if ((innerWidth < innerHeight) !== vertical && !$("#deseo")?.matches(":focus")) pintar();
    if ($("#libro").open && abierto !== "deseos") hojas();
  }, 150);
});
contador(); pintar();
