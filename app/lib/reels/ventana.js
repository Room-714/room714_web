import { getMadridWeekday, madridAt, madridDateString } from "@/app/lib/time/madrid";

// El worker del PC trabaja de lunes a viernes a las 11:00.
const HORA_WORKER = 11;

/**
 * Encargos que le tocaban al worker en el día de `ahora`: los que quedaron
 * pendientes entre la pasada anterior y la de hoy. Uno creado a las 17:00 (post
 * manual) no es un fallo ese día: le toca a la pasada siguiente. Las ventanas
 * de días seguidos no se solapan, así que de cada encargo se avisa una vez.
 */
export function ventanaSinRecoger(ahora) {
  const dias = getMadridWeekday(ahora) === "Mon" ? 3 : 1;
  const anterior = new Date(ahora.getTime() - dias * 86_400_000);
  return {
    desde: madridAt(madridDateString(anterior), HORA_WORKER),
    hasta: madridAt(madridDateString(ahora), HORA_WORKER),
  };
}
