import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Star,
  ThumbsUp,
  Image as ImageIcon,
  Trash2,
  CheckCircle2,
  Clock,
  Heart,
  Plus,
  Camera,
  Coins,
  Bookmark,
  Sparkles,
  Check,
  ChevronDown,
} from 'lucide-react';
import { Figure, CollectionStatus, NavHistoryEntry } from '../types';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';

function getDynamicBackLabel(previousEntry?: NavHistoryEntry | null): string {
  if (!previousEntry) return 'Volver';
  switch (previousEntry.view) {
    case 'home':
      return 'Volver al Inicio';
    case 'databases-hub':
      return 'Volver a Databases';
    case 'catalog':
      return 'Volver al Catálogo';
    case 'calendar':
      return 'Volver al Calendario';
    case 'marketplace':
      return 'Volver al Marketplace';
    case 'pictures':
      return 'Volver a Pictures';
    case 'profile':
    case 'inventory':
      return 'Volver al Perfil';
    case 'admin':
      return 'Volver al Panel Admin';
    case 'figure-detail': {
      const shortName =
        previousEntry.label.length > 26
          ? previousEntry.label.slice(0, 25).trimEnd() + '…'
          : previousEntry.label;
      return `Volver a ${shortName}`;
    }
    default:
      return 'Volver';
  }
}

interface FigureDetailViewProps {
  figureId: string;
  previousEntry?: NavHistoryEntry | null;
  onBack: () => void;
  onSelectRelatedFigure: (id: string) => void;
  onOpenLightbox?: (url: string, title?: string, subtitle?: string) => void;
  onOpenUserProfile?: (userId: string) => void;
}

