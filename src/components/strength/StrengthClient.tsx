"use client"

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Dumbbell, Repeat, SkipForward } from "lucide-react";
import { useUser } from "@/lib/userContext";
import LoginSelector from "../LoginSelector";
import { STRENGTH_ROUTINES } from "@/lib/strengthRoutines";

// Misma paleta clara que el entrenamiento libre
const PAGE_BG = "#f2f2f2";
const CARD_BG = "#ffffff";
const TEXT = "#2b2b2b";
const TEXT_MUTED = "#8a8a8a";
const BORDER = "#d9d9d9";
const ACCENT = "#ffa94d";
const ACCENT_STRONG = "#f59f2b";
const ACCENT_SOFT = "#fff1e0";
const ACCENT_GRADIENT = "linear-gradient(90deg, #ffd23f, #ffa94d)";

const card: React.CSSProperties = {
  background: CARD_BG, borderRadius: "1.5rem", padding: "1.25rem",
  boxShadow: "0 1px 2px rgba(0,0,0,0.04), 0 6px 18px rgba(0,0,0,0.05)", color: TEXT,
};
const input: React.CSSProperties = {
  width: "100%", padding: "0.7rem 0.9rem", borderRadius: "0.8rem",
  border: `1px solid ${BORDER}`, background: "#f5f5f5", color: TEXT,
  fontSize: "0.95rem", colorScheme: "light", boxSizing: "border-box",
};

interface StrengthExerciseState {
  key: string; name: string; mainName: string; alternativeName: string;
  exerciseId: number; useAlternative: boolean; skipped: boolean;
  optional: boolean; bilbo: boolean; sets: number; reps: string;
  measure: "reps" | "time"; target: string; doneSets: number;
}
interface WarmupStepState { key: string; name: string; dose: string; done: boolean }
interface StrengthDayState { day: number; title: string; exercises: StrengthExerciseState[]; warmup: WarmupStepState[]; warmupSkipped: boolean }
interface RoutineState { slug: string; name: string; description: string; warmupName: string; date: string; days: StrengthDayState[] }

