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

  // Álbum: se abre con el cuadro de la sala y enseña las fotos de dos en dos, en este orden.
  // Las fotos con futuro: true aparecen después del viaje; hasta entonces su hueco está vacío.
  albumVacio: "Esta foto todavía no ha pasado.",
  album: [
    { foto: "album/joel.webp", pie: "Joel" },
    { foto: "album/andre.webp", pie: "Andrea" },
    { foto: "album/oveja.webp", pie: "Para sacarte una sonrisa.", alt: "Dibujo de una oveja de cara negra con los brazos hacia delante" },
    { foto: "album/tulipanes.webp", pie: "Flores que no se marchitan.", alt: "Dibujo de tres tulipanes rosas con el texto: ten bonito día, te amo" },
    { foto: "album/mundo.webp", pie: "Dos puntos y un mismo camino.", alt: "Dibujo del mundo con dos puntos unidos por una línea y el texto: te amo, aunque estés lejos" },
    { foto: "album/mapa.webp", pie: "De México a Ecuador, sin soltarnos.", alt: "Mapa antiguo con una ruta que une a Andrea, en México, con Joel, en Ecuador" },
    { foto: "album/puente.webp", pie: "Un puente hasta ti.", alt: "Dibujo de un puente al atardecer con las letras I love you entre los cables" },
    { foto: "album/pinguino.webp", pie: "Con frío, pero con una flor para ti.", alt: "Dibujo de un pingüino con pajarita y un tulipán en la nieve, con el texto: buenas tardes/noches, te amo mucho" },
    { foto: "album/before-rain.webp", pie: "Before Rain, de Andrea García.", alt: "Portada del libro Before Rain: Joel y Andrea bajo un paraguas en una ciudad de noche. La prueba de que el siempre es posible" },
    { foto: "album/abrazo.webp", pie: "El capítulo que más quiero vivir.", alt: "Ilustración a lápiz en un libro: Joel y Andrea abrazados" },
    { foto: "album/corazones.webp", pie: "Hasta tu pelo dibuja corazones.", alt: "Mechones de pelo negro que forman corazones sobre una sábana blanca" },
    { foto: "album/hoguera.webp", pie: "Una hoguera, dos forajidos y ninguna prisa.", alt: "Joel y Andrea sentados frente a frente junto a una hoguera en el desierto" },
    { foto: "album/atardecer.webp", pie: "El mejor asiento para ver acabarse el mundo, o el día.", alt: "Joel y Andrea de espaldas, mirando el atardecer en el desierto" },
    { foto: "album/forajidos.webp", pie: "3 a. m. Y todavía no queremos irnos.", alt: "Joel abraza a Andrea junto al fuego mientras se pone el sol" },
    { futuro: true, foto: "viaje/avion.webp", pie: "El día que salí a buscarte.", alt: "Joel sube a un avión al anochecer con una mochila y un ramo de tulipanes" },
    { futuro: true, foto: "viaje/encuentro.webp", pie: "El día que nos encontramos.", alt: "Joel y Andrea se abrazan frente al Palacio de Bellas Artes, en Ciudad de México" }
  ],
  personajes: {
    joel: { t: "Joel", f: "Conejo de guardia. Ha venido hasta debajo del árbol solo para verte abrir esto." },
    andre: { t: "Andrea", f: "El único fantasma que llega a una biblioteca y se queda a leer." }
  },

  // Historieta: está apoyada en la maceta del árbol. Los diálogos van en orden de lectura.
  historieta: {
    titulo: "El misterio de la estrella",
    autores: "Con Joel y Andrea",
    aviso: "¿Has visto la estrella del árbol? Mira nuestra historieta.",
    toca: "Toca la estrella",
    fin: "La estrella ha vuelto a su sitio. Caso cerrado.",
    dialogos: [
      "Nochebuena, 23:47", "Joel… ¿y la estrella?", "¡Ha desaparecido!", "Que nadie salga de la biblioteca.", "Solo estamos tú y yo.",
      "Primera pista: polvo dorado.", "Todavía está tibio.", "¡CRAC!", "No mires.", "Ya he mirado.",
      "¡Solo era una mariposa!", "Y trae una nota.", "Busca donde todo termina bien", "Segunda pista", "No hay huellas en la nieve. ¡Sigue aquí dentro!",
      "¡DONG!", "¿Y la luz?", "Joel… ese libro está brillando.", "A la de tres.", "¡Tres!",
      "No se había perdido: esperaba en la última página.", "¡Caso resuelto!", "Falta alguien que la devuelva. ¿Nos ayudas?"
    ]
  },

  // Viaje al futuro: se abre con el reloj de arena, después de leer la carta
  viaje: {
    paradas: [
      { foto: "viaje/avion.webp", cuando: "Un día, en Ecuador", accion: "Sube al avión", plan: "Una mochila, unos tulipanes y un solo destino: tú." },
      { foto: "viaje/vuelo.webp", cuando: "En algún lugar del cielo", accion: "Atrapa la estrella", plan: "Cada nube que pasa es un kilómetro menos entre los dos." },
      { foto: "viaje/espera.webp", cuando: "Mientras tanto, en México", accion: "Toca tu corazón", toques: 3, plan: "Tú, mirando la puerta. Esta vez no es una llamada." },
      { foto: "viaje/encuentro.webp", cuando: "México, por fin", accion: "Abrázalo", plan: "Lo logramos, estamos juntos." }
    ],
    final: {
      titulo: "Este es el futuro que quiero contigo",
      texto: "Todavía no sabemos la fecha, pero ya sabemos cómo termina. ¿Me esperas?",
      respuestas: [
        { boton: "Te espero", respuesta: "Entonces solo falta elegir la fecha. Díselo a Joel: él ya tiene la mochila lista." },
        { boton: "Vamos paso a paso", respuesta: "Paso a paso también se llega. La biblioteca seguirá abierta y con la luz encendida." }
      ]
    }
  },

  // Música: el código del vídeo de YouTube (lo que va después de «v=»), o vacío para no poner nada
  musica: {
    sala: "GzSzdLqpAm0",         // Al encender las luces: 3AM - Vent3
    viaje: "yv_VOxdd8ac",        // Viaje en el tiempo: 3AM - Por Ti
    carta: "-9l5t3MWss8",        // Al abrir la carta: Juanes - Es Por Ti
    album: "audio/mensaje.m4a"   // Al abrir el álbum: tu mensaje de voz (un archivo)
  },

  // Se abre al reunir las cinco mariposas
  carta: [
    "Mi amor, feliz Navidad. ❤️🎄",
    "Quiero desearte una Navidad muy bonita, llena de paz, alegría y momentos que te hagan sonreír. Espero de corazón que la vida te regale muchas cosas buenas, que cada uno de tus sueños se vaya cumpliendo y que nunca te falten motivos para ser feliz. Te mereces todo lo bonito que existe en este mundo.",
    "Hoy, en una fecha tan especial, quiero recordarte lo muchísimo que te amo y lo importante que eres para mí. Aunque nos separen tantos kilómetros, quiero que tengas presente que estás en mi corazón y que la distancia nunca ha cambiado lo que siento por ti. A veces quisiera que las cosas fueran diferentes, poder estar a tu lado, abrazarte, mirarte a los ojos y compartir contigo esos pequeños momentos que tantas veces hemos imaginado.",
    "Sé que nuestro sueño de algún día estar juntos todavía está esperando por nosotros, pero quiero creer que llegará ese momento. Que algún día ya no tendremos que conformarnos con llamadas, mensajes o con imaginar cómo sería tenernos cerca, porque podremos abrazarnos de verdad y vivir todo eso que durante tanto tiempo hemos querido. Y créeme, no hay nada que desee más que llegue ese día.",
    "Mientras tanto, quiero que sepas que aquí tienes a alguien que te ama, que se preocupa por ti, que desea verte bien y que estará para ti tanto en tus días felices como en aquellos en los que las cosas no salgan como esperabas. Nunca dudes que puedes contar conmigo, que siempre tendrás mi apoyo, mi cariño y mis ganas de verte sonreír. No importa qué tan lejos estemos, quiero seguir acompañándote y ser alguien con quien siempre puedas sentirte segura.",
    "Gracias por llegar a mi vida, por cada momento, cada conversación, cada sonrisa y por permitirme soñar contigo. Espero que esta Navidad sea una más de tantas que algún día podamos celebrar juntos, tomados de la mano, sin distancias de por medio y con la felicidad de tenernos finalmente cerca.",
    "Te amo muchísimo, mi niña. Deseo que tengas una Navidad preciosa y que el próximo año venga cargado de bendiciones, oportunidades, alegrías y, sobre todo, de momentos que nos acerquen un poquito más a nuestro sueño.",
    "Que nunca nos falten las ganas de seguir eligiéndonos y de luchar por ese día en el que por fin podamos decir: lo logramos, estamos juntos. ❤️",
    "Feliz Navidad"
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
