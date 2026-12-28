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

export const STRENGTH_ROUTINES: StrengthRoutine[] = [BILBO_4_DIAS, FULL_BODY_3_DIAS];

export function getStrengthRoutine(slug: string | null | undefined): StrengthRoutine | null {
  return STRENGTH_ROUTINES.find(r => r.slug === slug) ?? null;
}

export function targetLabel(ex: StrengthExercise): string {
  const base = `${ex.sets}×${ex.reps}`;
  return ex.bilbo ? `Serie Bilbo + ${base}` : base;
}
