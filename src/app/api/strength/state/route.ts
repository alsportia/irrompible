import { DB } from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import { BILBO_4_DIAS, getStrengthRoutine, targetLabel, WARMUP_NAME, WARMUP_STEPS } from "@/lib/strengthRoutines";

// Estado de una rutina de fuerza (por defecto la Bilbo 4 días) para un día concreto (por defecto hoy, fecha local
// que manda el cliente): ejercicios enlazados a free_exercises del usuario
// (se crean si no existen, para compartir historial con el entrenamiento
// libre), series ya registradas hoy en free_sets (hecho ✓) y estado
// saltado/alternativa de strength_day_state.

async function ensureExercise(uid: number, name: string): Promise<number> {
  const existing = await DB.get<{ free_exercises_id: number }>(
    `SELECT free_exercises_id FROM free_exercises WHERE users_id = ? AND name = ? LIMIT 1`,
    [uid, name]
  );
  if (existing) return existing.free_exercises_id;
  const result = await DB.run(
    `INSERT INTO free_exercises (name, measure_type, is_global, users_id) VALUES (?, 'reps', 0, ?)`,
    [name, uid]
  );
  return result.id;
}

// La migración de arranque también crea esta tabla; se asegura aquí por si
// la primera visita llega antes de que termine de ejecutarse.
async function ensureStateTable(): Promise<void> {
  await DB.run(`
    CREATE TABLE IF NOT EXISTS strength_day_state (
      strength_day_state_id INTEGER PRIMARY KEY AUTOINCREMENT,
      users_id     INTEGER NOT NULL REFERENCES users(users_id) ON DELETE CASCADE,
      routine_slug TEXT NOT NULL,
      day          INTEGER NOT NULL,
      exercise_key TEXT NOT NULL,
      session_date TEXT NOT NULL,
      skipped      INTEGER NOT NULL DEFAULT 0,
      use_alternative INTEGER NOT NULL DEFAULT 0,
      done         INTEGER NOT NULL DEFAULT 0,
      updated_at   TEXT DEFAULT (datetime('now')),
      UNIQUE (users_id, routine_slug, day, exercise_key, session_date)
    )
  `);
  // La columna done (pasos del calentamiento marcados) se añadió después;
  // en bases ya creadas hay que agregarla.
  const cols = await DB.query<{ name: string }>(`PRAGMA table_info(strength_day_state)`);
  if (!cols.some(c => c.name === "done")) {
    await DB.run(`ALTER TABLE strength_day_state ADD COLUMN done INTEGER NOT NULL DEFAULT 0`);
  }
}

function validDate(value: string | null): string {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? value
    : new Date().toISOString().slice(0, 10);
}

export async function GET(req: NextRequest) {
  const uid = parseInt(req.headers.get("x-user-id") ?? "");
  if (!uid) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
  const date = validDate(req.nextUrl.searchParams.get("date"));
  const routine = getStrengthRoutine(req.nextUrl.searchParams.get("routine")) ?? BILBO_4_DIAS;
  await ensureStateTable();

  const stateRows = await DB.query<{
    day: number; exercise_key: string; skipped: number; use_alternative: number; done: number;
  }>(
    `SELECT day, exercise_key, skipped, use_alternative, done
     FROM strength_day_state
     WHERE users_id = ? AND routine_slug = ? AND session_date = ?`,
    [uid, routine.slug, date]
  );
  const state = new Map(stateRows.map(r => [`${r.day}:${r.exercise_key}`, r]));

  const days = [];
  for (const day of routine.days) {
    const exercises = [];
    for (const ex of day.exercises) {
      const exerciseId = await ensureExercise(uid, ex.name);
      const alternativeId = await ensureExercise(uid, ex.alternative);
      const st = state.get(`${day.day}:${ex.key}`);
      const useAlternative = st?.use_alternative === 1;
      const count = await DB.get<{ n: number }>(
        `SELECT COUNT(*) as n FROM free_sets
         WHERE users_id = ? AND session_date = ? AND free_exercises_id IN (?, ?)`,
        [uid, date, exerciseId, alternativeId]
      );
      exercises.push({
        key: ex.key,
        name: useAlternative ? ex.alternative : ex.name,
        mainName: ex.name,
        alternativeName: ex.alternative,
        exerciseId: useAlternative ? alternativeId : exerciseId,
        mainId: exerciseId,
        alternativeId,
        useAlternative,
        skipped: st?.skipped === 1,
        optional: ex.optional ?? false,
        bilbo: ex.bilbo ?? false,
        sets: ex.sets,
        reps: ex.reps,
        measure: ex.measure ?? "reps",
        target: targetLabel(ex),
        doneSets: Number(count?.n ?? 0),
      });
    }
    const warmup = WARMUP_STEPS.map(step => ({
      key: step.key,
      name: step.name,
      dose: step.dose,
      segments: step.segments,
      done: state.get(`${day.day}:calentamiento:${step.key}`)?.done === 1,
    }));
    const warmupSkipped = state.get(`${day.day}:calentamiento:saltado`)?.done === 1;
    days.push({ day: day.day, title: day.title, exercises, warmup, warmupSkipped });
  }

  return NextResponse.json({
    slug: routine.slug,
    name: routine.name,
    description: routine.description,
    warmupName: WARMUP_NAME,
    date,
    days,
  });
}

