import { DB } from './db';
import { MUSCLE_HUNTERS } from './muscleHuntersData';

async function ensureExerciseByName(name: string): Promise<number> {
  const existing = await DB.get<{ exercises_id: number }>(
    'SELECT exercises_id FROM exercises WHERE name = ?',
    [name]
  );
  if (existing) return existing.exercises_id;
  const result = await DB.run('INSERT INTO exercises (name) VALUES (?)', [name]);
  return result.id;
}

/**
 * Borra los programas vacíos Vital e Irrompible (sesiones sin ejercicios
 * creadas a medias). Idempotente.
 */
export async function deleteEmptyPrograms(): Promise<void> {
  const programs = await DB.query<{ programs_id: number; name: string }>(
    `SELECT programs_id, name FROM programs WHERE name IN ('Vital', 'Irrompible')`
  );
  for (const p of programs) {
    await DB.run(
      `DELETE FROM set_exercises WHERE set_id IN (
         SELECT st.set_id FROM sets st
         JOIN sessions s ON s.sessions_id = st.sessions_id
         WHERE s.programs_id = ?)`,
      [p.programs_id]
    );
    await DB.run(
      `DELETE FROM sets WHERE sessions_id IN (
         SELECT sessions_id FROM sessions WHERE programs_id = ?)`,
      [p.programs_id]
    );
    await DB.run('DELETE FROM sessions WHERE programs_id = ?', [p.programs_id]);
    await DB.run('DELETE FROM user_programs WHERE programs_id = ?', [p.programs_id]);
    await DB.run('DELETE FROM programs WHERE programs_id = ?', [p.programs_id]);
    console.log(`[migrate] Programa vacío borrado: ${p.name}`);
  }
}

/**
 * Crea el programa Muscle Hunters (12 semanas x 5 sesiones) desde los PDF
 * semanales que Alberto guardaba. Idempotente: si ya tiene sesiones, no
 * hace nada. Se asigna a los usuarios que tienen Unbreakable.
 */
export async function seedMuscleHunters(): Promise<void> {
  await DB.run(
    `INSERT OR IGNORE INTO programs (name, description)
     VALUES ('Muscle Hunters', 'Programa de 12 semanas para ganar masa muscular sin gimnasio: dominadas, fondos, sentadillas a una pierna y tábatas. Material: pesas, barra, cuerda de saltar, TRX/anillas y bandas elásticas.')`
  );
  const program = await DB.get<{ programs_id: number }>(
    `SELECT programs_id FROM programs WHERE name = 'Muscle Hunters'`
  );
  if (!program) return;
  // Reanudable: si una ejecución anterior se cortó a medias, se crean
  // solo las sesiones que falten.
  const existingRows = await DB.query<{ sessions_id: number; session_code: string; rows: number }>(
    `SELECT s.sessions_id, s.session_code, COUNT(se.set_exercise_id) AS rows
     FROM sessions s
     LEFT JOIN sets st ON st.sessions_id = s.sessions_id
     LEFT JOIN set_exercises se ON se.set_id = st.set_id
     WHERE s.programs_id = ?
     GROUP BY s.sessions_id, s.session_code`,
    [program.programs_id]
  );
  const existingCodes = new Set<string>();
  for (const row of existingRows) {
    if (row.rows > 0) {
      existingCodes.add(row.session_code);
    } else {
      // Sesión creada pero sin ejercicios (siembra cortada): se rehace.
      await DB.run(
        'DELETE FROM sets WHERE sessions_id = ?',
        [row.sessions_id]
      );
      await DB.run('DELETE FROM sessions WHERE sessions_id = ?', [row.sessions_id]);
    }
  }
  if (existingCodes.size >= MUSCLE_HUNTERS.length) return;

  const nameToId = new Map<string, number>();
  const resolve = async (ex: number | string): Promise<number> => {
    if (typeof ex === 'number') return ex;
    if (!nameToId.has(ex)) nameToId.set(ex, await ensureExerciseByName(ex));
    return nameToId.get(ex)!;
  };

  for (const session of MUSCLE_HUNTERS) {
    const globalNum = (session.week - 1) * 5 + session.session;
    if (existingCodes.has(`muscle_hunters_s${globalNum}`)) continue;
    const inserted = await DB.run(
      'INSERT INTO sessions (session_code, name, description, programs_id) VALUES (?, ?, ?, ?)',
      [
        `muscle_hunters_s${globalNum}`,
        `Semana ${session.week} · Sesión ${session.session}`,
        `Muscle Hunters, semana ${session.week} de 12, sesión ${session.session} de 5.`,
        program.programs_id,
      ]
    );
    const sessionId = inserted.id;
    let order = 0;
    for (const block of session.blocks) {
      order += 1;
      const set = await DB.run(
        'INSERT INTO sets (sessions_id, description, block_label, block_type, block_order) VALUES (?, ?, ?, ?, ?)',
        [sessionId, block.notes || null, block.label, block.type, order]
      );
      const values: string[] = [];
      const params: unknown[] = [];
      let exOrder = 0;
      let lastSetNumber = 0;
      for (const [ex, reps, seconds, setNumber] of block.rows) {
        const sn = setNumber ?? 1;
        if (sn !== lastSetNumber) {
          exOrder = 0;
          lastSetNumber = sn;
        }
        exOrder += 1;
        values.push('(?, ?, ?, ?, ?, ?)');
        params.push(
          set.id,
          sn,
          await resolve(ex),
          exOrder,
          reps != null ? String(reps) : null,
          seconds != null ? String(seconds) : null
        );
      }
      if (values.length > 0) {
        await DB.run(
          `INSERT INTO set_exercises (set_id, set_number, exercises_id, ex_order, reps, tiempo_ej) VALUES ${values.join(', ')}`,
          params
        );
      }
    }
  }

  await DB.run(
    `INSERT OR IGNORE INTO user_programs (users_id, programs_id)
     SELECT up.users_id, ?
     FROM user_programs up
     JOIN programs p ON p.programs_id = up.programs_id
     WHERE p.name = 'Unbreakable'`,
    [program.programs_id]
  );
  console.log('[migrate] Muscle Hunters creado (60 sesiones)');
}
