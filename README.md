# regalo-joel

**La biblioteca de Nochebuena**: una página interactiva para regalar a una amante de los libros.

Hay una estantería con frases, una mesa con tres libros, un árbol donde se cuelgan deseos, un cuadro que abre un álbum y cinco mariposas doradas escondidas. Al encontrarlas todas se abre el cajón de la estantería, que guarda una carta.

## Verla

Abre `index.html` en el navegador. No hay nada que instalar.

Para ver el viaje en 3D en tu ordenador hace falta un servidor local (`python3 -m http.server`); abierto como archivo suelto, el viaje usa imágenes planas. El 3D carga Three.js desde jsDelivr.

## El viaje al futuro

Después de leer la carta, el reloj de arena de la estantería se despierta. Al girarlo empieza un viaje en 3D con cuatro paradas (carpeta `viaje/`): Joel toma un avión en Ecuador, vuela, Andrea espera en México y allí se encuentran. Dos de esas imágenes aparecen en el álbum cuando se completa, y la del encuentro pasa al cuadro de la sala.

## Personalizarla

Todos los textos están en [`contenido.js`](contenido.js):

- `nombre`: el nombre de ella. Si se deja vacío, la página dice «Para ti».
- `firma`: quién hace el regalo.
- `carta`: el mensaje final.
- `dedicatoria`: las páginas del segundo libro.
- `album`: las fotos (carpeta `album/`) y sus pies. Se ven de dos en dos, en el orden de la lista, y se amplían al tocarlas.
- `viaje`: las cuatro paradas y el final del viaje al futuro.
- `personajes`: lo que dicen Joel y Andrea bajo el árbol.
- `estanteria`: los títulos y las frases de los lomos.

- `musica`: qué suena en la sala, en el viaje, con la carta y en el álbum.

Las canciones se reproducen desde YouTube, así que necesitan internet y un servidor (no funcionan abriendo `index.html` como archivo suelto). Si YouTube no carga, en la sala suena una caja de música.

## Dónde están las mariposas (spoiler)

1. En el alféizar de la ventana.
2. Entre las ramas del árbol.
3. En la última página de *El jardín de las mariposas*.
4. Detrás del libro torcido de la estantería.
5. Junto a la vela, al encenderla.

Los deseos y el progreso se guardan solo en el navegador de quien visita la página.

## La historieta

Está apoyada en la maceta del árbol. Joel y Andrea buscan la estrella de Navidad y, al tocarla en la última página, vuela hasta la punta y enciende el árbol. Las viñetas se dibujan en [`historieta.js`](historieta.js) y los diálogos están en `contenido.js`.

## Los materiales

La madera, el cuero, el papel, el abeto, las cortinas y el paisaje se pintan al cargar la página en [`texturas.js`](texturas.js). No son imágenes descargadas; los colores y las formas se cambian ahí.
