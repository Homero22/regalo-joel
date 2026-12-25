"use strict";
/* Viaje al futuro: túnel 3D (Three.js) con cuatro paradas: Joel sale de Ecuador y se encuentra con Andrea en México. Los textos están en contenido.js.
   Si no hay WebGL o no carga la librería, el mismo viaje funciona con imágenes planas. */
const Viaje = (() => {
  const LIB = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js";
  const V = CONTENIDO.viaje, LARGO = 170, PARADAS = V.paradas.map((_, i) => LARGO * (i + 1));
  const lim = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  // Qué parte de cada foto se encuadra en vertical, dónde se toca (en píxeles de 1600x900)
  // (alto, dx y dy ajustan el encuadre en horizontal) y qué zonas están más cerca: [x, y, ancho, alto, cercanía 0-1]
  const ESCENAS = [
    { fx: .62, fw: .58, dx: -.45, dy: .4, alto: 8.9, toque: [1310, 235], cerca: [[900, 480, 330, 850, .45], [1420, 520, 420, 900, .35]] },
    { fx: .5, fw: .68, toque: [1060, 250], vuelo: 1.1, cerca: [[480, 560, 560, 800, .85], [1560, 450, 160, 900, .9]] },
    { fx: .5, fw: .46, dy: .2, alto: 8.7, toque: [787, 368], cerca: [[757, 500, 260, 720, .5], [1480, 450, 260, 700, .5], [90, 640, 200, 300, .6]] },
    { fx: .56, fw: .54, dy: .2, alto: 8.7, toque: [779, 330], cerca: [[790, 480, 330, 830, .55], [480, 765, 300, 160, .9], [200, 240, 480, 460, .4]] }
  ], ULTIMA = ESCENAS.length - 1;
  let THREE, d, motor, pos, vel, sig, fase, pulsado, raf, antes, mx, my, toques;
  const el = s => d.querySelector(s);

  /* ---------- Motor 3D ---------- */
  async function motor3D(lienzo) {
    THREE = THREE || await import(LIB);
    const R = new THREE.WebGLRenderer({ canvas: lienzo, alpha: true, antialias: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 2));
    const esc3 = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, .1, 420);
    const az = (a, b) => a + Math.random() * (b - a);
    const libreDe = p => PARADAS.every(s => p < s - 6 || p > s + 26);
    const sitio = (a, b) => { let p; do p = az(a, b); while (!libreDe(p)); return p; };
    const FIN = PARADAS.at(-1) + 90;

    // Estrellas: se estiran con la velocidad
    const n = 1500, ep = new Float32Array(n * 6), ec = new Float32Array(n * 2);
    for (let i = 0; i < n; i++) {
      const a = az(0, 6.283), r = az(7, 70), z = -az(0, FIN);
      ep.set([Math.cos(a) * r, Math.sin(a) * r, z, Math.cos(a) * r, Math.sin(a) * r, z], i * 6); ec[i * 2 + 1] = 1;
    }
    const eg = new THREE.BufferGeometry();
    eg.setAttribute("position", new THREE.BufferAttribute(ep, 3)); eg.setAttribute("cola", new THREE.BufferAttribute(ec, 1));
    const em = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { largo: { value: .1 } },
      vertexShader: "attribute float cola;uniform float largo;varying float a;void main(){a=1.-cola*.9;vec3 p=position;p.z-=cola*largo;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}",
      fragmentShader: "varying float a;void main(){gl_FragColor=vec4(1.,.93,.84,a*.85);}" });
    const estrellas = new THREE.LineSegments(eg, em); estrellas.frustumCulled = false; esc3.add(estrellas);

    // Torres translúcidas: naranja en la base, violeta arriba
    const tg = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), tc = [], aba = new THREE.Color("#ff9a3d"), arr = new THREE.Color("#7a2bb5");
    for (let i = 0; i < tg.attributes.position.count; i++) tc.push(...(tg.attributes.position.getY(i) > .5 ? arr : aba).toArray());
    tg.setAttribute("color", new THREE.Float32BufferAttribute(tc, 3));
    const tm = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .17, blending: THREE.AdditiveBlending, depthWrite: false });
    for (let i = 0; i < 64; i++) {
      const t = new THREE.Mesh(tg, tm), lado = i % 2 ? 1 : -1;
      t.position.set(lado * az(7, 26), -16, -sitio(20, FIN)); t.scale.set(az(2.5, 6), az(22, 50), az(2.5, 6)); t.rotation.y = az(0, 1.5); esc3.add(t);
    }

    // Libros y páginas que flotan
    const obj = new THREE.Object3D(), color = new THREE.Color();
    const enjambre = (geo, mat, cant, desde, hasta, r0, r1, colores, dentro) => {
      const m = new THREE.InstancedMesh(geo, mat, cant), datos = [], h = dentro && new THREE.InstancedMesh(dentro[0], dentro[1], cant);
      if (h) { h.frustumCulled = false; esc3.add(h); }
      for (let i = 0; i < cant; i++) {
        datos.push({ a: az(0, 6.283), r: az(r0, r1), z: -sitio(desde, hasta), g: az(-.9, .9), v: az(.04, .16), f: az(0, 6) });
        m.setColorAt(i, color.set(colores[i % colores.length]));
      }
      m.frustumCulled = false; esc3.add(m);
      return t => {
        datos.forEach((q, i) => {
          const a = q.a + t * q.v;
          obj.position.set(Math.cos(a) * q.r, Math.sin(a) * q.r, q.z); obj.rotation.set(q.f + t * q.g, q.f * 2 + t * q.g * .7, q.f);
          obj.updateMatrix(); m.setMatrixAt(i, obj.matrix); h?.setMatrixAt(i, obj.matrix);
        });
        m.instanceMatrix.needsUpdate = true; if (h) h.instanceMatrix.needsUpdate = true;
      };
    };
    // Cada libro: dos tapas y un lomo de cuero, con el bloque de páginas dentro
    const textura = (c, color = true) => { const t = new THREE.CanvasTexture(c); if (color) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
    const unir = cajas => {
      const pos3 = [], nor = [], uvs = [], ind = [];
      cajas.forEach(([w, h, p, x, y, z]) => { const b = new THREE.BoxGeometry(w, h, p).translate(x, y, z), n0 = pos3.length / 3; pos3.push(...b.attributes.position.array); nor.push(...b.attributes.normal.array); uvs.push(...b.attributes.uv.array); ind.push(...[...b.index.array].map(i => i + n0)); });
      const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos3, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(ind); return g;
    };
    const tapaCuero = document.createElement("canvas"); tapaCuero.width = tapaCuero.height = 256;
    { const g = tapaCuero.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256); g.drawImage(Pintura.lienzoCuero(), 0, 0); g.strokeStyle = "#ffd98a"; g.lineWidth = 5; g.strokeRect(18, 14, 220, 228); g.lineWidth = 2; g.strokeRect(28, 22, 200, 212); }
    const mapaTapa = textura(tapaCuero);
    const cuero = new THREE.MeshStandardMaterial({ map: mapaTapa, bumpMap: mapaTapa, bumpScale: 1.5, roughness: .52, metalness: .08 }), cantos = new THREE.MeshStandardMaterial({ color: "#ead9b4", roughness: .95 });
    const libros = enjambre(unir([[1.1, 1.6, .05, 0, 0, .165], [1.1, 1.6, .05, 0, 0, -.165], [.06, 1.6, .38, -.55, 0, 0]]), cuero, 120, 7, 125, 3.2, 13, ["#7b1f2d", "#2f5d4c", "#a8762c", "#2c4460", "#8d4a35", "#d8c49a", "#4b2a44"], [new THREE.BoxGeometry(1.02, 1.5, .28), cantos]);
    const hojaG = new THREE.PlaneGeometry(.8, 1.1, 10, 6), hp = hojaG.attributes.position;
    for (let i = 0; i < hp.count; i++) { const x = hp.getX(i), y = hp.getY(i); hp.setZ(i, .5 * x * x + .22 * Math.sin(x * 3 + y * 2.6)); }
    hojaG.computeVertexNormals();
    const hojasSueltas = enjambre(hojaG, new THREE.MeshStandardMaterial({ map: textura(Pintura.impresa()), side: THREE.DoubleSide, roughness: .9 }), 150, 60, FIN, 3.5, 15, ["#f4e8cc", "#e8d3b0", "#ffe9c4"]);
    esc3.fog = new THREE.Fog("#3a1650", 30, 125);
    esc3.add(new THREE.HemisphereLight("#a48cff", "#ff8a4a", 1.5)); const luz = new THREE.DirectionalLight("#ffd09a", 2.8); luz.position.set(2, 3, 5); esc3.add(luz);
    const farol = new THREE.PointLight("#ffb765", 45, 26, 1.8); esc3.add(farol); // lo llevan las mariposas

    // Nebulosas al fondo, siempre a la misma distancia
    const mapaNube = textura(Pintura.nebulosa()), nubes = [[-70, 45, 210, .5, 0], [85, 20, 190, .42, 2], [5, -60, 250, .4, 4]].map(([x, y, s, o, g]) => {
      const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: mapaNube, transparent: true, opacity: o, rotation: g, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false }));
      m.scale.setScalar(s); m.renderOrder = -2; m.userData = { x, y, g }; esc3.add(m); return m;
    });

    // Las cinco mariposas guían el camino
    const cm = document.createElement("canvas"); cm.width = 80; cm.height = 128;
    const x2 = cm.getContext("2d"); x2.scale(2, 2); x2.translate(1, 32); x2.fillStyle = "#ffc95c"; x2.strokeStyle = "#8a5714"; x2.lineWidth = 2; const ruta = new Path2D(ALA); x2.fill(ruta); x2.stroke(ruta);
    const mt = new THREE.CanvasTexture(cm); mt.colorSpace = THREE.SRGBColorSpace;
    const mm = new THREE.MeshBasicMaterial({ map: mt, transparent: true, side: THREE.DoubleSide, depthWrite: false }), ala = new THREE.PlaneGeometry(.4, .64).translate(.2, 0, 0);
    const guias = Array.from({ length: 5 }, () => { const g = new THREE.Group(), a = new THREE.Mesh(ala, mm), b = new THREE.Mesh(ala, mm); a.renderOrder = b.renderOrder = 4; g.add(a, b); esc3.add(g); return g; });

    // Fotos con relieve: la cercanía se pinta en un lienzo pequeño y desplaza los vértices
    const borde = document.createElement("canvas"); borde.width = 128; borde.height = 72;
    const bx = borde.getContext("2d"), px = bx.createImageData(128, 72);
    for (let y = 0; y < 72; y++) for (let x = 0; x < 128; x++) {
      const s = v => { v = lim(v); return v * v * (3 - 2 * v); }, k = 255 * s(Math.min(x, 127 - x) / 8) * s(Math.min(y / 7, (71 - y) / 12));
      px.data.set([k, k, k, 255], (y * 128 + x) * 4);
    }
    bx.putImageData(px, 0, 0); const alfa = new THREE.CanvasTexture(borde);
    const carga = new THREE.TextureLoader();
    const fotos = await Promise.all(V.paradas.map(async (p, i) => {
      const tex = await carga.loadAsync(p.foto); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const c = document.createElement("canvas"); c.width = 160; c.height = 90; const g = c.getContext("2d", { willReadFrequently: true });
      const suelo = g.createLinearGradient(0, 52, 0, 90); suelo.addColorStop(0, "#000"); suelo.addColorStop(1, "#bbb"); g.fillStyle = suelo; g.fillRect(0, 0, 160, 90);
      ESCENAS[i].cerca.forEach(([x, y, w, h, k]) => {
        g.save(); g.translate(x / 10, y / 10); g.scale(w / 20, h / 20);
        const r = g.createRadialGradient(0, 0, .62, 0, 0, 1.25), v = Math.round(k * 255); r.addColorStop(0, `rgba(${v},${v},${v},1)`); r.addColorStop(1, `rgba(${v},${v},${v},0)`);
        g.fillStyle = r; g.fillRect(-1.3, -1.3, 2.6, 2.6); g.restore();
      });
      const dat = g.getImageData(0, 0, 160, 90).data, prof = (u, v) => dat[(Math.min(89, v * 90 | 0) * 160 + Math.min(159, u * 160 | 0)) * 4] / 255 * 1.25;
      const geo = new THREE.PlaneGeometry(16, 9, 128, 72), P = geo.attributes.position, uv = geo.attributes.uv;
      for (let k = 0; k < P.count; k++) P.setZ(k, prof(uv.getX(k), 1 - uv.getY(k)));
      const mat = new THREE.MeshBasicMaterial({ map: tex, alphaMap: alfa, transparent: true, opacity: 0, depthWrite: false, fog: false });
      const m = new THREE.Mesh(geo, mat); m.renderOrder = 2; esc3.add(m);
      return { m, mat, brillo: i === ULTIMA ? .28 : 1, meta: i === ULTIMA ? .28 : 1, prof, D: 8 };
    }));

    // Chispas
    const M = 420, cp = new Float32Array(M * 3).fill(9999), cc = new Float32Array(M * 3), vivas = Array.from({ length: M }, () => ({ v: 0 })); let turno = 0;
    const cg = new THREE.BufferGeometry(); cg.setAttribute("position", new THREE.BufferAttribute(cp, 3)); cg.setAttribute("color", new THREE.BufferAttribute(cc, 3));
    const cb = document.createElement("canvas"); cb.width = cb.height = 64; const q = cb.getContext("2d"), rg = q.createRadialGradient(32, 32, 0, 32, 32, 32);
    rg.addColorStop(0, "#fff"); rg.addColorStop(.25, "rgba(255,255,255,.7)"); rg.addColorStop(1, "rgba(255,255,255,0)"); q.fillStyle = rg; q.fillRect(0, 0, 64, 64); const punto = new THREE.CanvasTexture(cb);
    const chispas = new THREE.Points(cg, new THREE.PointsMaterial({ size: .16, map: punto, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); chispas.frustumCulled = false; chispas.renderOrder = 3; esc3.add(chispas);
    const emitir = (o, cant, tono, fuerza, subida) => { for (let i = 0; i < cant; i++) { const k = turno++ % M; cp.set([o.x + az(-.25, .25), o.y + az(-.1, .2), o.z + az(0, .3)], k * 3); vivas[k] = { v: 1, x: az(-1, 1) * fuerza, y: subida + az(-1, 1) * fuerza, z: az(-.2, .8) * fuerza, c: color.set(tono).toArray() }; } };
    const lucero = new THREE.Sprite(new THREE.SpriteMaterial({ map: punto, color: "#fff0c0", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); lucero.scale.setScalar(1.3); lucero.renderOrder = 3; lucero.visible = false; esc3.add(lucero);
    // Resplandor del fuego sobre la foto
    const lumbre = new THREE.Sprite(new THREE.SpriteMaterial({ map: punto, color: "#ff8a35", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, fog: false })); lumbre.scale.set(9, 6, 1); lumbre.renderOrder = 3; lumbre.visible = false; esc3.add(lumbre);

    const enFoto = (i, [x, y]) => { const u = x / 1600, v = y / 900, f = fotos[i]; return new THREE.Vector3((u - .5) * 16, (.5 - v) * 9, f.m.position.z + f.prof(u, v) + .15); };
    const estrellaEn = t => { const p = enFoto(1, ESCENAS[1].toque), v = ESCENAS[1].vuelo; p.x += Math.sin(t * .55) * v; p.y += Math.sin(t * 1.1) * .4; p.z += .4; return p; };
    function medir() {
      const w = lienzo.clientWidth, h = lienzo.clientHeight; R.setSize(w, h, false); cam.aspect = w / h;
      fotos.forEach((f, i) => { f.D = (cam.aspect < 1 ? 16 * ESCENAS[i].fw / cam.aspect : Math.min((ESCENAS[i].alto ? 15.8 : 14) / cam.aspect, ESCENAS[i].alto || 7.9)) / 1.1547; f.m.position.z = -(PARADAS[i] + f.D); });
    }
    medir();
    let reloj = 0, pan = 0, sx = 0, sy = 0, ascua = 0;
    return {
      medir,
      efecto(i, k) {
        if (i === 0) emitir(enFoto(0, ESCENAS[0].toque), 110, "#ffc56b", 1.4, .6);
        if (i === 1) { emitir(estrellaEn(reloj), 150, "#ffe9b0", 2.4, .2); lucero.visible = false; }
        if (i === 2) emitir(enFoto(2, ESCENAS[2].toque), 35 + k * 30, "#ff7fa8", .8 + k * .4, .9);
        if (i === ULTIMA) { fotos[i].meta = 1; emitir(enFoto(i, ESCENAS[i].toque), 220, "#ffb3d1", 2.6, .7); }
      },
      donde(i) {
        const p = (i === 1 ? estrellaEn(reloj) : enFoto(i, ESCENAS[i].toque)).project(cam);
        return [lim((p.x + 1) / 2 * innerWidth, 44, innerWidth - 44), lim((1 - p.y) / 2 * innerHeight, 90, innerHeight - 80)];
      },
      pintar(dt) {
        reloj += dt; const v = vel / 55;
        libros(reloj); hojasSueltas(reloj);
        const k = PARADAS.reduce((a, s, i) => Math.abs(s - pos) < Math.abs(PARADAS[a] - pos) ? i : a, 0);
        const w = lim(1 - Math.abs(PARADAS[k] - pos) / 45), vert = cam.aspect < 1, E = ESCENAS[k];
        // En vertical, la última parada empieza en el letrero y luego se desliza hasta ellos
        const meta = E.pan && fotos[k].meta < 1 ? E.pan - E.fx : 0;
        pan = E.pan ? (quieto || w < .3 ? meta : pan + (meta - pan) * Math.min(1, dt * 1.1)) : 0;
        const cx = vert ? (E.fx + pan - .5) * 16 * w : (E.dx || 0) * w, cy = (vert ? .1 : E.dy || 0) * w;
        const vaiven = quieto ? 0 : Math.sin(reloj * .45) * .35;
        sx += (mx + vaiven - sx) * Math.min(1, dt * 4); sy += (my - sy) * Math.min(1, dt * 4);
        const amp = vert ? 1.5 : .85;
        cam.position.set(cx + sx * amp, cy + sy * .4, -pos); cam.lookAt(cx + sx * amp * .15, cy, -pos - fotos[k].D); cam.rotation.z += Math.sin(pos * .02) * .12 * (1 - w);
        cam.fov = 60 + v * 32 * (1 - w * .6); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
        farol.position.set(cx, cy + 1, -pos - 5);
        nubes.forEach(n => { n.position.set(cx + n.userData.x, cy + n.userData.y, -pos - 200); n.material.rotation = n.userData.g + (quieto ? 0 : reloj * .006); });
        lumbre.visible = !!E.fuego && w > .3; if (lumbre.visible) { lumbre.position.copy(enFoto(k, E.fuego)); lumbre.material.opacity = (w - .3) * .34 * fotos[k].brillo * (quieto ? 1 : .82 + .12 * Math.sin(reloj * 11) + .1 * Math.sin(reloj * 17.3)); }
        em.uniforms.largo.value = .12 + v * 9;
        fotos.forEach((f, i) => {
          const dist = PARADAS[i] + f.D - pos;
          f.mat.opacity = dist > f.D ? lim((f.D + 75 - dist) / 55) : lim((dist - 2.2) / (f.D - 2.2)); f.m.visible = f.mat.opacity > 0;
          f.brillo += (f.meta - f.brillo) * Math.min(1, dt * 1.6);
          f.mat.color.setScalar(f.meta > .5 && f.brillo < .8 && !quieto ? f.brillo * (Math.random() > .25 ? 1.2 : .55) : f.brillo);
        });
        guias.forEach((g, i) => {
          const a = reloj * .7 + i * 1.257; g.position.set(cx + Math.cos(a) * (1.5 + i * .22), cy + Math.sin(a * 1.3) * 1.1 + 1, -pos - 6.2 - i * .5 + w * .9);
          g.rotation.set(-.9, 0, Math.sin(a) * .4); const f = .35 + Math.abs(Math.sin(reloj * 9 + i)) * .95; g.children[0].rotation.y = -f; g.children[1].rotation.y = Math.PI + f; g.visible = w < .85;
        });
        lucero.visible = sig === 1 && fase === "toque"; if (lucero.visible) lucero.position.copy(estrellaEn(reloj));
        ascua += dt;
        if (ascua > .09 && w > .6 && ESCENAS[k].fuego && !quieto) { ascua = 0; emitir(enFoto(k, ESCENAS[k].fuego), 1, "#ff8a30", .25, 1.1); }
        vivas.forEach((c, i) => {
          if (c.v <= 0) return; c.v -= dt * .55; c.y -= dt * .35;
          if (c.v <= 0) { cp[i * 3] = 9999; return; }
          cp[i * 3] += c.x * dt; cp[i * 3 + 1] += c.y * dt; cp[i * 3 + 2] += c.z * dt; cc.set(c.c.map(n => n * c.v), i * 3);
        });
        cg.attributes.position.needsUpdate = cg.attributes.color.needsUpdate = true;
        R.render(esc3, cam);
      },
      fin() { esc3.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); R.dispose(); R.forceContextLoss(); }
    };
  }

  /* ---------- Versión plana ---------- */
  function motorPlano() {
    const caja = el("#plano"); caja.innerHTML = V.paradas.map(p => `<img src="${esc(p.foto)}" alt="">`).join("");
    const f = [...caja.children]; f[ULTIMA].style.filter = "brightness(.35)";
    return { medir() {}, fin() { caja.innerHTML = ""; }, donde: () => [innerWidth / 2, innerHeight * .45],
      efecto(i) { if (i === ULTIMA) f[i].style.filter = ""; },
      pintar() { f.forEach((m, i) => { const x = Math.abs(PARADAS[i] - pos); m.style.opacity = lim(1 - x / 60); m.style.transform = `scale(${1 + x / 300})`; }); } };
  }

  /* ---------- Conducción ---------- */
  const orden = t => { el("#avanzar").textContent = t; };
  function llegar() {
    pos = PARADAS[sig]; vel = 0; fase = "toque"; toques = 0; pulsado = false;
    const p = V.paradas[sig];
    el("#cuando").textContent = p.cuando; el("#pie").textContent = "";
    el("#toque").lastElementChild.textContent = p.accion; el("#toque").hidden = false; el("#avanzar").hidden = true; el("#toque").focus({ preventScroll: true });
  }
  function tocar3() {
    if (fase !== "toque") return;
    motor.efecto(sig, ++toques); campana();
    const faltan = (V.paradas[sig].toques || 1) - toques;
    if (faltan > 0) { el("#toque").lastElementChild.textContent = faltan === 1 ? "Una vez más" : "Más fuerte"; return; }
    el("#toque").hidden = true; el("#pie").textContent = V.paradas[sig].plan; fase = "leer";
    if (sig === PARADAS.length - 1) { el("#saltar").hidden = true; fase = "fin"; setTimeout(final, quieto ? 2500 : 5200); }
    else { orden("Mantén pulsado para seguir"); el("#avanzar").hidden = false; el("#avanzar").focus({ preventScroll: true }); }
  }
  function partir() { sig++; fase = "viaje"; el("#pie").textContent = ""; el("#cuando").textContent = "Hacia adelante"; }
  function final() {
    if (!d.open || fase !== "fin") return;
    estado.viajado = true; guardar(); pintar();
    el("#pie").textContent = "";
    const f = el("#final"), F = V.final;
    f.innerHTML = `<h2 tabindex="-1">${esc(F.titulo)}</h2><p>${esc(F.texto)}</p><div>${F.respuestas.map((r, i) => `<button type="button" data-r="${i}">${esc(r.boton)}</button>`).join("")}</div>`;
    f.hidden = false; f.firstElementChild.focus();
  }
  function pulsar(si) {
    if (si && fase === "leer") partir();
    if (fase !== "viaje") { pulsado = false; return; }
    if (si && quieto) { pos = PARADAS[sig]; llegar(); return; }
    pulsado = si; d.classList.toggle("en-marcha", si); if (!si) orden("Mantén pulsado para viajar");
    else orden("Suelta para frenar el tiempo");
  }
  function cuadroSig(t) {
    if (!d.open) return;
    const dt = Math.min(.05, (t - antes) / 1000 || 0); antes = t;
    if (fase === "viaje") {
      const falta = PARADAS[sig] - pos;
      vel += ((pulsado ? 55 : 0) - vel) * Math.min(1, dt * 1.7); vel = Math.min(vel, falta * 1.5 + .6); pos += vel * dt;
      if (PARADAS[sig] - pos < .15) llegar();
    }
    el("#avance").style.transform = `scaleX(${pos / PARADAS.at(-1)})`;
    motor.pintar(dt);
    if (fase === "toque") { const [x, y] = motor.donde(sig); const t = el("#toque"), e = t.lastElementChild, m = e.offsetWidth / 2 + 10; t.style.transform = `translate(${x}px,${y}px)`; e.style.left = `${lim(x, m, innerWidth - m) - x}px`; t.classList.toggle("abajo", y < innerHeight / 2); }
    raf = requestAnimationFrame(cuadroSig);
  }
  function preparar() {
    d = document.querySelector("#viaje");
    el("#toque").onclick = tocar3;
    el("#volver").onclick = () => d.close();
    el("#saltar").onclick = () => { if (fase === "toque") { while (fase === "toque") tocar3(); } else { if (fase === "leer") partir(); if (fase === "viaje") llegar(); } };
    const b = el("#avanzar"), soltar = () => { if (pulsado) pulsar(false); };
    d.addEventListener("pointerdown", e => { if (e.target === b || e.target.closest("#lienzo,#plano")) pulsar(true); });
    addEventListener("pointerup", soltar); addEventListener("pointercancel", soltar); addEventListener("blur", soltar);
    d.addEventListener("pointermove", e => { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; });
    addEventListener("deviceorientation", e => { if (d.open && e.gamma != null) { mx = lim(e.gamma / 25, -1, 1); my = lim((e.beta - 45) / 30, -1, 1); } });
    b.addEventListener("keydown", e => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); pulsar(true); } });
    b.addEventListener("keyup", e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); soltar(); } });
    d.addEventListener("contextmenu", e => e.preventDefault());
    addEventListener("resize", () => { if (d.open && motor) motor.medir(); });
    el("#final").addEventListener("click", e => {
      const r = e.target.dataset.r; if (r == null) return;
      if (r === "volver") return d.close();
      el("#final").innerHTML = `<h2 tabindex="-1">${esc(V.final.respuestas[r].respuesta)}</h2><div><button type="button" data-r="volver">Volver a la biblioteca</button></div>`; el("#final").firstElementChild.focus(); campana();
    });
    d.addEventListener("close", () => { Musica.poner("sala"); cancelAnimationFrame(raf); pulsado = false; fase = "nada"; motor?.fin(); motor = null; if (estado.viajado) nota("Hay una página nueva en el álbum.", "De vuelta", document.querySelector("[data-a=album]")); });
  }
  async function empezar() {
    if (!d) preparar();
    if (d.open) return;
    pos = 0; vel = 0; sig = 0; mx = my = 0; pulsado = false; fase = "carga"; antes = 0;
    d.className = ""; el("#final").hidden = el("#toque").hidden = el("#avanzar").hidden = true; el("#saltar").hidden = false; el("#pie").textContent = ""; el("#cuando").textContent = "El reloj está girando";
    d.showModal(); Musica.poner("viaje");
    // Un lienzo nuevo en cada viaje: el contexto WebGL anterior ya se liberó
    const l = document.createElement("canvas"); l.id = "lienzo"; l.setAttribute("aria-hidden", "true"); el("#lienzo").replaceWith(l);
    let m;
    try { m = await motor3D(l); } catch (e) { console.warn("Viaje sin 3D:", e); m = motorPlano(); }
    if (!d.open) { m.fin(); return; }
    motor = m; fase = "viaje"; d.classList.add("lista"); el("#cuando").textContent = "Hoy"; orden(quieto ? "Viajar" : "Mantén pulsado para viajar");
    el("#avanzar").hidden = false; el("#avanzar").focus({ preventScroll: true });
    raf = requestAnimationFrame(cuadroSig);
  }
  return { empezar, estado: () => ({ pos, vel, sig, fase, tresD: !!THREE }) };
})();