export const FigureDetailView: React.FC<FigureDetailViewProps> = ({
  figureId,
  previousEntry = null,
  onBack,
  onSelectRelatedFigure,
  onOpenLightbox,
  onOpenUserProfile,
}) => {
  const {
    figures,
    reviews,
    userPhotos,
    getFigureStatus,
    setFigureStatus,
    getCustomListsForFigure,
    toggleCustomListForFigure,
    createCustomList,
    addReview,
    deleteReview,
    toggleHelpfulReview,
    addUserPhoto,
    deleteUserPhoto,
    toggleLikePhoto,
  } = useCollection();

  const { user } = useAuth();

  const figure = figures.find((f) => f.id === figureId);
  const currentStatus = getFigureStatus(figureId);

  // Gallery main photo selection
  const [activePhoto, setActivePhoto] = useState<string>(
    figure ? figure.image : ''
  );

  // Sync gallery and transient UI state when switching between related figures
  useEffect(() => {
    setActivePhoto(figure ? figure.image : '');
    setShowCustomListsMenu(false);
    setShowUploadModal(false);
  }, [figureId, figure?.image]);

  const backLabel = getDynamicBackLabel(previousEntry);

  // Review form states
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [showReviewSuccess, setShowReviewSuccess] = useState<boolean>(false);

  // Upload user photo modal states (local file upload)
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [uploadedPhotoBase64, setUploadedPhotoBase64] = useState<string>(
    ''
  );
  const [photoCaptionInput, setPhotoCaptionInput] = useState<string>('');

  // Custom lists dropdown states (RF-23)
  const [showCustomListsMenu, setShowCustomListsMenu] = useState<boolean>(false);
  const [newListNameInput, setNewListNameInput] = useState<string>('');

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setUploadedPhotoBase64(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Early return if figure not found
  if (!figure) {
    return (
      <div className="space-y-4 max-w-4xl mx-auto py-12 text-center text-slate-500">
        <p>Artículo no encontrado en el catálogo de CollectorHub.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-[#73985B] hover:bg-[#5F804A] text-white rounded-lg font-semibold text-xs cursor-pointer"
        >
          {backLabel}
        </button>
      </div>
    );
  }

  // Filter and sort reviews and photos for this figure
  const figureReviews = reviews
    .filter((r) => r.figureId === figure.id)
    .sort((a, b) => b.helpfulVotes - a.helpfulVotes);

  const figurePhotos = userPhotos.filter((p) => p.figureId === figure.id);

  const relatedFigures = figures
    .filter(
      (f) =>
        f.id !== figure.id &&
        (f.franchise === figure.franchise || f.character === figure.character)
    )
    .slice(0, 4);

  // Handle Review submission
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    addReview(figure.id, reviewRating, reviewComment.trim());
    setReviewComment('');
    setShowReviewSuccess(true);
    setTimeout(() => setShowReviewSuccess(false), 3000);
  };

  // Handle User Photo upload (RF-37)
  const handleUploadPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedPhotoBase64) return;
    addUserPhoto(
      figure.id,
      figure.name,
      uploadedPhotoBase64,
      photoCaptionInput.trim() || 'Fotografía de mi colección.'
    );
    setUploadedPhotoBase64('');
    setPhotoCaptionInput('');
    setShowUploadModal(false);
  };

  return (
    <div className="space-y-5 max-w-7xl mx-auto pb-12 w-full min-w-0">
      {/* Barra Superior con botón Volver dinámico */}
      <div className="flex items-center justify-between gap-2.5 pb-3 border-b border-slate-200 flex-wrap min-w-0">
        <button
          onClick={onBack}
          className="min-h-[40px] flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-white border border-[#E5DFD5] text-xs font-semibold text-slate-700 hover:text-[#73985B] hover:border-[#73985B]/60 transition-all shadow-xs cursor-pointer max-w-full"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#73985B] flex-shrink-0" />
          <span className="truncate">{backLabel}</span>
        </button>

        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-mono min-w-0 max-w-full">
          <span className="text-slate-500 truncate max-w-[140px] sm:max-w-xs">{figure.franchise}</span>
          <span>/</span>
          <span className="text-slate-800 font-medium truncate max-w-[140px] sm:max-w-xs">{figure.character}</span>
        </div>
      </div>

      {/* DISTRIBUCIÓN EQUILIBRADA A DOS COLUMNAS (50% / 50% ESTILO BOUTIQUE JAPONESA) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* ================= COLUMNA IZQUIERDA (50% / 6 cols) ================= */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6 min-w-0">
          {/* Galería Oficial Protagonista: Imagen Vertical Alta y Miniaturas Alineadas */}
          <div className="bg-white border border-[#E5DFD5] rounded-2xl p-2 sm:p-3 space-y-2.5 shadow-xs">
            <div
              onClick={() =>
                onOpenLightbox?.(
                  activePhoto || figure.image,
                  figure.name,
                  `${figure.character} • ${figure.manufacturer} (${figure.scale})`
                )
              }
              className="h-[370px] sm:h-[540px] lg:h-[620px] w-full rounded-xl overflow-hidden bg-[#FAF6F0]/60 border border-[#E5DFD5] flex items-center justify-center p-1.5 sm:p-2 relative cursor-pointer group"
              title="Clic para ampliar imagen oficial"
            >
              <img
                src={activePhoto || figure.image}
                alt={figure.name}
                className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-xs border border-white/20 text-white font-mono text-[11px] font-bold">
                  {figure.category}
                </span>
                <span className="px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-xs border border-white/20 text-slate-200 font-mono text-[11px]">
                  {figure.scale}
                </span>
              </div>
            </div>

            {/* Carrusel inferior de miniaturas oficiales */}
            {figure.gallery && figure.gallery.length > 1 && (
              <div className="flex items-center justify-center sm:justify-start gap-2 overflow-x-auto pt-0.5 pb-1 px-0.5">
                {figure.gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActivePhoto(imgUrl)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border flex-shrink-0 bg-slate-50 transition-all cursor-pointer ${
                      (activePhoto || figure.image) === imgUrl
                        ? 'border-[#73985B] ring-2 ring-[#73985B]/30 opacity-100'
                        : 'border-slate-200 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Miniatura ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Ficha Técnica en Tabla Clave-Valor Compacta */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs min-w-0">
            <div className="border-b border-slate-100 pb-3">
              <span className="text-[10px] font-mono text-[#406D50] font-bold uppercase tracking-wider block">
                Especificaciones Oficiales
              </span>
              <h1 className="text-base sm:text-xl font-bold text-slate-900 leading-snug mt-0.5 break-words">
                {figure.name}
              </h1>
            </div>

            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <div className="divide-y divide-slate-100 text-xs min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 p-2.5 bg-slate-50/70">
                  <span className="font-mono text-slate-500">Franquicia</span>
                  <span className="sm:col-span-2 text-slate-800 font-medium break-words">{figure.franchise}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 p-2.5">
                  <span className="font-mono text-slate-500">Personaje</span>
                  <span className="sm:col-span-2 text-slate-800 font-medium break-words">{figure.character}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 p-2.5 bg-slate-50/70">
                  <span className="font-mono text-slate-500">Fabricante</span>
                  <span className="sm:col-span-2 text-slate-800 font-medium break-words">{figure.manufacturer}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 p-2.5">
                  <span className="font-mono text-slate-500">Escala</span>
                  <span className="sm:col-span-2 text-slate-800 font-medium break-words">{figure.scale}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 p-2.5 bg-slate-50/70">
                  <span className="font-mono text-slate-500">Dimensiones</span>
                  <span className="sm:col-span-2 text-slate-800 font-medium break-words">{figure.dimensions || 'H=240mm (Estándar)'}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 p-2.5">
                  <span className="font-mono text-slate-500">Fecha de Salida</span>
                  <span className="sm:col-span-2 text-slate-800 font-mono font-medium">{figure.releaseDate}</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 p-2.5 bg-slate-50/70">
                  <span className="font-mono text-slate-500">Precio en JPY</span>
                  <span className="sm:col-span-2 font-mono font-bold text-[#D97706] text-sm">
                    ¥{figure.priceJPY.toLocaleString()} <span className="text-[11px] text-slate-500 font-normal">(~${Math.round(figure.priceJPY / 150)} USD)</span>
                  </span>
                </div>

                {figure.sculptor && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 p-2.5">
                    <span className="font-mono text-slate-500">Escultor</span>
                    <span className="sm:col-span-2 text-slate-800 font-medium break-words">{figure.sculptor}</span>
                  </div>
                )}

                {figure.janBarcode && (
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-0.5 sm:gap-2 p-2.5 bg-slate-50/70">
                    <span className="font-mono text-slate-500">Código JAN</span>
                    <span className="sm:col-span-2 font-mono text-slate-700 break-all">{figure.janBarcode}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sección Inferior de Reseñas de la Comunidad */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                <h3 className="text-sm font-bold text-slate-900">
                  Reseñas de la Comunidad ({figureReviews.length})
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-[#D97706] bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                Promedio: {figure.rating} / 5.0
              </span>
            </div>

            {/* Formulario de reseña */}
            {user ? (
              <form onSubmit={handleSubmitReview} className="space-y-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-800">
                    Tu opinión de coleccionista (+100 PTS):
                  </span>
                  {/* Selector de estrellas */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="p-0.5 focus:outline-none"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            star <= reviewRating
                              ? 'fill-amber-500 text-amber-500'
                              : 'text-slate-300'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows={2}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Comenta sobre la escultura, acabado de pintura o estabilidad..."
                  className="w-full p-2.5 rounded bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#406D50]"
                  required
                />

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-500">
                    Por <strong className="text-slate-700">{user.displayName}</strong>
                  </span>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded bg-[#406D50] hover:bg-[#345941] text-white font-semibold text-xs transition-colors shadow-xs"
                  >
                    Publicar
                  </button>
                </div>

                {showReviewSuccess && (
                  <p className="text-xs text-emerald-600 font-mono mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Reseña publicada (+100 puntos añadidos).
                  </p>
                )}
              </form>
            ) : (
              <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded border border-slate-200">
                Inicia sesión para publicar tu reseña de este artículo.
              </p>
            )}

            {/* Lista de reseñas con botón "Marcar como útil" */}
            <div className="space-y-3">
              {figureReviews.length === 0 ? (
                <p className="text-xs text-slate-400 py-3 text-center">
                  Aún no hay reseñas registradas para esta figura.
                </p>
              ) : (
                figureReviews.map((rev) => {
                  const hasUpvoted = user && rev.helpfulUserIds?.includes(user.uid);
                  const isAuthor = user?.uid === rev.userId;

                  return (
                    <div
                      key={rev.id}
                      className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          onClick={() => onOpenUserProfile && onOpenUserProfile(rev.userId)}
                          className="flex items-center gap-2 cursor-pointer group hover:text-[#406D50] transition-colors"
                          title="Ver perfil del coleccionista"
                        >
                          <img
                            src={rev.userAvatar}
                            alt={rev.userName}
                            className="w-6 h-6 rounded-full object-cover border border-slate-200 group-hover:border-[#406D50] transition-colors"
                          />
                          <span className="font-semibold text-slate-800 group-hover:text-[#406D50] transition-colors">{rev.userName}</span>
                          <span className="text-[10px] text-slate-400 font-mono">{rev.createdAt}</span>
                        </div>

                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${
                                s <= rev.rating
                                  ? 'fill-amber-500 text-amber-500'
                                  : 'text-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-slate-700 leading-relaxed text-xs break-words">{rev.comment}</p>

                      <div className="flex items-center justify-between pt-1.5 border-t border-slate-200">
                        {/* Botón Marcar como útil */}
                        <button
                          onClick={() => toggleHelpfulReview(rev.id)}
                          className={`flex items-center gap-1.5 text-xs font-mono px-2 py-0.5 rounded transition-colors ${
                            hasUpvoted
                              ? 'bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/30 font-semibold'
                              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200'
                          }`}
                          title="Marcar como útil para posicionarla más alto"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Marcar como útil ({rev.helpfulVotes})</span>
                        </button>

                        {(isAuthor || user?.role === 'admin') && (
                          <button
                            onClick={() => deleteReview(rev.id)}
                            className="text-slate-400 hover:text-red-500 p-1 rounded"
                            title="Eliminar reseña"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* ================= COLUMNA DERECHA (50% / 6 cols) ================= */}
        <div className="lg:col-span-6 space-y-5 sm:space-y-6 min-w-0">
          {/* Panel de Estado de Colección (Owned, Ordered, Wished) */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs">
            <span className="text-xs font-mono text-[#406D50] font-bold uppercase tracking-wider block">
              Mi Estado de Colección
            </span>

            {/* Botones directos con conexión inmediata a CollectionContext */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() =>
                  setFigureStatus(figure.id, currentStatus === 'owned' ? null : 'owned')
                }
                className={`py-2.5 px-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  currentStatus === 'owned'
                    ? 'bg-[#406D50] text-white shadow-xs'
                    : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-[#EAF3ED]/40 hover:text-[#2D5A3E]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Owned</span>
              </button>

              <button
                onClick={() =>
                  setFigureStatus(figure.id, currentStatus === 'ordered' ? null : 'ordered')
                }
                className={`py-2.5 px-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  currentStatus === 'ordered'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-sky-50 hover:text-sky-700'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>Ordered</span>
              </button>

              <button
                onClick={() =>
                  setFigureStatus(figure.id, currentStatus === 'wished' ? null : 'wished')
                }
                className={`py-2.5 px-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  currentStatus === 'wished'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-50 border border-slate-200 text-slate-700 hover:bg-amber-50 hover:text-amber-700'
                }`}
              >
                <Heart className="w-4 h-4" />
                <span>Wished</span>
              </button>
            </div>

            {/* Listas personalizadas interactivas (RF-23) */}
            {user && (
              <div className="pt-2 border-t border-slate-100 space-y-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowCustomListsMenu(!showCustomListsMenu)}
                    className="w-full flex items-center justify-between py-2 px-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-[#406D50]/50 text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Bookmark className="w-3.5 h-3.5 text-[#406D50]" />
                      <span>Añadir a listas personalizadas</span>
                      {(figure ? getCustomListsForFigure(figure.id) : []).length > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-[#EAF3ED] text-[#2D5A3E] font-mono text-[10px] font-bold">
                          {(figure ? getCustomListsForFigure(figure.id) : []).length}
                        </span>
                      )}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                        showCustomListsMenu ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown interactivo con checkboxes y creación rápida */}
                  {showCustomListsMenu && (
                    <div className="mt-2 p-3 rounded-xl bg-white border border-slate-200 shadow-xl space-y-3 z-30">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <span className="text-[11px] font-bold text-slate-800 font-mono">
                          Tus Listas ({user.customLists.length})
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Marcar para incluir
                        </span>
                      </div>

                      {/* Lista de checkboxes */}
                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {user.customLists.map((listName) => {
                          const isChecked = (figure ? getCustomListsForFigure(figure.id) : []).includes(listName);
                          return (
                            <button
                              key={listName}
                              type="button"
                              onClick={() => toggleCustomListForFigure(figure.id, listName)}
                              className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg border text-xs text-left transition-colors cursor-pointer ${
                                isChecked
                                  ? 'bg-[#EAF3ED] border-[#406D50]/40 text-[#2D5A3E]'
                                  : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  readOnly
                                  className="rounded border-slate-300 text-[#406D50] focus:ring-0 w-3.5 h-3.5 bg-white pointer-events-none"
                                />
                                <span className="truncate font-medium">{listName}</span>
                              </div>
                              {isChecked && <Check className="w-3.5 h-3.5 text-[#406D50] flex-shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Creación rápida de nueva lista con input y '+' */}
                      <div className="pt-2 border-t border-slate-100">
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            if (!newListNameInput.trim()) return;
                            const created = newListNameInput.trim();
                            createCustomList(created);
                            toggleCustomListForFigure(figure.id, created);
                            setNewListNameInput('');
                          }}
                          className="flex items-center gap-1.5"
                        >
                          <input
                            type="text"
                            value={newListNameInput}
                            onChange={(e) => setNewListNameInput(e.target.value)}
                            placeholder="Nueva lista (ej. Favoritos)..."
                            className="flex-1 py-1.5 px-2.5 rounded bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#406D50]"
                          />
                          <button
                            type="submit"
                            disabled={!newListNameInput.trim()}
                            className="p-1.5 px-2.5 rounded bg-[#406D50] hover:bg-[#345941] disabled:opacity-40 text-white text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
                            title="Crear y asignar lista"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      </div>
                    </div>
                  )}
                </div>

                {/* Chips de listas asignadas activas */}
                {(figure ? getCustomListsForFigure(figure.id) : []).length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {(figure ? getCustomListsForFigure(figure.id) : []).map((listName) => (
                      <span
                        key={listName}
                        onClick={() => toggleCustomListForFigure(figure.id, listName)}
                        className="px-2 py-0.5 rounded-full bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/20 text-[10px] font-mono flex items-center gap-1 cursor-pointer hover:bg-emerald-100"
                        title="Clic para remover de esta lista"
                      >
                        <Bookmark className="w-2.5 h-2.5 text-[#406D50]" />
                        {listName}
                        <span className="text-[#406D50]/60 hover:text-[#406D50] ml-0.5">×</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Módulo "Fotos de la Comunidad (Experiencia Real)" */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#406D50]" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-900">
                  Fotos de la Comunidad
                </h3>
              </div>

              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#406D50] hover:bg-[#345941] text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>Subir mi foto</span>
              </button>
            </div>

            {/* Modal para subir foto de experiencia (Carga local / archivo) */}
            {showUploadModal && (
              <form onSubmit={handleUploadPhoto} className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <span className="font-semibold text-slate-800 block">
                  Compartir fotografía real de tu figura (+100 PTS)
                </span>

                <label className="flex flex-col items-center justify-center p-3 border border-dashed border-slate-300 hover:border-[#406D50] rounded-lg bg-white cursor-pointer transition-colors">
                  <ImageIcon className="w-5 h-5 text-slate-400 mb-1" />
                  <span className="text-xs text-slate-700 font-medium">Subir imagen</span>
                  <span className="text-[10px] text-slate-400 font-mono">Formatos admitidos: PNG, JPG, WEBP</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileChange}
                    className="hidden"
                  />
                </label>

                {uploadedPhotoBase64 && (
                  <div className="relative w-20 h-20 rounded-md overflow-hidden bg-slate-100 border border-[#406D50] mx-auto">
                    <img src={uploadedPhotoBase64} alt="Previsualización" className="w-full h-full object-cover" />
                  </div>
                )}

                <input
                  type="text"
                  placeholder="Comentario sobre iluminación o vitrina..."
                  value={photoCaptionInput}
                  onChange={(e) => setPhotoCaptionInput(e.target.value)}
                  className="w-full p-2 rounded bg-white border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#406D50]"
                />

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUploadModal(false);
                      setUploadedPhotoBase64('');
                    }}
                    className="px-2.5 py-1 rounded text-slate-500 hover:text-slate-800"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={!uploadedPhotoBase64}
                    className="px-3.5 py-1 rounded bg-[#406D50] hover:bg-[#345941] text-white font-semibold disabled:opacity-50 transition-colors"
                  >
                    Publicar Foto
                  </button>
                </div>
              </form>
            )}

            {/* Cuadrícula de fotos reales subidas por otros usuarios */}
            {figurePhotos.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">
                Aún no hay fotos de usuarios subidas para este artículo.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {figurePhotos.map((photo) => {
                  const isOwner = user && (photo.userId === user.uid || user.role === 'admin');

                  return (
                    <div
                      key={photo.id}
                      onClick={() =>
                        onOpenLightbox?.(
                          photo.photoUrl,
                          figure.name,
                          `Foto por ${photo.userName} • ${photo.caption}`
                        )
                      }
                      className="group relative aspect-square rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shadow-xs cursor-pointer"
                    >
                      <img
                        src={photo.photoUrl}
                        alt={photo.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />

                      {/* Botón discreto Trash2 solo visible si pertenece al usuario logueado (RF-37) */}
                      {isOwner && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteUserPhoto(photo.id);
                          }}
                          className="absolute top-1.5 right-1.5 z-30 p-1.5 rounded-md bg-black/80 hover:bg-red-600 text-white transition-colors shadow-xs"
                          title="Eliminar mi fotografía de la comunidad"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 flex flex-col justify-end text-left text-[10px] text-white pointer-events-none">
                        <p className="line-clamp-2 leading-tight">
                          {photo.caption}
                        </p>
                        <div className="flex items-center justify-between mt-1 text-[9px] font-mono text-slate-300 pointer-events-auto">
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenUserProfile && onOpenUserProfile(photo.userId);
                            }}
                            className="truncate cursor-pointer hover:text-emerald-300 hover:underline transition-colors"
                            title="Ver perfil del coleccionista"
                          >
                            @{photo.userName}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLikePhoto(photo.id);
                            }}
                            className="flex items-center gap-0.5 text-amber-300 hover:scale-110"
                          >
                            <Heart className="w-2.5 h-2.5 fill-amber-400" />
                            <span>{photo.likes}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Carrusel o lista compacta de Figuras Relacionadas */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3.5 shadow-xs">
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 flex items-center gap-1.5 border-b border-slate-100 pb-2.5">
              <Sparkles className="w-4 h-4 text-[#406D50]" />
              <span>Figuras Relacionadas ({figure.franchise})</span>
            </h3>

            {relatedFigures.length === 0 ? (
              <p className="text-xs text-slate-400 py-2">
                No hay otras figuras registradas de esta franquicia aún.
              </p>
            ) : (
              <div className="space-y-2">
                {relatedFigures.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectRelatedFigure(rel.id)}
                    className="group p-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-[#406D50]/50 hover:bg-[#EAF3ED]/20 flex items-center gap-3 cursor-pointer transition-colors"
                  >
                    <img
                      src={rel.image}
                      alt={rel.name}
                      className="w-11 h-11 rounded object-cover bg-slate-100 flex-shrink-0 border border-slate-200"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-slate-800 truncate group-hover:text-[#406D50]">
                        {rel.character}
                      </h4>
                      <p className="text-[10px] text-slate-500 truncate font-mono">
                        {rel.scale} • {rel.manufacturer}
                      </p>
                      <span className="text-xs font-mono font-bold text-[#D97706]">
                        ¥{rel.priceJPY.toLocaleString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};