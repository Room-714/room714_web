// Ilustraciones de la landing «ERP y CRM a medida», con el estilo de las de
// la landing de IA en tu empresa: trazo blanco a mano alzada, el rojo de la
// marca en los detalles y SVG en línea (no pesa ni se pixela). Decorativas:
// el texto de al lado ya dice lo que significan.

const ROJO = "#EF4444"; // red-500, el de los rótulos a mano

const BASE = {
  "aria-hidden": "true",
  focusable: "false",
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

/** El café para todos: una taza humeante, sobre el rojo de la banda. */
export function CafeHumeante({ className = "" }) {
  return (
    <svg viewBox="0 0 300 280" className={`text-white ${className}`} {...BASE} strokeWidth="8">
      {/* vapor */}
      <path d="M112 104 Q98 84 114 66 Q130 48 114 28" strokeWidth="6" />
      <path d="M152 100 Q138 78 154 58 Q170 38 154 16" strokeWidth="6" />
      <path d="M192 104 Q178 84 194 66 Q210 48 194 28" strokeWidth="6" />

      {/* boca de la taza, con el café dentro */}
      <path d="M70 130 Q150 150 230 130 Q150 112 70 130 Z" />
      <path d="M92 132 Q150 144 208 132" strokeWidth="4" />
      {/* cuerpo, con un leve temblor de trazo */}
      <path d="M70 134 Q68 212 122 228 Q150 233 178 228 Q232 212 230 134" strokeWidth="10" />
      {/* asa */}
      <path d="M229 152 Q272 146 268 178 Q264 206 222 200" strokeWidth="9" />

      {/* plato */}
      <path d="M36 230 Q150 272 264 230" />
      <path d="M100 252 Q150 262 200 252" strokeWidth="4" />
    </svg>
  );
}

/** El tiempo: un reloj de arena con la arena en rojo, sobre negro. */
export function RelojArena({ className = "" }) {
  return (
    <svg viewBox="0 0 220 300" className={`text-white ${className}`} {...BASE} strokeWidth="6">
      {/* arena: arriba se acaba, abajo se acumula */}
      <g fill={ROJO} stroke="none">
        <path d="M82 100 Q110 108 138 100 Q130 128 110 142 Q90 128 82 100 Z" />
        <path d="M70 260 Q110 204 150 260 Z" />
      </g>
      <path d="M110 150 L110 232" stroke={ROJO} strokeWidth="3" strokeDasharray="2 8" />

      {/* el cristal */}
      <path d="M64 40 Q66 110 102 144 Q110 150 102 156 Q66 190 64 260" />
      <path d="M156 40 Q154 110 118 144 Q110 150 118 156 Q154 190 156 260" />

      {/* el marco de madera */}
      <path d="M36 32 Q110 24 184 32" strokeWidth="11" />
      <path d="M36 268 Q110 276 184 268" strokeWidth="11" />
      <path d="M48 34 L46 266" />
      <path d="M172 34 L174 266" />
    </svg>
  );
}

/** Un agente de IA que ejecuta procesos: robot con su lista de tareas hechas. */
export function RobotAgentico({ className = "" }) {
  return (
    <svg viewBox="0 0 320 300" className={`text-white ${className}`} {...BASE} strokeWidth="7">
      {/* antena */}
      <path d="M122 46 L124 26" />
      <circle cx="124" cy="20" r="7" fill={ROJO} stroke="none" />

      {/* brazo que saluda */}
      <path d="M68 148 Q38 150 32 118" />
      <path d="M32 118 L24 106 M32 118 L42 108" strokeWidth="5" />
      {/* brazo que sostiene la lista */}
      <path d="M176 152 Q198 164 214 154" />

      {/* cabeza */}
      <rect x="78" y="46" width="92" height="64" rx="16" fill="#000" />
      <circle cx="104" cy="76" r="7" fill={ROJO} stroke="none" />
      <circle cx="144" cy="76" r="7" fill={ROJO} stroke="none" />
      <path d="M106 94 Q124 104 142 94" strokeWidth="5" />
      {/* cuello y cuerpo */}
      <path d="M124 110 L124 122" />
      <rect x="68" y="122" width="112" height="96" rx="18" fill="#000" />
      <path d="M94 150 L154 150 M94 168 L138 168" strokeWidth="4" />
      <circle cx="152" cy="196" r="5" fill={ROJO} stroke="none" />
      {/* piernas */}
      <path d="M98 218 L94 262 M150 218 L154 262" />
      <path d="M80 264 L106 264 M142 264 L168 264" />

      {/* la lista de tareas: los procesos que ya ha hecho */}
      <rect x="208" y="110" width="86" height="116" rx="8" fill="#000" strokeWidth="6" />
      <path d="M236 104 L266 104 L262 118 L240 118 Z" fill="#000" strokeWidth="5" />
      <g stroke={ROJO} strokeWidth="5">
        <path d="M220 144 L227 151 L240 136" />
        <path d="M220 172 L227 179 L240 164" />
        <path d="M220 200 L227 207 L240 192" />
      </g>
      <path d="M250 144 L280 144 M250 172 L276 172 M250 200 L280 200" strokeWidth="4" />
    </svg>
  );
}
