import React, { useState } from 'react';
import {
  X,
  Coins,
  Sparkles,
  Lock,
  Unlock,
  Check,
  Plus,
  Trash2,
  Image as ImageIcon,
  Shield,
  Layers,
  Settings,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import { ShowcaseConfig, ShowcaseSlot, Figure } from '../types';

interface EditProfileModalProps {
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ onClose }) => {
  const {
    user,
    updateProfileData,
    unlockShowcaseWithPoints,
    updateShowcaseSlots,
  } = useAuth();
  const { figures, collectionItems } = useCollection();

  const [activeTab, setActiveTab] = useState<'info' | 'showcases'>('showcases');

  // Basic Info Form state
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl || '');
  const [coverUrl, setCoverUrl] = useState(user?.coverUrl || '');
  const [isPublic, setIsPublic] = useState(user?.isPublic ?? true);

  // Showcase Slot Assignment Picker state
  const [selectedShowcaseId, setSelectedShowcaseId] = useState<string | null>(null);
  const [targetSlotIndex, setTargetSlotIndex] = useState<number | null>(null);
  const [showItemPicker, setShowItemPicker] = useState<boolean>(false);

  if (!user) return null;

  // Owned figures of user
  const ownedFigures = figures.filter((f) =>
    collectionItems.some((ci) => ci.figureId === f.id && ci.status === 'owned')
  );
  // Fallback to all figures if user hasn't marked any owned yet
  const availableFigures = ownedFigures.length > 0 ? ownedFigures : figures;

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfileData({
      displayName,
      bio,
      avatarUrl,
      coverUrl,
      isPublic,
    });
    onClose();
  };

  const handleUnlock = (showcaseId: string) => {
    const success = unlockShowcaseWithPoints(showcaseId);
    if (!success) {
      alert('Puntos insuficientes para desbloquear este expositor.');
    }
  };

  // Open item picker for a slot
  const handleOpenSlotPicker = (showcaseId: string, slotIndex: number) => {
    setSelectedShowcaseId(showcaseId);
    setTargetSlotIndex(slotIndex);
    setShowItemPicker(true);
  };

  // Assign item to slot
  const handleAssignItem = (figureId: string) => {
    if (!selectedShowcaseId || targetSlotIndex === null) return;

    const showcase = user.showcases.find((s) => s.id === selectedShowcaseId);
    if (!showcase) return;

    const currentSlots = [...showcase.slots];
    const existingIndex = currentSlots.findIndex(
      (s) => s.slotIndex === targetSlotIndex
    );

    const newSlot: ShowcaseSlot = {
      slotIndex: targetSlotIndex,
      itemType: 'figure',
      itemId: figureId,
    };

    if (existingIndex >= 0) {
      currentSlots[existingIndex] = newSlot;
    } else {
      currentSlots.push(newSlot);
    }

    updateShowcaseSlots(selectedShowcaseId, currentSlots);
    setShowItemPicker(false);
  };

  // Clear item from slot
  const handleClearSlot = (showcaseId: string, slotIndex: number) => {
    const showcase = user.showcases.find((s) => s.id === showcaseId);
    if (!showcase) return;

    const currentSlots = showcase.slots.filter(
      (s) => s.slotIndex !== slotIndex
    );
    updateShowcaseSlots(showcaseId, currentSlots);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#121216] border border-zinc-800 rounded-2xl max-w-3xl w-full p-6 space-y-5 shadow-2xl my-6">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-bold text-zinc-100">
              Personalización de Perfil (Estilo Steam)
            </h3>
          </div>

          <div className="flex items-center gap-4">
            {/* User points balance */}
            <div className="flex items-center gap-1.5 px-3 py-1 rounded bg-zinc-900 border border-amber-500/30 text-amber-400 font-mono text-xs font-semibold">
              <Coins className="w-3.5 h-3.5" />
              <span>{user.points.toLocaleString()} PTS</span>
            </div>

            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-zinc-300 text-lg leading-none"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab buttons */}
        <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
          <button
            onClick={() => setActiveTab('showcases')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'showcases'
                ? 'bg-amber-500 text-black shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Vitrinas & Expositores de Perfil
          </button>
          <button
            onClick={() => setActiveTab('info')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'info'
                ? 'bg-amber-500 text-black shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Datos de la Cuenta & Privacidad
          </button>
        </div>

        {/* TAB 1: SHOWCASES MANAGER (RF-40 - STEAM STYLE) */}
        {activeTab === 'showcases' && (
          <div className="space-y-5 max-h-[65vh] overflow-y-auto pr-1">
            <div className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800 text-xs text-zinc-300">
              <p className="font-medium text-amber-400">
                Adquiere y configura tus vitrinas modulares de perfil:
              </p>
              <p className="text-zinc-400 text-[11px] mt-0.5">
                Usa tus puntos ganados para desbloquear nuevos expositores. Haz clic en las ranuras para elegir qué figuras o fotos de tu colección exhibir.
              </p>
            </div>

            <div className="space-y-4">
              {user.showcases.map((showcase) => (
                <div
                  key={showcase.id}
                  className={`p-4 rounded-xl border transition-all ${
                    showcase.unlocked
                      ? 'bg-[#18181f] border-zinc-800 shadow-md'
                      : 'bg-zinc-900/40 border-zinc-800/60 opacity-85'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-zinc-100">
                          {showcase.title}
                        </span>
                        {showcase.unlocked ? (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            DESBLOQUEADO
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            {showcase.pointCost} PTS
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 mt-0.5">
                        {showcase.description}
                      </p>
                    </div>

                    {!showcase.unlocked && (
                      <button
                        onClick={() => handleUnlock(showcase.id)}
                        disabled={user.points < showcase.pointCost}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-semibold text-xs transition-colors shadow-sm self-start sm:self-center"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Desbloquear con {showcase.pointCost} Puntos
                      </button>
                    )}
                  </div>

                  {/* Showcase Slots (Only interactive if unlocked) */}
                  {showcase.unlocked && (
                    <div className="pt-4">
                      <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-wider block mb-2">
                        Ranuras del Expositor ({showcase.maxSlots} disponibles) — Haz clic para cambiar o asignar
                      </span>

                      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
                        {Array.from({ length: showcase.maxSlots }).map((_, slotIdx) => {
                          const assigned = showcase.slots.find(
                            (s) => s.slotIndex === slotIdx
                          );
                          const fig = assigned
                            ? figures.find((f) => f.id === assigned.itemId)
                            : null;

                          return (
                            <div
                              key={slotIdx}
                              onClick={() => handleOpenSlotPicker(showcase.id, slotIdx)}
                              className="group relative aspect-square rounded-lg border border-dashed border-zinc-700 hover:border-amber-500/80 bg-zinc-900/60 p-1 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden"
                            >
                              {fig ? (
                                <>
                                  <img
                                    src={fig.image}
                                    alt={fig.name}
                                    className="w-full h-full object-cover rounded"
                                  />
                                  <div className="absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-1 text-center">
                                    <span className="text-[10px] font-bold text-amber-400 line-clamp-1">
                                      {fig.character}
                                    </span>
                                    <span className="text-[9px] text-zinc-300 font-mono">
                                      Cambiar
                                    </span>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleClearSlot(showcase.id, slotIdx);
                                      }}
                                      className="mt-1 p-1 rounded bg-red-500/30 text-red-300 hover:bg-red-500 hover:text-white"
                                      title="Quitar de la ranura"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <div className="text-center p-2 text-zinc-500 group-hover:text-amber-400 transition-colors">
                                  <Plus className="w-5 h-5 mx-auto mb-1" />
                                  <span className="text-[10px] font-mono block">
                                    Ranura {slotIdx + 1}
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: BASIC INFO & PRIVACY */}
        {activeTab === 'info' && (
          <form onSubmit={handleSaveInfo} className="space-y-4 text-xs">
            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Nombre de Coleccionista
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full p-2.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Biografía del Coleccionista
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-2.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                  URL de Avatar
                </label>
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  className="w-full p-2.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500 font-mono text-[11px]"
                />
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                  URL de Portada de Fondo
                </label>
                <input
                  type="url"
                  value={coverUrl}
                  onChange={(e) => setCoverUrl(e.target.value)}
                  className="w-full p-2.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500 font-mono text-[11px]"
                />
              </div>
            </div>

            {/* Privacy Setting (RF-7) */}
            <div className="p-3.5 rounded-lg bg-zinc-900/60 border border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-zinc-200 block">
                  Privacidad del Perfil y Colección
                </span>
                <span className="text-[11px] text-zinc-400 block mt-0.5">
                  {isPublic
                    ? 'Público: Otros coleccionistas pueden ver tus vitrinas e inventario.'
                    : 'Privado: Solo tú puedes visualizar tu colección y estadísticas.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsPublic(!isPublic)}
                className={`px-3 py-1.5 rounded-md font-mono text-xs font-bold transition-colors ${
                  isPublic
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    : 'bg-zinc-800 text-zinc-400 border border-zinc-700'
                }`}
              >
                {isPublic ? 'PÚBLICO' : 'PRIVADO'}
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded text-zinc-400 hover:text-white"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded bg-amber-500 text-black font-bold hover:bg-amber-400 transition-colors"
              >
                Guardar Cambios
              </button>
            </div>
          </form>
        )}
      </div>

      {/* POPUP SELECTOR FOR FIGURE SLOT ASSIGNMENT */}
      {showItemPicker && (
        <div className="fixed inset-0 z-60 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#121216] border border-zinc-800 rounded-xl max-w-xl w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
              <h4 className="text-sm font-bold text-zinc-100">
                Selecciona la figura para la Ranura {(targetSlotIndex ?? 0) + 1}
              </h4>
              <button
                onClick={() => setShowItemPicker(false)}
                className="text-zinc-500 hover:text-zinc-300"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-[50vh] overflow-y-auto pr-1">
              {availableFigures.map((fig) => (
                <div
                  key={fig.id}
                  onClick={() => handleAssignItem(fig.id)}
                  className="group aspect-square rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 hover:border-amber-500 cursor-pointer relative transition-all"
                >
                  <img
                    src={fig.image}
                    alt={fig.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent p-1.5 flex flex-col justify-end">
                    <span className="text-[10px] font-semibold text-zinc-100 truncate">
                      {fig.character}
                    </span>
                    <span className="text-[9px] text-amber-400 font-mono truncate">
                      {fig.scale}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end pt-2 border-t border-zinc-800">
              <button
                onClick={() => setShowItemPicker(false)}
                className="px-4 py-1.5 rounded bg-zinc-800 text-zinc-300 text-xs hover:bg-zinc-700"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
