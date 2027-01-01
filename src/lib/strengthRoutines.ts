// Rutinas de fuerza e hipertrofia definidas en código (primera iteración).
// Cada ejercicio se enlaza con un ejercicio de free_exercises del usuario
// (se crea si no existe), así las series se guardan en free_sets y comparten
// historial y progresiones con el entrenamiento libre.

export interface StrengthExercise {
  key: string;
  name: string;
  /** Alternativa intercambiable para ese día */
  alternative: string;
  /** true si la primera serie es la serie Bilbo */
  bilbo?: boolean;
  /** Series normales (después de la Bilbo, si la hay) */
  sets: number;
  reps: string;
  optional?: boolean;
  /** 'time' muestra segundos además de repeticiones (crunch/planchas) */
  measure?: "reps" | "time";
}

export interface StrengthDay {
  day: number;
  title: string;
  exercises: StrengthExercise[];
}

export interface StrengthRoutine {
  slug: string;
  name: string;
  description: string;
  days: StrengthDay[];
}

const crunch: StrengthExercise = {
  key: "crunch-planchas",
  name: "Crunch y planchas",
  alternative: "Plancha abdominal",
  sets: 2,
  reps: "sin peso, a tu ritmo",
  measure: "time",
};

export const BILBO_4_DIAS: StrengthRoutine = {
  slug: "bilbo-4-dias",
  name: "Rutina 4 días Método Bilbo",
  description: "4 días · serie Bilbo + series normales · descanso 2-3 min tras la Bilbo y 1:30-2 min en el resto",
  days: [
    {
      day: 1,
      title: "Pecho",
      exercises: [
        { key: "press-banca-speediance", name: "Press banca (Speediance)", alternative: "Press banca con mancuernas", bilbo: true, sets: 3, reps: "8-12" },
        { key: "fondos-asistidos", name: "Fondos asistidos (barras)", alternative: "Flexiones", sets: 2, reps: "8-15 según nivel", optional: true },
        { key: "press-inclinado-mancuernas", name: "Press inclinado con mancuernas", alternative: "Press inclinado (Speediance)", sets: 2, reps: "8-12" },
        { key: "contractora-speediance", name: "Contractora (Speediance)", alternative: "Cruce de poleas (Speediance)", sets: 2, reps: "8-12" },
        crunch,
      ],
    },
    {
      day: 2,
      title: "Hombro y tríceps",
      exercises: [
        { key: "press-militar-mancuernas", name: "Press militar con mancuernas", alternative: "Press militar (Speediance)", bilbo: true, sets: 2, reps: "8-12" },
        { key: "elevaciones-laterales", name: "Elevaciones laterales con mancuernas", alternative: "Elevaciones laterales (Speediance)", sets: 3, reps: "8-15" },
        { key: "pajaros-inclinado", name: "Elevaciones pájaros inclinado con mancuernas", alternative: "Pájaros en polea (Speediance)", sets: 3, reps: "8-12" },
        { key: "polea-triceps-barra", name: "Polea tríceps con barra (Speediance)", alternative: "Fondos de tríceps en barras", bilbo: true, sets: 2, reps: "8-12" },
        { key: "polea-alta-supino", name: "Polea alta a una mano en supino (Speediance)", alternative: "Extensión de tríceps con mancuerna sobre la cabeza", sets: 2, reps: "8-15" },
        crunch,
      ],
    },
    {
      day: 3,
      title: "Pierna",
      exercises: [
        { key: "sentadilla-barra-speediance", name: "Sentadilla con barra (Speediance)", alternative: "Sentadilla goblet con kettlebell", bilbo: true, sets: 2, reps: "8-12" },
        { key: "extensiones-cuadriceps", name: "Extensiones de cuádriceps (Speediance)", alternative: "Zancadas con mancuernas", sets: 3, reps: "8-15" },
        { key: "femoral-tumbado", name: "Femoral tumbado (Speediance)", alternative: "Peso muerto rumano con mancuernas", sets: 3, reps: "8-15" },
        { key: "gemelo-una-pierna", name: "Gemelo a una pierna con mancuerna", alternative: "Gemelo de pie (Speediance)", sets: 3, reps: "12-15" },
        crunch,
      ],
    },
    {
      day: 4,
      title: "Espalda y bíceps",
      exercises: [
        { key: "jalones-speediance", name: "Jalones (Speediance)", alternative: "Dominadas asistidas en barras", bilbo: true, sets: 3, reps: "8-12" },
        { key: "remo-gironda", name: "Remo gironda (Speediance)", alternative: "Remo con mancuerna a una mano", sets: 2, reps: "8-12" },
        { key: "polea-baja-cuerda", name: "Polea baja con cuerda delante (Speediance)", alternative: "Curl con mancuernas simultáneo", bilbo: true, sets: 3, reps: "8-12" },
        { key: "curl-martillo", name: "Curl martillo simultáneo de pie", alternative: "Curl martillo con kettlebell", sets: 3, reps: "8-12" },
        { key: "curl-abierto", name: "Curl simultáneo abierto", alternative: "Curl inclinado con mancuernas", sets: 2, reps: "8-12" },
        crunch,
      ],
    },
  ],
};

