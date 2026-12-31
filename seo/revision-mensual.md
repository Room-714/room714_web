# Revisión mensual de búsquedas de compra

Una vez al mes, entre el día 4 y el 8, cuando Search Console ya tiene completo el mes anterior. **Primera revisión: febrero de 2027**, con los datos de enero (las campañas de Google Ads empiezan el 7 de enero).

Se hace a mano: no hay ningún aviso ni tarea programada. Los comandos se lanzan desde `my-app/` y solo leen datos. El repositorio es público: los informes y resultados se quedan en `seo/datos/`, que no se sube.

## 1. Medir

```
node --env-file=.env.local scripts/seo-seguimiento-compra.mjs
```

Muestra, para las 15 búsquedas de `app/lib/seo/seguimiento.js`, las **apariciones**, la **posición** y los **clics** del último mes completo y, entre paréntesis, los del anterior. Solo cuenta páginas en español que no son del blog.

| Qué se ve | Qué hacer |
|---|---|
| Sin apariciones | Google aún no relaciona la página con esa búsqueda: enlazarla desde más posts y revisar que la búsqueda esté en su title y en sus titulares. |
| Posición de 11 a 30 | Es donde más rinde el trabajo: priorizar en la cola los temas que enlazan a esa página. |
| Posición de 1 a 10 y pocos clics | Reescribir el title y la meta description. |
| ⚠ Sale otra página | Dos páginas compiten: ajustar los enlaces y los títulos para que quede claro cuál es la dueña. |

Con pocas apariciones, la posición salta mucho de un mes a otro: no decidir nada con menos de 30. Search Console oculta las búsquedas muy poco frecuentes, así que los totales son algo menores que los reales.

Para comparar con el punto de partida: `--mes=2026-12`.

## 2. Sacar temas de Google Ads

1. En Google Ads: **Estadísticas e informes → Términos de búsqueda**, con el mes anterior completo. En enero de 2027, desde el día 7.
2. Comprobar que están las columnas Clics, Impr. y Conversiones, y descargar en **.csv**.
3. Guardarlo como `seo/datos/terminos-AAAA-MM.csv` y lanzar:

```
node --env-file=.env.local scripts/seo-temas-desde-ads.mjs seo/datos/terminos-2027-01.csv
```

El script propone los términos que aún no cubre el blog, ordenados por conversiones, clics e impresiones, y descarta con su motivo los de marca, los que son de una página de venta, los que no tienen intención de compra, los de prioridad baja y los que ya tienen post.

## 3. Reponer la cola

1. Elegir **entre 4 y 6** propuestas. Se publican unas 8 o 9 entradas al mes: así queda hueco para los otros dos clusters.
2. Escribirlas como preguntas de comprador ("migrar de Sage" → "cómo migrar de Sage a otro programa sin parar la empresa") y añadirlas a `BUSQUEDAS_DE_COMPRA` (`app/lib/seo/compra.js`) con su página de venta. Primero, las que hayan traído conversiones.
3. Actualizar la lista en `compra.test.js` y lanzar los tests: avisan si una búsqueda se repite o lleva un término que no es de la página a la que enlaza.
4. Subir el cambio en una PR.

Los términos descartados por ser "de una página de venta" también sirven: si uno trae muchos clics y la página no lo menciona, se añade a la página, no al blog.