function todayLocal(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
function nowTime(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function useRoutineState(slug: string = "bilbo-4-dias") {
  const { user } = useUser();
  const [state, setState] = useState<RoutineState | null>(null);
  const [error, setError] = useState("");
  const date = todayLocal();

  const load = useCallback(async () => {
    if (!user) return;
    const res = await fetch(`/api/strength/state?routine=${slug}&date=${date}`, {
      headers: { "x-user-id": String(user.id) },
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) { setError(data?.error ?? "Error al cargar la rutina"); return; }
    setState(data);
  }, [user, date, slug]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    fetch(`/api/strength/state?routine=${slug}&date=${date}`, { headers: { "x-user-id": String(user.id) } })
      .then(async res => {
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        if (!res.ok) setError(data?.error ?? "Error al cargar la rutina");
        else setState(data);
      })
      .catch(() => { if (!cancelled) setError("Error al cargar la rutina"); });
    return () => { cancelled = true; };
  }, [user, date, slug]);
  return { user, state, error, date, reload: load };
}

function Shell({ backHref, kicker, title, children }: {
  backHref: string; kicker: string; title: string; children: React.ReactNode;
}) {
  return (
    <div style={{ minHeight: "100dvh", background: PAGE_BG }}>
      <main style={{ minHeight: "100dvh", color: TEXT, maxWidth: "28rem", margin: "0 auto", padding: "2rem 1.1rem 4rem", display: "flex", flexDirection: "column", gap: "1rem" }} className="animate-fade-in">
        <header style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <Link href={backHref} aria-label="Volver" style={{ width: "2.5rem", height: "2.5rem", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", background: CARD_BG, color: TEXT_MUTED, boxShadow: "0 1px 3px rgba(0,0,0,0.08)", flexShrink: 0 }}>
            <ChevronLeft size={20} />
          </Link>
          <div style={{ flex: 1, minWidth: 0 }}>
            <p style={{ fontSize: "0.8rem", color: TEXT_MUTED, margin: 0 }}>{kicker}</p>
            <h1 style={{ fontSize: "1.45rem", fontWeight: 800, color: ACCENT_STRONG, margin: 0, lineHeight: 1.15 }}>{title}</h1>
          </div>
        </header>
        {children}
      </main>
    </div>
  );
}

// ── Lista de rutinas de fuerza e hipertrofia ────────────────────────────────
export function StrengthList() {
  const { user } = useUser();
  if (!user) return <LoginSelector />;
  return (
    <Shell backHref="/programs" kicker={user.name} title="Fuerza e hipertrofia">
      <p style={{ fontSize: "0.85rem", color: TEXT_MUTED, margin: 0 }}>Elige una rutina</p>
      {STRENGTH_ROUTINES.map((routine, i) => (
        <Link key={routine.slug} href={`/fuerza/${routine.slug}`}
          style={{ ...card, display: "flex", alignItems: "center", gap: "0.75rem", textDecoration: "none", border: `1.5px solid ${i === 0 ? ACCENT : BORDER}` }}>
          <span style={{ flex: 1, minWidth: 0 }}>
            <b style={{ display: "block", fontSize: "1rem" }}>
              {routine.name}
              {i === 0 && <span style={{ marginLeft: "0.5rem", fontSize: "0.68rem", fontWeight: 700, padding: "0.15rem 0.55rem", borderRadius: "999px", background: ACCENT_GRADIENT, color: "#fff", verticalAlign: "middle" }}>ACTUAL</span>}
            </b>
            <small style={{ color: TEXT_MUTED }}>{routine.description}</small>
          </span>
          <ChevronRight size={20} color={TEXT_MUTED} />
        </Link>
      ))}
      <div style={{ ...card, opacity: 0.55, textAlign: "center", fontSize: "0.9rem", color: TEXT_MUTED }}>
        ＋ Añadir rutina
        <div style={{ fontSize: "0.78rem" }}>Para futuras rutinas de fuerza</div>
      </div>
    </Shell>
  );
}

// ── Entrenamiento del día ───────────────────────────────────────────────────
export function StrengthDay({ slug = "bilbo-4-dias" }: { slug?: string }) {
  const { user, state, error, date, reload } = useRoutineState(slug);
  const searchParams = useSearchParams();
  const [day, setDay] = useState(() => {
    const d = parseInt(searchParams.get("dia") ?? "");
    return d >= 1 && d <= 7 ? d : 1;
  });

  if (!user) return <LoginSelector />;
  const dayState = state?.days.find(d => d.day === day);
  const doneCount = dayState?.exercises.filter(e => e.doneSets > 0).length ?? 0;
  const total = dayState?.exercises.length ?? 0;
  const warmupDone = dayState?.warmup.filter(s => s.done).length ?? 0;
  const warmupTotal = dayState?.warmup.length ?? 0;

  const act = async (key: string, action: string) => {
    await fetch("/api/strength/state", {
      method: "POST",
      headers: { "x-user-id": String(user.id), "Content-Type": "application/json" },
      body: JSON.stringify({ routine: slug, date, day, key, action }),
    });
    await reload();
  };

  return (
    <Shell backHref="/fuerza" kicker="Fuerza e hipertrofia" title={state?.name ?? "Rutina"}>
      <div style={{ display: "flex", gap: "0.4rem" }}>
        {(state?.days.map(d => d.day) ?? [1]).map(d => (
          <button key={d} onClick={() => setDay(d)}
            style={{ flex: 1, padding: "0.55rem 0", borderRadius: "0.8rem", cursor: "pointer", fontFamily: "inherit", fontSize: "0.85rem", fontWeight: 700, textAlign: "center",
              border: `1px solid ${d === day ? ACCENT : BORDER}`,
              background: d === day ? ACCENT_GRADIENT : CARD_BG,
              color: d === day ? "#fff" : TEXT }}>
            Día {d}
          </button>
        ))}
      </div>

      {error && <p style={{ color: "#f87171", fontSize: "0.875rem", margin: 0 }}>{error}</p>}
      {!state && !error && <p style={{ color: TEXT_MUTED, fontSize: "0.875rem" }}>Cargando rutina...</p>}

      {dayState && (
        <section style={{ ...card, opacity: dayState.warmupSkipped ? 0.65 : 1 }}>
          <p style={{ fontSize: "0.9rem", fontWeight: 700, margin: "0 0 0.15rem" }}>
            {state?.warmupName ?? "Calentamiento"} · unos 6 min
            {warmupTotal > 0 && warmupDone === warmupTotal && !dayState.warmupSkipped && (
              <span style={{ marginLeft: "0.45rem", fontSize: "0.65rem", fontWeight: 800, color: ACCENT_STRONG }}>HECHO</span>
            )}
            {dayState.warmupSkipped && (
              <span style={{ marginLeft: "0.45rem", fontSize: "0.65rem", fontWeight: 800, color: TEXT_MUTED }}>SALTADO HOY</span>
            )}
          </p>
          <p style={{ fontSize: "0.8rem", color: TEXT_MUTED, margin: "0 0 0.6rem" }}>
            {warmupDone} de {warmupTotal} pasos hechos hoy · toca cada paso al terminarlo
          </p>
          <div style={{ height: "0.5rem", borderRadius: "999px", background: "#f0f0f0", overflow: "hidden", marginBottom: "1rem" }}>
            <div style={{ height: "100%", width: `${warmupTotal ? (warmupDone / warmupTotal) * 100 : 0}%`, background: ACCENT_GRADIENT, transition: "width 0.3s" }} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.45rem" }}>
            {dayState.warmup.map((step, i) => (
              <button key={step.key} onClick={() => act(step.key, step.done ? "warmup-undone" : "warmup-done")}
                style={{ display: "flex", alignItems: "center", gap: "0.65rem", textAlign: "left", border: `1px solid ${step.done ? ACCENT : BORDER}`, borderRadius: "1rem", padding: "0.6rem 0.85rem", background: step.done ? ACCENT_SOFT : CARD_BG, color: TEXT, cursor: "pointer", fontFamily: "inherit" }}>
                <span style={{ width: "1.7rem", height: "1.7rem", borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 800,
                  border: `1.5px solid ${step.done ? ACCENT_STRONG : TEXT_MUTED}`,
                  background: step.done ? ACCENT_GRADIENT : "transparent", color: step.done ? "#fff" : TEXT_MUTED }}>
                  {step.done ? <Check size={15} /> : i + 1}
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ display: "block", fontSize: "0.92rem" }}>{step.name}</b>
                  <small style={{ color: TEXT_MUTED }}>{step.dose}</small>
                </span>
              </button>
            ))}
          </div>
          <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.8rem", flexWrap: "wrap" }}>
            <button onClick={() => act("todo", warmupDone === warmupTotal ? "warmup-undone" : "warmup-done")}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.75rem", fontWeight: 600, padding: "0.35rem 0.7rem", borderRadius: "999px", border: `1px solid ${BORDER}`, background: "#fafafa", color: TEXT, cursor: "pointer", fontFamily: "inherit" }}>
              <Check size={13} /> {warmupDone === warmupTotal ? "Desmarcar todo" : "Marcar todo hecho"}
            </button>
            <button onClick={() => act("saltado", dayState.warmupSkipped ? "warmup-undone" : "warmup-done")}
              style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.75rem", fontWeight: 600, padding: "0.35rem 0.7rem", borderRadius: "999px", border: `1px solid ${BORDER}`, background: "#fafafa", color: TEXT, cursor: "pointer", fontFamily: "inherit" }}>
              <SkipForward size={13} /> {dayState.warmupSkipped ? "Deshacer salto" : "Saltar hoy"}
            </button>
          </div>
        </section>
      )}

      {dayState && (
        <section style={card}>
          <p style={{ fontSize: "0.9rem", fontWeight: 700, margin: "0 0 0.15rem" }}>
            Día {dayState.day} · {dayState.title}
          </p>
          <p style={{ fontSize: "0.8rem", color: TEXT_MUTED, margin: "0 0 0.6rem" }}>
            {doneCount} de {total} ejercicios hechos hoy
          </p>
          <div style={{ height: "0.5rem", borderRadius: "999px", background: "#f0f0f0", overflow: "hidden", marginBottom: "1rem" }}>
            <div style={{ height: "100%", width: `${total ? (doneCount / total) * 100 : 0}%`, background: ACCENT_GRADIENT, transition: "width 0.3s" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {dayState.exercises.map((ex, i) => {
              const done = ex.doneSets > 0;
              return (
                <div key={ex.key} style={{ border: `1px solid ${done ? ACCENT : BORDER}`, borderRadius: "1rem", padding: "0.75rem 0.85rem", opacity: ex.skipped && !done ? 0.55 : 1, background: done ? ACCENT_SOFT : CARD_BG }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                    <span style={{ width: "1.7rem", height: "1.7rem", borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 800,
                      border: `1.5px solid ${done ? ACCENT_STRONG : TEXT_MUTED}`,
                      background: done ? ACCENT_GRADIENT : "transparent", color: done ? "#fff" : TEXT_MUTED }}>
                      {done ? <Check size={15} /> : i + 1}
                    </span>
                    <Link href={`/fuerza/${slug}/ejercicio?dia=${day}&clave=${ex.key}`}
                      style={{ flex: 1, minWidth: 0, textDecoration: "none", color: TEXT }}>
                      <b style={{ display: "block", fontSize: "0.95rem" }}>
                        {ex.name}
                        {ex.optional && <span style={{ marginLeft: "0.45rem", fontSize: "0.65rem", fontWeight: 800, color: ACCENT_STRONG }}>OPCIONAL</span>}
                      </b>
                      <small style={{ color: TEXT_MUTED }}>
                        {ex.target}
                        {done ? ` · hecho (${ex.doneSets} ${ex.doneSets === 1 ? "serie" : "series"})` : ex.skipped ? " · saltado hoy" : " · toca para registrar"}
                        {ex.useAlternative ? " · alternativa" : ""}
                      </small>
                    </Link>
                    <ChevronRight size={18} color={TEXT_MUTED} />
                  </div>
                  <div style={{ display: "flex", gap: "0.4rem", marginTop: "0.6rem", paddingLeft: "2.35rem" }}>
                    <button onClick={() => act(ex.key, ex.useAlternative ? "original" : "alternative")}
                      title={ex.useAlternative ? `Volver a: ${ex.mainName}` : `Alternativa: ${ex.alternativeName}`}
                      style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.75rem", fontWeight: 600, padding: "0.35rem 0.7rem", borderRadius: "999px", border: `1px solid ${BORDER}`, background: "#fafafa", color: TEXT, cursor: "pointer", fontFamily: "inherit" }}>
                      <Repeat size={13} /> {ex.useAlternative ? "Original" : "Alternativa"}
                    </button>
                    <button onClick={() => act(ex.key, ex.skipped ? "unskip" : "skip")}
                      style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.75rem", fontWeight: 600, padding: "0.35rem 0.7rem", borderRadius: "999px", border: `1px solid ${BORDER}`, background: "#fafafa", color: TEXT, cursor: "pointer", fontFamily: "inherit" }}>
                      <SkipForward size={13} /> {ex.skipped ? "Deshacer salto" : "Saltar"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <p style={{ fontSize: "0.78rem", color: TEXT_MUTED, margin: "1rem 0 0" }}>
            Descanso: 2-3 min tras la serie Bilbo y 1:30-2 min en el resto. Lo que registres queda en tu historial, igual que en entrenamiento libre.
          </p>
        </section>
      )}
    </Shell>
  );
}

// ── Registro de un ejercicio de la rutina ───────────────────────────────────
interface SetRow { id: number | null; weight: string; reps: string; seconds: string }

export function StrengthExerciseLog({ slug = "bilbo-4-dias" }: { slug?: string }) {
  const { user, state, error, date } = useRoutineState(slug);
  const router = useRouter();
  const searchParams = useSearchParams();
  const day = parseInt(searchParams.get("dia") ?? "1") || 1;
  const key = searchParams.get("clave") ?? "";
  const dayState = state?.days.find(d => d.day === day);
  const ex = dayState?.exercises.find(e => e.key === key);

  const [rows, setRows] = useState<SetRow[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Filas: serie Bilbo (si la hay) + series normales, precargadas con lo ya
  // registrado hoy para ese ejercicio en free_sets
  useEffect(() => {
    if (!user || !ex || rows !== null) return;
    const total = (ex.bilbo ? 1 : 0) + ex.sets;
    fetch(`/api/free/sets?exerciseId=${ex.exerciseId}&date=${date}`, {
      headers: { "x-user-id": String(user.id) },
    })
      .then(r => r.json())
      .then((sets: Array<{ id: number; weight_kg: number; reps: number | null; duration_seconds: number | null }>) => {
        const existing = Array.isArray(sets) ? [...sets].reverse() : [];
        setRows(Array.from({ length: Math.max(total, existing.length) }, (_, i) => {
          const s = existing[i];
          return s
            ? { id: s.id, weight: s.weight_kg > 0 ? String(s.weight_kg) : "", reps: s.reps != null ? String(s.reps) : "", seconds: s.duration_seconds != null ? String(s.duration_seconds) : "" }
            : { id: null, weight: "", reps: "", seconds: "" };
        }));
      })
      .catch(() => setRows(Array.from({ length: total }, () => ({ id: null, weight: "", reps: "", seconds: "" }))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, ex?.exerciseId, date]);

  if (!user) return <LoginSelector />;

  const backHref = `/fuerza/${slug}?dia=${day}`;

  const save = async () => {
    if (!ex || !rows) return;
    const filled = rows.map((row, i) => ({ row, i })).filter(({ row }) => row.reps !== "" || row.seconds !== "" || row.weight !== "");
    if (filled.length === 0) { setSaveError("Apunta al menos una serie"); return; }
    setSaving(true); setSaveError("");
    try {
      for (const { row, i } of filled) {
        const isBilbo = ex.bilbo && i === 0;
        const body = JSON.stringify({
          exerciseId: ex.exerciseId,
          sessionDate: date,
          sessionTime: nowTime(),
          reps: row.reps,
          durationSeconds: row.seconds,
          weightKg: row.weight,
          notes: `${state?.name ?? "Rutina Bilbo"} · Día ${day}${isBilbo ? " · Serie Bilbo" : ""}`,
        });
        const res = row.id
          ? await fetch(`/api/free/sets/${row.id}`, { method: "PUT", headers: { "x-user-id": String(user.id), "Content-Type": "application/json" }, body })
          : await fetch("/api/free/sets", { method: "POST", headers: { "x-user-id": String(user.id), "Content-Type": "application/json" }, body });
        if (!res.ok) {
          const d = await res.json().catch(() => null);
          throw new Error(d?.error ?? "Error al guardar");
        }
      }
      router.push(backHref);
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : "Error al guardar");
      setSaving(false);
    }
  };

  return (
    <Shell backHref={backHref} kicker={`Día ${day}${dayState ? ` · ${dayState.title}` : ""}`} title={ex?.name ?? "Ejercicio"}>
      {error && <p style={{ color: "#f87171", fontSize: "0.875rem", margin: 0 }}>{error}</p>}
      {!state && !error && <p style={{ color: TEXT_MUTED, fontSize: "0.875rem" }}>Cargando...</p>}
      {state && !ex && <p style={{ color: TEXT_MUTED, fontSize: "0.875rem" }}>Ejercicio no encontrado en la rutina.</p>}
      {ex && (
        <section style={card}>
          <p style={{ fontSize: "0.85rem", color: TEXT_MUTED, margin: "0 0 1rem" }}>
            Objetivo: {ex.target} · descanso {ex.bilbo ? "2-3 min tras la Bilbo, 1:30-2 min en el resto" : "1:30-2 min"}
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {(rows ?? []).map((row, i) => {
              const isBilbo = ex.bilbo && i === 0;
              const label = isBilbo ? "B" : String(ex.bilbo ? i : i + 1);
              const setRow = (patch: Partial<SetRow>) =>
                setRows(prev => prev?.map((r, j) => (j === i ? { ...r, ...patch } : r)) ?? prev);
              return (
                <div key={i} style={{ display: "flex", alignItems: "center", gap: "0.55rem", border: `1px solid ${isBilbo ? ACCENT : BORDER}`, borderRadius: "1rem", padding: "0.65rem 0.75rem", background: isBilbo ? ACCENT_SOFT : CARD_BG }}>
                  <span style={{ width: "1.7rem", height: "1.7rem", borderRadius: "50%", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.8rem", fontWeight: 800,
                    border: `1.5px solid ${isBilbo ? ACCENT_STRONG : TEXT_MUTED}`,
                    background: isBilbo ? ACCENT_GRADIENT : "transparent", color: isBilbo ? "#fff" : TEXT_MUTED }}>
                    {label}
                  </span>
                  <span style={{ flex: 1, fontSize: "0.85rem", fontWeight: 600 }}>{isBilbo ? "Serie Bilbo" : `Serie ${label}`}</span>
                  <input style={{ ...input, width: "5.2rem", padding: "0.5rem 0.6rem", textAlign: "center" }} type="number" inputMode="decimal"
                    placeholder="kg" aria-label={`Peso serie ${label}`} value={row.weight}
                    onChange={e => setRow({ weight: e.target.value })} />
                  <input style={{ ...input, width: "5.2rem", padding: "0.5rem 0.6rem", textAlign: "center" }} type="number" inputMode="numeric"
                    placeholder="reps" aria-label={`Repeticiones serie ${label}`} value={row.reps}
                    onChange={e => setRow({ reps: e.target.value })} />
                  {ex.measure === "time" && (
                    <input style={{ ...input, width: "5.2rem", padding: "0.5rem 0.6rem", textAlign: "center" }} type="number" inputMode="numeric"
                      placeholder="seg" aria-label={`Segundos serie ${label}`} value={row.seconds}
                      onChange={e => setRow({ seconds: e.target.value })} />
                  )}
                </div>
              );
            })}
          </div>
          {saveError && <p style={{ color: "#f87171", fontSize: "0.875rem", margin: "0.75rem 0 0" }}>{saveError}</p>}
          <button onClick={save} disabled={saving || !rows}
            style={{ width: "100%", marginTop: "1rem", padding: "0.9rem", border: "none", borderRadius: "999px", background: ACCENT_GRADIENT, color: "#fff", fontWeight: 800, fontSize: "0.95rem", cursor: saving ? "wait" : "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}>
            <Dumbbell size={17} /> {saving ? "Guardando..." : "Guardar y volver al día"}
          </button>
          <p style={{ fontSize: "0.78rem", color: TEXT_MUTED, margin: "0.75rem 0 0" }}>
            Se guarda en tu historial igual que en entrenamiento libre, con sus progresiones.
          </p>
        </section>
      )}
    </Shell>
  );
}