// Marca un ejercicio como saltado o cambia entre el principal y su alternativa
export async function POST(req: NextRequest) {
  const uid = parseInt(req.headers.get("x-user-id") ?? "");
  if (!uid) return NextResponse.json({ error: "No autenticado" }, { status: 401 });

  const b = await req.json().catch(() => null);
  const date = validDate(typeof b?.date === "string" ? b.date : null);
  const day = parseInt(b?.day);
  const key = typeof b?.key === "string" ? b.key : "";
  const action = typeof b?.action === "string" ? b.action : "";
  const routine = getStrengthRoutine(typeof b?.routine === "string" ? b.routine : null) ?? BILBO_4_DIAS;
  const dayDef = routine.days.find(d => d.day === day);
  if (!dayDef) {
    return NextResponse.json({ error: "Día no encontrado" }, { status: 404 });
  }

  await ensureStateTable();

  // Pasos del calentamiento: se guardan como exercise_key
  // "calentamiento:<paso>" con la columna done. "todo" marca/desmarca todos
  // y "saltado" registra que hoy se salta el calentamiento entero.
  if (["warmup-done", "warmup-undone"].includes(action)) {
    const value = action === "warmup-done" ? 1 : 0;
    const keys = key === "todo"
      ? WARMUP_STEPS.map(s => `calentamiento:${s.key}`)
      : key === "saltado" || WARMUP_STEPS.some(s => s.key === key)
        ? [`calentamiento:${key}`]
        : null;
    if (!keys) {
      return NextResponse.json({ error: "Paso de calentamiento no encontrado" }, { status: 404 });
    }
    for (const exerciseKey of keys) {
      await DB.run(
        `INSERT INTO strength_day_state (users_id, routine_slug, day, exercise_key, session_date, skipped, use_alternative, done)
         VALUES (?, ?, ?, ?, ?, 0, 0, ?)
         ON CONFLICT (users_id, routine_slug, day, exercise_key, session_date)
         DO UPDATE SET done = excluded.done, updated_at = datetime('now')`,
        [uid, routine.slug, day, exerciseKey, date, value]
      );
    }
    return NextResponse.json({ ok: true });
  }

  if (!dayDef.exercises.some(e => e.key === key)) {
    return NextResponse.json({ error: "Ejercicio no encontrado" }, { status: 404 });
  }
  if (!["skip", "unskip", "alternative", "original"].includes(action)) {
    return NextResponse.json({ error: "Acción no válida" }, { status: 400 });
  }
  await DB.run(
    `INSERT INTO strength_day_state (users_id, routine_slug, day, exercise_key, session_date, skipped, use_alternative)
     VALUES (?, ?, ?, ?, ?, 0, 0)
     ON CONFLICT (users_id, routine_slug, day, exercise_key, session_date) DO NOTHING`,
    [uid, routine.slug, day, key, date]
  );
  const column = action === "skip" || action === "unskip" ? "skipped" : "use_alternative";
  const value = action === "skip" || action === "alternative" ? 1 : 0;
  await DB.run(
    `UPDATE strength_day_state SET ${column} = ?, updated_at = datetime('now')
     WHERE users_id = ? AND routine_slug = ? AND day = ? AND exercise_key = ? AND session_date = ?`,
    [value, uid, routine.slug, day, key, date]
  );
  return NextResponse.json({ ok: true });
}
