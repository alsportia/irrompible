"use client"

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/lib/userContext";
import { Dumbbell, Settings, LogOut, Info, X, PlusCircle, Check, KeyRound, ChevronLeft, ChevronRight, NotebookPen, Zap } from "lucide-react";
import type { Program } from "@/types/index";
import LoginSelector from "./LoginSelector";

export default function ProgramSelector() {
  const { user, setUser } = useUser();
  const router = useRouter();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [allPrograms, setAllPrograms] = useState<Program[]>([]);
  const [loading, setLoading] = useState(true);
  const [infoProgram, setInfoProgram] = useState<Program | null>(null);
  const [showRequest, setShowRequest] = useState(false);
  const [requesting, setRequesting] = useState<number | null>(null);
  const [requested, setRequested] = useState<Set<number>>(new Set());
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [cpCurrent, setCpCurrent] = useState('');
  const [cpNew, setCpNew] = useState('');
  const [cpConfirm, setCpConfirm] = useState('');
  const [cpError, setCpError] = useState('');
  const [cpSuccess, setCpSuccess] = useState(false);
  const [cpSaving, setCpSaving] = useState(false);
  // Entrada unificada: primero las tres categorías; los programas funcionales
  // se abren desde su categoría. Fuerza y libre tienen sus propias rutas.
  const [view, setView] = useState<'home' | 'functional'>('home');

  useEffect(() => {
    if (!user) { setLoading(false); return; }

    Promise.all([
      fetch('/api/programs', { headers: { 'x-user-id': String(user.id) } }).then(r => r.json()),
      fetch('/api/public/programs').then(r => r.json()),
    ])
      .then(([mine, all]) => {
        setPrograms(Array.isArray(mine) ? mine : []);
        setAllPrograms(Array.isArray(all) ? all : []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const handleLogout = () => setUser(null);

  const openChangePassword = () => {
    setCpCurrent(''); setCpNew(''); setCpConfirm(''); setCpError(''); setCpSuccess(false);
    setShowChangePassword(true);
  };

  const handleChangePassword = async () => {
    if (!cpCurrent) { setCpError('Introduce tu contraseña actual'); return; }
    if (cpNew !== cpConfirm) { setCpError('Las contraseñas no coinciden'); return; }
    setCpSaving(true); setCpError('');
    const res = await fetch('/api/auth/change-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-user-id': String(user?.id ?? 0) },
      body: JSON.stringify({ currentPassword: cpCurrent, newPassword: cpNew }),
    });
    const data = await res.json();
    setCpSaving(false);
    if (!res.ok) { setCpError(data.error ?? 'Error al cambiar la contraseña'); return; }
    setCpSuccess(true);
  };

  const handleRequest = async (programId: number) => {
    if (!user || requesting) return;
    setRequesting(programId);
    try {
      const res = await fetch('/api/programs/request', {
        method: 'POST',
        headers: { 'x-user-id': String(user.id), 'Content-Type': 'application/json' },
        body: JSON.stringify({ programId }),
      });
      if (res.ok) setRequested(prev => new Set(prev).add(programId));
    } finally {
      setRequesting(null);
    }
  };

  if (!user) return <LoginSelector />;

  const assignedIds = new Set(programs.map(p => p.id));
  const unassigned = allPrograms.filter(p => !assignedIds.has(p.id) && p.slug !== 'free-log');

  return (
    <div style={{ height: '100dvh', display: 'flex', flexDirection: 'column', background: 'var(--bg-primary)', padding: '0 1.25rem' }}>
      {/* Glow */}
      <div style={{ position: 'fixed', top: '-100px', left: '-50px', width: '16rem', height: '16rem', background: 'radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 70%)', borderRadius: '50%', filter: 'blur(60px)', pointerEvents: 'none' }} />

      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: view === 'functional' ? 'flex-start' : 'center', maxWidth: '28rem', margin: '0 auto', width: '100%', position: 'relative', zIndex: 10, overflowY: 'auto', padding: view === 'functional' ? '2rem 0 2.5rem' : 0 }}>
        {/* Header */}
        {view === 'functional' ? (
          <header style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <button
              onClick={() => setView('home')}
              aria-label="Volver"
              style={{ width: '2.5rem', height: '2.5rem', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', color: 'var(--text-secondary)', cursor: 'pointer', flexShrink: 0, fontFamily: 'inherit' }}
            >
              <ChevronLeft size={20} />
            </button>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0 }}>{user?.name}</p>
              <h1 className="heading-display" style={{ fontSize: '1.45rem', margin: 0, lineHeight: 1.15 }}>
                Entrenamientos funcionales
              </h1>
            </div>
          </header>
        ) : (
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ width: '4rem', height: '4rem', borderRadius: '50%', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem', color: 'var(--accent-primary)' }}>
              <Dumbbell size={28} />
            </div>
            <h1 className="heading-display" style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>
              Hola, {user?.name}
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
              Elige cómo quieres entrenar hoy
            </p>
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          {/* Admin panel button */}
          {user?.role === 'admin' && (
            <button
              onClick={() => router.push('/admin')}
              className="btn-admin"
              style={{ width: '100%', padding: '0.875rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
            >
              <Settings size={16} />
              Panel de Administración
            </button>
          )}

          {/* Entrada unificada: tres categorías */}
          {view === 'home' ? (
            <>
              <button
                onClick={() => setView('functional')}
                className="btn-primary glow"
                style={{ width: '100%', padding: '0.875rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textAlign: 'left' }}
              >
                <Zap size={18} />
                <span style={{ flex: 1 }}>
                  Entrenamientos funcionales
                  <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 400, opacity: 0.85 }}>Los programas funcionales de irrompible</span>
                </span>
                <ChevronRight size={18} />
              </button>
              <button
                onClick={() => router.push('/fuerza')}
                className="btn-primary glow"
                style={{ width: '100%', padding: '0.875rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textAlign: 'left' }}
              >
                <Dumbbell size={18} />
                <span style={{ flex: 1 }}>
                  Fuerza e hipertrofia
                  <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 400, opacity: 0.85 }}>Rutinas Método Bilbo de 4 y 3 días</span>
                </span>
                <ChevronRight size={18} />
              </button>
              <button
                onClick={() => router.push('/libre')}
                className="btn-primary glow"
                style={{ width: '100%', padding: '0.875rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', textAlign: 'left' }}
              >
                <NotebookPen size={18} />
                <span style={{ flex: 1 }}>
                  Entrenamiento libre
                  <span style={{ display: 'block', fontSize: '0.75rem', fontWeight: 400, opacity: 0.85 }}>Registra el ejercicio que quieras, con tus progresiones</span>
                </span>
                <ChevronRight size={18} />
              </button>
            </>
          ) : (
            <>
              {loading ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.875rem' }}>Cargando programas...</p>
              ) : programs.filter(program => program.slug !== 'free-log').length === 0 ? (
                <p style={{ color: 'var(--text-secondary)', textAlign: 'center', fontSize: '0.875rem' }}>
                  No tienes programas funcionales asignados. Contacta con el administrador.
                </p>
              ) : (
                programs.filter(program => program.slug !== 'free-log').map(program => (
                  <div key={program.id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <button
                      onClick={() => router.push(`/?programId=${program.id}`)}
                      className="btn-primary glow"
                      style={{ flex: 1, padding: '0.875rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                    >
                      <Dumbbell size={18} />
                      {program.name}
                    </button>
                    {(program.description || program.image_url) && (
                      <button
                        onClick={() => setInfoProgram(program)}
                        style={{ flexShrink: 0, width: '2.75rem', height: '2.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--glass-bg)', border: '1px solid var(--glass-border)', borderRadius: 'var(--radius-md)', color: 'var(--text-secondary)', cursor: 'pointer' }}
                        aria-label={`Información sobre ${program.name}`}
                      >
                        <Info size={18} />
                      </button>
                    )}
                  </div>
                ))
              )}
            </>
          )}

          {/* Request more programs */}
          {view === 'functional' && !loading && unassigned.length > 0 && (
            <button
              onClick={() => setShowRequest(true)}
              style={{ width: '100%', padding: '0.75rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: '0.85rem', cursor: 'pointer', fontFamily: 'inherit', backdropFilter: 'blur(8px)' }}
            >
              <PlusCircle size={15} />
              Solicitar acceso a otro programa
            </button>
          )}

          {/* Change password + Logout */}
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              onClick={openChangePassword}
              title="Cambiar contraseña"
              style={{ flexShrink: 0, width: '2.75rem', height: '2.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-md)', color: 'rgba(255,255,255,0.7)', cursor: 'pointer', backdropFilter: 'blur(8px)' }}
            >
              <KeyRound size={16} />
            </button>
            <button
              onClick={handleLogout}
              style={{ flex: 1, padding: '0.875rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 'var(--radius-md)', color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', cursor: 'pointer', fontFamily: 'inherit', backdropFilter: 'blur(8px)' }}
            >
              <LogOut size={16} />
              Cerrar sesión
            </button>
          </div>
        </div>
      </div>

      {/* Change password modal */}
      {showChangePassword && (
        <div onClick={() => setShowChangePassword(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.25rem' }}>
          <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: '24rem', background: '#111', borderRadius: '1rem', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontFamily: 'var(--font-outfit)', fontWeight: 700, fontSize: '1.1rem', margin: 0 }}>Cambiar contraseña</h2>
              <button onClick={() => setShowChangePassword(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', display: 'flex' }}><X size={20} /></button>
            </div>
            {cpSuccess ? (
              <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                <Check size={40} color="#66bb6a" style={{ margin: '0 auto 0.75rem' }} />
                <p style={{ color: '#66bb6a', fontWeight: 600, margin: 0 }}>Contraseña actualizada</p>
                <button onClick={() => setShowChangePassword(false)} className="btn-primary" style={{ marginTop: '1.25rem', width: '100%', padding: '0.875rem' }}>Cerrar</button>
              </div>
            ) : (
              <>
                {[
                  { label: 'Contraseña actual', value: cpCurrent, set: setCpCurrent },
                  { label: 'Nueva contraseña', value: cpNew, set: setCpNew },
                  { label: 'Confirmar nueva contraseña', value: cpConfirm, set: setCpConfirm },
                ].map(({ label, value, set }) => (
                  <div key={label}>
                    <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.3rem' }}>{label}</label>
                    <input type="password" value={value} onChange={e => { set(e.target.value); setCpError(''); }}
                      style={{ width: '100%', padding: '0.625rem 0.75rem', background: '#1a1a1a', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-md)', color: 'var(--text-primary)', fontSize: '0.875rem', fontFamily: 'inherit', boxSizing: 'border-box' as const }} />
                  </div>
                ))}
                {cpError && <p style={{ color: 'var(--danger)', fontSize: '0.8rem', margin: 0 }}>{cpError}</p>}
                <button onClick={handleChangePassword} disabled={cpSaving} className="btn-primary"
                  style={{ width: '100%', padding: '0.875rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontWeight: 700 }}>
                  <KeyRound size={16} />{cpSaving ? 'Guardando...' : 'Cambiar contraseña'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Request program modal */}
      {showRequest && (
        <div onClick={() => setShowRequest(false)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 50, display: 'flex', alignItems: 'flex-end' }}>
          <div onClick={e => e.stopPropagation()} style={{ width: '100%', background: 'var(--bg-secondary)', borderRadius: '1.25rem 1.25rem 0 0', padding: '1.5rem 1.25rem', paddingBottom: 'max(1.5rem, env(safe-area-inset-bottom))' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
              <h2 style={{ fontFamily: 'var(--font-outfit)', fontWeight: 700, fontSize: '1.1rem', margin: 0 }}>Solicitar programa</h2>
              <button onClick={() => setShowRequest(false)} style={{ padding: '0.25rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <X size={20} />
              </button>
            </div>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
              El administrador recibirá tu solicitud y te asignará el programa si lo aprueba.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {unassigned.map(p => {
                const done = requested.has(p.id);
                return (
                  <button key={p.id} onClick={() => !done && handleRequest(p.id)} disabled={done || requesting === p.id}
                    style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.875rem 1rem', background: done ? 'rgba(102,187,106,0.08)' : 'rgba(255,255,255,0.04)', border: `1px solid ${done ? 'rgba(102,187,106,0.3)' : 'rgba(255,255,255,0.12)'}`, borderRadius: 'var(--radius-md)', cursor: done ? 'default' : 'pointer', fontFamily: 'inherit', color: 'var(--text-primary)', opacity: requesting && requesting !== p.id ? 0.5 : 1, transition: 'all 0.15s' }}>
                    <div style={{ width: '2rem', height: '2rem', borderRadius: '50%', background: done ? 'rgba(102,187,106,0.15)' : 'rgba(255,255,255,0.06)', border: `1px solid ${done ? '#66bb6a' : 'rgba(255,255,255,0.15)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {done ? <Check size={14} color="#66bb6a" /> : <Dumbbell size={14} color="var(--text-secondary)" />}
                    </div>
                    <span style={{ flex: 1, textAlign: 'left', fontSize: '0.9rem', fontWeight: 600 }}>{p.name}</span>
                    {done
                      ? <span style={{ fontSize: '0.72rem', color: '#66bb6a', fontWeight: 600 }}>Solicitado</span>
                      : requesting === p.id
                        ? <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>Enviando...</span>
                        : <PlusCircle size={16} color="var(--text-secondary)" />
                    }
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Program info modal */}
      {infoProgram && (
        <div
          onClick={() => setInfoProgram(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 50, display: 'flex', alignItems: 'flex-end' }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ width: '100%', maxHeight: '85dvh', background: 'var(--bg-secondary)', borderRadius: '1.25rem 1.25rem 0 0', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}
          >
            {/* Image */}
            {infoProgram.image_url && (
              <div style={{ height: '220px', flexShrink: 0, overflow: 'hidden', background: '#000' }}>
                <img
                  src={infoProgram.image_url}
                  alt={infoProgram.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            )}

            {/* Content */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '1rem' }}>
                <h2 style={{ fontFamily: 'var(--font-outfit)', fontWeight: 700, fontSize: '1.25rem', margin: 0, flex: 1 }}>
                  {infoProgram.name}
                </h2>
                <button
                  onClick={() => setInfoProgram(null)}
                  style={{ padding: '0.25rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', flexShrink: 0 }}
                >
                  <X size={22} />
                </button>
              </div>
              {infoProgram.description && (
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
                  {infoProgram.description}
                </p>
              )}
            </div>

            {/* CTA */}
            <div style={{ paddingTop: '1rem', paddingLeft: '1.25rem', paddingRight: '1.25rem', paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom))', borderTop: '1px solid var(--border-subtle)' }}>
              <button
                onClick={() => { setInfoProgram(null); router.push(`/?programId=${infoProgram.id}`); }}
                className="btn-primary glow"
                style={{ width: '100%', padding: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '1rem', fontWeight: 700 }}
              >
                <Dumbbell size={20} />
                Empezar {infoProgram.name}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
