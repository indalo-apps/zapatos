// © 2026 Carlos Moreno Otto. Todos los derechos reservados.
// Genera los iconos y og.png con sharp:  NODE_PATH=<carpeta con sharp> node herramientas/iconos.js
const sharp = require("sharp"), fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, "..");
const FONDO = "#b9552b", CREMA = "#fbefe0", SUELA = "#6b2a10", DET = "#e9c9a8";
// Una deportiva de perfil, dibujada de cero: cuerpo, puntera, suela y cordones
const zapato = (k = 1) => `<g transform="translate(512 520) scale(${k}) translate(-512 -540)">
  <path d="M160 650V430c0-34 22-52 52-56l118-16c36-5 62 8 84 34 38 46 96 82 188 106 96 24 190 40 228 90 18 24 20 52 20 62z" fill="${CREMA}"/>
  <path d="M176 640c60-10 100-40 130-92" stroke="${DET}" stroke-width="22" stroke-linecap="round" fill="none"/>
  <path d="M392 438l56 36M440 404l60 40M500 392l56 36" stroke="${SUELA}" stroke-width="26" stroke-linecap="round" fill="none"/>
  <path d="M150 650h742c8 0 12 4 12 12v22c0 36-30 58-66 58H212c-36 0-62-26-62-62z" fill="${SUELA}"/>
</g>`;
const icono = (k, relleno = true) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">${relleno ? `<rect width="1024" height="1024" fill="${FONDO}"/>` : ""}${zapato(k)}</svg>`;
(async () => {
  const w = (n, buf) => fs.writeFileSync(path.join(RAIZ, n), buf);
  const png = (svg, s) => sharp(Buffer.from(svg)).resize(s, s).png().toBuffer();
  w("icon-1024.png", await png(icono(1.0), 1024));
  w("icon-512.png", await png(icono(1.0), 512));
  w("icon-maskable-512.png", await png(icono(0.8), 512));
  w("icon-192.png", await png(icono(1.0), 192));
  w("apple-touch-icon.png", await png(icono(1.0), 180));
  w("icon-167.png", await png(icono(1.0), 167));
  w("icon-152.png", await png(icono(1.0), 152));
  w("favicon-32.png", await png(icono(1.0), 32));
  const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630"><rect width="1200" height="630" fill="${FONDO}"/>
    <g transform="translate(10 20) scale(.62)">${zapato(1)}</g>
    <text x="600" y="290" font-family="DejaVu Sans, Arial, sans-serif" font-weight="700" font-size="120" fill="${CREMA}">Zapatos</text>
    <text x="604" y="370" font-family="DejaVu Sans, Arial, sans-serif" font-size="46" fill="${CREMA}">Dónde está cada par</text>
    <text x="604" y="450" font-family="DejaVu Sans, Arial, sans-serif" font-size="27" fill="${DET}">Foto, sitio y búsqueda. Sin registrarte.</text></svg>`;
  w("og.png", await sharp(Buffer.from(og)).png().toBuffer());
  console.log("iconos listos");
})();
