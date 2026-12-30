"use strict";
/* imágenes que ya existen en la carpeta recursos/ (se regenera al añadir archivos): si una no está, se usa el icono */
const RECURSOS=new Set([]);
const recImg=(ruta,px,alt)=>RECURSOS.has(ruta)?`<img class="rec" src="recursos/${ruta}" width="${px||48}" height="${px||48}" alt="${alt||''}" loading="lazy">`:'';
