import React, { useState } from 'react';
import {
  Coins,
  Flame,
  Camera,
  MessageSquare,
  ShoppingBag,
  CheckCircle2,
  Lock,
  Unlock,
  Sparkles,
  Layers,
  ArrowRight,
  ShieldCheck,
  Award,
  AlertCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface PointsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenEditProfile?: () => void;
}

export const PointsModal: React.FC<PointsModalProps> = ({
  isOpen,
  onClose,
  onOpenEditProfile,
}) => {
  const { user, unlockShowcaseWithPoints } = useAuth();
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!isOpen || !user) return null;

  const handleUnlock = (showcaseId: string, title: string) => {
    setSuccessMessage('');
    setErrorMessage('');

    const success = unlockShowcaseWithPoints(showcaseId);
    if (success) {
      setSuccessMessage(`¡"${title}" ha sido desbloqueado con éxito para tu perfil!`);
      setTimeout(() => setSuccessMessage(''), 4000);
    } else {
      setErrorMessage('No dispones de suficientes puntos para desbloquear esta vitrina.');
      setTimeout(() => setErrorMessage(''), 4000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#121216] border border-zinc-800 rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-5 shadow-2xl my-6 relative text-zinc-100">
        {/* Cabecera del Modal */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-black shadow-lg shadow-amber-500/20">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-100 tracking-tight flex items-center gap-2">
                Puntos & Recompensas Comunitarias
              </h2>
              <p className="text-xs text-zinc-400 font-mono">
                Sistema de reputación y personalización de vitrinas (RF-38 a RF-40)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notificaciones de éxito o error */}
        {successMessage && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2 font-mono">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2 font-mono">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* 1. Saldo Actual y Estado de la Racha (RF-38) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Tarjeta de Saldo */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-zinc-900 to-[#181820] border border-amber-500/30 shadow-inner flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
                Saldo Disponible
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono text-amber-400">
                  {user.points.toLocaleString()}
                </span>
                <span className="text-xs font-mono font-bold text-amber-500/90">
                  PTS
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Coins className="w-6 h-6" />
            </div>
          </div>

          {/* Tarjeta de Racha de Días Consecutivos (RF-38) */}
          <div className="p-4 rounded-xl bg-gradient-to-br from-zinc-900 to-[#181820] border border-orange-500/30 shadow-inner flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono text-zinc-400 uppercase tracking-wider block">
                Racha de Conexión Diaria (RF-38)
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono text-orange-400">
                  {user.loginStreak || 1}
                </span>
                <span className="text-xs font-mono font-semibold text-zinc-400">
                  {user.loginStreak === 1 ? 'día consecutivo' : 'días consecutivos'}
                </span>
              </div>
              <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                Último registro: {user.lastLoginDate || 'Hoy'}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
          </div>
        </div>

        {/* 2. Tabla Explicativa de Recompensas Comunitarias (RF-39) */}
        <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
            <h3 className="text-xs font-bold text-zinc-200 uppercase tracking-tight flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              ¿Cómo Ganar Más Puntos? (RF-39)
            </h3>
            <span className="text-[10px] font-mono text-zinc-500">
              Bonificaciones automáticas
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                  <Camera className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-zinc-200 block">Subir foto real</span>
                  <span className="text-[10px] text-zinc-500">En comunidad o ficha</span>
                </div>
              </div>
              <span className="font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-xs">
                +100 PTS
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-purple-500/10 text-purple-400 flex items-center justify-center">
                  <MessageSquare className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-zinc-200 block">Redactar reseña técnica</span>
                  <span className="text-[10px] text-zinc-500">Evaluación de acabados</span>
                </div>
              </div>
              <span className="font-mono font-bold text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20 text-xs">
                +100 PTS
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-amber-500/10 text-amber-400 flex items-center justify-center">
                  <ShoppingBag className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-zinc-200 block">Concretar venta C2C</span>
                  <span className="text-[10px] text-zinc-500">En Marketplace oficial</span>
                </div>
              </div>
              <span className="font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20 text-xs">
                +150 PTS
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-zinc-800/80 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-sky-500/10 text-sky-400 flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-zinc-200 block">Registrar compra</span>
                  <span className="text-[10px] text-zinc-500">Transacción completada</span>
                </div>
              </div>
              <span className="font-mono font-bold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20 text-xs">
                +50 PTS
              </span>
            </div>
          </div>
        </div>

        {/* 3. Catálogo Interactivo de Vitrinas Canjeables (RF-40) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
            <div>
              <h3 className="text-xs font-bold text-zinc-200 uppercase tracking-tight flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-500" />
                Expositores & Vitrinas Canjeables para Perfil (RF-40)
              </h3>
              <p className="text-[11px] text-zinc-400">
                Canjea tus puntos para desbloquear nuevos módulos de exhibición interactiva.
              </p>
            </div>

            {onOpenEditProfile && (
              <button
                onClick={() => {
                  onClose();
                  onOpenEditProfile();
                }}
                className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold"
              >
                <span>Configurar en Perfil</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
            {user.showcases.map((showcase) => {
              const canAfford = user.points >= showcase.pointCost;

              return (
                <div
                  key={showcase.id}
                  className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    showcase.unlocked
                      ? 'bg-zinc-900/90 border-emerald-500/30 shadow-sm'
                      : 'bg-zinc-900/40 border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-zinc-100">
                        {showcase.title}
                      </span>
                      {showcase.unlocked ? (
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" />
                          DESBLOQUEADO
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                          {showcase.pointCost} PTS
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {showcase.description}
                    </p>
                    <span className="text-[10px] font-mono text-zinc-500 block">
                      Capacidad: {showcase.maxSlots} ranuras de exhibición
                    </span>
                  </div>

                  <div className="flex-shrink-0 self-end sm:self-center">
                    {showcase.unlocked ? (
                      <span className="text-xs font-mono text-emerald-400 font-semibold px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 inline-block">
                        Disponible en Perfil
                      </span>
                    ) : (
                      <button
                        onClick={() => handleUnlock(showcase.id, showcase.title)}
                        disabled={!canAfford}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-sm ${
                          canAfford
                            ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-amber-500/20 cursor-pointer hover:scale-105'
                            : 'bg-zinc-800 text-zinc-500 border border-zinc-700/50 cursor-not-allowed opacity-60'
                        }`}
                        title={
                          canAfford
                            ? `Canjear por ${showcase.pointCost} PTS`
                            : `Necesitas ${showcase.pointCost - user.points} PTS más`
                        }
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Desbloquear ({showcase.pointCost} PTS)</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pie del modal */}
        <div className="flex items-center justify-between pt-3 border-t border-zinc-800 text-xs">
          <span className="text-zinc-500 text-[11px] font-mono">
            CollectorHub Rewards • Persistencia sincronizada
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};

