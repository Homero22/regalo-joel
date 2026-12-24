// Todo lo que se lee en la página está aquí. Cambia los textos entre comillas.
const CONTENIDO = {
  nombre: "Andrea García",  // Ejemplo: "Lucía". Vacío = «Para ti»
  firma: "Joel",   // Ejemplo: "Joel". Vacío = sin firma

  // Libro 1 de la mesa
  jardin: [
    { titulo: "El jardín de las mariposas", parrafos: ["Dot Hutchison", "Thriller psicológico, 2016. Primer libro de la serie The Collector."] },
    { titulo: "Sin spoilers", parrafos: [
      "Una joven rescatada se sienta frente a dos agentes del FBI y empieza a contar su historia. Ellos hacen las preguntas, pero es ella quien decide cuánto saben.",
      "Es una novela oscura y dura, de las que se leen con la luz encendida." ] },
    { titulo: "La serie", parrafos: ["The Butterfly Garden (2016)", "The Roses of May (2017)", "The Summer Children (2018)", "The Vanishing Season (2019)"] },
    { titulo: "Entre las páginas", parrafos: ["De este libro nos quedamos con las mariposas. Las de aquí son de papel y vuelan adonde quieren.", "Una de ellas te estaba esperando. Tócala."], mariposa: true }
  ],

  // Libro 2 de la mesa
  dedicatoria: [
    { titulo: "Dedicatoria", parrafos: ["Para quien siempre lleva un libro en el bolso, por si acaso."] },
    { titulo: "Capítulo uno", parrafos: ["Hay personas que leen para pasar el rato. Tú lees como quien abre una ventana: entra aire, entra luz y la habitación ya no es la misma."] },
    { titulo: "Capítulo dos", parrafos: ["Por las veces que dijiste «un capítulo más» y fueron cinco.", "Por los finales que te enfadaron y los personajes que echas de menos como si fueran amigos."] },
    { titulo: "Capítulo tres", parrafos: ["Esta biblioteca es tuya. Toca los lomos, enciende la vela y busca bien: hay algo guardado en el cajón."] }
  ],

  // Libro 3 de la mesa
  deseos: { titulo: "Nuestro próximo capítulo", parrafos: ["Este libro está en blanco porque todavía no ha pasado.", "Escribe un deseo o el próximo libro que quieres leer. Quedará colgado en el árbol."] },

  // Las páginas con futuro: true aparecen solo después del viaje.
  // Álbum: se abre con el cuadro de la sala
  album: [
    { titulo: "Los forajidos", retratos: [{ foto: "album/joel.webp", pie: "Joel" }, { foto: "album/andre.webp", pie: "Andre" }] },
    { foto: "album/hoguera.webp", pie: "Una hoguera, dos forajidos y ninguna prisa.", alt: "Joel y Andre sentados frente a frente junto a una hoguera en el desierto" },
    { foto: "album/atardecer.webp", pie: "El mejor asiento para ver acabarse el mundo, o el día.", alt: "Joel y Andre de espaldas, mirando el atardecer en el desierto" },
    { futuro: true, foto: "album/forajidos.webp", pie: "3 a. m. Y todavía no queremos irnos.", alt: "Joel abraza a Andre junto al fuego mientras se pone el sol" }
  ],
  personajes: {
    joel: { t: "Joel", f: "Conejo de guardia. Ha venido hasta debajo del árbol solo para verte abrir esto." },
    andre: { t: "Andre", f: "El único fantasma que llega a una biblioteca y se queda a leer." }
  },

  // Viaje al futuro: se abre con el reloj de arena, después de leer la carta
  viaje: {
    paradas: [
      { foto: "album/hoguera.webp", cuando: "Una noche cualquiera", accion: "Aviva el fuego", toques: 3, plan: "Sentarnos frente a frente y que la conversación dure más que la leña." },
      { foto: "album/atardecer.webp", cuando: "Muchos atardeceres después", accion: "Atrapa la estrella", plan: "Conducir sin mapa, con un libro en la guantera y tu música puesta." },
      { foto: "album/forajidos.webp", cuando: "3:00 a. m.", accion: "Enciende el neón", plan: "Y que den las tres de la mañana sin que ninguno quiera irse." }
    ],
    final: {
      titulo: "Este es solo uno de los futuros posibles",
      texto: "El resto del libro está en blanco. ¿Escribimos el primer capítulo?",
      respuestas: [
        { boton: "Sí, empecemos por un café", respuesta: "Ya tenemos primera página. Díselo a Joel: él pone el café y tú eliges el libro." },
        { boton: "Sigamos leyendo, sin prisa", respuesta: "Las buenas historias no tienen prisa. La biblioteca seguirá abierta y con la luz encendida." }
      ]
    }
  },

  // Se abre al reunir las cinco mariposas
  carta: [
    "Has encontrado las cinco mariposas. Sabía que lo harías: quien lee mucho aprende a fijarse en los detalles.",
    "Quería regalarte un lugar y no solo una cosa. Un sitio con nieve al otro lado del cristal, una vela encendida y ninguna prisa.",
    "Ojalá el año que viene te traiga historias que no puedas soltar, tardes largas para leerlas y alguien cerca a quien contárselas.",
    "Feliz Navidad."
  ],

  // Lomos de la estantería: t = título, f = frase que aparece al tocarlo
  estanteria: [
    { t: "Orgullo y prejuicio", f: "A veces la mejor historia empieza con una mala primera impresión." },
    { t: "Mujercitas", f: "Una casa llena de voces, un fuego y un libro: la Navidad cabe en muy poco." },
    { t: "Jane Eyre", f: "Hay voces tranquilas que no se dejan apagar." },
    { t: "Drácula", f: "Nadie duerme temprano cuando el capítulo termina en una puerta que cruje." },
    { t: "Emma", f: "Equivocarse también es una forma de conocerse." },
    { t: "Persuasión", f: "Algunas segundas oportunidades llegan por carta." },
    { t: "Cuento de Navidad", f: "Nunca es tarde para despertarse siendo otra persona." },
    { t: "Frankenstein", f: "Toda gran historia empezó siendo una idea en una noche de tormenta." },
    { t: "Peter Pan", f: "Crecer no obliga a cerrar la ventana." },
    { t: "El cascanueces", f: "A medianoche, los juguetes también tienen algo que contar." },
    { t: "La Odisea", f: "Se puede tardar mucho en volver a casa y que siga valiendo la pena." },
    { t: "Sin título", f: "Este libro estaba mal colocado. Alguien lo dejó así a propósito.", torcido: true },
    { t: "Heidi", f: "Hay lugares que curan solo con mirarlos." },
    { t: "Don Quijote", f: "Leer demasiado nunca fue el problema. Fue el principio de la aventura." },
    { t: "Alicia", f: "Si el día no tiene sentido, prueba a leerlo desde otra página." },
    { t: "Otra vuelta de tuerca", f: "Los mejores misterios te dejan dudando con la luz apagada." },
    { t: "Anna Karénina", f: "Un libro gordo es una promesa de compañía." },
    { t: "Bécquer", f: "Las rimas se guardan en la memoria como flores entre páginas." },
    { t: "La isla del tesoro", f: "La X del mapa casi siempre señala un sillón cómodo." },
    { t: "Middlemarch", f: "Las vidas discretas también merecen novelas enormes." },
    { t: "El gigante egoísta", f: "El invierno se marcha cuando alguien abre la puerta del jardín." },
    { t: "Sherlock Holmes", f: "Quien relee encuentra las pistas que siempre estuvieron ahí." },
    { t: "Moby Dick", f: "Todas perseguimos algo. Que sea, al menos, una buena historia." },
    { t: "Los miserables", f: "Hasta una vela pequeña cambia una habitación entera." },
    { t: "Pinocho", f: "Las mentiras buenas se llaman novelas." },
    { t: "Hamlet", f: "Leer o dormir: esa es la cuestión de todas las noches." },
    { t: "Rayuela", f: "Nadie dijo que hubiera que leer la vida en orden." },
    { t: "Cumbres borrascosas", f: "Fuera, el viento. Dentro, una manta y doscientas páginas por delante." },
    { t: "La Celestina", f: "Una biblioteca es una conversación que lleva siglos sin interrumpirse." },
    { t: "Las mil y una noches", f: "Mientras quede una historia por contar, siempre habrá un mañana." }
  ]
};