// Full Body 3 días, adaptada al material de Alberto igual que la de 4 días:
// prensa/jacka → sentadilla con barra en Speediance, press banca y contractora
// en Speediance, press militar con mancuernas, curl barra Z → curl con
// mancuernas. El día 2 se reconstruyó siguiendo el patrón de los días 1 y 3
// (las capturas de Alberto eran parciales): pendiente de su confirmación.
export const FULL_BODY_3_DIAS: StrengthRoutine = {
  slug: "full-body-3-dias",
  name: "Full Body 3 días Método Bilbo",
  description: "3 días cuerpo completo · serie Bilbo + series normales · descanso 2-3 min tras la Bilbo y 1:30-2 min en el resto",
  days: [
    {
      day: 1,
      title: "Cuerpo completo",
      exercises: [
        { key: "sentadilla-barra-speediance", name: "Sentadilla con barra (Speediance)", alternative: "Sentadilla goblet con kettlebell", bilbo: true, sets: 1, reps: "8-12" },
        { key: "extensiones-cuadriceps", name: "Extensiones de cuádriceps (Speediance)", alternative: "Zancadas con mancuernas", sets: 2, reps: "8-15" },
        { key: "press-banca-speediance", name: "Press banca (Speediance)", alternative: "Press banca con mancuernas", bilbo: true, sets: 1, reps: "8-12" },
        { key: "contractora-speediance", name: "Contractora (Speediance)", alternative: "Cruce de poleas (Speediance)", sets: 2, reps: "8-12" },
        { key: "polea-triceps-barra", name: "Polea tríceps con barra (Speediance)", alternative: "Fondos de tríceps en barras", bilbo: true, sets: 1, reps: "8-12" },
        { key: "polea-cuerda-cabeza", name: "Polea con cuerda sobre la cabeza (Speediance)", alternative: "Extensión de tríceps con mancuerna sobre la cabeza", sets: 1, reps: "10-15" },
        { key: "press-militar-mancuernas", name: "Press militar con mancuernas", alternative: "Press militar (Speediance)", bilbo: true, sets: 1, reps: "8-12" },
        { key: "elevaciones-laterales", name: "Elevaciones laterales con mancuernas", alternative: "Elevaciones laterales (Speediance)", sets: 2, reps: "8-12" },
        { key: "jalones-speediance", name: "Jalones (Speediance)", alternative: "Dominadas asistidas en barras", bilbo: true, sets: 1, reps: "8-12" },
        { key: "curl-mancuernas", name: "Curl con mancuernas", alternative: "Curl en polea baja (Speediance)", sets: 2, reps: "8-12" },
        crunch,
      ],
    },
    {
      day: 2,
      title: "Cuerpo completo",
      exercises: [
        { key: "press-banca-speediance", name: "Press banca (Speediance)", alternative: "Press banca con mancuernas", bilbo: true, sets: 1, reps: "8-12" },
        { key: "contractora-speediance", name: "Contractora (Speediance)", alternative: "Cruce de poleas (Speediance)", sets: 2, reps: "8-12" },
        { key: "polea-triceps-barra", name: "Polea tríceps con barra (Speediance)", alternative: "Fondos de tríceps en barras", bilbo: true, sets: 1, reps: "8-15" },
        { key: "polea-cuerda-cabeza", name: "Polea con cuerda sobre la cabeza (Speediance)", alternative: "Extensión de tríceps con mancuerna sobre la cabeza", sets: 1, reps: "10-15" },
        { key: "press-militar-mancuernas", name: "Press militar con mancuernas", alternative: "Press militar (Speediance)", bilbo: true, sets: 1, reps: "8-12" },
        { key: "elevaciones-laterales", name: "Elevaciones laterales con mancuernas", alternative: "Elevaciones laterales (Speediance)", sets: 2, reps: "8-12" },
        { key: "jalones-speediance", name: "Jalones (Speediance)", alternative: "Dominadas asistidas en barras", bilbo: true, sets: 1, reps: "8-12" },
        { key: "curl-mancuernas", name: "Curl con mancuernas", alternative: "Curl en polea baja (Speediance)", sets: 2, reps: "8-12" },
        { key: "sentadilla-barra-speediance", name: "Sentadilla con barra (Speediance)", alternative: "Sentadilla goblet con kettlebell", bilbo: true, sets: 1, reps: "8-12" },
        { key: "extensiones-cuadriceps", name: "Extensiones de cuádriceps (Speediance)", alternative: "Zancadas con mancuernas", sets: 2, reps: "8-15" },
        crunch,
      ],
    },
    {
      day: 3,
      title: "Cuerpo completo",
      exercises: [
        { key: "jalones-speediance", name: "Jalones (Speediance)", alternative: "Dominadas asistidas en barras", bilbo: true, sets: 2, reps: "8-12" },
        { key: "curl-martillo", name: "Curl martillo simultáneo de pie", alternative: "Curl martillo con kettlebell", sets: 2, reps: "8-12" },
        { key: "press-inclinado-mancuernas", name: "Press inclinado con mancuernas", alternative: "Press inclinado (Speediance)", sets: 2, reps: "8-12" },
        { key: "contractora-speediance", name: "Contractora (Speediance)", alternative: "Cruce de poleas (Speediance)", sets: 2, reps: "8-12" },
        { key: "polea-triceps-barra", name: "Polea tríceps con barra (Speediance)", alternative: "Fondos de tríceps en barras", bilbo: true, sets: 1, reps: "8-15" },
        { key: "polea-cuerda-cabeza", name: "Polea con cuerda sobre la cabeza (Speediance)", alternative: "Extensión de tríceps con mancuerna sobre la cabeza", sets: 1, reps: "10-15" },
        { key: "press-militar-mancuernas", name: "Press militar con mancuernas", alternative: "Press militar (Speediance)", bilbo: true, sets: 1, reps: "8-12" },
        { key: "elevaciones-laterales", name: "Elevaciones laterales con mancuernas", alternative: "Elevaciones laterales (Speediance)", sets: 2, reps: "8-12" },
        { key: "sentadilla-barra-speediance", name: "Sentadilla con barra (Speediance)", alternative: "Sentadilla goblet con kettlebell", bilbo: true, sets: 1, reps: "8-12" },
        { key: "extensiones-cuadriceps", name: "Extensiones de cuádriceps (Speediance)", alternative: "Zancadas con mancuernas", sets: 2, reps: "8-15" },
        crunch,
      ],
    },
  ],
};

