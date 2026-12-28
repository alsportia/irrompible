import { DB } from './db';
import { UB_WARMUP_MOBILITY, type WarmupMobilityRow } from './unbreakableWarmupMobility';

// Ejercicios del calentamiento/movilidad original que no existían en la base
// (no venían en el fichero de ejercicios de Oriol). Se crean por nombre.
const NEW_EXERCISES: Record<string, string> = {
  'Codos a rodillas':
    'De pie, con las manos en la nuca, lleva el codo derecho hacia la rodilla izquierda elevando la pierna, y alterna lados con ritmo continuo.',
  'Colgarse':
    'Cuélgate de una barra con los brazos estirados y mantén la posición el tiempo indicado, con el cuerpo relajado.',
  'Inch worm':
    'De pie, flexiona la cadera y apoya las manos en el suelo; camina con las manos hacia delante hasta quedar en plancha y regresa caminando con las manos hacia los pies.',
};

async function ensureExercise(name: string): Promise<number> {
  const existing = await DB.get<{ exercises_id: number }>(
    'SELECT exercises_id FROM exercises WHERE name = ?',
    [name]
  );
  if (existing) return existing.exercises_id;
  const result = await DB.run(
    'INSERT INTO exercises (name, description) VALUES (?, ?)',
    [name, NEW_EXERCISES[name] ?? null]
  );
  return result.id;
}

async function insertBlock(
  sessionId: number,
  label: string,
  type: string,
  order: number,
  rows: WarmupMobilityRow[],
  nameToId: Map<string, number>
): Promise<void> {
  const set = await DB.run(
    'INSERT INTO sets (sessions_id, description, block_label, block_type, block_order) VALUES (?, NULL, ?, ?, ?)',
    [sessionId, label, type, order]
  );
  const values: string[] = [];
  const params: unknown[] = [];
  rows.forEach(([ex, reps, seconds], idx) => {
    const exId = typeof ex === 'number' ? ex : nameToId.get(ex)!;
    values.push('(?, 1, ?, ?, ?, ?)');
    params.push(
      set.id,
      exId,
      idx + 1,
      reps != null ? String(reps) : null,
      seconds != null ? String(seconds) : null
    );
  });
  await DB.run(
    `INSERT INTO set_exercises (set_id, set_number, exercises_id, ex_order, reps, tiempo_ej) VALUES ${values.join(', ')}`,
    params
  );
}

/**
 * Completa las 50 sesiones de Unbreakable con su calentamiento y movilidad
 * originales (bloques al principio y al final de cada sesión), que faltaban
 * en la importación desde los Excel. Idempotente: si ya existe un bloque
 * «Calentamiento» en el programa, no hace nada.
 */
export async function seedUnbreakableWarmupMobility(): Promise<void> {
  // Reanudable por sesión: se completa solo lo que falte.
  const doneRows = await DB.query<{ session_code: string }>(
    `SELECT s.session_code FROM sets st
     JOIN sessions s ON s.sessions_id = st.sessions_id
     WHERE s.session_code LIKE 'unbreakable_s%' AND st.block_label = 'Calentamiento'`
  );
  const doneCodes = new Set(doneRows.map((r) => r.session_code));
  if (doneCodes.size >= 50) return;

  const sessions = await DB.query<{ sessions_id: number; session_code: string }>(
    `SELECT sessions_id, session_code FROM sessions WHERE session_code LIKE 'unbreakable_s%'`
  );
  if (sessions.length === 0) return;

  const nameToId = new Map<string, number>();
  for (const name of Object.keys(NEW_EXERCISES)) {
    nameToId.set(name, await ensureExercise(name));
  }

  for (const session of sessions) {
    const num = Number(session.session_code.replace('unbreakable_s', ''));
    const data = UB_WARMUP_MOBILITY[num];
    if (!data || doneCodes.has(session.session_code)) continue;
    const maxRow = await DB.get<{ m: number | null }>(
      'SELECT MAX(block_order) AS m FROM sets WHERE sessions_id = ?',
      [session.sessions_id]
    );
    const maxOrder = maxRow?.m ?? 0;
    // Dejar sitio al calentamiento como primer bloque
    await DB.run(
      'UPDATE sets SET block_order = block_order + 1 WHERE sessions_id = ?',
      [session.sessions_id]
    );
    await insertBlock(session.sessions_id, 'Calentamiento', 'warmup', 1, data.warmup, nameToId);
    await insertBlock(
      session.sessions_id,
      'Movilidad',
      'mobility',
      maxOrder + 2,
      data.mobility,
      nameToId
    );
  }
  console.log('[migrate] Calentamiento y movilidad de Unbreakable integrados');
}

