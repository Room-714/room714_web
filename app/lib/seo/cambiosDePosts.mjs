/**
 * Lo que hay que escribir en un post para aplicar un cambio preparado
 * ({ textos: [{ buscar, poner }], title, metaTitle, metaDescription }). Pura.
 *
 * Cada `buscar` tiene que estar exactamente una vez. Si alguno falla, no se
 * cambia nada del post: el texto se ha editado desde que se preparó y hay que
 * revisarlo a mano. Lo que ya está aplicado se salta.
 */
export function aplicarCambios(fila, { textos = [], title, metaTitle, metaDescription }) {
  const errores = [];
  let content = fila.content;
  for (const { buscar, poner } of textos) {
    if (content.includes(poner)) continue;
    const veces = content.split(buscar).length - 1;
    if (veces === 1) content = content.split(buscar).join(poner);
    else errores.push(`"${buscar.slice(0, 60)}" aparece ${veces} veces`);
  }
  if (errores.length) return { data: {}, errores };
  const data = {};
  if (content !== fila.content) data.content = content;
  if (title && title !== fila.title) data.title = title;
  if (metaTitle && metaTitle !== fila.metaTitle) data.metaTitle = metaTitle;
  if (metaDescription && metaDescription !== fila.metaDescription) data.metaDescription = metaDescription;
  return { data, errores };
}