// Programa puente de recuperación (01/01/2027): vuelta progresiva tras la
// caída del 11/12/2026 con golpe en el costado derecho. 3 días de cuerpo
// completo suave, sin serie Bilbo, sin rotaciones ni crunch/planchas al
// principio; 2 series por ejercicio dejando 3-4 repeticiones en reserva.
// Progresión por sensaciones: si al día siguiente el costado no se
// resiente, subir un poco el peso o añadir una serie; si se resiente,
// bajar. Ejercicios guiados en la Speediance (pestañas Recovery/Warmup y
// básicos guiados) o con mancuernas ligeras. Puente de 2-3 semanas antes
// de pasar a la rutina Bilbo.
export const RECUPERACION_3_DIAS: StrengthRoutine = {
  slug: "recuperacion-3-dias",
  name: "Recuperación progresiva 3 días",
  description: "3 días cuerpo completo suave · sin serie Bilbo · 2 series dejando 3-4 repeticiones en reserva · progresa solo si el costado no se resiente al día siguiente",
  days: [
    {
      day: 1,
      title: "Cuerpo completo suave",
      exercises: [
        { key: "press-banca-speediance", name: "Press banca (Speediance)", alternative: "Press banca con mancuernas ligeras", sets: 2, reps: "10-12 suaves" },
        { key: "jalones-speediance", name: "Jalones (Speediance)", alternative: "Remo gironda (Speediance)", sets: 2, reps: "10-12 suaves" },
        { key: "sentadilla-goblet", name: "Sentadilla goblet con kettlebell ligera", alternative: "Sentadilla con barra (Speediance) muy ligera", sets: 2, reps: "10-12 suaves" },
        { key: "puente-gluteos", name: "Puente de glúteos", alternative: "Hip Thrust (Speediance)", sets: 2, reps: "12" },
        { key: "dead-bug", name: "Dead Bug (sin peso)", alternative: "Bird Dog (sin peso)", sets: 2, reps: "6-8 por lado, lento" },
      ],
    },
    {
      day: 2,
      title: "Cuerpo completo suave",
      exercises: [
        { key: "press-militar-mancuernas", name: "Press militar con mancuernas ligeras", alternative: "Press militar (Speediance) ligero", sets: 2, reps: "10-12 suaves" },
        { key: "remo-gironda", name: "Remo gironda (Speediance)", alternative: "Jalones (Speediance)", sets: 2, reps: "10-12 suaves" },
        { key: "extensiones-cuadriceps", name: "Extensiones de cuádriceps (Speediance)", alternative: "Sentadilla goblet con kettlebell ligera", sets: 2, reps: "10-15 suaves" },
        { key: "femoral-tumbado", name: "Femoral tumbado (Speediance)", alternative: "Puente de glúteos", sets: 2, reps: "10-15 suaves" },
        { key: "bird-dog", name: "Bird Dog (sin peso)", alternative: "Dead Bug (sin peso)", sets: 2, reps: "6-8 por lado, lento" },
      ],
    },
    {
      day: 3,
      title: "Cuerpo completo suave",
      exercises: [
        { key: "contractora-speediance", name: "Contractora (Speediance)", alternative: "Press banca (Speediance) ligero", sets: 2, reps: "10-12 suaves" },
        { key: "elevaciones-laterales", name: "Elevaciones laterales con mancuernas ligeras", alternative: "Elevaciones laterales (Speediance)", sets: 2, reps: "10-15 suaves" },
        { key: "curl-mancuernas", name: "Curl con mancuernas ligeras", alternative: "Polea baja con cuerda delante (Speediance)", sets: 2, reps: "10-12 suaves" },
        { key: "polea-triceps-barra", name: "Polea tríceps con barra (Speediance)", alternative: "Extensión de tríceps con mancuerna sobre la cabeza", sets: 2, reps: "10-12 suaves" },
        { key: "gemelo-una-pierna", name: "Gemelo a una pierna sin peso", alternative: "Gemelo de pie (Speediance) ligero", sets: 2, reps: "12-15" },
        { key: "dead-bug", name: "Dead Bug (sin peso)", alternative: "Bird Dog (sin peso)", sets: 2, reps: "6-8 por lado, lento", optional: true },
      ],
    },
  ],
};

