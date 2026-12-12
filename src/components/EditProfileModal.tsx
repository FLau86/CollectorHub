import React, { useState } from 'react';
import {
  X,
  Coins,
  Sparkles,
  Lock,
  Unlock,
  Check,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Image as ImageIcon,
  Shield,
  Layers,
  Settings,
  Loader2,
} from 'lucide-react';
import { useAuth, DEFAULT_GENERIC_AVATAR } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import { compressImageFile } from '../lib/imageUtils';
import { ShowcaseConfig, ShowcaseSlot, Figure, UserPhoto } from '../types';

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
  const { figures, collectionItems, userPhotos } = useCollection();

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
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [isProcessingImage, setIsProcessingImage] = useState<'avatar' | 'cover' | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  if (!user) return null;

  const showSuccessBanner = (text: string) => {
    setErrorMsg('');
    setSuccessMsg(text);
    setTimeout(() => {
      setSuccessMsg((curr) => (curr === text ? '' : curr));
    }, 3500);
  };

  // Owned figures of user
  const ownedFigures = figures.filter((f) =>
    collectionItems.some((ci) => ci.figureId === f.id && ci.status === 'owned')
  );
  // Fallback to all figures if user hasn't marked any owned yet
  const availableFigures = ownedFigures.length > 0 ? ownedFigures : figures;
  const myPhotos = userPhotos.filter((p) => p.userId === user.uid);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg('');
    setIsProcessingImage('avatar');
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 300,
        maxHeight: 300,
        quality: 0.8,
      });
      setAvatarUrl(compressed);
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo procesar la imagen de avatar.');
    } finally {
      setIsProcessingImage(null);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorMsg('');
    setIsProcessingImage('cover');
    try {
      const compressed = await compressImageFile(file, {
        maxWidth: 800,
        maxHeight: 450,
        quality: 0.8,
      });
      setCoverUrl(compressed);
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo procesar la imagen de portada.');
    } finally {
      setIsProcessingImage(null);
    }
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedName = displayName.trim();
    if (!trimmedName) {
      setErrorMsg('El nombre de coleccionista no puede estar vacío.');
      return;
    }
    if (trimmedName.length < 2) {
      setErrorMsg('El nombre de coleccionista debe tener al menos 2 caracteres.');
      return;
    }

    setIsSaving(true);
    try {
      await updateProfileData({
        displayName: trimmedName,
        bio: bio.trim(),
        avatarUrl,
        coverUrl,
        isPublic,
      });
      setSuccessMsg('Perfil actualizado correctamente');
      setTimeout(() => {
        onClose();
      }, 900);
    } catch (err: any) {
      setErrorMsg(
        err?.message || 'No se pudieron guardar los cambios. Inténtalo nuevamente.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleUnlock = (showcaseId: string) => {
    const success = unlockShowcaseWithPoints(showcaseId);
    if (!success) {
      setErrorMsg('Puntos insuficientes para desbloquear este expositor modular.');
      setTimeout(() => setErrorMsg(''), 4000);
    } else {
      showSuccessBanner('Expositor desbloqueado y activado correctamente');
    }
  };

  // Open item picker for a slot
  const handleOpenSlotPicker = (showcaseId: string, slotIndex: number) => {
    setSelectedShowcaseId(showcaseId);
    setTargetSlotIndex(slotIndex);
    setShowItemPicker(true);
  };

  // Assign item to slot (with optional custom title like "Mi Grial")
  const handleAssignItem = (figureId: string, customTitle?: string) => {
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
      customTitle: customTitle?.trim() || undefined,
    };

    if (existingIndex >= 0) {
      currentSlots[existingIndex] = newSlot;
    } else {
      currentSlots.push(newSlot);
    }

    try {
      updateShowcaseSlots(selectedShowcaseId, currentSlots);
      setShowItemPicker(false);
      showSuccessBanner('Perfil actualizado correctamente');
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo actualizar la ranura.');
    }
  };

  // Clear item from slot
  const handleClearSlot = (showcaseId: string, slotIndex: number) => {
    const showcase = user.showcases.find((s) => s.id === showcaseId);
    if (!showcase) return;

    const currentSlots = showcase.slots.filter(
      (s) => s.slotIndex !== slotIndex
    );
    try {
      updateShowcaseSlots(showcaseId, currentSlots);
      showSuccessBanner('Ranura vaciada • Perfil actualizado correctamente');
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo vaciar la ranura.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-5 shadow-2xl my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2 min-w-0">
            <Settings className="w-5 h-5 text-[#406D50] flex-shrink-0" />
            <h3 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              Personalización de Perfil
            </h3>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {/* User points balance */}
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 border border-amber-200 text-[#D97706] font-mono text-[11px] sm:text-xs font-semibold">
              <Coins className="w-3.5 h-3.5" />
              <span>{(user?.points ?? 0).toLocaleString()} PTS</span>
            </div>

            <button
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl hover:bg-slate-100 text-slate-400 hover:text-slate-600 text-lg leading-none cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Tab buttons */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('showcases')}
            className={`min-h-[42px] flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
              activeTab === 'showcases'
                ? 'bg-[#406D50] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Vitrinas & Expositores de Perfil
          </button>
          <button
            onClick={() => setActiveTab('info')}
            className={`min-h-[42px] flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
              activeTab === 'info'
                ? 'bg-[#406D50] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-slate-100'
            }`}
          >
            <Settings className="w-3.5 h-3.5" />
            Datos de la Cuenta & Privacidad
          </button>
        </div>

        {/* TAB 1: SHOWCASES MANAGER */}
        {activeTab === 'showcases' && (
          <div className="space-y-5 max-h-[65vh] overflow-y-auto pr-1">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700">
              <p className="font-semibold text-[#406D50]">
                Adquiere y configura tus vitrinas modulares de perfil:
              </p>
              <p className="text-slate-500 text-[11px] mt-0.5">
                Usa tus puntos ganados para desbloquear nuevos expositores. Haz clic en las ranuras para elegir qué figuras o fotos de tu colección exhibir.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 rounded-xl bg-[#EEF4EB] border border-[#73985B]/30 text-[#1A3319] text-xs flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#73985B] flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <div className="space-y-4">
              {user.showcases.map((showcase) => (
                <div
                  key={showcase.id}
                  className={`p-4 rounded-xl border transition-all ${
                    showcase.unlocked
                      ? 'bg-white border-slate-200 shadow-xs'
                      : 'bg-slate-50 border-slate-200 opacity-85'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-slate-900">
                          {showcase.title}
                        </span>
                        {showcase.unlocked ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/20">
                            DESBLOQUEADO
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            {showcase.pointCost} PTS
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {showcase.description}
                      </p>
                    </div>

                    {!showcase.unlocked && (
                      <button
                        onClick={() => handleUnlock(showcase.id)}
                        disabled={user.points < showcase.pointCost}
                        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-[#406D50] hover:bg-[#345941] disabled:opacity-40 text-white font-semibold text-xs transition-colors shadow-xs self-start sm:self-center"
                      >
                        <Lock className="w-3.5 h-3.5" />
                        Desbloquear con {showcase.pointCost} Puntos
                      </button>
                    )}
                  </div>

                  {/* Showcase Slots (Only interactive if unlocked) */}
                  {showcase.unlocked && (
                    <div className="pt-4">
                      <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block mb-2">
                        Ranuras del Expositor ({showcase.maxSlots} disponibles) — Haz clic para cambiar o asignar
                      </span>

                      <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                        {Array.from({ length: showcase.maxSlots }).map((_, slotIdx) => {
                          const assigned = showcase.slots.find(
                            (s) => s.slotIndex === slotIdx
                          );
                          const fig =
                            assigned && assigned.itemType === 'figure'
                              ? figures.find((f) => f.id === assigned.itemId)
                              : null;
                          const isCustom =
                            assigned?.itemType === 'custom' && assigned.customImage;

                          const displayImg = fig ? fig.image : isCustom ? assigned.customImage : null;
                          const displayTitle = fig ? fig.character : isCustom ? (assigned.customTitle || 'Personalizada') : '';

                          return (
                            <div
                              key={slotIdx}
                              onClick={() => handleOpenSlotPicker(showcase.id, slotIdx)}
                              className="group relative aspect-square rounded-lg border border-dashed border-slate-300 hover:border-[#406D50] bg-slate-50 p-1 flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden"
                            >
                              {displayImg ? (
                                <>
                                  <img
                                    src={displayImg}
                                    alt={displayTitle}
                                    className="w-full h-full object-cover rounded"
                                  />
                                  <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center p-1 text-center">
                                    <span className="text-[10px] font-bold text-white line-clamp-1">
                                      {displayTitle}
                                    </span>
                                    <span className="text-[9px] text-slate-300 font-mono">
                                      Cambiar
                                    </span>
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleClearSlot(showcase.id, slotIdx);
                                      }}
                                      className="mt-1 p-1 rounded bg-red-600 text-white hover:bg-red-700"
                                      title="Quitar de la ranura"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </>
                              ) : (
                                <div className="text-center p-2 text-slate-400 group-hover:text-[#406D50] transition-colors">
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
          <form onSubmit={handleSaveInfo} noValidate className="space-y-4 text-xs max-h-[68vh] overflow-y-auto pr-1">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 rounded-xl bg-[#EEF4EB] border border-[#73985B]/30 text-[#1A3319] text-xs flex items-center gap-2 font-semibold">
                <CheckCircle2 className="w-4 h-4 text-[#73985B] flex-shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            {/* Instant Live Profile Header Preview */}
            <div className="rounded-xl border border-[#E5DFD5] overflow-hidden bg-white shadow-2xs">
              <div className="h-24 w-full relative overflow-hidden border-b border-[#E5DFD5] bg-gradient-to-r from-[#73985B]/20 via-[#FAF6F0] to-[#A8C39F]/30">
                {coverUrl ? (
                  <img
                    src={coverUrl}
                    alt="Vista previa de portada"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[10px] font-mono uppercase tracking-widest text-[#73985B]/60">
                      Vista previa de portada por defecto
                    </span>
                  </div>
                )}
              </div>
              <div className="px-4 pb-3.5 bg-white relative flex items-start gap-3.5">
                <img
                  src={avatarUrl || DEFAULT_GENERIC_AVATAR}
                  alt="Vista previa de avatar"
                  className="w-16 h-16 -mt-8 rounded-xl object-cover border-4 border-white shadow-sm bg-white flex-shrink-0 relative z-10"
                />
                <div className="min-w-0 pt-2.5 flex-1">
                  <p className="text-sm font-bold text-slate-900 truncate">
                    {displayName.trim() || 'Tu nombre de coleccionista'}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">
                    {bio.trim() || 'Tu biografía aparecerá aquí'}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Nombre de Coleccionista
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => {
                  setDisplayName(e.target.value);
                  if (errorMsg) setErrorMsg('');
                }}
                className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:bg-white focus:outline-none focus:border-[#73985B]"
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Biografía del Coleccionista
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 focus:bg-white focus:outline-none focus:border-[#73985B]"
              />
            </div>

            {/* Image uploads for Avatar and Cover with automatic canvas compression */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-slate-600 font-mono uppercase text-[10px] font-medium">
                  FOTO DE AVATAR
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={avatarUrl || DEFAULT_GENERIC_AVATAR}
                    alt="Avatar Preview"
                    className="w-12 h-12 rounded-lg object-cover border border-[#73985B]/40 bg-white flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <input
                      type="file"
                      accept="image/*"
                      id="avatar-file-input"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="avatar-file-input"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer font-medium text-[11px] transition-colors"
                    >
                      {isProcessingImage === 'avatar' ? (
                        <Loader2 className="w-3.5 h-3.5 text-[#73985B] animate-spin" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5 text-[#73985B]" />
                      )}
                      {isProcessingImage === 'avatar'
                        ? 'Optimizando...'
                        : avatarUrl
                        ? 'Cambiar imagen'
                        : 'Subir imagen'}
                    </label>
                    {avatarUrl && (
                      <button
                        type="button"
                        onClick={() => setAvatarUrl('')}
                        className="ml-2 text-[11px] text-rose-600 hover:underline font-medium cursor-pointer"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
                <label className="block text-slate-600 font-mono uppercase text-[10px] font-medium">
                  PORTADA DE FONDO
                </label>
                <div className="flex items-center gap-3">
                  {coverUrl ? (
                    <img
                      src={coverUrl}
                      alt="Cover Preview"
                      className="w-16 h-12 rounded-lg object-cover border border-slate-300 bg-slate-100 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-16 h-12 rounded-lg bg-gradient-to-r from-[#73985B]/20 to-[#FAF6F0] border border-dashed border-slate-300 flex items-center justify-center text-slate-400 flex-shrink-0">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <input
                      type="file"
                      accept="image/*"
                      id="cover-file-input"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="cover-file-input"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer font-medium text-[11px] transition-colors"
                    >
                      {isProcessingImage === 'cover' ? (
                        <Loader2 className="w-3.5 h-3.5 text-[#73985B] animate-spin" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5 text-[#73985B]" />
                      )}
                      {isProcessingImage === 'cover'
                        ? 'Optimizando...'
                        : coverUrl
                        ? 'Cambiar imagen'
                        : 'Subir imagen'}
                    </label>
                    {coverUrl && (
                      <button
                        type="button"
                        onClick={() => setCoverUrl('')}
                        className="ml-2 text-[11px] text-rose-600 hover:underline font-medium cursor-pointer"
                      >
                        Quitar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Privacy Setting */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-800 block">
                  Privacidad del Perfil y Colección
                </span>
                <span className="text-[11px] text-slate-500 block mt-0.5">
                  {isPublic
                    ? 'Público: Otros coleccionistas pueden ver tus vitrinas e inventario.'
                    : 'Privado: Solo tú puedes visualizar tu colección y estadísticas.'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsPublic(!isPublic)}
                className={`px-3 py-1.5 rounded-md font-mono text-xs font-bold transition-colors cursor-pointer ${
                  isPublic
                    ? 'bg-[#EEF4EB] text-[#1A3319] border border-[#73985B]/30'
                    : 'bg-amber-50 text-amber-800 border border-amber-200'
                }`}
              >
                {isPublic ? 'PÚBLICO' : 'PRIVADO'}
              </button>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-slate-500 hover:text-slate-800 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={isSaving || isProcessingImage !== null}
                className="px-5 py-2 rounded-lg bg-[#73985B] hover:bg-[#5F804A] text-white font-bold transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
              >
                {isSaving ? 'Guardando...' : 'Guardar Cambios'}
              </button>
            </div>
          </form>
        )}
      </div>

      {/* POPUP SELECTOR FOR FIGURE / CUSTOM PHOTO SLOT ASSIGNMENT (RF-40 & RF-41) */}
      {showItemPicker && (
        <SlotAssignmentModal
          slotIndex={(targetSlotIndex ?? 0)}
          availableFigures={availableFigures}
          myPhotos={myPhotos}
          onAssignFigure={(figId, slotTitle) => handleAssignItem(figId, slotTitle)}
          onAssignCustom={(customImage, customTitle, customSubtitle) => {
            if (!selectedShowcaseId || targetSlotIndex === null) return;
            const showcase = user.showcases.find((s) => s.id === selectedShowcaseId);
            if (!showcase) return;
            const currentSlots = [...showcase.slots];
            const existingIndex = currentSlots.findIndex(
              (s) => s.slotIndex === targetSlotIndex
            );
            const newSlot: ShowcaseSlot = {
              slotIndex: targetSlotIndex,
              itemType: 'custom',
              customImage,
              customTitle,
              customSubtitle,
            };
            if (existingIndex >= 0) {
              currentSlots[existingIndex] = newSlot;
            } else {
              currentSlots.push(newSlot);
            }
            try {
              updateShowcaseSlots(selectedShowcaseId, currentSlots);
              setShowItemPicker(false);
              showSuccessBanner('Perfil actualizado correctamente');
            } catch (err: any) {
              setErrorMsg(err?.message || 'No se pudo guardar la imagen en la ranura.');
            }
          }}
          onClose={() => setShowItemPicker(false)}
        />
      )}
    </div>
  );
};

interface SlotAssignmentModalProps {
  slotIndex: number;
  availableFigures: Figure[];
  myPhotos: UserPhoto[];
  onAssignFigure: (figureId: string, customTitle?: string) => void;
  onAssignCustom: (customImage: string, customTitle: string, customSubtitle?: string) => void;
  onClose: () => void;
}

const SlotAssignmentModal: React.FC<SlotAssignmentModalProps> = ({
  slotIndex,
  availableFigures,
  myPhotos,
  onAssignFigure,
  onAssignCustom,
  onClose,
}) => {
  const [pickerTab, setPickerTab] = useState<'catalog' | 'photos' | 'custom'>('catalog');
  const [customImage, setCustomImage] = useState<string>('');
  const [customTitle, setCustomTitle] = useState<string>('');
  const [customSubtitle, setCustomSubtitle] = useState<string>('');
  const [slotCustomName, setSlotCustomName] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [localError, setLocalError] = useState<string>('');

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customImage) {
      setLocalError('Por favor selecciona una imagen primero.');
      return;
    }
    onAssignCustom(
      customImage,
      customTitle.trim() || 'Coleccionable Personalizado',
      customSubtitle.trim() || undefined
    );
  };

  const filteredFigures = availableFigures.filter((f) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      f.name.toLowerCase().includes(q) ||
      f.character.toLowerCase().includes(q) ||
      f.franchise.toLowerCase().includes(q) ||
      f.manufacturer.toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 z-60 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex items-center justify-between border-b border-slate-100 pb-2">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Personalizar Ranura {slotIndex + 1}
            </h4>
            <p className="text-[11px] text-slate-500">
              Asigna una figura, foto de tu vitrina o sube una imagen con título personalizado
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600"
          >
            ✕
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-2 border-b border-slate-100 pb-2 flex-wrap">
          <button
            type="button"
            onClick={() => setPickerTab('catalog')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              pickerTab === 'catalog'
                ? 'bg-[#406D50] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-slate-100'
            }`}
          >
            Figuras del Catálogo
          </button>
          <button
            type="button"
            onClick={() => setPickerTab('photos')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              pickerTab === 'photos'
                ? 'bg-[#406D50] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-slate-100'
            }`}
          >
            Mis Fotos Comunitarias ({myPhotos.length})
          </button>
          <button
            type="button"
            onClick={() => setPickerTab('custom')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              pickerTab === 'custom'
                ? 'bg-[#406D50] text-white shadow-xs'
                : 'text-slate-600 hover:text-slate-900 bg-slate-100'
            }`}
          >
            Subir Imagen
          </button>
        </div>

        {localError && (
          <p className="text-xs text-red-700 font-mono bg-red-50 p-2 rounded border border-red-200">
            {localError}
          </p>
        )}

        {pickerTab === 'photos' && (
          <div className="space-y-3">
            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Título personalizado para la ranura (Opcional)
              </label>
              <input
                type="text"
                value={slotCustomName}
                onChange={(e) => setSlotCustomName(e.target.value)}
                placeholder="ej: Vitrina Principal / Foto Favorita..."
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] text-xs"
              />
            </div>

            {myPhotos.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-xs space-y-1">
                <p>No has subido fotos en la comunidad todavía.</p>
                <p className="text-[11px] text-slate-500">
                  Usa la pestaña "Subir Imagen" o la sección de Pictures para añadir tomas.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[40vh] overflow-y-auto pr-1">
                {myPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    onClick={() =>
                      onAssignCustom(
                        photo.photoUrl,
                        slotCustomName.trim() || photo.figureName,
                        photo.caption
                      )
                    }
                    className="group relative aspect-square rounded-lg overflow-hidden bg-slate-100 border border-slate-200 hover:border-[#406D50] cursor-pointer transition-all shadow-xs"
                    title="Clic para asignar esta foto a la ranura"
                  >
                    <img
                      src={photo.photoUrl}
                      alt={photo.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-2 flex flex-col justify-end">
                      <span className="text-[10px] font-bold text-white truncate">
                        {photo.figureName}
                      </span>
                      <span className="text-[9px] text-amber-300 font-mono truncate">
                        ❤️ {photo.likes} likes
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {pickerTab === 'catalog' && (
          <div className="space-y-3">
            {/* Optional Custom Slot Title */}
            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Título personalizado para la ranura (Opcional)
              </label>
              <input
                type="text"
                value={slotCustomName}
                onChange={(e) => setSlotCustomName(e.target.value)}
                placeholder="ej: Mi Grial / Top 1 / Setup 2026..."
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] text-xs"
              />
            </div>

            {/* Filter */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar figura por nombre o personaje..."
              className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] text-xs"
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-h-[40vh] overflow-y-auto pr-1">
              {filteredFigures.map((fig) => (
                <div
                  key={fig.id}
                  onClick={() => onAssignFigure(fig.id, slotCustomName)}
                  className="group aspect-square rounded-lg overflow-hidden bg-slate-100 border border-slate-200 hover:border-[#406D50] cursor-pointer relative transition-all"
                  title="Clic para asignar a la ranura"
                >
                  <img
                    src={fig.image}
                    alt={fig.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent p-1.5 flex flex-col justify-end">
                    <span className="text-[10px] font-semibold text-white truncate">
                      {fig.character}
                    </span>
                    <span className="text-[9px] text-amber-300 font-mono truncate">
                      {fig.scale}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {pickerTab === 'custom' && (
          <form onSubmit={handleCustomSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Imagen de la Figura o Vitrina
              </label>
              <div className="flex items-center gap-3">
                {customImage ? (
                  <img
                    src={customImage}
                    alt="Custom preview"
                    className="w-16 h-16 rounded-lg object-cover border border-[#406D50] bg-slate-100 flex-shrink-0"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-lg bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 flex-shrink-0">
                    <ImageIcon className="w-6 h-6" />
                  </div>
                )}
                <div className="flex-1">
                  <input
                    type="file"
                    accept="image/*"
                    id="custom-slot-file"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (file) {
                        try {
                          const compressed = await compressImageFile(file, {
                            maxWidth: 600,
                            maxHeight: 600,
                            quality: 0.8,
                          });
                          setCustomImage(compressed);
                          setLocalError('');
                        } catch (err: any) {
                          setLocalError(err?.message || 'No se pudo procesar la imagen.');
                        }
                      }
                    }}
                    className="hidden"
                  />
                  <label
                    htmlFor="custom-slot-file"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer font-medium text-[11px] transition-colors"
                  >
                    <ImageIcon className="w-3.5 h-3.5 text-[#406D50]" />
                    {customImage ? 'Cambiar imagen' : 'Subir imagen'}
                  </label>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Título / Nombre Personalizado
              </label>
              <input
                type="text"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                placeholder="ej: Mi Vitrina Detolf Principal / Grial Autografiado"
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Subtítulo / Fabricante o Escala (Opcional)
              </label>
              <input
                type="text"
                value={customSubtitle}
                onChange={(e) => setCustomSubtitle(e.target.value)}
                placeholder="ej: Escala 1/7 • Edición Limitada"
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] text-xs"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 rounded bg-slate-100 text-slate-600 text-xs hover:bg-slate-200"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded bg-[#406D50] text-white font-semibold text-xs hover:bg-[#345941] transition-colors"
              >
                Asignar a la Ranura
              </button>
            </div>
          </form>
        )}

        <div className="flex justify-end pt-2 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-slate-100 text-slate-600 text-xs hover:bg-slate-200"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
};