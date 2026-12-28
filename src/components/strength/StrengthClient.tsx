"use client"

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronLeft, ChevronRight, Dumbbell, Pause, Play, Repeat, SkipBack, SkipForward, X } from "lucide-react";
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
interface WarmupSegmentState { label?: string; seconds?: number; reps?: string; video?: string }
interface WarmupStepState { key: string; name: string; dose: string; segments?: WarmupSegmentState[]; done: boolean }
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


// ── Calentamiento guiado: vídeo + temporizador, estilo Bilbo ────────────────
interface PlayerSegment extends WarmupSegmentState { stepKey: string; stepName: string; lastOfStep: boolean }

function WarmupPlayer({ steps, onStepDone, onClose }: {
  steps: WarmupStepState[];
  onStepDone: (key: string) => void;
  onClose: () => void;
}) {
  const segments: PlayerSegment[] = steps.flatMap(step =>
    (step.segments?.length ? step.segments : [{ reps: step.dose }]).map((seg, i, arr) => ({
      ...seg, stepKey: step.key, stepName: step.name, lastOfStep: i === arr.length - 1,
    }))
  );
  const [index, setIndex] = useState(0);
  const [running, setRunning] = useState(true);
  const [remaining, setRemaining] = useState<number | null>(segments[0]?.seconds ?? null);
  const finished = index >= segments.length;
  const seg = finished ? null : segments[index];

  const goTo = (next: number) => {
    setIndex(next);
    setRemaining(segments[next]?.seconds ?? null);
    setRunning(true);
  };
  const advance = (markDone: boolean) => {
    if (seg && markDone && seg.lastOfStep) onStepDone(seg.stepKey);
    if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(120);
    goTo(index + 1);
  };

  useEffect(() => {
    if (!running || remaining === null || finished) return;
    if (remaining <= 0) { advance(true); return; }
    const t = setTimeout(() => setRemaining(r => (r === null ? null : r - 1)), 1000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, remaining, finished]);

  const mmss = (n: number) => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, "0")}`;
  const progress = segments.length ? Math.min(index, segments.length) / segments.length : 0;

  return (
    <div style={{ position: "fixed", inset: 0, zIndex: 60, background: PAGE_BG, color: TEXT, display: "flex", flexDirection: "column", overflowY: "auto" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.9rem 1rem" }}>
        <button onClick={onClose} aria-label="Cerrar"
          style={{ width: "2.4rem", height: "2.4rem", borderRadius: "50%", border: `1px solid ${BORDER}`, background: CARD_BG, color: TEXT, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" }}>
          <X size={19} />
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontSize: "0.72rem", fontWeight: 800, letterSpacing: "0.08em", textTransform: "uppercase", color: ACCENT_STRONG }}>Calentamiento guiado</p>
          <p style={{ margin: 0, fontSize: "0.82rem", color: TEXT_MUTED }}>
            {finished ? "Terminado" : `Paso ${index + 1} de ${segments.length}`}
          </p>
        </div>
      </div>
      <div style={{ height: "0.5rem", margin: "0 1rem", borderRadius: "999px", background: "#e7e7e7", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${progress * 100}%`, background: ACCENT_GRADIENT, transition: "width 0.3s" }} />
      </div>

      {finished ? (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "1rem", padding: "2rem 1.25rem", textAlign: "center" }}>
          <span style={{ width: "4.5rem", height: "4.5rem", borderRadius: "50%", background: ACCENT_GRADIENT, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <Check size={36} />
          </span>
          <h2 style={{ margin: 0, fontSize: "1.5rem" }}>Calentamiento hecho</h2>
          <p style={{ margin: 0, color: TEXT_MUTED }}>A por el entrenamiento del día.</p>
          <button onClick={onClose}
            style={{ marginTop: "0.5rem", padding: "0.9rem 2rem", borderRadius: "999px", border: "none", background: ACCENT_GRADIENT, color: "#fff", fontSize: "1rem", fontWeight: 800, cursor: "pointer", fontFamily: "inherit" }}>
            Cerrar
          </button>
        </div>
      ) : seg && (
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1rem", padding: "1rem" }}>
          <section style={{ ...card, padding: "1rem" }}>
            <h2 style={{ margin: "0 0 0.2rem", fontSize: "1.35rem", lineHeight: 1.2 }}>{seg.label ?? seg.stepName}</h2>
            <p style={{ margin: 0, color: TEXT_MUTED, fontSize: "0.9rem" }}>
              {seg.seconds ? `${seg.seconds} segundos` : seg.reps}
            </p>
            <div style={{ marginTop: "0.9rem", borderRadius: "1rem", overflow: "hidden", background: "#111", aspectRatio: "4 / 3", display: "flex", alignItems: "center", justifyContent: "center" }}>
              {seg.video ? (
                <video key={seg.video + index} src={encodeURI(seg.video)} autoPlay muted loop playsInline
                  style={{ width: "100%", height: "100%", objectFit: "contain" }} />
              ) : (
                <div style={{ color: "#fff", textAlign: "center", padding: "1rem" }}>
                  <Dumbbell size={40} style={{ opacity: 0.7 }} />
                  <p style={{ margin: "0.5rem 0 0", fontSize: "0.9rem", opacity: 0.85 }}>Sin vídeo para este ejercicio</p>
                </div>
              )}
            </div>
            <p style={{ margin: "1rem 0 0", textAlign: "center", fontSize: "3.4rem", fontWeight: 800, lineHeight: 1, fontVariantNumeric: "tabular-nums", color: remaining !== null && remaining <= 5 ? ACCENT_STRONG : TEXT }}>
              {remaining !== null ? mmss(remaining) : seg.reps}
            </p>
            {remaining !== null && (
              <div style={{ height: "0.45rem", marginTop: "0.7rem", borderRadius: "999px", background: "#f0f0f0", overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${seg.seconds ? (remaining / seg.seconds) * 100 : 0}%`, background: ACCENT_GRADIENT, transition: "width 1s linear" }} />
              </div>
            )}
          </section>

          <div style={{ display: "flex", gap: "0.6rem", alignItems: "stretch" }}>
            <button onClick={() => goTo(Math.max(0, index - 1))} disabled={index === 0} aria-label="Anterior"
              style={{ flex: 1, padding: "0.9rem 0", borderRadius: "1rem", border: `1px solid ${BORDER}`, background: CARD_BG, color: index === 0 ? TEXT_MUTED : TEXT, cursor: index === 0 ? "default" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "inherit" }}>
              <SkipBack size={20} />
            </button>
            {remaining !== null ? (
              <button onClick={() => setRunning(r => !r)}
                style={{ flex: 2, padding: "0.9rem 0", borderRadius: "1rem", border: "none", background: ACCENT_GRADIENT, color: "#fff", fontSize: "1rem", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.45rem", fontFamily: "inherit" }}>
                {running ? <Pause size={20} /> : <Play size={20} />} {running ? "Pausar" : "Seguir"}
              </button>
            ) : (
              <button onClick={() => advance(true)}
                style={{ flex: 2, padding: "0.9rem 0", borderRadius: "1rem", border: "none", background: ACCENT_GRADIENT, color: "#fff", fontSize: "1rem", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.45rem", fontFamily: "inherit" }}>
                <Check size={20} /> Hecho
              </button>
            )}
            <button onClick={() => advance(false)} aria-label="Saltar"
              style={{ flex: 1, padding: "0.9rem 0", borderRadius: "1rem", border: `1px solid ${BORDER}`, background: CARD_BG, color: TEXT, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.3rem", fontWeight: 700, fontFamily: "inherit" }}>
              <SkipForward size={20} /> Saltar
            </button>
          </div>
          {index + 1 < segments.length && (
            <p style={{ margin: 0, textAlign: "center", color: TEXT_MUTED, fontSize: "0.85rem" }}>
              Siguiente: {segments[index + 1].label ?? segments[index + 1].stepName}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// ── Entrenamiento del día ───────────────────────────────────────────────────
export function StrengthDay({ slug = "bilbo-4-dias" }: { slug?: string }) {
  const { user, state, error, date, reload } = useRoutineState(slug);
  const searchParams = useSearchParams();
  const [playerOpen, setPlayerOpen] = useState(false);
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
      {playerOpen && dayState && (
        <WarmupPlayer
          steps={dayState.warmup}
          onStepDone={(key) => { void act(key, "warmup-done"); }}
          onClose={() => setPlayerOpen(false)}
        />
      )}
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
          <button onClick={() => setPlayerOpen(true)}
            style={{ width: "100%", marginBottom: "0.8rem", padding: "0.85rem 0", borderRadius: "1rem", border: "none", background: ACCENT_GRADIENT, color: "#fff", fontSize: "0.98rem", fontWeight: 800, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", fontFamily: "inherit" }}>
            <Play size={19} /> Hacer calentamiento guiado
          </button>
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
