# Zapatos · Dónde está cada par

© 2026 **Carlos Moreno Otto**. Todos los derechos reservados (ver [LICENSE](LICENSE)).

App para ordenar los zapatos de la casa: apuntas los sitios donde los guardas (recibidor, armarios, trastero…), añades cada par con una foto, un tipo, un color y su sitio, y lo encuentras buscando por nombre, color, tipo, persona o sitio. Cambiar un par de sitio son dos toques, con «Deshacer». Todo se guarda solo en el móvil (datos en `localStorage`, fotos reducidas en IndexedDB) y hay copia de seguridad en un archivo, con las fotos incluidas.

**Versión 1.18**: datos y fotos a salvo (restaurar con «Deshacer», mezcla de cambios entre dos ventanas, fotos que nunca se borran por error, aviso al cerrar sin guardar). Antes, **versión 1.7**: se quita el estado del par, «fuera de su sitio» y «me lo he puesto hoy». Antes, **versión 1.6**: pestaña «Hoy» para elegir zapatos según el uso (salir, trabajar, lluvia…) con los 3 mejores pares y su sitio en grande; «Hoy llueve» y temporada automática; «Me lo pongo» y «Ya está en su sitio» (pares fuera de su sitio, con lista de comprobación por sitio); estado del par (se está secando, en reparación); primera opción por uso; los que llevan más tiempo sin ponerse, primero; detalle del sitio; aviso cuando no hay ningún par para un uso; filtro «Estado»; enlaces `?uso=` y `?ir=hoy`. Antes, **1.5**: campo «Marca» (lista de 163 marcas, con enlace a su web, editable en Ajustes → Categorías, casilla para escribir una nueva, filtro y búsqueda). Antes, **1.4**: varios usos por par, lista primero (botón «Filtros» con chips, avisos más finos, fotos más grandes), «Guardar» fijo al añadir y categorías compactas. **1.3**: categorías editables (Ajustes → Categorías: tipos, usos y temporadas). **1.2**: dato «Uso» (salir, casa, trabajar, vestir, deporte, campo, playa, lluvia y frío) con filtro y búsqueda. **1.1**: categoría «Temporada» y más tipos de calzado de hombre.

Se publica con GitHub Pages: https://indalo-apps.github.io/zapatos/

Para sacar una versión nueva: subir el número en `<meta name="app-version">` (index.html) y en `VERSION` (contenido.js), añadir sus novedades en `NOVEDADES` (contenido.js) y ejecutar `node herramientas/sellar.js`, que pone la huella `?r=` de los archivos en index.html, el nombre de la caché y la lista de archivos en sw.js, y el número en `version.json`. Las pruebas fallan si algo está sin sellar. Los móviles que la tengan abierta se actualizan solos, sin cortar nada que se esté escribiendo.

## Archivos
`index.html` (la página), `app.css` (estilos), `contenido.js` (textos fijos, tipos y novedades), `app.js` (lógica), `sw.js` (sin conexión), `herramientas/` (sellado e iconos) y `tests/` (pruebas).

## Pruebas
```
npm i playwright axe-core   (una vez)
node tests/prueba.js
```
Sirve la carpeta en local y comprueba añadir, mover, buscar, quitar con deshacer, fotos, copia de seguridad y restauración, datos hostiles, sin conexión y accesibilidad (axe, claro y oscuro, con las ventanas abiertas), además de botones de 44 px y que nada se salga con la letra «Muy grande».

## Autores
Carlos Moreno Otto.

## Fuentes
Iconos y dibujos propios. No se usan tipos de letra ni librerías de terceros.

## Licencia
Todos los derechos reservados. Se permite usar la app publicada con fines personales; no se permite copiar, modificar ni distribuir el código o los contenidos sin autorización del autor. Texto completo en [LICENSE](LICENSE).

## Aviso
Esta app es una ayuda para llevar el orden de tus zapatos y puede contener errores. Los datos y las fotos están solo en tu móvil: haz copias de seguridad.
