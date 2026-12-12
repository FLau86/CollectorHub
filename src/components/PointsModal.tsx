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
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-5 shadow-2xl my-auto relative text-slate-800">
        {/* Cabecera del Modal */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-[#D97706] shadow-xs">
              <Coins className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Puntos & Recompensas Comunitarias
              </h2>
              <p className="text-xs text-slate-500 font-mono">
                Programa de fidelidad, reputación y vitrinas de colección
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Notificaciones de éxito o error */}
        {successMessage && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2 font-mono">
            <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}
        {errorMessage && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2 font-mono">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* 1. Saldo Actual y Estado de la Racha (RF-38) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {/* Tarjeta de Saldo */}
          <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider block">
                Saldo Disponible
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono text-[#D97706]">
                  {user.points.toLocaleString()}
                </span>
                <span className="text-xs font-mono font-bold text-amber-700">
                  PTS
                </span>
              </div>
            </div>
            <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center text-[#D97706]">
              <Coins className="w-6 h-6" />
            </div>
          </div>

          {/* Tarjeta de Racha de Días Consecutivos (RF-38) */}
          <div className="p-4 rounded-xl bg-orange-50/70 border border-orange-200 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider block">
                Racha de Conexión Diaria
              </span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-2xl sm:text-3xl font-extrabold font-mono text-orange-600">
                  {user.loginStreak || 1}
                </span>
                <span className="text-xs font-mono font-semibold text-slate-600">
                  {user.loginStreak === 1 ? 'día consecutivo' : 'días consecutivos'}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                Último registro: {user.lastLoginDate || 'Hoy'}
              </p>
            </div>
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600">
              <Flame className="w-6 h-6 animate-pulse" />
            </div>
          </div>
        </div>

        {/* 1.5 Historial Reciente de Movimientos de Puntos */}
        {user.pointHistory && user.pointHistory.length > 0 && (
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-tight">
              Últimos Movimientos de Puntos
            </h3>
            <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
              {user.pointHistory.slice(0, 6).map((mov) => (
                <div
                  key={mov.id}
                  className="flex items-center justify-between text-xs bg-white px-2.5 py-1.5 rounded-lg border border-slate-200"
                >
                  <div className="min-w-0">
                    <span className="font-medium text-slate-800 block truncate">{mov.reason}</span>
                    <span className="text-[10px] font-mono text-slate-400">{mov.date}</span>
                  </div>
                  <span
                    className={`font-mono font-bold text-xs px-2 py-0.5 rounded ${
                      mov.amount >= 0
                        ? 'text-emerald-700 bg-emerald-50 border border-emerald-200'
                        : 'text-rose-700 bg-rose-50 border border-rose-200'
                    }`}
                  >
                    {mov.amount >= 0 ? `+${mov.amount}` : mov.amount} PTS
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 2. Tabla Explicativa de Recompensas Comunitarias (RF-39) */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2">
            <h3 className="text-xs font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
              <Award className="w-4 h-4 text-[#406D50]" />
              ¿Cómo Ganar Más Puntos?
            </h3>
            <span className="text-[10px] font-mono text-slate-500">
              Bonificaciones automáticas
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-[#EAF3ED] text-[#2D5A3E] flex items-center justify-center">
                  <Camera className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">Subir foto real</span>
                  <span className="text-[10px] text-slate-400">En comunidad o ficha</span>
                </div>
              </div>
              <span className="font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200 text-xs">
                +100 PTS
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-purple-50 text-purple-700 flex items-center justify-center">
                  <MessageSquare className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">Redactar reseña técnica</span>
                  <span className="text-[10px] text-slate-400">Evaluación de acabados</span>
                </div>
              </div>
              <span className="font-mono font-bold text-purple-700 bg-purple-50 px-2 py-0.5 rounded border border-purple-200 text-xs">
                +100 PTS
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-amber-50 text-[#D97706] flex items-center justify-center">
                  <ShoppingBag className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">Concretar venta C2C</span>
                  <span className="text-[10px] text-slate-400">En Marketplace oficial</span>
                </div>
              </div>
              <span className="font-mono font-bold text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 text-xs">
                +150 PTS
              </span>
            </div>

            <div className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-md bg-sky-50 text-sky-700 flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <span className="font-semibold text-slate-800 block">Registrar compra</span>
                  <span className="text-[10px] text-slate-400">Transacción completada</span>
                </div>
              </div>
              <span className="font-mono font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200 text-xs">
                +50 PTS
              </span>
            </div>
          </div>
        </div>

        {/* 3. Catálogo Interactivo de Vitrinas Canjeables (RF-40) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-tight flex items-center gap-2">
                <Layers className="w-4 h-4 text-[#406D50]" />
                Expositores y Vitrinas Canjeables
              </h3>
              <p className="text-[11px] text-slate-500">
                Canjea tus puntos para desbloquear nuevos módulos de exhibición interactiva.
              </p>
            </div>

            {onOpenEditProfile && (
              <button
                onClick={() => {
                  onClose();
                  onOpenEditProfile();
                }}
                className="text-xs font-mono text-[#406D50] hover:text-[#345941] flex items-center gap-1 font-semibold"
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
                      ? 'bg-[#EAF3ED]/40 border-[#406D50]/30 shadow-xs'
                      : 'bg-slate-50 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-xs sm:text-sm text-slate-900">
                        {showcase.title}
                      </span>
                      {showcase.unlocked ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/20 flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-[#406D50]" />
                          DESBLOQUEADO
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          {showcase.pointCost} PTS
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {showcase.description}
                    </p>
                    <span className="text-[10px] font-mono text-slate-400 block">
                      Capacidad: {showcase.maxSlots} ranuras de exhibición
                    </span>
                  </div>

                  <div className="flex-shrink-0 self-end sm:self-center">
                    {showcase.unlocked ? (
                      <span className="text-xs font-mono text-[#2D5A3E] font-semibold px-3 py-1.5 rounded-lg bg-[#EAF3ED] border border-[#406D50]/20 inline-block">
                        Disponible en Perfil
                      </span>
                    ) : (
                      <button
                        onClick={() => handleUnlock(showcase.id, showcase.title)}
                        disabled={!canAfford}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all shadow-xs ${
                          canAfford
                            ? 'bg-[#406D50] hover:bg-[#345941] text-white cursor-pointer'
                            : 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed opacity-60'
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
        <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
          <span className="text-slate-400 text-[11px] font-mono">
            CollectorHub Rewards • Programa Oficial de Coleccionistas
          </span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium transition-colors"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};