/* Zapatos · textos y datos fijos. © 2026 Carlos Moreno Otto. Todos los derechos reservados. */
"use strict";
const VERSION = "1.4";
// La más nueva arriba; frases cortas con un emoji delante.
const NOVEDADES = [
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
const TEMPORADAS = [["verano", "Verano"], ["invierno", "Invierno"], ["todo", "Todo el año"]];
const SITIOS_SUGERIDOS = ["Recibidor", "Armario del dormitorio", "Debajo de la cama", "Zapatero del pasillo", "Armario de la entrada", "Trastero", "Garaje", "Terraza"];
