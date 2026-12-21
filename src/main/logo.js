'use strict';
// Logo del Minedu que va en la parte superior de cada página de la ficha, tal
// como aparece en el Anexo N.° 3 oficial (49,9 × 11 mm).
// Las mismas medidas están en src/renderer/js/ficha-html.js (MARGEN): si se
// cambian aquí, hay que cambiarlas también allá.
const fs = require('fs');
const path = require('path');

const MEDIDAS = { izq: 20, der: 15, sup: 23, supSinLogo: 13, inf: 12, logoArriba: 9, logoAlto: 11, logoAncho: 49.9 };

let datos = null;
function logoMinedu() {
  if (!datos) datos = fs.readFileSync(path.join(__dirname, '..', 'renderer', 'img', 'logo-minedu.jpg'));
  return datos;
}

// Encabezado de página para printToPDF: solo el logo, alineado con el margen izquierdo.
function plantillaEncabezado() {
  const src = 'data:image/jpeg;base64,' + logoMinedu().toString('base64');
  // Chromium pone un relleno propio al encabezado: se anula para medir desde el borde de la hoja.
  return `<style>#header,#footer{padding:0!important;margin:0!important}html,body{margin:0;padding:0}</style>`
    + `<div style="position:relative;width:100%;height:${MEDIDAS.sup}mm;margin:0;padding:0;-webkit-print-color-adjust:exact">`
    + `<img src="${src}" style="position:absolute;left:${MEDIDAS.izq}mm;top:${MEDIDAS.logoArriba}mm;`
    + `width:${MEDIDAS.logoAncho}mm;height:${MEDIDAS.logoAlto}mm"></div>`;
}

module.exports = { MEDIDAS, logoMinedu, plantillaEncabezado };
