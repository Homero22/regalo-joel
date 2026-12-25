"use strict";
/* Una canción para cada momento. Las canciones suenan en reproductores de YouTube
   y el mensaje de voz es un archivo propio. Se eligen en contenido.js. */
const Musica = (() => {
  const M = CONTENIDO.musica, voz = $("#voz"), discos = {};
  let momento = null, encendida = false, subida;
  if (M.album) voz.src = M.album; else voz.remove();

  // YouTube da error si el reproductor nace oculto: cada uno se crea con su ventana ya abierta
  function crear(id) {
    if (discos[id] || !M[id] || !window.YT?.Player) return;
    const caja = $("#disco-" + id); if (!caja) return; // el álbum es un archivo, no un vídeo
    const d = discos[id] = { caja, listo: false, falla: false };
    const hueco = document.createElement("div"); caja.prepend(hueco);
    // Tocar la caja de la radio (fuera de la pantalla) pausa o reanuda la canción
    caja.onclick = () => {
      if (!d.listo) return;
      if (!encendida) $("#musica").click();
      else if (d.yt.getPlayerState() === YT.PlayerState.PLAYING) d.yt.pauseVideo();
      else d.yt.playVideo();
    };
    d.yt = new YT.Player(hueco, {
      width: 200, height: 113, videoId: M[id], host: "https://www.youtube-nocookie.com",
      playerVars: { playsinline: 1, loop: 1, playlist: M[id], rel: 0, origin: location.origin },
      events: {
        onReady() { d.listo = true; d.yt.getIframe().title = "Canción de este momento"; aplicar(); },
        onStateChange(e) { if (e.data === YT.PlayerState.PLAYING) { caja.classList.remove("espera"); if (momento !== id) d.yt.pauseVideo(); } },
        onAutoplayBlocked() { caja.classList.add("espera"); },
        onError() { d.falla = true; caja.hidden = true; aplicar(); }
      }
    });
  }
  function aplicar() {
    clearInterval(subida);
    for (const [id, d] of Object.entries(discos)) {
      if (!d.listo || d.falla) continue;
      if (encendida && id === momento) {
        let v = 0; d.yt.setVolume(0); d.yt.playVideo();
        subida = setInterval(() => { v += 5; d.yt.setVolume(v); if (v >= 70) clearInterval(subida); }, 90);
      } else d.yt.pauseVideo();
    }
    if (M.album) { if (encendida && momento === "album") voz.play().catch(() => {}); else voz.pause(); }
    // Si YouTube no está disponible, en la sala suena la caja de música
    cajaDeMusica(encendida && momento === "sala" && (sinYouTube || !!discos.sala?.falla));
  }
  let sinYouTube = !M.sala;
  function poner(id) {
    if (id === momento) return;
    momento = id;
    if (id === "album" && M.album) voz.currentTime = 0;
    crear(id); aplicar();
  }
  function encender(si) { encendida = si; aplicar(); }

  window.onYouTubeIframeAPIReady = () => { crear("sala"); if (momento) crear(momento); };
  const s = document.createElement("script"); s.src = "https://www.youtube.com/iframe_api";
  s.onerror = () => { sinYouTube = true; aplicar(); };
  document.head.append(s);
  return { poner, encender, estado: () => ({ momento, encendida, voz: !voz.paused, discos: Object.fromEntries(Object.entries(discos).map(([k, d]) => [k, { listo: d.listo, falla: d.falla, estado: d.listo ? d.yt.getPlayerState() : null, t: d.listo ? d.yt.getCurrentTime() : null }])) }) };
})();
