/* Zapatos · textos y datos fijos. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const VERSION = "1.18";
// La más nueva arriba; frases cortas con un emoji delante.
const NOVEDADES = [
  ["1.18", [
    "📦 Restaurar una copia es más seguro: si cancelas no cambia nada, una copia vacía se rechaza y puedes tocar «Deshacer».",
    "🖼️ Tus fotos, a salvo: «Guardar» espera a que la foto esté lista, no se crean pares repetidos y, si algo falla, las fotos no se borran.",
    "✍️ Si cierras un par sin guardar lo que has escrito, la app te pregunta antes.",
    "↩️ «Deshacer» deshace solo lo último, sin tocar lo que hayas hecho después.",
    "🩹 Con la app abierta en dos ventanas ya no se pierde nada, la copia avisa si le falta alguna foto y «Quitar foto» solo sale cuando la hay."
  ]],
  ["1.17.1", [
    "🩹 Arreglada la letra de los títulos y de algunos botones (etiquetas y botones pequeños): ya sale con su tamaño y en negrita, y crece con «Tamaño de la letra».",
    "👆 Los botones de cuadrícula y lista miden ya 44 puntos de alto, más fáciles de tocar."
  ]],
  ["1.17", [
    "🎨 «Hoy» y «Sitios» estrenan la misma cabecera oscura que «Mis zapatos».",
    "🔎 En «Mis zapatos» puedes cambiar entre cuadrícula y lista con los dos botones de arriba.",
    "📍 Las tarjetas de «Sitios» enseñan cinco fotos, más grandes."
  ]],
  ["1.16", [
    "🎨 «Mis zapatos» estrena cabecera oscura con el recuento en grande y los pares en una cuadrícula de fotos más altas.",
    "👟 Si un par no tiene foto, ahora se dibuja la silueta de su tipo (deportiva, bota, sandalia o mocasín) en vez de un icono gris."
  ]],
  ["1.15", [
    "☀️ Nueva página «Hoy»: una lista con una fila por uso, con su icono y cuántos pares tienes, en lugar de recuadros sueltos."
  ]],
  ["1.14", [
    "🧭 Nuevo icono de «Salir / diario»: una puerta con flecha, más clara que el caminante.",
    "🧹 Quitado el botón «Hoy llueve» y sus avisos: «Hoy» vuelve a ser solo elegir por uso y temporada."
  ]],
  ["1.13", [
    "👟 En «Hoy», al entrar en un uso salen todos los pares desde el principio, sin tener que pulsar «Ver los…».",
    "🩹 Arreglado: el botón «Hoy llueve» mostraba la palabra «undefined» en lugar del icono."
  ]],
  ["1.12", [
    "🎨 También las «Novedades» usan ya los iconos propios, en vez de emojis."
  ]],
  ["1.11", [
    "🎨 Los iconos de la app (usos, botones de Ajustes, lluvia, cámara…) ahora son dibujos propios, iguales en todos los móviles y con el mismo estilo que la barra de abajo."
  ]],
  ["1.10", [
    "⚡ «Ordenar rápido» ahora sirve también para el tipo, el uso y la temporada, no solo para el sitio: eliges qué poner y vas par a par con su foto.",
    "👟 Tocas una opción y pasa solo al siguiente. Para «Uso» marcas los que valgan y pulsas «Guardar y siguiente».",
    "➕ Si ya has puesto un dato a una chancla, puedes ponérselo de golpe a las demás chanclas pendientes."
  ]],
  ["1.9.1", [
    "🩹 Arreglado el aviso de abajo («Movido a…» con «Deshacer»): ya no se parte en varias líneas y el botón se ve entero."
  ]],
  ["1.9", [
    "👟 «Ordenar rápido» ahora va de uno en uno: ves la foto grande del par y tocas el sitio donde está. Pasa solo al siguiente.",
    "➕ Al poner una chancla (o cualquier tipo), puedes poner de golpe todas las demás de ese tipo en el mismo sitio.",
    "↩️ «Atrás» deshace lo último y «Saltar» deja un par para luego."
  ]],
  ["1.8", [
    "⚡ Nuevo «Ordenar rápido»: elige un sitio y toca la foto de cada par para ponerlo ahí. Vuelve a tocarla para quitarlo.",
    "👟 Puedes filtrar por tipo (por ejemplo, solo las chanclas) y pulsar «Poner los N de esta lista» para mandarlas todas de una vez.",
    "🔎 Por defecto solo salen los pares que aún no tienen sitio. En «Zapatos» hay un aviso con el botón para empezar."
  ]],
  ["1.7.1", [
    "🖼️ Arreglado: las fotos de pie o en vertical se veían cortadas por arriba y por abajo; ahora se ve la foto entera y algo más grande."
  ]],
  ["1.7", [
    "🧹 Quitado el «Estado» del par, «Fuera de su sitio» y «Me lo he puesto hoy»: la app vuelve a lo esencial, que es saber dónde está cada par.",
    "☀️ «Hoy» sigue sirviendo para elegir zapatos según el uso, la lluvia y la temporada, y tu primera opción sigue saliendo la primera."
  ]],
  ["1.6.2", [
    "🖼️ La foto del par se ve entera en su ficha y al editarlo, sin recortes por los lados."
  ]],
  ["1.6.1", [
    "✖️ Cada campo de texto (nombre del par, búsqueda, color…) tiene ahora una × para borrar todo de un toque.",
    "🩹 Arreglada la banda de la barra de abajo, que a veces se quedaba a media pantalla al cerrar el teclado."
  ]],
  ["1.6", [
    "☀️ Nueva pestaña «Hoy»: toca para qué es (salir, trabajar, lluvia…) y verás los 3 pares que mejor te valen, con el sitio donde están en grande.",
    "☔ «Hoy llueve» pone primero los aptos para lluvia, y la temporada se ajusta sola según el mes.",
    "👟 «Me lo pongo» y «Ya está en su sitio»: la app sabe qué pares andan fuera de su sitio, y cada sitio tiene su lista para comprobar al guardarlos.",
    "🩹 Estado del par (se está secando, en reparación), tu primera opción para cada uso y los que llevan más tiempo sin ponerse, primero.",
    "📍 Detalle del sitio (balda 2, caja azul…) y un aviso claro cuando no tienes ningún par para un uso."
  ]],
  ["1.5", [
    "🏷️ Nuevo dato «Marca» en cada par, con una lista de 163 marcas ya preparada (Nike, Adidas, Geox, Clarks, Timberland, Panama Jack…) y el enlace a su web en la ficha.",
    "✍️ Si falta una marca, escríbela al añadir o editar el par: se guarda sola en la lista. También puedes cambiarla en Ajustes → Categorías → Marcas.",
    "🔎 Filtra la lista por marca y búscala también escribiéndola."
  ]],
  ["1.4", [
    "🧭 Cada par puede tener varios usos: toca los que quieras al añadir o editar.",
    "👟 La lista va primero: buscador, un botón «Filtros» con los filtros activos a la vista y fotos más grandes con el sitio junto al nombre.",
    "✅ «Guardar» siempre se ve al añadir un par y «¿Dónde está?» va justo después del nombre.",
    "🔧 Avisos más pequeños, categorías más compactas y el botón «Añadir par» ya no tapa la lista."
  ]],
  ["1.3", [
    "⚙️ Ahora puedes cambiar las categorías: en Ajustes → Categorías, edita los tipos de zapato, los usos y las temporadas.",
    "✏️ Cambia nombres, ordénalos, quita los que no uses o añade los tuyos, con «Deshacer» si te equivocas."
  ]],
  ["1.2", [
    "🧭 Nuevo dato «Uso» en cada par: salir, casa, trabajar, vestir, deporte, campo, playa o lluvia y frío.",
    "🔎 Filtra la lista por uso y búscala también escribiendo el uso."
  ]],
  ["1.1", [
    "☀️ Nueva categoría «Temporada»: verano, invierno o todo el año, en cada par.",
    "👞 Más tipos de calzado de hombre, como en las tiendas de Geox, Camper, Clarks, Timberland, Callaghan y Martinelli: sneakers, casual, náuticos, barefoot, botines, Chelsea, alpargatas, chanclas, zuecos, montaña, nieve y trabajo.",
    "🔎 Filtra la lista por temporada y búscala también escribiendo «verano» o «invierno»."
  ]],
  ["1.0", [
    "👟 Primera versión: apunta cada par con su foto y el sitio de la casa donde está.",
    "🔎 Busca por nombre, color, tipo o sitio y mira cuántos pares tienes.",
    "📦 Cambia un par de sitio con dos toques; la copia de seguridad guarda también las fotos."
  ]]
];
const TIPOS = [
  ["deportivas", "Deportivas y sneakers"], ["casual", "Casual y slip-on"], ["vestir", "De vestir, Oxford y cordones"], ["mocasines", "Mocasines"],
  ["nauticos", "Náuticos"], ["barefoot", "Barefoot (pie descalzo)"], ["botines", "Botines"], ["botas", "Botas, Chelsea y chukka"],
  ["sandalias", "Sandalias"], ["alpargatas", "Alpargatas y espadrilles"], ["chanclas", "Chanclas y piscina"], ["zuecos", "Zuecos"], ["casa", "Zapatillas de casa"],
  ["montana", "Montaña y senderismo"], ["agua", "Botas de agua"], ["nieve", "Nieve y esquí"], ["trabajo", "De trabajo y seguridad"],
  ["otro", "Otro"]
];
const USOS = [["diario", "Salir / diario"], ["casa", "Estar en casa"], ["trabajo", "Trabajar"], ["vestir", "Vestir / ocasiones"], ["deporte", "Deporte"], ["campo", "Senderismo / campo"], ["playa", "Playa y piscina"], ["lluvia", "Lluvia / frío"]];
const MARCAS = [["adidas", "Adidas"], ["aigle", "Aigle"], ["aku", "Aku"], ["allen-edmonds", "Allen Edmonds"], ["altra", "Altra"], ["asics", "Asics"], ["atlas", "Atlas"], ["baerchi", "Baerchi"], ["bally", "Bally"], ["barker", "Barker"], ["base", "Base"], ["be-lenka", "Be Lenka"], ["berwick-1707", "Berwick 1707"], ["birkenstock", "Birkenstock"], ["blundstone", "Blundstone"], ["brooks", "Brooks"], ["cacatoes", "Cacatoès"], ["callaghan", "Callaghan"], ["calvin-klein", "Calvin Klein"], ["camper", "Camper"], ["carmina", "Carmina"], ["castaner", "Castañer"], ["caterpillar", "Caterpillar"], ["cetti", "Cetti"], ["champion", "Champion"], ["cheaney", "Cheaney"], ["chiruca", "Chiruca"], ["church-s", "Church's"], ["clarks", "Clarks"], ["cofra", "Cofra"], ["cole-haan", "Cole Haan"], ["columbia", "Columbia"], ["converse", "Converse"], ["cortefiel", "Cortefiel"], ["crockett-jones", "Crockett & Jones"], ["crocs", "Crocs"], ["danner", "Danner"], ["dansko", "Dansko"], ["diadora", "Diadora"], ["diadora-utility", "Diadora Utility"], ["dolomite", "Dolomite"], ["dr-martens", "Dr. Martens"], ["dunlop", "Dunlop"], ["ecco", "Ecco"], ["fila", "Fila"], ["florsheim", "Florsheim"], ["fluchos", "Fluchos"], ["forclaz", "Forclaz"], ["fosco", "Fosco"], ["freet", "Freet"], ["gaimo", "Gaimo"], ["gant", "Gant"], ["garzon", "Garzón"], ["geox", "Geox"], ["giesswein", "Giesswein"], ["gioseppo", "Gioseppo"], ["grenson", "Grenson"], ["grisport", "Grisport"], ["hackett", "Hackett"], ["haflinger", "Haflinger"], ["haglofs", "Haglöfs"], ["hanwag", "Hanwag"], ["havaianas", "Havaianas"], ["hergar", "Hergar"], ["hoka", "Hoka"], ["hugo-boss", "Hugo Boss"], ["hummel", "Hummel"], ["hunter", "Hunter"], ["hush-puppies", "Hush Puppies"], ["ipanema", "Ipanema"], ["isotoner", "Isotoner"], ["j-hayber", "J'hayber"], ["jallatte", "Jallatte"], ["joe-nimble", "Joe Nimble"], ["john-smith", "John Smith"], ["joma", "Joma"], ["josef-seibel", "Josef Seibel"], ["kamik", "Kamik"], ["kappa", "Kappa"], ["karhu", "Karhu"], ["keen", "Keen"], ["kelme", "Kelme"], ["kickers", "Kickers"], ["la-sportiva", "La Sportiva"], ["lacoste", "Lacoste"], ["le-coq-sportif", "Le Coq Sportif"], ["leguano", "Leguano"], ["lems", "Lems"], ["levi-s", "Levi's"], ["lloyd", "Lloyd"], ["loake", "Loake"], ["lois", "Lois"], ["lotto", "Lotto"], ["lottusse", "Lottusse"], ["lowa", "Lowa"], ["macarena", "Macarena"], ["magnanni", "Magnanni"], ["martinelli", "Martinelli"], ["massimo-dutti", "Massimo Dutti"], ["meermin", "Meermin"], ["meindl", "Meindl"], ["mephisto", "Mephisto"], ["merrell", "Merrell"], ["mizuno", "Mizuno"], ["moon-boot", "Moon Boot"], ["munich", "Munich"], ["mustang", "Mustang"], ["new-balance", "New Balance"], ["nike", "Nike"], ["notton", "Notton"], ["nuvola", "Nuvola"], ["on", "On"], ["palladium", "Palladium"], ["panama-jack", "Panama Jack"], ["panter", "Panter"], ["paredes", "Paredes"], ["pepe-jeans", "Pepe Jeans"], ["pikolinos", "Pikolinos"], ["pitillos", "Pitillos"], ["polo-ralph-lauren", "Polo Ralph Lauren"], ["portwest", "Portwest"], ["puma", "Puma"], ["quechua", "Quechua"], ["quiksilver", "Quiksilver"], ["red-wing", "Red Wing"], ["reebok", "Reebok"], ["reef", "Reef"], ["rockport", "Rockport"], ["salomon", "Salomon"], ["sanita", "Sanita"], ["santoni", "Santoni"], ["saucony", "Saucony"], ["scarpa", "Scarpa"], ["sebago", "Sebago"], ["sioux", "Sioux"], ["skechers", "Skechers"], ["sorel", "Sorel"], ["sperry", "Sperry"], ["superga", "Superga"], ["tecnica", "Tecnica"], ["teva", "Teva"], ["the-north-face", "The North Face"], ["timberland", "Timberland"], ["tod-s", "Tod's"], ["tommy-hilfiger", "Tommy Hilfiger"], ["toni-pons", "Toni Pons"], ["trezeta", "Trezeta"], ["u-power", "U-Power"], ["ugg", "Ugg"], ["umbro", "Umbro"], ["under-armour", "Under Armour"], ["uvex", "Uvex"], ["vans", "Vans"], ["veja", "Veja"], ["victoria", "Victoria"], ["vidorreta", "Vidorreta"], ["vivobarefoot", "Vivobarefoot"], ["wildling", "Wildling"], ["wolverine", "Wolverine"], ["wonders", "Wonders"], ["xero-shoes", "Xero Shoes"], ["yanko", "Yanko"], ["zara", "Zara"]];
// Web oficial de las marcas de fábrica (solo las de dirección segura); el resto, «Buscar en Google».
const WEBS = {"nike": "https://www.nike.com", "adidas": "https://www.adidas.es", "new-balance": "https://www.newbalance.es", "puma": "https://www.puma.com", "reebok": "https://www.reebok.es", "converse": "https://www.converse.com", "vans": "https://www.vans.es", "asics": "https://www.asics.com", "skechers": "https://www.skechers.es", "fila": "https://www.fila.com", "hoka": "https://www.hoka.com", "on": "https://www.on.com", "munich": "https://www.munichsports.com", "kelme": "https://www.kelme.com", "joma": "https://www.joma-sport.com", "mizuno": "https://www.mizuno.com", "saucony": "https://www.saucony.com", "under-armour": "https://www.underarmour.com", "brooks": "https://www.brooksrunning.com", "diadora": "https://www.diadora.com", "le-coq-sportif": "https://www.lecoqsportif.com", "hummel": "https://www.hummel.net", "umbro": "https://www.umbro.com", "champion": "https://www.champion.com", "kappa": "https://www.kappa.com", "lotto": "https://www.lottosport.com", "karhu": "https://www.karhu.com", "altra": "https://www.altrarunning.com", "veja": "https://www.veja-store.com", "superga": "https://www.superga.com", "palladium": "https://www.palladiumboots.com", "geox": "https://www.geox.com", "clarks": "https://www.clarks.com", "camper": "https://www.camper.com", "pikolinos": "https://www.pikolinos.com", "gioseppo": "https://www.gioseppo.com", "fluchos": "https://www.fluchos.com", "dr-martens": "https://www.drmartens.com", "church-s": "https://www.church-footwear.com", "loake": "https://www.loake.com", "cheaney": "https://www.cheaney.co.uk", "barker": "https://www.barkershoes.com", "lottusse": "https://www.lottusse.com", "magnanni": "https://www.magnanni.com", "carmina": "https://www.carminashoemaker.com", "lloyd": "https://www.lloyd.de", "hackett": "https://www.hackett.com", "zara": "https://www.zara.com", "massimo-dutti": "https://www.massimodutti.com", "cortefiel": "https://www.cortefiel.com", "timberland": "https://www.timberland.es", "panama-jack": "https://www.panamajack.com", "chiruca": "https://www.chiruca.com", "lowa": "https://www.lowa.com", "salomon": "https://www.salomon.com", "merrell": "https://www.merrell.com", "the-north-face": "https://www.thenorthface.com", "columbia": "https://www.columbiasportswear.com", "trezeta": "https://www.trezeta.com", "hanwag": "https://www.hanwag.com", "meindl": "https://www.meindl.de", "sebago": "https://www.sebago.com", "sperry": "https://www.sperry.com", "tod-s": "https://www.tods.com", "vivobarefoot": "https://www.vivobarefoot.com", "xero-shoes": "https://www.xeroshoes.com", "lems": "https://www.lemsshoes.com", "wildling": "https://www.wildling.shoes", "havaianas": "https://www.havaianas.com", "crocs": "https://www.crocs.com", "birkenstock": "https://www.birkenstock.com", "teva": "https://www.teva.com", "castaner": "https://www.castaner.com", "toni-pons": "https://www.tonipons.com", "giesswein": "https://www.giesswein.com", "haflinger": "https://www.haflinger.com", "jallatte": "https://www.jallatte.com", "uvex": "https://www.uvex-safety.com", "portwest": "https://www.portwest.com", "sorel": "https://www.sorel.com", "kamik": "https://www.kamik.com", "moon-boot": "https://www.moonboot.com", "tecnica": "https://www.tecnicagroup.com", "lacoste": "https://www.lacoste.com", "gant": "https://www.gant.com", "levi-s": "https://www.levi.com", "pepe-jeans": "https://www.pepejeans.com", "polo-ralph-lauren": "https://www.ralphlauren.com", "hugo-boss": "https://www.hugoboss.com", "calvin-klein": "https://www.calvinklein.com", "ecco": "https://www.ecco.com", "rockport": "https://www.rockport.com", "hush-puppies": "https://www.hushpuppies.com", "kickers": "https://www.kickers.com", "mephisto": "https://www.mephisto.com", "josef-seibel": "https://www.josef-seibel.com", "sioux": "https://www.sioux.de", "bally": "https://www.bally.com", "cole-haan": "https://www.colehaan.com", "florsheim": "https://www.florsheim.com", "allen-edmonds": "https://www.allenedmonds.com", "grenson": "https://www.grenson.com", "crockett-jones": "https://www.crockettandjones.com", "santoni": "https://www.santonishoes.com", "berwick-1707": "https://www.berwick1707.com", "meermin": "https://www.meermin.es", "keen": "https://www.keenfootwear.com", "danner": "https://www.danner.com", "red-wing": "https://www.redwingshoes.com", "blundstone": "https://www.blundstone.com", "ugg": "https://www.ugg.com", "hunter": "https://www.hunterboots.com", "aigle": "https://www.aigle.com", "la-sportiva": "https://www.lasportiva.com", "scarpa": "https://www.scarpa.com", "haglofs": "https://www.haglofs.com", "be-lenka": "https://www.belenka.com", "leguano": "https://www.leguano.com", "joe-nimble": "https://www.joenimble.com", "reef": "https://www.reef.com", "quiksilver": "https://www.quiksilver.com", "dansko": "https://www.dansko.com", "sanita": "https://www.sanita.com", "isotoner": "https://www.isotoner.com", "caterpillar": "https://www.catfootwear.com", "wolverine": "https://www.wolverine.com"};
const TEMPORADAS = [["verano", "Verano"], ["invierno", "Invierno"], ["todo", "Todo el año"]];
const SITIOS_SUGERIDOS = ["Recibidor", "Armario del dormitorio", "Debajo de la cama", "Zapatero del pasillo", "Armario de la entrada", "Trastero", "Garaje", "Terraza"];
