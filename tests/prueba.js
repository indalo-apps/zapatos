// Pruebas automáticas de Zapatos (Playwright). Uso:
//   npm i playwright axe-core   (una vez)   ·   node tests/prueba.js
// Sirve la carpeta raíz en un puerto local y prueba la app en un móvil virtual.
const http = require("http"), fs = require("fs"), path = require("path"), cp = require("child_process");
const { chromium } = require("playwright");
let axeSrc = ""; try { axeSrc = fs.readFileSync(require.resolve("axe-core/axe.min.js"), "utf8"); } catch (e) {}
const ROOT = path.join(__dirname, "..");
const TIPOS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const srv = http.createServer((q, r) => {
  let f = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); if (f.endsWith(path.sep)) f += "index.html";
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "content-type": TIPOS[path.extname(f)] || "application/octet-stream" }); r.end(d); } });
});
let ok = 0, fallos = [];
const eq = (n, a, b) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else fallos.push(`${n}: esperado ${JSON.stringify(b)}, salió ${JSON.stringify(a)}`); };
const cierto = (n, v) => eq(n, !!v, true);
const FOTO = path.join(__dirname, "foto-ejemplo.jpg");

(async () => {
  // El sellado debe estar al día
  try { cp.execFileSync("node", [path.join(ROOT, "herramientas/sellar.js"), "--comprobar"], { stdio: "pipe" }); ok++; } catch (e) { fallos.push("sellado: " + String(e.stderr || e.message)); }
  await new Promise(r => srv.listen(0, r));
  const URL = `http://localhost:${srv.address().port}/`;
  const br = await chromium.launch({ executablePath: process.env.CHROME || undefined });
  const nuevo = async (o = {}) => {
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, acceptDownloads: true, locale: "es-ES", timezoneId: "Europe/Madrid", ...o });
    const pg = await ctx.newPage(), errs = [];
    pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (m.type() === "error" && !/favicon|404/.test(m.text())) errs.push(m.text()); });
    pg.on("dialog", d => d.accept());
    // Desde la 1.6 la app abre en «Hoy»; estas pruebas (1.0 a 1.5) parten de la lista
    const g = pg.goto.bind(pg); pg.goto = (u, o) => g(u === URL ? URL + "?ir=zapatos" : u, o);
    const rl = pg.reload.bind(pg); pg.reload = async o => { const r = await rl(o); await pg.waitForSelector("#tabs button"); await pg.click('[data-tab="zapatos"]'); return r; };
    return { ctx, pg, errs };
  };
  // Siembra datos antes de la primera carga (la app guarda su estado al cerrar la página y pisaría lo escrito a mano)
  const sembrar = (pg, datos) => pg.addInitScript(d => { if (!sessionStorage.getItem("__sembrado")) { localStorage.setItem("zapatos.v1", d); sessionStorage.setItem("__sembrado", "1"); } }, JSON.stringify(datos));
  const estado = pg => pg.evaluate(() => JSON.parse(localStorage.getItem("zapatos.v1")));
  // Los filtros están en una ventana: se abre, se elige y se cierra
  const fil = async (pg, sel, v) => { await pg.click("#fil-btn"); await pg.selectOption(sel, v); await pg.keyboard.press("Escape"); await pg.waitForSelector("#sheet", { state: "hidden" }); };
  const hoja = pg => pg.locator("#sheet .sheet");
  const anadir = async (pg, d) => {
    await pg.click("#fab"); await pg.waitForSelector("#ed-name");
    if (d.foto) { await pg.setInputFiles("#ed-file", FOTO); await pg.waitForFunction(() => /Foto lista/.test(document.querySelector("#ed-msg").textContent)); }
    if (d.name) await pg.fill("#ed-name", d.name);
    if (d.kind) await pg.selectOption("#ed-kind", d.kind);
    if (d.color || d.who !== undefined) await pg.evaluate(() => { document.querySelector("#ed-mas").open = true; });
    if (d.color) await pg.fill("#ed-color", d.color);
    if (d.place !== undefined) await pg.selectOption("#ed-place", { label: d.place });
    if (d.nuevo) await pg.fill("#ed-newplace", d.nuevo);
    if (d.who !== undefined) await pg.fill("#ed-who", d.who);
    await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
  };

  // 1 · carga limpia, bienvenida, sitios sugeridos
  { const { ctx, pg, errs } = await nuevo(); await pg.goto(URL); await pg.waitForSelector("h1");
    cierto("1 sin errores", errs.length === 0);
    cierto("1 bienvenida", /Encuentra cada par/.test(await pg.locator("main").innerText()));
    await pg.click("#add-sitio"); await pg.click('[data-sug="Recibidor"]'); await pg.click('[data-sug="Trastero"]');
    await pg.fill("#np-name", "Armario del pasillo"); await pg.press("#np-name", "Enter");
    eq("1 tres sitios", (await estado(pg)).places.map(p => p.name), ["Recibidor", "Trastero", "Armario del pasillo"]);
    await pg.fill("#np-name", "recibidor"); await pg.click("#np-ok");
    eq("1 sin duplicados (sin distinguir mayúsculas)", (await estado(pg)).places.length, 3);
    await pg.click('#sheet [data-close].btn');
    await ctx.close(); }

  // 2 · añadir pares con foto, mover, deshacer, buscar
  { const { ctx, pg, errs } = await nuevo(); await pg.goto(URL); await pg.waitForSelector("h1");
    await pg.click("#add-sitio"); await pg.click('[data-sug="Recibidor"]'); await pg.click('[data-sug="Trastero"]'); await pg.click('#sheet [data-close].btn');
    await anadir(pg, { foto: true, name: "Deportivas blancas", kind: "deportivas", color: "blanco", place: "Recibidor", who: "Carlos" });
    await anadir(pg, { name: "Botas de monte", kind: "botas", place: "Trastero", who: "Adela" });
    await anadir(pg, { name: "Mocasines", kind: "mocasines", nuevo: "Debajo de la cama", who: "" });
    let s = await estado(pg);
    eq("2 tres pares", s.shoes.length, 3); eq("2 sitio nuevo creado", s.places.length, 3);
    cierto("2 la foto se marca", s.shoes.find(x => x.name === "Deportivas blancas").foto);
    cierto("2 lista con foto", await pg.locator('.par img').count() === 1);
    cierto("2 resumen", /3 pares en 3 sitios/.test(await pg.locator(".cuenta").innerText()));
    // el último sitio se recuerda en el editor siguiente
    await pg.click("#fab"); eq("2 sitio por defecto = el último", await pg.locator("#ed-place option:checked").innerText(), "Debajo de la cama"); await pg.keyboard.press("Escape");
    // mover
    await pg.click('.par:has-text("Botas de monte")'); await pg.click("[data-mover]"); await pg.click('.op:has-text("Recibidor")');
    s = await estado(pg); const rec = s.places.find(p => p.name === "Recibidor").id;
    eq("2 movido", s.shoes.find(x => x.name === "Botas de monte").place, rec);
    await pg.click(".toast-act"); s = await estado(pg);
    eq("2 deshacer el movimiento", s.shoes.find(x => x.name === "Botas de monte").place, s.places.find(p => p.name === "Trastero").id);
    // mover a un sitio nuevo escribiéndolo
    await pg.click('.par:has-text("Botas de monte")'); await pg.click("[data-mover]"); await pg.fill("#mv-new", "Garaje"); await pg.press("#mv-new", "Enter");
    s = await estado(pg); eq("2 mover a sitio nuevo", nombre(s, s.shoes.find(x => x.name === "Botas de monte").place), "Garaje");
    // buscar
    await pg.fill("#q", "adela"); eq("2 busca por persona", await pg.locator(".par").count(), 1);
    await pg.fill("#q", "garaje"); eq("2 busca por sitio", await pg.locator(".par").count(), 1);
    await pg.fill("#q", "BLANCO"); eq("2 busca por color sin mayúsculas", await pg.locator(".par").count(), 1);
    await pg.fill("#q", "zzz"); cierto("2 sin resultados", /Ningún par coincide/.test(await pg.locator("#lista").innerText()));
    await pg.fill("#q", ""); await fil(pg, "#f-k", "botas"); eq("2 filtro por tipo", await pg.locator(".par").count(), 1);
    await fil(pg, "#f-k", "*");
    // temporada: se asigna a un par, se filtra y se busca
    await pg.evaluate(() => { S.shoes[0].season = "invierno"; save(); render(true); });
    await fil(pg, "#f-t", "invierno"); eq("2 filtro por temporada", await pg.locator(".par").count(), 1);
    await fil(pg, "#f-t", "verano"); eq("2 temporada sin pares", await pg.locator(".par").count(), 0);
    await fil(pg, "#f-t", "*"); await pg.fill("#q", "invierno"); eq("2 busca por temporada", await pg.locator(".par").count(), 1); await pg.fill("#q", "");
    eq("2 temporada rara = vacía", await pg.evaluate(() => (S.shoes[0].season = "x", normalize(S).shoes[0].season)), "");
    // uso: se asigna, se filtra y se busca
    await pg.evaluate(() => { S.shoes[0].uses = ["trabajo"]; save(); render(true); });
    await fil(pg, "#f-u", "trabajo"); eq("2 filtro por uso", await pg.locator(".par").count(), 1);
    await fil(pg, "#f-u", "deporte"); eq("2 uso sin pares", await pg.locator(".par").count(), 0);
    await fil(pg, "#f-u", "*"); await pg.fill("#q", "trabajar"); eq("2 busca por uso", await pg.locator(".par").count(), 1); await pg.fill("#q", "");
    eq("2 uso raro = se descarta", await pg.evaluate(() => (S.shoes[0].uses = ["x", "trabajo", "trabajo"], normalize(S).shoes[0].uses)), ["trabajo"]);
    await pg.evaluate(() => { S.shoes[0].uses = []; save(); render(true); });
    await pg.evaluate(() => { S.shoes[0].season = ""; save(); render(true); });
    // categorías editables (Ajustes → Categorías)
    await pg.evaluate(() => { S.shoes[0].uses = ["trabajo"]; S.shoes[0].kind = "botas"; save(); render(true); });
    await pg.click('[data-tab="ajustes"]'); await pg.click('[data-cat="use"]'); await pg.waitForSelector(".catlist");
    await pg.fill('[data-cid="trabajo"]', "Oficina"); await pg.press('[data-cid="trabajo"]', "Enter");
    eq("2 cat: renombrar uso", await pg.evaluate(() => usoNombre("trabajo")), "Oficina");
    await pg.fill("#c-new", "Para viajar"); await pg.click("#c-add");
    eq("2 cat: añadir uso", await pg.evaluate(() => USOS.length), 9);
    await pg.fill("#c-new", "oficina"); await pg.click("#c-add"); eq("2 cat: no repite nombre", await pg.evaluate(() => USOS.length), 9);
    await pg.click('[data-cdn="diario"]'); eq("2 cat: bajar uso", await pg.evaluate(() => USOS[1][0]), "diario");
    await pg.click('[data-cdel="trabajo"]');
    eq("2 cat: quitar uso", await pg.evaluate(() => USOS.some(t => t[0] === "trabajo")), false);
    eq("2 cat: el par queda sin uso", (await estado(pg)).shoes[0].uses, []);
    await pg.click(".toast-act"); eq("2 cat: deshacer quitar", await pg.evaluate(() => USOS.some(t => t[0] === "trabajo") && S.shoes[0].uses[0]), "trabajo");
    await pg.evaluate(() => { const c = S.cats; c.kind = c.kind.filter(t => t[0] !== "otro"); S = normalize(S); });
    eq("2 cat: «Otro» siempre existe y va el último", await pg.evaluate(() => TIPOS[TIPOS.length - 1][0]), "otro");
    eq("2 cat: copia lleva las categorías", await pg.evaluate(() => S.cats.use.length), 9);
    eq("2 cat: restaura con ids raros", await pg.evaluate(() => { const n = normalize({ cats: { use: [["a b!", "X"], ["a b!", "Y"], [1, "Z"], ["ok", ""]] } }); return JSON.stringify(n.cats.use); }), JSON.stringify([["ab", "X"]]));
    await pg.click("#c-reset");
    eq("2 cat: fábrica", await pg.evaluate(() => USOS.length + ":" + usoNombre("trabajo")), "8:Trabajar");
    await pg.click("#sheet [data-close].btn");
    await pg.click('[data-tab="zapatos"]');
    await pg.evaluate(() => { S.shoes[0].uses = []; S.shoes[0].kind = "botas"; save(); render(true); });
    await fil(pg, "#f-p", { label: "Recibidor" }); eq("2 filtro por sitio", await pg.locator(".par").count(), 1);
    await pg.click("#fil-btn"); cierto("2 filtro de persona (hay dos)", await pg.locator("#f-w").count() === 1); await pg.keyboard.press("Escape");
    // editar y quitar foto
    await fil(pg, "#f-p", "*"); await pg.click('.par:has-text("Deportivas blancas")'); await pg.click("[data-editar]");
    await pg.click("#ed-nofoto"); await pg.fill("#ed-note", "Se ensucian rápido"); await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
    s = await estado(pg); const d = s.shoes.find(x => x.name === "Deportivas blancas"); eq("2 editar: nota", d.note, "Se ensucian rápido"); eq("2 editar: sin foto", d.foto, false);
    // quitar un par y deshacer
    await pg.click('.par:has-text("Mocasines")'); await pg.click("[data-quitar]"); eq("2 quitado", (await estado(pg)).shoes.length, 2);
    await pg.click(".toast-act"); eq("2 deshacer quitar", (await estado(pg)).shoes.length, 3);
    cierto("2 sin errores", errs.length === 0);
    await ctx.close(); }


  // 2b · varios usos por par, datos antiguos, avisos y Guardar a la vista
  { const { ctx, pg, errs } = await nuevo({ viewport: { width: 375, height: 667 } });
    await sembrar(pg, { schema: 1, places: [{ id: "a", name: "Recibidor" }], shoes: [{ id: "v1", name: "Viejo", kind: "botas", use: "campo", place: "a" }, { id: "v2", name: "Casa", kind: "casa", place: "a" }] });
    await pg.goto(URL); await pg.waitForSelector(".par");
    eq("2b dato antiguo «use» pasa a «uses»", await pg.evaluate(() => S.shoes.map(s => s.uses)), [["campo"], []]);
    await pg.click("#fab"); await pg.waitForSelector("#ed-name");
    await pg.waitForTimeout(400);
    const g = await pg.evaluate(() => { const b = document.querySelector("#ed-save").getBoundingClientRect(); return b.bottom <= innerHeight && b.top >= 0; });
    cierto("2b «Guardar» se ve sin desplazar (375×667)", g);
    const orden = await pg.evaluate(() => { const y = id => document.querySelector(id).getBoundingClientRect().top; return y("#ed-place") < y("#ed-kind"); });
    cierto("2b «¿Dónde está?» va antes que el tipo", orden);
    await pg.fill("#ed-name", "Multiuso"); await pg.selectOption("#ed-kind", "deportivas");
    await pg.click('[data-uso="deporte"]'); await pg.click('[data-uso="diario"]'); await pg.click('[data-uso="playa"]'); await pg.click('[data-uso="playa"]');
    eq("2b usos marcados", await pg.evaluate(() => [...document.querySelectorAll("[data-uso][aria-pressed=true]")].map(b => b.dataset.uso)), ["diario", "deporte"]);
    await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
    eq("2b guarda varios usos", await pg.evaluate(() => S.shoes.find(s => s.name === "Multiuso").uses.sort()), ["deporte", "diario"]);
    { const tx = await pg.locator('.par:has-text("Multiuso")').innerText(); cierto("2b la tarjeta muestra los dos usos", /Deporte/.test(tx) && /Salir \/ diario/.test(tx)); }
    await fil(pg, "#f-u", "deporte"); eq("2b filtra por uno de los usos", await pg.locator(".par").count(), 1);
    await fil(pg, "#f-u", "diario"); eq("2b filtra por el otro", await pg.locator(".par").count(), 1);
    eq("2b chip del filtro activo", await pg.locator(".fchip").count(), 1);
    eq("2b botón con la cuenta", (await pg.locator("#fil-btn").innerText()).trim(), "Filtros · 1");
    await pg.click(".fchip"); eq("2b quitar un filtro desde su chip", await pg.locator(".par").count(), 3);
    await fil(pg, "#f-u", "playa"); cierto("2b sin pares: sale «Quitar búsqueda y filtros»", await pg.locator("[data-qfall]").count() === 1);
    await pg.click("[data-qfall]"); eq("2b quitar todo", await pg.locator(".par").count(), 3);
    // editar un par con usos conserva los marcados
    await pg.click('.par:has-text("Multiuso")'); await pg.click("[data-editar]");
    eq("2b al editar siguen marcados", await pg.evaluate(() => document.querySelectorAll("[data-uso][aria-pressed=true]").length), 2);
    await pg.keyboard.press("Escape");
    cierto("2b sin errores", errs.length === 0);
    await ctx.close(); }
  // 2c · con 12 pares en el Pro Max caben al menos 2 pares enteros y los avisos no tapan; ✕ del aviso de instalar de 44 px
  { const { ctx, pg } = await nuevo({ viewport: { width: 430, height: 932 }, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1", isMobile: true });
    const shoes = Array.from({ length: 12 }, (_, i) => ({ id: "s" + i, name: "Par " + (i + 1), kind: "casual", place: "a", uses: ["diario", "casa"], color: "blanco y azul", who: i % 2 ? "Ana" : "Carlos" }));
    await sembrar(pg, { schema: 1, places: [{ id: "a", name: "Armario del dormitorio" }], shoes });
    await pg.goto(URL); await pg.waitForSelector(".par");
    const m = await pg.evaluate(() => { const tabs = document.querySelector("#tabs").getBoundingClientRect().top; const enteros = [...document.querySelectorAll(".par")].filter(e => e.getBoundingClientRect().bottom <= tabs).length; const x = document.querySelector("#ib-x").getBoundingClientRect(); return { enteros, x: [Math.round(x.width), Math.round(x.height)] }; });
    cierto("2c al menos 3 pares enteros en la primera pantalla (430×932)", m.enteros >= 3);
    cierto("2c ✕ del aviso de instalar de 44 px", m.x[0] >= 44 && m.x[1] >= 44);
    await ctx.close(); }

  // 3 · sitios: tarjetas, renombrar, quitar con deshacer
  { const { ctx, pg } = await nuevo(); await sembrar(pg, { schema: 1, places: [{ id: "a", name: "Recibidor" }, { id: "b", name: "Trastero" }], shoes: [{ id: "s1", name: "Uno", kind: "botas", place: "a" }, { id: "s2", name: "Dos", kind: "casa", place: "a" }, { id: "s3", name: "Tres", kind: "otro", place: "" }] });
    await pg.goto(URL); await pg.waitForSelector("h1"); await pg.click('[data-tab="sitios"]');
    cierto("3 cuenta de Recibidor", /2 pares/.test(await pg.locator('[data-sitio="a"]').innerText()));
    cierto("3 Trastero vacío", /Vacío/.test(await pg.locator('[data-sitio="b"]').innerText()));
    cierto("3 hay «Sin sitio»", await pg.locator('[data-sitio=""]').count() === 1);
    await pg.click('[data-sitio="a"]'); eq("3 sitio abierto muestra sus pares", await pg.locator("#sheet .par").count(), 2);
    await pg.click("[data-renombrar]"); await pg.fill("#rn-name", "Entrada"); await pg.click("[data-rnok]");
    eq("3 renombrado", (await estado(pg)).places[0].name, "Entrada");
    await pg.click('[data-sitio="a"]'); await pg.click("[data-quitasitio]");
    let s = await estado(pg); eq("3 sitio quitado", s.places.length, 1); eq("3 sus pares sin sitio", s.shoes.filter(x => !x.place).length, 3);
    await pg.click(".toast-act"); s = await estado(pg); eq("3 deshacer", s.places.length, 2); eq("3 pares otra vez en su sitio", s.shoes.filter(x => x.place === "a").length, 2);
    await pg.click("#fab"); await pg.fill("#np-name", "Garaje"); await pg.click("#np-ok"); await pg.keyboard.press("Escape");
    eq("3 añadir sitio desde Sitios", (await estado(pg)).places.length, 3);
    await ctx.close(); }

  // 4 · persistencia (incluida la foto), copia de seguridad y restaurar
  { const { ctx, pg } = await nuevo(); await pg.goto(URL); await pg.waitForSelector("h1");
    await pg.click("#add-par"); await pg.setInputFiles("#ed-file", FOTO); await pg.waitForFunction(() => /Foto lista/.test(document.querySelector("#ed-msg").textContent));
    await pg.fill("#ed-name", "Sandalias"); await pg.fill("#ed-newplace", "Terraza"); await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
    await pg.reload(); await pg.waitForSelector(".par");
    await pg.waitForFunction(() => document.querySelectorAll(".par img").length === 1);
    ok++;
    await pg.click('[data-tab="ajustes"]');
    const [dl] = await Promise.all([pg.waitForEvent("download"), pg.click("#exp")]);
    const ruta = await dl.path(), copia = JSON.parse(fs.readFileSync(ruta, "utf8"));
    eq("4 copia: app", copia.app, "zapatos"); eq("4 copia: un par", copia.shoes.length, 1); cierto("4 copia: lleva la foto", /^data:image\/jpeg;base64,/.test(Object.values(copia.fotos)[0] || ""));
    const peso = (Object.values(copia.fotos)[0] || "").length; cierto("4 foto reducida (< 400 KB)", peso > 0 && peso < 400000);
    // restaurar en otro navegador limpio
    const { ctx: c2, pg: p2 } = await nuevo(); await p2.goto(URL); await p2.waitForSelector("h1"); await p2.click('[data-tab="ajustes"]');
    await p2.setInputFiles("#impFile", ruta); await p2.waitForSelector("#toast.on");
    await p2.click('[data-tab="zapatos"]'); await p2.waitForSelector(".par");
    eq("4 restaurado: el par", await p2.locator(".par b").innerText(), "Sandalias");
    cierto("4 restaurado: con su foto", await p2.locator(".par img").count() === 1);
    await p2.reload(); await p2.waitForFunction(() => document.querySelectorAll(".par img").length === 1); ok++;
    // archivo que no es copia
    fs.writeFileSync("/tmp/zap-mal.json", '{"hola":1}'); await p2.click('[data-tab="ajustes"]'); await p2.setInputFiles("#impFile", "/tmp/zap-mal.json"); await p2.waitForFunction(() => /no es una copia/.test(document.querySelector("#toast").textContent));
    cierto("4 rechaza archivo ajeno", /no es una copia/.test(await p2.locator("#toast").textContent()));
    // borrar todo
    await p2.click("#wipe"); cierto("4 bienvenida tras borrar", /Encuentra cada par/.test(await p2.locator("main").innerText()));
    await p2.reload(); await p2.waitForSelector("h1"); eq("4 fotos borradas", await p2.locator(".par img").count(), 0);
    await c2.close(); await ctx.close(); }

  // 5 · datos hostiles y copias raras
  { const { ctx, pg, errs } = await nuevo();
    await sembrar(pg, { schema: 9, places: [{ id: "x<y>", name: "<img src=x onerror=window.__xss=1>" }, { id: "x<y>", name: "dup" }, { name: "" }, 7], shoes: [{ id: "<b>", name: "<script>window.__xss=2</script>", kind: "inventado", place: "no-existe", color: "\"'><svg onload=window.__xss=3>", foto: "si" }, { id: "<b>", name: "repetido" }, null] });
    await pg.goto(URL); await pg.waitForSelector(".par");
    const s = await estado(pg);
    eq("5 normaliza", [s.places.length, (await pg.evaluate(() => window.__xss)) || 0], [1, 0]);
    await pg.click(".par"); await pg.keyboard.press("Escape"); await pg.click('[data-tab="sitios"]');
    eq("5 sin XSS", (await pg.evaluate(() => window.__xss)) || 0, 0);
    eq("5 id saneado y único", await pg.evaluate(() => S.shoes.map(x => x.id)), ["b"]);
    eq("5 tipo desconocido = otro", await pg.evaluate(() => S.shoes[0].kind), "otro");
    cierto("5 sin errores", errs.length === 0);
    await ctx.close(); }

  // 6 · sin conexión (service worker) y actualización
  { const { ctx, pg } = await nuevo(); await pg.goto(URL); await pg.waitForSelector("h1");
    await pg.evaluate(() => navigator.serviceWorker.ready); await pg.waitForTimeout(800);
    await ctx.setOffline(true); await pg.reload(); await pg.waitForSelector("h1");
    cierto("6 abre sin conexión", /Mis zapatos/.test(await pg.locator("h1").innerText()));
    await ctx.setOffline(false); await ctx.close(); }

  // 7 · accesibilidad: axe en claro y oscuro, con las ventanas abiertas, y medidas del móvil
  if (axeSrc) for (const esquema of ["light", "dark"]) {
    const { ctx, pg } = await nuevo({ colorScheme: esquema });
    await sembrar(pg, { schema: 1, places: [{ id: "a", name: "Recibidor" }, { id: "b", name: "Trastero" }], shoes: [{ id: "s1", name: "Deportivas blancas", kind: "deportivas", color: "blanco", who: "Carlos", place: "a" }, { id: "s2", name: "Botas", kind: "botas", who: "Adela", place: "b" }, { id: "s3", name: "Chanclas", kind: "sandalias", place: "" }, { id: "s4", name: "Mocasines", kind: "mocasines", place: "a" }, { id: "s5", name: "Zapatillas de casa", kind: "casa", place: "a" }] });
    await pg.goto(URL); await pg.waitForSelector(".par"); await pg.evaluate(axeSrc);
    const axe = async n => { const r = await pg.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] } })).violations.map(v => v.id + ": " + v.nodes.slice(0, 2).map(x => x.target.join(" ")).join(" | "))); eq(`7 axe ${n} (${esquema})`, r, []); };
    await axe("zapatos");
    await pg.click(".par"); await axe("detalle"); await pg.click("[data-mover]"); await axe("mover"); await pg.keyboard.press("Escape");
    await pg.click("#fab"); await axe("editor"); await pg.keyboard.press("Escape");
    await pg.click('[data-tab="sitios"]'); await axe("sitios"); await pg.click('[data-sitio="a"]'); await axe("sitio"); await pg.keyboard.press("Escape");
    await pg.click("#fab"); await axe("apuntar sitios"); await pg.keyboard.press("Escape");
    await pg.click('[data-tab="ajustes"]'); await axe("ajustes"); await pg.click("#privacy"); await axe("privacidad"); await pg.keyboard.press("Escape");
    // foco: al cambiar de pestaña va al título; Escape devuelve el foco al botón que abrió la ventana
    await pg.click('[data-tab="zapatos"]'); eq("7 foco al título", await pg.evaluate(() => document.activeElement.id), "titulo");
    await pg.focus(".par"); await pg.keyboard.press("Enter"); await pg.keyboard.press("Escape"); eq("7 foco vuelve al par", await pg.evaluate(() => document.activeElement.classList.contains("par")), true);
    if (esquema === "light") {
      // nada de menos de 44 px (salvo texto en línea) y nada que se salga, también con letra muy grande
      for (const fs_ of ["m", "xl"]) {
        await pg.evaluate(f => { const p = JSON.parse(localStorage.getItem("zapatos.v1.pref") || "{}"); p.fs = f; localStorage.setItem("zapatos.v1.pref", JSON.stringify(p)); }, fs_);
        await pg.reload(); await pg.waitForSelector(".par");
        for (const tab of ["zapatos", "sitios", "ajustes"]) {
          await pg.click(`[data-tab="${tab}"]`);
          const r = await pg.evaluate(() => {
            const chicos = [...document.querySelectorAll("button,select,input:not([type=file]):not([hidden]),a.btn")].filter(e => e.offsetParent !== null && !e.closest("[hidden]")).filter(e => { const b = e.getBoundingClientRect(); return b.height < 43.5 || (b.width < 43.5 && !e.classList.contains("link")); }).map(e => (e.id || e.className || e.tagName) + ":" + Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height));
            const sale = document.documentElement.scrollWidth > innerWidth + 1;
            return { chicos, sale };
          });
          eq(`7 botones de 44 px (${tab}, letra ${fs_})`, r.chicos.filter(x => !/^link/.test(x)), []); eq(`7 nada se sale (${tab}, letra ${fs_})`, r.sale, false);
        }
      }
      // nombres de botones: nunca una letra pegada a una cifra
      await pg.evaluate(() => localStorage.setItem("zapatos.v1.pref", "{}")); await pg.reload(); await pg.waitForSelector(".par");
      const pegados = await pg.evaluate(() => [...document.querySelectorAll("button.par,button.plc")].map(b => b.innerText.replace(/\n/g, " ")).filter(t => /[A-Za-zÁÉÍÓÚáéíóúñ]\d|\d[A-Za-zÁÉÍÓÚáéíóúñ]/.test(t)));
      eq("7 sin letras pegadas a cifras", pegados, []);
    }
    await ctx.close(); }

  // 9 · Marca: lista de fábrica, casilla para una marca nueva, filtro, búsqueda y categorías editables
  { const { ctx, pg, errs } = await nuevo();
    await sembrar(pg, { schema: 1, places: [{ id: "p1", name: "Recibidor" }], shoes: [{ id: "s0", name: "Par antiguo", kind: "casual", use: "diario", season: "", color: "", who: "", note: "", place: "p1", foto: false, t: 1 }] });
    await pg.goto(URL); await pg.waitForSelector(".par");
    eq("9 dato antiguo sin marca", (await estado(pg)).shoes[0].brand, "");
    await pg.click("#fab"); await pg.waitForSelector("#ed-brand");
    eq("9 163 marcas más «Sin indicar»", await pg.locator("#ed-brand option").count(), 164);
    cierto("9 casilla de marca nueva a la vista", await pg.locator("#ed-newbrand").isVisible());
    await pg.fill("#ed-name", "Zapato Geox"); await pg.selectOption("#ed-brand", "geox"); await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
    eq("9 marca guardada", (await estado(pg)).shoes.find(x => x.name === "Zapato Geox").brand, "geox");
    cierto("9 la tarjeta enseña la marca", /Geox/.test(await pg.locator('.par:has-text("Zapato Geox")').innerText()));
    // marca nueva escrita a mano
    await pg.click("#fab"); await pg.waitForSelector("#ed-newbrand");
    await pg.fill("#ed-name", "Mocasín"); await pg.fill("#ed-newbrand", "Marca Ruiz"); await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
    let e = await estado(pg); const pk = e.cats.brand.find(t => t[1] === "Marca Ruiz");
    cierto("9 la marca nueva entra en la lista", pk); eq("9 el par la usa", e.shoes.find(x => x.name === "Mocasín").brand, pk && pk[0]); eq("9 164 marcas ahora", e.cats.brand.length, 164);
    // la misma marca escrita distinto no se duplica; una de fábrica escrita se reutiliza
    await pg.click("#fab"); await pg.waitForSelector("#ed-newbrand");
    await pg.fill("#ed-name", "Otro"); await pg.fill("#ed-newbrand", "  marca ruiz "); await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
    await pg.click("#fab"); await pg.waitForSelector("#ed-newbrand");
    await pg.fill("#ed-name", "Tercero"); await pg.fill("#ed-newbrand", "GEOX"); await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
    e = await estado(pg); eq("9 sin marcas duplicadas", e.cats.brand.length, 164); eq("9 «GEOX» reutiliza Geox", e.shoes.find(x => x.name === "Tercero").brand, "geox");
    // ficha, búsqueda y filtro
    await pg.click('.par:has-text("Zapato Geox")'); cierto("9 la ficha dice la marca", /Marca\s*Geox/.test(await hoja(pg).innerText()));
    eq("9 enlace a la web oficial", await pg.locator('#sheet a.btn[href^="https://www.geox.com"]').count(), 1);
    eq("9 el enlace se abre fuera y sin opener", await pg.locator('#sheet a.btn[target="_blank"][rel~="noopener"]').count(), 1); await pg.keyboard.press("Escape"); await pg.waitForSelector("#sheet", { state: "hidden" });
    await pg.click('.par:has-text("Mocasín")'); eq("9 marca sin web propia: búsqueda en Google", await pg.locator('#sheet a.btn[href^="https://www.google.com/search?q=Marca%20Ruiz"]').count(), 1); await pg.keyboard.press("Escape"); await pg.waitForSelector("#sheet", { state: "hidden" });
    await pg.fill("#q", "ruiz"); await pg.waitForTimeout(100); eq("9 busca por marca", await pg.locator("button.par").count(), 2); await pg.fill("#q", "");
    await fil(pg, "#f-b", "geox"); eq("9 filtra por marca", await pg.locator("button.par").count(), 2);
    cierto("9 chip de marca", /Geox/.test(await pg.locator("#fchips").innerText()));
    await pg.click('[data-qfall]').catch(() => {}); await pg.evaluate(() => document.querySelector('[data-quita="fb"]') && document.querySelector('[data-quita="fb"]').click()); await pg.waitForTimeout(100);
    eq("9 sin filtro vuelven todos", await pg.locator("button.par").count(), 5);
    // categorías: cambiar nombre y quitar
    await pg.click('[data-tab="ajustes"]'); await pg.click('[data-cat="brand"]'); await pg.waitForSelector("#c-geox");
    await pg.fill("#c-geox", "Geox Respira"); await pg.press("#c-geox", "Enter"); await pg.waitForTimeout(150);
    cierto("9 renombrar marca", (await estado(pg)).cats.brand.some(t => t[0] === "geox" && t[1] === "Geox Respira"));
    await pg.click('[data-cdel="geox"]'); await pg.waitForTimeout(150); e = await estado(pg);
    eq("9 quitar marca deja el par «Sin indicar»", e.shoes.filter(x => x.brand === "geox").length, 0); cierto("9 los pares siguen", e.shoes.some(x => x.name === "Zapato Geox"));
    await pg.click('#sheet [data-close].btn'); await pg.reload(); await pg.waitForSelector(".par");
    eq("9 persiste tras recargar", (await estado(pg)).cats.brand.some(t => t[1] === "Marca Ruiz"), true);
    cierto("9 sin errores", errs.length === 0);
    await ctx.close(); }

  // 10 · «Hoy»: elegir por uso, sitio en grande, primera opción, huecos y lluvia (1.6)
  for (const esquema of axeSrc ? ["light", "dark"] : ["light"]) {
    const { ctx, pg, errs } = await nuevo({ colorScheme: esquema });
    const m = new Date().getMonth() + 1, est = m >= 4 && m <= 9 ? "verano" : "invierno", otra = est === "verano" ? "invierno" : "verano";
    const antes = Date.now() - 20 * 864e5, ahora = Date.now();
    const base = { kind: "casual", season: "", color: "", who: "", note: "", foto: false, t: 1 };
    await sembrar(pg, { schema: 1, places: [{ id: "p1", name: "Recibidor" }, { id: "p2", name: "Armario" }], shoes: [
      { ...base, id: "a", name: "Deportivas A", uses: ["diario", "deporte"], season: "todo", place: "p1", spot: "balda 2" },
      { ...base, id: "b", name: "Mocasín B", uses: ["diario", "trabajo"], season: est, place: "p2" },
      { ...base, id: "c", name: "Botas C", uses: ["diario", "lluvia"], season: otra, place: "p2" },
      { ...base, id: "d", name: "Sandalias D", uses: ["playa"], season: "verano", place: "p2" },
      { ...base, id: "e", name: "Náuticos E", uses: ["diario"], place: "p1" },
      { ...base, id: "f", name: "Zapato F", uses: ["diario"], place: "p1" },
      { ...base, id: "g", name: "Mocasín G", uses: ["diario"], place: "p2", fav: ["deporte"] },
      { ...base, id: "h", name: "Suelta H", uses: ["trabajo"], place: "" }] });
    await pg.goto(URL + "index.html"); await pg.waitForSelector(".uso");
    const e0 = await estado(pg); const sh = id => e0.shoes.find(x => x.id === id);
    const axe = async n => { if (!axeSrc) return; await pg.waitForTimeout(600); await pg.evaluate(axeSrc); const r = await pg.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] } })).violations.map(v => v.id + ": " + v.nodes.slice(0, 2).map(x => x.target.join(" ")).join(" | "))); eq(`10 axe ${n} (${esquema})`, r, []); };
    cierto("10 sin Estado ni fuera de su sitio ni me lo pongo", !/Estado|Fuera de su sitio|Me lo pongo|Me lo he puesto/.test(await pg.locator("body").innerText()));
    eq("10 abre en «Hoy» con zapatos", await pg.locator("h1").innerText(), "Hoy");
    eq("10 ocho usos como botones", await pg.locator(".uso").count(), 8);
    cierto("10 «Estar en casa» dice que no hay ningún par", /Ningún par apuntado/.test(await pg.locator('.uso[data-vuso="casa"]').innerText()));
    cierto("10 «Playa» cuenta los de esta época", /1 par/.test(await pg.locator('.uso[data-vuso="playa"]').innerText()) === (est === "verano") || /Ninguno de esta época/.test(await pg.locator('.uso[data-vuso="playa"]').innerText()));
    eq("10 sin fav fuera de los usos del par", sh("g").fav, []);
    eq("10 sin pestaña de añadir en Hoy", await pg.locator("#fab").isHidden(), true);
    await axe("hoy");
    // resultados de un uso
    await pg.click('.uso[data-vuso="diario"]');
    eq("10 título del uso", await pg.locator("h1").innerText(), "Salir / diario");
    eq("10 foco al título", await pg.evaluate(() => document.activeElement.id), "titulo");
    eq("10 salen todos desde el principio", await pg.locator(".res").count(), 5);
    eq("10 ya no hay botón de ver todos", await pg.locator("[data-ver-todos]").count(), 0);
    let nombres = await pg.locator(".res .par b").allInnerTexts();
    eq("10 orden alfabético", nombres, ["Deportivas A", "Mocasín B", "Mocasín G", "Náuticos E", "Zapato F"]);
    cierto("10 el sitio sale en grande con el detalle", /Recibidor · balda 2/.test(await pg.locator('.res:has-text("Deportivas A") .donde.dg').innerText()));
    cierto("10 cuenta con los ocultos por temporada", /1 de otra temporada oculto/.test(await pg.locator(".cuenta").innerText()));
        await axe("resultados");
    // primera opción desde la ficha: solo un par por uso
    await pg.click('.res:has-text("Mocasín G") .par'); await pg.waitForSelector("[data-fav]");
    await pg.click('[data-fav="diario"]'); eq("10 primera opción: se guarda", (await estado(pg)).shoes.find(x => x.id === "g").fav, ["diario"]);
    eq("10 el botón lo dice", await pg.locator('[data-fav="diario"]').getAttribute("aria-pressed"), "true");
    await axe("ficha"); await pg.keyboard.press("Escape"); await pg.waitForSelector("#sheet", { state: "hidden" });
    nombres = await pg.locator(".res .par b").allInnerTexts(); eq("10 su primera opción va arriba", nombres[0], "Mocasín G");
    cierto("10 con insignia de primera opción", /Tu primera opción/.test(await pg.locator(".res").first().innerText()));
    await pg.click('.res:has-text("Mocasín B") .par'); await pg.click('[data-fav="diario"]');
    let e = await estado(pg); eq("10 solo un par por uso", [e.shoes.find(x => x.id === "b").fav, e.shoes.find(x => x.id === "g").fav], [["diario"], []]);
    await pg.keyboard.press("Escape"); await pg.waitForSelector("#sheet", { state: "hidden" });
    // un uso con pares de otra temporada
    await pg.click("[data-uso-volver]"); await pg.click('.uso[data-vuso="lluvia"]');
    eq("10 pasa a lluvia", await pg.locator("h1").innerText(), "Lluvia / frío");
    cierto("10 los de otra temporada, ocultos", /es de esta época/.test(await pg.locator("main").innerText()));
    await pg.click('[data-estac]'); eq("10 al ver otra temporada sale el par", await pg.locator(".res").count(), 1);
    // hueco: ningún par para un uso
    await pg.click("[data-uso-volver]"); await pg.click('.uso[data-vuso="casa"]');
    cierto("10 aviso claro cuando no hay ninguno", /No tienes ningún par para «Estar en casa»/.test(await pg.locator("main").innerText()));
    await axe("hueco");
    await pg.click("[data-add-uso]"); await pg.waitForSelector("#ed-name");
    eq("10 el editor ya trae el uso marcado", await pg.locator('[data-uso="casa"]').getAttribute("aria-pressed"), "true");
    await pg.fill("#ed-name", "Zapatillas de estar"); await pg.fill("#ed-spot", "junto a la cama"); await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
    e = await estado(pg); const z = e.shoes.find(x => x.name === "Zapatillas de estar"); eq("10 par nuevo con el uso y el detalle", [z.uses, z.spot], [["casa"], "junto a la cama"]);
    cierto("10 ahora sale en su uso", /Zapatillas de estar/.test(await pg.locator("main").innerText()));
    // lista: estado como filtro y sitio con detalle
    await pg.click('[data-tab="zapatos"]');
    await pg.evaluate(() => { const b = document.querySelector("[data-quita]"); b && b.click(); }); await pg.waitForTimeout(100); await pg.fill("#q", "junto a la cama"); await pg.waitForTimeout(100); eq("10 la búsqueda encuentra el detalle del sitio", await pg.locator("button.par").count(), 1); await pg.fill("#q", "");
    await pg.evaluate(() => { const b = document.querySelector("[data-quita]"); b && b.click(); }); await pg.waitForTimeout(100);
    await pg.click("#fil-btn").catch(() => {}); await pg.keyboard.press("Escape").catch(() => {});
    await pg.click('[data-tab="sitios"]'); cierto("10 el sitio ya no habla de fuera", !/fuera/.test(await pg.locator('[data-sitio="p1"]').innerText()));
    await pg.click('[data-sitio="p1"]'); cierto("10 la ficha del sitio lista sus pares", await hoja(pg).locator("button.par").count() >= 2); cierto("10 sin avisos de fuera de su sitio", !/Fuera de su sitio|Guardar los/.test(await hoja(pg).innerText())); await axe("sitio");
    await pg.keyboard.press("Escape"); await pg.waitForSelector("#sheet", { state: "hidden" });
    // enlace directo y persistencia
    await pg.goto(URL + "?uso=trabajo"); await pg.waitForSelector("h1"); eq("10 enlace directo a un uso", await pg.locator("h1").innerText(), "Trabajar");
    await pg.reload(); await pg.click('[data-tab="hoy"]'); cierto("10 persiste tras recargar", (await estado(pg)).shoes.some(x => x.id === "b" && x.fav.includes("diario")));
    // medidas: 44 px y nada que se salga en Hoy y en un uso
    for (const vista of ["hoy", "uso"]) {
      await pg.click('[data-tab="hoy"]'); if (vista === "uso") await pg.click('.uso[data-vuso="diario"]');
      const r = await pg.evaluate(() => ({ chicos: [...document.querySelectorAll("button,select,input:not([type=file]):not([hidden]),a.btn")].filter(x => x.offsetParent !== null).filter(x => { const b = x.getBoundingClientRect(); return b.height < 43.5 || (b.width < 43.5 && !x.classList.contains("link")); }).map(x => (x.id || x.className || x.tagName) + ":" + Math.round(x.getBoundingClientRect().width) + "x" + Math.round(x.getBoundingClientRect().height)), sale: document.documentElement.scrollWidth > innerWidth + 1 }));
      eq(`10 botones de 44 px (${vista})`, r.chicos.filter(x => !/^link/.test(x)), []); eq(`10 nada se sale (${vista})`, r.sale, false);
    }
    cierto("10 sin errores", errs.length === 0);
    await ctx.close(); }

  // 11 (1.6.1): × para borrar todo el texto de un campo
  { const { ctx, pg, errs } = await nuevo(); await pg.goto(URL); await pg.waitForSelector("h1");
    await pg.click('[data-tab="zapatos"]'); await pg.click("#fab"); await pg.waitForSelector("#ed-name");
    cierto("11 sin texto no hay ×", await pg.locator('.xlimpia[data-de="ed-name"]').count() === 0 || await pg.locator('.xlimpia[data-de="ed-name"]').isHidden());
    await pg.fill("#ed-name", "Deportivas blancas");
    await pg.waitForSelector('.xlimpia[data-de="ed-name"]:visible');
    // la ventana aún puede estar entrando: se espera a que la × deje de moverse antes de medirla
    await pg.waitForFunction(() => { const b = document.querySelector('.xlimpia[data-de="ed-name"]'); if (!b) return false; const r = b.getBoundingClientRect(); const k = JSON.stringify([r.x, r.y, r.width, r.height]); const ant = window.__xk; window.__xk = k; return ant === k && r.width >= 44; }, null, { polling: 100, timeout: 5000 }).catch(() => {});
    const caja = await pg.locator('.xlimpia[data-de="ed-name"]').boundingBox();
    cierto("11 la × mide 44 px", caja && caja.width >= 44 && caja.height >= 44);
    const campo = await pg.locator("#ed-name").boundingBox();
    cierto("11 la × queda dentro del campo", caja.x >= campo.x && caja.x + caja.width <= campo.x + campo.width + 1 && caja.y >= campo.y - 5 && caja.y + caja.height <= campo.y + campo.height + 5);
    await pg.click('.xlimpia[data-de="ed-name"]');
    eq("11 la × vacía el campo", await pg.inputValue("#ed-name"), "");
    cierto("11 el campo sigue enfocado", await pg.evaluate(() => document.activeElement.id === "ed-name"));
    cierto("11 la × se esconde al vaciar", await pg.locator('.xlimpia[data-de="ed-name"]').isHidden());
    await pg.fill("#ed-name", "Otro"); await pg.click('.xlimpia[data-de="ed-name"]'); await pg.fill("#ed-name", "Nuevo"); await pg.click("#ed-save").catch(() => {});
    await pg.keyboard.press("Escape").catch(() => {});
    // búsqueda de la lista
    await pg.waitForSelector("#q"); await pg.fill("#q", "xyz");
    await pg.waitForSelector('.xlimpia[data-de="q"]:visible'); await pg.click('.xlimpia[data-de="q"]');
    eq("11 la × vacía la búsqueda", await pg.inputValue("#q"), ""); eq("11 la búsqueda se actualiza", (await pg.evaluate(() => ui.q)), "");
    cierto("11 sin errores", errs.length === 0);
    await ctx.close(); }

  // 12 (1.7.1): la foto vertical se ve entera en la ficha
  { const { ctx, pg, errs } = await nuevo(); await pg.goto(URL); await pg.waitForSelector("h1");
    const jpg = await pg.evaluate(() => { const c = document.createElement("canvas"); c.width = 600; c.height = 800; const g = c.getContext("2d"); g.fillStyle = "#c33"; g.fillRect(0, 0, 600, 800); return c.toDataURL("image/jpeg", .9).split(",")[1]; });
    await pg.click("#fab"); await pg.waitForSelector("#ed-name");
    await pg.setInputFiles("#ed-file", { name: "v.jpg", mimeType: "image/jpeg", buffer: Buffer.from(jpg, "base64") }); await pg.waitForFunction(() => /Foto lista/.test(document.querySelector("#ed-msg").textContent));
    await pg.fill("#ed-name", "Vertical"); await pg.fill("#ed-newplace", "Armario"); await pg.click("#ed-save"); await pg.waitForSelector("#sheet", { state: "hidden" });
    await pg.click("[data-par]"); await pg.waitForSelector(".gran img"); await pg.waitForTimeout(700);
    const r = await pg.evaluate(() => { const i = document.querySelector(".gran img").getBoundingClientRect(), c = document.querySelector(".gran").getBoundingClientRect(); return { dentro: i.top >= c.top - 1 && i.bottom <= c.bottom + 1 && i.left >= c.left - 1 && i.right <= c.right + 1, fit: getComputedStyle(document.querySelector(".gran img")).objectFit }; });
    cierto("12 la imagen cabe en su recuadro", r.dentro); eq("12 se ve entera (contain)", r.fit, "contain");
    cierto("12 sin errores", errs.length === 0); await ctx.close(); }

  // 13 (1.9): poner sitio a cada par, un par cada vez
  { const { ctx, pg, errs } = await nuevo();
    const sh = (id, name, kind, place) => ({ id, name, kind, season: "", brand: "", uses: [], color: "", who: "", note: "", place, foto: false, t: 1, spot: "", fav: [] });
    await sembrar(pg, { schema: 1, places: [{ id: "p1", name: "Recibidor" }, { id: "p2", name: "Trastero" }], shoes: [sh("c1", "Chancla azul", "chanclas", ""), sh("c2", "Chancla negra", "chanclas", ""), sh("c3", "Chancla roja", "chanclas", ""), sh("c4", "Chancla verde", "chanclas", ""), sh("d1", "Deportiva blanca", "deportivas", ""), sh("d2", "Deportiva gris", "deportivas", ""), sh("d3", "Deportiva vieja", "deportivas", "p1")] });
    await pg.goto(URL); await pg.waitForSelector("h1");
    const axe = async n => { if (!axeSrc) return; await pg.waitForTimeout(600); await pg.evaluate(axeSrc); const r = await pg.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] } })).violations.map(v => v.id + ": " + v.nodes.slice(0, 2).map(x => x.target.join(" ")).join(" | "))); eq(`13 axe ${n}`, r, []); };
    const place = async id => (await estado(pg)).shoes.find(x => x.id === id).place;
    const par = () => pg.locator("#ord-par").innerText();
    cierto("13 aviso de pares sin sitio", /Tienes 6 pares sin sitio/.test(await pg.locator("main").innerText()));
    await pg.click("[data-ord]"); await pg.waitForSelector("#ord-par");
    eq("13 sale primero un par, agrupado por tipo", await par(), "Deportiva blanca");
    cierto("13 dice cuántos quedan", /Te quedan 6 pares sin sitio/.test(await hoja(pg).innerText()));
    eq("13 un botón por sitio", await pg.locator("[data-ordp]").count(), 2);
    await axe("un par");
    const r = await pg.evaluate(() => ({ chicos: [...document.querySelectorAll("#sheet button,#sheet input:not([type=file]):not([hidden]),#sheet summary")].filter(x => x.offsetParent !== null).filter(x => { const b = x.getBoundingClientRect(); return b.height < 43.5 || b.width < 43.5; }).map(x => x.textContent.trim().slice(0, 30)), sale: document.documentElement.scrollWidth > innerWidth }));
    eq("13 botones de 44 px", r.chicos, []); eq("13 nada se sale", r.sale, false);
    await pg.click('[data-ordp="p1"]'); eq("13 tocar el sitio lo guarda", await place("d1"), "p1");
    eq("13 pasa solo al siguiente", await par(), "Deportiva gris");
    cierto("13 confirma lo hecho", /Deportiva blanca.*Recibidor/.test(await pg.locator(".ord-msg").innerText()));
    cierto("13 ofrece poner las demás del mismo tipo", /el otro par de «Deportivas y sneakers» en «Recibidor»/.test(await pg.locator("[data-ord-mas]").innerText()));
    await pg.click("[data-ord-mas]"); eq("13 las demás, al mismo sitio", await place("d2"), "p1");
    eq("13 y sigue con el siguiente tipo", await par(), "Chancla azul");
    await pg.click("[data-ord-saltar]"); eq("13 Saltar deja el par sin sitio y pasa", [await place("c1"), await par()], ["", "Chancla negra"]);
    await pg.click("[data-ord-atras]"); eq("13 Atrás vuelve al par saltado", await par(), "Chancla azul");
    await pg.click('[data-ordp="p2"]'); cierto("13 ofrece las otras 3 chanclas", /los otros 3 pares/.test(await pg.locator("[data-ord-mas]").innerText()));
    await pg.click("[data-ord-mas]");
    cierto("13 al acabar, todo puesto", /Todo puesto/.test(await hoja(pg).innerText()));
    eq("13 las chanclas, en el Trastero", [await place("c2"), await place("c3"), await place("c4")], ["p2", "p2", "p2"]);
    await axe("todo ordenado");
    await pg.click("[data-ord-atras]"); eq("13 Atrás deshace las 3 de golpe", [await place("c2"), await place("c4"), await place("c1")], ["", "", "p2"]);
    eq("13 vuelve a la primera de ellas", await par(), "Chancla negra");
    // sitio nuevo desde la misma pantalla
    await pg.click("#sheet details summary"); await pg.fill("#ord-new", "Garaje"); await pg.press("#ord-new", "Enter");
    const e = await estado(pg), gar = e.places.find(p => p.name === "Garaje");
    cierto("13 sitio nuevo creado y puesto", gar && (await place("c2")) === gar.id);
    await pg.click("[data-ord-mas]"); cierto("13 y las demás con él", (await place("c4")) === gar.id);
    await pg.click("#sheet .sheet-foot .primary"); await pg.waitForSelector("#sheet", { state: "hidden" });
    cierto("13 al cerrar, la lista ya no avisa", !/sin sitio\./.test(await pg.locator("main").innerText()));
    await pg.reload(); cierto("13 persiste tras recargar", (await place("c4")) === gar.id);
    cierto("13 sin errores", errs.length === 0); await ctx.close(); }

  // 14 (1.9.1): el aviso con «Deshacer» cabe en una línea y el botón se ve entero
  { const { ctx, pg, errs } = await nuevo(); await pg.goto(URL); await pg.waitForSelector("h1");
    await pg.evaluate(() => toast("Movido a «Armario del dormitorio»", { label: "Deshacer", fn() {} })); await pg.waitForTimeout(400);
    const r = await pg.evaluate(() => { const t = document.querySelector("#toast").getBoundingClientRect(), b = document.querySelector(".toast-act"), x = b.getBoundingClientRect(); return { dentro: x.left >= t.left && x.right <= t.right && b.scrollWidth <= b.clientWidth + 1, ancho: t.width, alto: t.height, btn: x.height >= 43.5 && x.width >= 43.5 }; });
    cierto("14 el botón cabe dentro del aviso", r.dentro); cierto("14 el aviso no es estrecho", r.ancho > 250); cierto("14 el aviso es de pocas líneas", r.alto < 80); cierto("14 el botón mide 44 px", r.btn);
    cierto("14 sin errores", errs.length === 0); await ctx.close(); }

  // 15 (1.10): también el tipo, el uso y la temporada, con el mismo gesto
  { const { ctx, pg, errs } = await nuevo();
    const sh = (id, name, kind, place) => ({ id, name, kind, season: "", brand: "", uses: [], color: "", who: "", note: "", place, foto: false, t: 1, spot: "", fav: [] });
    await sembrar(pg, { schema: 1, places: [{ id: "p1", name: "Recibidor" }], shoes: [sh("x1", "Alfa", "otro", "p1"), sh("x2", "Beta", "otro", "p1"), sh("g1", "Chancla uno", "chanclas", "p1"), sh("g2", "Chancla dos", "chanclas", "p1"), Object.assign(sh("g3", "Chancla tres", "chanclas", "p1"), { season: "verano", uses: ["playa"] })] });
    await pg.goto(URL); await pg.waitForSelector("h1");
    const axe = async n => { if (!axeSrc) return; await pg.waitForTimeout(600); await pg.evaluate(axeSrc); const r = await pg.evaluate(async () => (await axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa", "best-practice"] } })).violations.map(v => v.id + ": " + v.nodes.slice(0, 2).map(x => x.target.join(" ")).join(" | "))); eq(`15 axe ${n}`, r, []); };
    const d = async id => (await estado(pg)).shoes.find(x => x.id === id);
    const par = () => pg.locator("#ord-par").innerText();
    cierto("15 sin pares sin sitio no hay aviso, pero sí el enlace", !/sin sitio\./.test(await pg.locator("main").innerText()) && await pg.locator(".cuenta [data-ord]").count() === 1);
    await pg.click(".cuenta [data-ord]"); await pg.waitForSelector("[data-ord-c]");
    const menu = await hoja(pg).innerText();
    cierto("15 el menú ofrece las cuatro cosas", /Sitio/.test(menu) && /Tipo/.test(menu) && /Uso/.test(menu) && /Temporada/.test(menu));
    cierto("15 el menú cuenta lo pendiente", /2 pares sin tipo/.test(menu) && /4 pares sin temporada/.test(menu) && /4 pares sin uso/.test(menu));
    cierto("15 sitio, sin nada pendiente, queda desactivado", await pg.locator('[data-ord-c="place"]').isDisabled());
    // tipo
    await pg.click('[data-ord-c="kind"]'); eq("15 primer par sin tipo", await par(), "Alfa");
    await axe("tipo");
    await pg.click('[data-ordp="botas"]'); eq("15 el tipo se guarda", (await d("x1")).kind, "botas"); eq("15 y pasa al siguiente", await par(), "Beta");
    await pg.click('[data-ordp="sandalias"]'); cierto("15 al acabar, todo puesto", /Todo puesto/.test(await hoja(pg).innerText()));
    // temporada con oferta por tipo
    await pg.click("#ord-main [data-ord-menu]"); await pg.click('[data-ord-c="season"]');
    eq("15 primero Alfa (botas)", await par(), "Alfa"); await pg.click('[data-ordp="invierno"]'); eq("15 temporada guardada", (await d("x1")).season, "invierno");
    await pg.click('[data-ordp="verano"]'); eq("15 Beta, verano", (await d("x2")).season, "verano");
    eq("15 ahora la primera chancla", await par(), "Chancla dos");
    await pg.click('[data-ordp="verano"]'); cierto("15 ofrece la otra chancla pendiente", /el otro par de «Chanclas y piscina» como «Verano»/.test(await pg.locator("[data-ord-mas]").innerText()));
    await pg.click("[data-ord-mas]"); eq("15 la otra chancla, también", (await d("g1")).season, "verano");
    await pg.click("[data-ord-atras]"); eq("15 Atrás la deja como estaba", [(await d("g1")).season, (await d("g2")).season], ["", "verano"]);
    // uso (varios)
    await pg.click("#ord-main [data-ord-menu]"); await pg.click('[data-ord-c="use"]');
    const nom = await par(); await axe("uso");
    cierto("15 sin marcar no se puede guardar", await pg.locator("[data-ord-sig]").isDisabled());
    await pg.click('[data-ord-u="diario"]'); await pg.click('[data-ord-u="casa"]');
    eq("15 se marcan los dos", [await pg.locator('[data-ord-u="diario"]').getAttribute("aria-pressed"), await pg.locator('[data-ord-u="casa"]').getAttribute("aria-pressed")], ["true", "true"]);
    await pg.click("[data-ord-sig]"); const primero = (await estado(pg)).shoes.find(x => x.name === nom);
    eq("15 los usos se guardan", primero.uses.sort(), ["casa", "diario"]); cierto("15 pasa al siguiente", (await par()) !== nom);
    await pg.click("[data-ord-saltar]"); cierto("15 sin errores", errs.length === 0); await ctx.close(); }

  // 16 (1.18): datos y fotos a salvo (los fallos de la auditoría de la 1.17.1)
  { const P16 = [{ id: "p1", name: "Recibidor" }, { id: "p2", name: "Trastero" }];
    const z = (id, name, o) => Object.assign({ id, name, kind: "deportivas", season: "", brand: "nike", uses: ["deporte"], color: "", who: "", note: "", place: "p1", foto: false, t: 1, spot: "", fav: [] }, o);
    const base = o => Object.assign({ schema: 1, places: P16, shoes: [z("a", "Alfa"), z("b", "Beta"), z("c", "Gama")] }, o);
    const abre = async d => { const x = await nuevo({ serviceWorkers: "block" }); if (d) await sembrar(x.pg, d); await x.pg.goto(URL); await x.pg.waitForSelector("h1"); await x.pg.waitForFunction(() => fotosListas); return x; };
    const uno = async (pg, id) => (await estado(pg)).shoes.find(s => s.id === id);
    const enDB = pg => pg.evaluate(() => DB.todas().then(m => Object.keys(m).sort()));
    const MINI = "data:image/jpeg;base64,/9j/4AAQ";
    const copia = (pg, o) => pg.setInputFiles("#impFile", { name: "c.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(Object.assign({ app: "zapatos" }, o))) });
    const contesta = (pg, si) => { pg.removeAllListeners("dialog"); const l = []; pg.on("dialog", d => { l.push(d.message()); si ? d.accept() : d.dismiss(); }); return l; };
    const lista = pg => pg.waitForFunction(() => /Foto lista/.test(document.querySelector("#ed-msg").textContent));
    const oculta = pg => pg.waitForFunction(() => document.querySelector("#sheet").hidden); // «state: hidden» no vale: #sheet mide 0 px aunque la ventana esté abierta

    // 1 · cancelar una restauración no toca nada
    { const { ctx, pg, errs } = await abre(base()); const l = contesta(pg, false); await pg.click('[data-tab="ajustes"]');
      await copia(pg, { places: [], shoes: [{ id: "q", name: "q" }], cats: { kind: [], use: [], season: [], brand: [] } }); await pg.waitForTimeout(300);
      eq("16.1 preguntó", l.length, 1); await pg.click('[data-tab="hoy"]'); cierto("16.1 siguen los usos", await pg.locator("[data-vuso]").count() === 8);
      await pg.click('[data-tab="zapatos"]'); await pg.click('[data-par="a"]'); await pg.click("[data-editar]"); await pg.click("#ed-save"); await oculta(pg);
      const s = await uno(pg, "a"); eq("16.1 marca y usos siguen", [s.brand, s.uses], ["nike", ["deporte"]]); cierto("16.1 sin errores", !errs.length); await ctx.close(); }
    // 2 y 3 · guardar espera a la foto y no repite el par
    { const { ctx, pg, errs } = await abre(base()); await pg.evaluate(() => { const o = prepararFoto; prepararFoto = async f => { await new Promise(r => setTimeout(r, 700)); return o(f); }; });
      await pg.click("#fab"); await pg.fill("#ed-name", "Nuevo"); await pg.fill("#ed-newplace", "Garaje"); await pg.setInputFiles("#ed-file", FOTO);
      await pg.evaluate(() => { const b = document.querySelector("#ed-save"); b.click(); b.click(); guardarPar(); }); cierto("16.2 avisa de que espera", /Esperando a la foto/.test(await pg.locator("#ed-save").innerText())); await oculta(pg);
      const l = (await estado(pg)).shoes.filter(s => s.name === "Nuevo"); eq("16.3 un solo par", l.length, 1); eq("16.2 con foto y en su sitio nuevo", [l[0].foto, nombre(await estado(pg), l[0].place)], [true, "Garaje"]); eq("16.2 la foto está guardada", await enDB(pg), [l[0].id]);
      await pg.click("#fab"); await pg.fill("#ed-name", "Mala"); await pg.evaluate(() => { prepararFoto = async () => { await new Promise(r => setTimeout(r, 300)); throw 0; }; }); await pg.setInputFiles("#ed-file", FOTO); await pg.click("#ed-save"); await pg.waitForTimeout(500);
      cierto("16.2 si la foto falla, no se cierra y lo dice", /No se ha podido leer/.test(await pg.locator("#ed-msg").innerText())); await pg.click("#ed-save"); await oculta(pg); cierto("16.2 y se puede guardar sin ella", (await estado(pg)).shoes.some(s => s.name === "Mala" && !s.foto));
      cierto("16.2 sin errores", !errs.length); await ctx.close(); }
    // 4 · datos ilegibles: se apartan, las fotos no se borran y se recuperan
    { const { ctx, pg, errs } = await abre(base()); await pg.evaluate(async m => { await DB.poner("a", m); await DB.poner("b", m); }, MINI);
      const q = await ctx.newPage(); q.on("dialog", d => d.accept()); await pg.close(); await q.addInitScript(() => { if (!sessionStorage.y) { sessionStorage.y = 1; localStorage.setItem("zapatos.v1", '{"shoes":[{"id"'); } });
      await q.goto(URL + "?ir=zapatos"); await q.waitForFunction(() => fotosListas); eq("16.4 las fotos siguen", await enDB(q), ["a", "b"]);
      eq("16.4 lo ilegible, apartado", await q.evaluate(() => localStorage.getItem("zapatos.v1.danado")), '{"shoes":[{"id"'); const t = await q.locator("main").innerText(); cierto("16.4 avisa", /No se han podido leer/.test(t) && /2 fotos sin su par/.test(t));
      if (axeSrc) { await q.waitForTimeout(500); await q.evaluate(axeSrc); eq("16.4 axe", await q.evaluate(async () => (await axe.run(document)).violations.map(v => v.id)), []); }
      await q.reload(); await q.waitForFunction(() => fotosListas); eq("16.4 y tras otro arranque también", await enDB(q), ["a", "b"]);
      await q.click('[data-tab="zapatos"]'); await q.click("#hue-rec"); await q.waitForSelector(".par"); eq("16.4 recuperados con su foto", (await estado(q)).shoes.map(s => s.foto), [true, true]); cierto("16.4 la foto se ve", await q.locator(".par img").count() === 2); await ctx.close(); }
    // quitar un par sí borra su foto, aunque se cierre antes de los 7 segundos
    { const { ctx, pg } = await abre(base({ shoes: [z("a", "Alfa", { foto: true }), z("b", "Beta")] })); await pg.evaluate(m => DB.poner("a", m), MINI); await pg.reload(); await pg.click('[data-par="a"]'); await pg.click("[data-quitar]"); await pg.reload(); await pg.waitForFunction(() => fotosListas); await pg.waitForTimeout(200); eq("16.4 quitar un par borra su foto", await enDB(pg), []); cierto("16.4 sin ofrecer recuperarla", await pg.locator("#hue-rec").count() === 0); await ctx.close(); }
    // 5 · dos ventanas a la vez
    { const { ctx, pg, errs } = await abre(base()); const q = await ctx.newPage(); await q.goto(URL + "?ir=zapatos"); await q.waitForFunction(() => fotosListas);
      await q.click("#fab"); await q.setInputFiles("#ed-file", FOTO); await lista(q); await q.fill("#ed-name", "Desde la otra"); await q.click("#ed-save"); await oculta(q); await pg.waitForTimeout(300);
      cierto("16.5 aparece en la primera, con foto", await pg.locator(".par", { hasText: "Desde la otra" }).locator("img").count() === 1);
      // cambios a la vez sin haberse enterado: se juntan
      await pg.evaluate(() => { const o = JSON.parse(localStorage.getItem(KEY)); o.shoes.find(s => s.id === "a").color = "rojo"; o.shoes = o.shoes.filter(s => s.id !== "c"); localStorage.setItem(KEY, JSON.stringify(o)); parDe("a").place = "p2"; parDe("b").note = "mía"; save(); });
      const s = await estado(pg), a = s.shoes.find(x => x.id === "a"); eq("16.5 se juntan los dos cambios", [a.color, a.place, s.shoes.find(x => x.id === "b").note, s.shoes.some(x => x.id === "c"), s.shoes.length], ["rojo", "p2", "mía", false, 3]);
      await q.waitForTimeout(300); eq("16.5 la otra queda igual", await q.evaluate(() => JSON.stringify(S) === localStorage.getItem(KEY)), true); cierto("16.5 sin errores", !errs.length); await ctx.close(); }
    // 6 · restaurar con red
    { const { ctx, pg, errs } = await abre(base({ shoes: [z("a", "Alfa", { foto: true }), z("b", "Beta")] })); await pg.evaluate(m => DB.poner("a", m), MINI); await pg.reload(); await pg.click('[data-tab="ajustes"]');
      await copia(pg, { shoes: [] }); await pg.waitForFunction(() => /está vacía/.test(document.querySelector("#toast").textContent)); eq("16.6 la copia vacía no entra", (await estado(pg)).shoes.length, 2);
      const buena = { places: P16, shoes: [z("n", "De la copia", { foto: true }), z("m", "Sin foto", { foto: true })], fotos: { n: MINI } };
      await pg.evaluate(() => { DB._s = DB.sustituir; DB.sustituir = async () => false; }); await copia(pg, buena); await pg.waitForFunction(() => /No se han podido guardar/.test(document.querySelector("#toast").textContent)); eq("16.6 si fallan las fotos no cambia nada", [(await estado(pg)).shoes.length, await enDB(pg)], [2, ["a"]]);
      await pg.evaluate(() => { DB.sustituir = DB._s; }); await copia(pg, buena); await pg.waitForFunction(() => /Copia restaurada, sin la foto de 1 par/.test(document.querySelector("#toast").textContent)); eq("16.6 restaurada", [(await estado(pg)).shoes.map(s => s.id), await enDB(pg)], [["n", "m"], ["n"]]);
      await pg.click(".toast-act"); await pg.waitForFunction(() => /Deshecho/.test(document.querySelector("#toast").textContent)); eq("16.6 Deshacer devuelve pares y fotos", [(await estado(pg)).shoes.map(s => s.id), await enDB(pg), await pg.evaluate(() => !!FOTOS.a)], [["a", "b"], ["a"], true]); cierto("16.6 sin errores", !errs.length); await ctx.close(); }
    // 7 · la copia avisa si le faltan fotos
    { const { ctx, pg } = await abre(base({ shoes: [z("a", "Alfa", { foto: true })] })); const l = contesta(pg, false); await pg.click('[data-tab="ajustes"]'); await pg.click("#exp"); await pg.waitForTimeout(300); cierto("16.7 avisa", /Falta la foto de 1 par/.test(l[0] || "")); cierto("16.7 sin aceptar no cuenta como hecha", !(await pg.evaluate(() => PREF.copia))); await ctx.close(); }
    // 8 · cerrar el editor con cambios
    { const { ctx, pg } = await abre(base()); let l = contesta(pg, false); await pg.click("#fab"); await pg.fill("#ed-name", "Escrito"); await pg.keyboard.press("Escape"); await pg.mouse.click(195, 10); await pg.click("#sheet .xbtn"); eq("16.8 pregunta con las tres formas", l.length, 3); eq("16.8 y no se pierde", await pg.inputValue("#ed-name"), "Escrito");
      l = contesta(pg, true); await pg.click("#sheet .xbtn"); await oculta(pg); await pg.click("#fab"); await pg.click("#sheet .xbtn"); await oculta(pg); eq("16.8 sin cambios no pregunta", l.length, 1); await ctx.close(); }
    // 9 · Deshacer solo lo suyo
    { const { ctx, pg } = await abre(base()); await pg.click('[data-par="a"]'); await pg.click("[data-mover]"); await pg.click('[data-mv="p2"]'); await pg.evaluate(() => { parDe("a").color = "azul"; parDe("b").fav = ["deporte"]; save(); }); await pg.click(".toast-act"); const a = await uno(pg, "a"); eq("16.9 vuelve el sitio y queda lo demás", [a.place, a.color, (await uno(pg, "b")).fav], ["p1", "azul", ["deporte"]]);
      await pg.click('[data-tab="sitios"]'); await pg.click('[data-sitio="p1"]'); await pg.click("[data-quitasitio]"); await pg.click(".toast-act"); const s = await estado(pg); eq("16.9 deshacer quitar sitio", [s.places.map(p => p.id), s.shoes.map(x => x.place)], [["p1", "p2"], ["p1", "p1", "p1"]]); await ctx.close(); }
    // 10 y 11 · nombres con código y «Quitar foto»
    { const { ctx, pg } = await abre(base({ cats: { kind: [["deportivas", "</select><img src=x onerror=XX=1>"]], season: [["verano", "</select><img src=x onerror=XX=1>"]] } })); await pg.click("#fab"); await pg.waitForTimeout(200); eq("16.10 no se ejecuta", await pg.evaluate(() => typeof XX), "undefined");
      cierto("16.11 sin foto no sale «Quitar foto»", !(await pg.locator("#ed-nofoto").isVisible())); await pg.setInputFiles("#ed-file", FOTO); await lista(pg); cierto("16.11 con foto, sí", await pg.locator("#ed-nofoto").isVisible()); await pg.click("#ed-nofoto"); cierto("16.11 y al quitarla se va", !(await pg.locator("#ed-nofoto").isVisible())); await ctx.close(); }
  }

  await br.close(); srv.close();
  console.log(`${ok} comprobaciones correctas, ${fallos.length} fallos`); fallos.forEach(f => console.log("✗ " + f)); process.exit(fallos.length ? 1 : 0);
  function nombre(s, id) { const p = s.places.find(x => x.id === id); return p ? p.name : ""; }
})().catch(e => { console.error(e); process.exit(2); });