export const STRENGTH_ROUTINES: StrengthRoutine[] = [RECUPERACION_3_DIAS, BILBO_4_DIAS, FULL_BODY_3_DIAS];

// Calentamiento tipo Unbreakable (programa de Marcos Vázquez en Mammoth
// Hunters, origen del nombre de esta app): reconstruido el 28/12/2026 a
// partir del repertorio original de ejercicios y de lo que Alberto recuerda
// de hacerlo durante años —jumping jacks al empezar, patadas de burro en
// cuadrupedia y puente de glúteos—. La secuencia exacta por sesión del
// programa original no se conservó; esta es la versión acordada con Alberto.
export interface WarmupSegment {
  /** Nombre a mostrar si difiere del paso (p. ej. paseo de oso / de cangrejo) */
  label?: string;
  /** Segundos con cuenta atrás; sin segundos, se avanza a mano */
  seconds?: number;
  /** Repeticiones orientativas cuando no va por tiempo */
  reps?: string;
  /** Vídeo local del ejercicio, si existe en public/videos */
  video?: string;
}

export interface WarmupStep {
  key: string;
  name: string;
  dose: string;
  segments: WarmupSegment[];
}

export const WARMUP_NAME = "Calentamiento tipo Unbreakable";
export const WARMUP_STEPS: WarmupStep[] = [
  { key: "jumping-jacks", name: "Jumping jacks", dose: "45-60 s",
    segments: [{ seconds: 60, video: "/videos/Saltos con separación de piernas.3gpp" }] },
  { key: "giros-articulares", name: "Giros articulares", dose: "30 s",
    segments: [{ seconds: 30, video: "/videos/Giros articulares.3gpp" }] },
  { key: "balanceo-piernas", name: "Balanceo de piernas frontal y lateral", dose: "8 por pierna",
    segments: [
      { label: "Balanceo de piernas frontal", reps: "8 por pierna", video: "/videos/Balanceo de piernas (derecha).3gpp" },
      { label: "Balanceo de piernas lateral", reps: "8 por pierna", video: "/videos/Balanceo de piernas lateral (derecha).3gpp" },
    ] },
  { key: "estiramiento-munecas", name: "Estiramiento de muñecas", dose: "30 s",
    segments: [{ seconds: 30, video: "/videos/Estiramiento de muñecas.3gpp" }] },
  { key: "vaca-gato", name: "Vaca-gato", dose: "8 repeticiones",
    segments: [{ reps: "8 repeticiones", video: "/videos/Vaca-gato.3gpp" }] },
  { key: "patadas-burro", name: "Patadas de burro en cuadrupedia", dose: "8 por pierna",
    segments: [{ reps: "8 por pierna", video: "/videos/Patadas de burro.3gpp" }] },
  { key: "puente-gluteos", name: "Puente de glúteos", dose: "12 repeticiones",
    segments: [{ reps: "12 repeticiones" }] },
  { key: "sentadilla-munecas", name: "Sentadilla con calentamiento de muñecas o rotación de cadera", dose: "8 repeticiones",
    segments: [{ reps: "8 repeticiones", video: "/videos/Sentadilla con calentamiento de muñecas.3gpp" }] },
  { key: "flexion-escapular", name: "Flexión escapular", dose: "10 repeticiones",
    segments: [{ reps: "10 repeticiones", video: "/videos/Flexión escapular.3gpp" }] },
  { key: "paseo-oso-cangrejo", name: "Paseo de oso y paseo de cangrejo", dose: "20-30 s cada uno",
    segments: [
      { label: "Paseo de oso", seconds: 30, video: "/videos/Paseo de oso.3gpp" },
      { label: "Paseo de cangrejo", seconds: 30, video: "/videos/Paseo de cangrejo.3gpp" },
    ] },
  { key: "tabla-deltoides", name: "Tabla de deltoides", dose: "2×30 s · 10 s de descanso",
    segments: [
      { label: "Tabla de deltoides · 1 de 2", seconds: 30, video: "/videos/Tabla de deltoides.3gpp" },
      { label: "Descanso", seconds: 10 },
      { label: "Tabla de deltoides · 2 de 2", seconds: 30, video: "/videos/Tabla de deltoides.3gpp" },
    ] },
];

export function getStrengthRoutine(slug: string | null | undefined): StrengthRoutine | null {
  return STRENGTH_ROUTINES.find(r => r.slug === slug) ?? null;
}

export function targetLabel(ex: StrengthExercise): string {
  const base = `${ex.sets}×${ex.reps}`;
  return ex.bilbo ? `Serie Bilbo + ${base}` : base;
}