/**
 * Correcciones de la importación desde los Excel de Oriol, detectadas al
 * revisar los programas contra los ficheros originales. Idempotentes.
 */
export async function fixImportedProgramErrors(): Promise<void> {
  // Elite sesión 43: la cabecera del Excel se llamaba Set_block y se perdió
  // el tipo spartan_race.
  await DB.run(
    `UPDATE sets SET block_type = 'spartan_race'
     WHERE block_type = 'normal'
       AND sessions_id = (SELECT sessions_id FROM sessions WHERE session_code = 'elite_s43')`
  );
  // Unbreakable sesión 38, bloque 3: continúa el interval_repetitions del 2.
  await DB.run(
    `UPDATE sets SET block_type = 'interval_repetitions'
     WHERE block_label = '3' AND block_type = 'normal'
       AND sessions_id = (SELECT sessions_id FROM sessions WHERE session_code = 'unbreakable_s38')`
  );
  // Unbreakable sesión 49: el molino con peso izquierdo quedó en un bloque
  // aparte; va en el bloque 3, entre el molino derecho y el descanso.
  const stray = await DB.query<{ set_id: number; set_exercise_id: number }>(
    `SELECT st.set_id, se.set_exercise_id FROM sets st
     JOIN sessions s ON s.sessions_id = st.sessions_id
     JOIN set_exercises se ON se.set_id = st.set_id
     WHERE s.session_code = 'unbreakable_s49' AND (st.block_label IS NULL OR st.block_label = '')
     ORDER BY se.set_exercise_id`
  );
  if (stray.length > 0) {
    const target = await DB.get<{ set_id: number }>(
      `SELECT st.set_id FROM sets st
       JOIN sessions s ON s.sessions_id = st.sessions_id
       WHERE s.session_code = 'unbreakable_s49' AND st.block_label = '3'`
    );
    if (target) {
      for (let i = 0; i < stray.length; i++) {
        await DB.run(
          'UPDATE set_exercises SET set_id = ?, set_number = ?, ex_order = 2 WHERE set_exercise_id = ?',
          [target.set_id, i + 1, stray[i].set_exercise_id]
        );
      }
      await DB.run('DELETE FROM sets WHERE set_id = ?', [stray[0].set_id]);
    }
  }
  // Órdenes duplicados dentro de una serie (erratas del Excel): renumerar
  // dejando el descanso al final.
  const dupGroups = await DB.query<{ set_id: number; set_number: number }>(
    `SELECT set_id, set_number FROM set_exercises
     GROUP BY set_id, set_number, ex_order HAVING COUNT(*) > 1`
  );
  const seen = new Set<string>();
  for (const g of dupGroups) {
    const key = `${g.set_id}:${g.set_number}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const rows = await DB.query<{ set_exercise_id: number; name: string }>(
      `SELECT se.set_exercise_id, e.name FROM set_exercises se
       JOIN exercises e ON e.exercises_id = se.exercises_id
       WHERE se.set_id = ? AND se.set_number = ?
       ORDER BY (e.name = 'descanso') ASC, se.ex_order ASC, se.set_exercise_id ASC`,
      [g.set_id, g.set_number]
    );
    for (let i = 0; i < rows.length; i++) {
      await DB.run('UPDATE set_exercises SET ex_order = ? WHERE set_exercise_id = ?', [
        i + 1,
        rows[i].set_exercise_id,
      ]);
    }
  }
}
