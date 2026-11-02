import React, { useState } from 'react';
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
import { Figure, CollectionStatus } from '../types';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';

interface FigureDetailViewProps {
  figureId: string;
  onBack: () => void;
  onSelectRelatedFigure: (id: string) => void;
  onOpenLightbox?: (url: string, title?: string, subtitle?: string) => void;
  onOpenUserProfile?: (userId: string) => void;
}

export const FigureDetailView: React.FC<FigureDetailViewProps> = ({
  figureId,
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

  // Review form states
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [showReviewSuccess, setShowReviewSuccess] = useState<boolean>(false);

  // Upload user photo modal states (local file upload)
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [uploadedPhotoBase64, setUploadedPhotoBase64] = useState<string>('');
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
      <div className="space-y-4 max-w-4xl mx-auto py-12 text-center text-zinc-400">
        <p>Artículo no encontrado en el catálogo de CollectorHub.</p>
        <button
          onClick={onBack}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded font-semibold text-xs"
        >
          Volver al Catálogo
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
    <div className="space-y-5 max-w-7xl mx-auto pb-12">
      {/* Barra Superior con botón para regresar al catálogo y migas de pan */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#121216] border border-zinc-800 text-xs font-semibold text-zinc-300 hover:text-amber-400 hover:border-amber-500/50 transition-all shadow-sm"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Volver al Catálogo</span>
        </button>

        <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono">
          <span className="text-zinc-400">{figure.franchise}</span>
          <span>/</span>
          <span className="text-zinc-200 font-medium truncate max-w-xs">{figure.character}</span>
        </div>
      </div>

      {/* DISTRIBUCIÓN EQUILIBRADA A DOS COLUMNAS (60% / 40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= COLUMNA IZQUIERDA (60% / 7 cols) ================= */}
        <div className="lg:col-span-7 space-y-6">
          {/* Galería Oficial: Imagen Principal y Carrusel Inferior de Miniaturas */}
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-4 space-y-3 shadow-md">
            <div
              onClick={() =>
                onOpenLightbox?.(
                  activePhoto || figure.image,
                  figure.name,
                  `${figure.character} • ${figure.manufacturer} (${figure.scale})`
                )
              }
              className="h-80 sm:h-96 w-full rounded-lg overflow-hidden bg-zinc-950/70 border border-zinc-800/80 flex items-center justify-center p-3 relative shadow-inner cursor-pointer group"
              title="Clic para ampliar imagen oficial"
            >
              <img
                src={activePhoto || figure.image}
                alt={figure.name}
                className="w-full h-full object-contain group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                <span className="px-2 py-0.5 rounded bg-black/85 backdrop-blur-md border border-zinc-700 text-amber-400 font-mono text-[11px] font-bold">
                  {figure.category}
                </span>
                <span className="px-2 py-0.5 rounded bg-black/85 backdrop-blur-md border border-zinc-700 text-zinc-300 font-mono text-[11px]">
                  {figure.scale}
                </span>
              </div>
            </div>

            {/* Carrusel inferior de miniaturas oficiales */}
            {figure.gallery && figure.gallery.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {figure.gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePhoto(imgUrl)}
                    className={`w-14 h-14 rounded-md overflow-hidden border flex-shrink-0 bg-zinc-900 transition-all ${
                      (activePhoto || figure.image) === imgUrl
                        ? 'border-amber-500 ring-2 ring-amber-500/30'
                        : 'border-zinc-800 opacity-60 hover:opacity-100'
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
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-5 space-y-3.5 shadow-md">
            <div className="border-b border-zinc-800/80 pb-3">
              <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-wider block">
                Especificaciones Oficiales
              </span>
              <h1 className="text-lg sm:text-xl font-bold text-zinc-100 leading-snug mt-0.5">
                {figure.name}
              </h1>
            </div>

            <div className="border border-zinc-800/80 rounded-lg overflow-hidden divide-y divide-zinc-800/80 text-xs">
              <div className="grid grid-cols-3 p-2.5 bg-zinc-900/40">
                <span className="font-mono text-zinc-400">Franquicia</span>
                <span className="col-span-2 text-zinc-200 font-medium">{figure.franchise}</span>
              </div>

              <div className="grid grid-cols-3 p-2.5">
                <span className="font-mono text-zinc-400">Personaje</span>
                <span className="col-span-2 text-zinc-200 font-medium">{figure.character}</span>
              </div>

              <div className="grid grid-cols-3 p-2.5 bg-zinc-900/40">
                <span className="font-mono text-zinc-400">Fabricante</span>
                <span className="col-span-2 text-zinc-200 font-medium">{figure.manufacturer}</span>
              </div>

              <div className="grid grid-cols-3 p-2.5">
                <span className="font-mono text-zinc-400">Escala</span>
                <span className="col-span-2 text-zinc-200 font-medium">{figure.scale}</span>
              </div>

              <div className="grid grid-cols-3 p-2.5 bg-zinc-900/40">
                <span className="font-mono text-zinc-400">Dimensiones</span>
                <span className="col-span-2 text-zinc-200 font-medium">{figure.dimensions || 'H=240mm (Estándar)'}</span>
              </div>

              <div className="grid grid-cols-3 p-2.5">
                <span className="font-mono text-zinc-400">Fecha de Salida</span>
                <span className="col-span-2 text-zinc-200 font-mono font-medium">{figure.releaseDate}</span>
              </div>

              <div className="grid grid-cols-3 p-2.5 bg-zinc-900/40">
                <span className="font-mono text-zinc-400">Precio en JPY</span>
                <span className="col-span-2 font-mono font-bold text-amber-400 text-sm">
                  ¥{figure.priceJPY.toLocaleString()} <span className="text-[11px] text-zinc-400 font-normal">(~${Math.round(figure.priceJPY / 150)} USD)</span>
                </span>
              </div>

              {figure.sculptor && (
                <div className="grid grid-cols-3 p-2.5">
                  <span className="font-mono text-zinc-400">Escultor</span>
                  <span className="col-span-2 text-zinc-200 font-medium">{figure.sculptor}</span>
                </div>
              )}

              {figure.janBarcode && (
                <div className="grid grid-cols-3 p-2.5 bg-zinc-900/40">
                  <span className="font-mono text-zinc-400">Código JAN</span>
                  <span className="col-span-2 font-mono text-zinc-300">{figure.janBarcode}</span>
                </div>
              )}
            </div>
          </div>

          {/* Sección Inferior de Reseñas de la Comunidad */}
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-5 space-y-4 shadow-md">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                <h3 className="text-sm font-bold text-zinc-100">
                  Reseñas de la Comunidad ({figureReviews.length})
                </h3>
              </div>
              <span className="text-xs font-mono font-bold text-amber-400 bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                Promedio: {figure.rating} / 5.0
              </span>
            </div>

            {/* Formulario de reseña */}
            {user ? (
              <form onSubmit={handleSubmitReview} className="space-y-3 p-3.5 rounded-lg bg-zinc-900/50 border border-zinc-800 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-zinc-200">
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
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-zinc-600'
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
                  className="w-full p-2 rounded bg-[#121216] border border-zinc-800 text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                  required
                />

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400">
                    Por <strong className="text-zinc-300">{user.displayName}</strong>
                  </span>
                  <button
                    type="submit"
                    className="px-3.5 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-colors shadow-sm"
                  >
                    Publicar
                  </button>
                </div>

                {showReviewSuccess && (
                  <p className="text-xs text-emerald-400 font-mono mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Reseña publicada (+100 puntos añadidos).
                  </p>
                )}
              </form>
            ) : (
              <p className="text-xs text-zinc-400 bg-zinc-900/40 p-3 rounded border border-zinc-800">
                Inicia sesión para publicar tu reseña de este artículo.
              </p>
            )}

            {/* Lista de reseñas con botón "Marcar como útil" */}
            <div className="space-y-3">
              {figureReviews.length === 0 ? (
                <p className="text-xs text-zinc-400 py-3 text-center">
                  Aún no hay reseñas registradas para esta figura.
                </p>
              ) : (
                figureReviews.map((rev) => {
                  const hasUpvoted = user && rev.helpfulUserIds?.includes(user.uid);
                  const isAuthor = user?.uid === rev.userId;

                  return (
                    <div
                      key={rev.id}
                      className="p-3 rounded-lg bg-zinc-900/40 border border-zinc-800/80 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <div
                          onClick={() => onOpenUserProfile && onOpenUserProfile(rev.userId)}
                          className="flex items-center gap-2 cursor-pointer group hover:text-amber-400 transition-colors"
                          title="Ver perfil del coleccionista"
                        >
                          <img
                            src={rev.userAvatar}
                            alt={rev.userName}
                            className="w-6 h-6 rounded-full object-cover border border-amber-500/20 group-hover:border-amber-400 transition-colors"
                          />
                          <span className="font-semibold text-zinc-200 group-hover:text-amber-400 transition-colors">{rev.userName}</span>
                          <span className="text-[10px] text-zinc-400 font-mono">{rev.createdAt}</span>
                        </div>

                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${
                                s <= rev.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-zinc-700'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <p className="text-zinc-300 leading-relaxed text-xs">{rev.comment}</p>

                      <div className="flex items-center justify-between pt-1.5 border-t border-zinc-800/60">
                        {/* Botón Marcar como útil */}
                        <button
                          onClick={() => toggleHelpfulReview(rev.id)}
                          className={`flex items-center gap-1.5 text-xs font-mono px-2 py-0.5 rounded transition-colors ${
                            hasUpvoted
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                          }`}
                          title="Marcar como útil para posicionarla más alto"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Marcar como útil ({rev.helpfulVotes})</span>
                        </button>

                        {(isAuthor || user?.role === 'admin') && (
                          <button
                            onClick={() => deleteReview(rev.id)}
                            className="text-zinc-500 hover:text-red-400 p-1 rounded"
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

        {/* ================= COLUMNA DERECHA (40% / 5 cols) ================= */}
        <div className="lg:col-span-5 space-y-6">
          {/* Panel de Estado de Colección (Owned, Ordered, Wished) */}
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-5 space-y-3.5 shadow-md">
            <span className="text-xs font-mono text-amber-500 font-bold uppercase tracking-wider block">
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
                    ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20 ring-2 ring-emerald-400'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-emerald-950/40 hover:text-emerald-300'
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
                    ? 'bg-sky-500 text-black shadow-md shadow-sky-500/20 ring-2 ring-sky-400'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-sky-950/40 hover:text-sky-300'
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
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20 ring-2 ring-amber-400'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-amber-950/40 hover:text-amber-300'
                }`}
              >
                <Heart className="w-4 h-4" />
                <span>Wished</span>
              </button>
            </div>

            {/* Listas personalizadas interactivas (RF-23) */}
            {user && (
              <div className="pt-2 border-t border-zinc-800/80 space-y-2">
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowCustomListsMenu(!showCustomListsMenu)}
                    className="w-full flex items-center justify-between py-2 px-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-amber-500/50 text-xs font-semibold text-zinc-200 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Bookmark className="w-3.5 h-3.5 text-amber-500" />
                      <span>Añadir a listas personalizadas</span>
                      {(figure ? getCustomListsForFigure(figure.id) : []).length > 0 && (
                        <span className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold">
                          {(figure ? getCustomListsForFigure(figure.id) : []).length}
                        </span>
                      )}
                    </span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${
                        showCustomListsMenu ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Dropdown interactivo con checkboxes y creación rápida */}
                  {showCustomListsMenu && (
                    <div className="mt-2 p-3 rounded-xl bg-[#16161c] border border-zinc-700/80 shadow-2xl space-y-3 z-30">
                      <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                        <span className="text-[11px] font-bold text-zinc-300 font-mono">
                          Tus Listas ({user.customLists.length})
                        </span>
                        <span className="text-[10px] text-zinc-500 font-mono">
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
                                  ? 'bg-amber-500/10 border-amber-500/50 text-amber-300'
                                  : 'bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                              }`}
                            >
                              <div className="flex items-center gap-2 min-w-0">
                                <input
                                  type="checkbox"
                                  checked={isChecked}
                                  readOnly
                                  className="rounded border-zinc-700 text-amber-500 focus:ring-0 w-3.5 h-3.5 bg-zinc-900 pointer-events-none"
                                />
                                <span className="truncate font-medium">{listName}</span>
                              </div>
                              {isChecked && <Check className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />}
                            </button>
                          );
                        })}
                      </div>

                      {/* Creación rápida de nueva lista con input y '+' */}
                      <div className="pt-2 border-t border-zinc-800">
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
                            className="flex-1 py-1.5 px-2.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                          />
                          <button
                            type="submit"
                            disabled={!newListNameInput.trim()}
                            className="p-1.5 px-2.5 rounded bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black text-xs font-bold transition-colors flex items-center gap-1 cursor-pointer"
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
                        className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[10px] font-mono flex items-center gap-1 cursor-pointer hover:bg-amber-500/20"
                        title="Clic para remover de esta lista"
                      >
                        <Bookmark className="w-2.5 h-2.5 text-amber-400" />
                        {listName}
                        <span className="text-amber-400/60 hover:text-amber-300 ml-0.5">×</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Módulo "Fotos de la Comunidad (Experiencia Real)" */}
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-5 space-y-3.5 shadow-md">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-400" />
                <h3 className="text-xs sm:text-sm font-bold text-zinc-100">
                  Fotos de la Comunidad (Experiencia Real)
                </h3>
              </div>

              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-3 h-3" />
                <span>Subir mi foto</span>
              </button>
            </div>

            {/* Modal para subir foto de experiencia (Carga local / archivo) */}
            {showUploadModal && (
              <form onSubmit={handleUploadPhoto} className="p-3.5 rounded-lg bg-zinc-900 border border-amber-500/40 space-y-3 text-xs">
                <span className="font-semibold text-zinc-200 block">
                  Compartir fotografía real de tu figura (+100 PTS)
                </span>

                <label className="flex flex-col items-center justify-center p-3 border border-dashed border-zinc-700 hover:border-amber-500 rounded-lg bg-[#121216] cursor-pointer transition-colors">
                  <ImageIcon className="w-5 h-5 text-zinc-500 mb-1" />
                  <span className="text-xs text-zinc-300 font-medium">Seleccionar archivo de imagen</span>
                  <span className="text-[10px] text-zinc-500 font-mono">PNG, JPG, WEBP (Base64)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoFileChange}
                    className="hidden"
                  />
                </label>

                {uploadedPhotoBase64 && (
                  <div className="relative w-20 h-20 rounded-md overflow-hidden bg-zinc-950 border border-amber-500/50 mx-auto">
                    <img src={uploadedPhotoBase64} alt="Previsualización" className="w-full h-full object-cover" />
                  </div>
                )}

                <input
                  type="text"
                  placeholder="Comentario sobre iluminación o vitrina..."
                  value={photoCaptionInput}
                  onChange={(e) => setPhotoCaptionInput(e.target.value)}
                  className="w-full p-2 rounded bg-[#121216] border border-zinc-700 text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                />

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setShowUploadModal(false);
                      setUploadedPhotoBase64('');
                    }}
                    className="px-2.5 py-1 rounded text-zinc-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={!uploadedPhotoBase64}
                    className="px-3.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-black font-semibold disabled:opacity-50 transition-colors"
                  >
                    Publicar Foto
                  </button>
                </div>
              </form>
            )}

            {/* Cuadrícula de fotos reales subidas por otros usuarios */}
            {figurePhotos.length === 0 ? (
              <p className="text-xs text-zinc-400 py-3 text-center">
                Aún no hay fotos de usuarios subidas para este artículo.
              </p>
            ) : (
              <div className="grid grid-cols-3 gap-2">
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
                      className="group relative aspect-square rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 shadow-sm cursor-pointer"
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
                          className="absolute top-1.5 right-1.5 z-30 p-1.5 rounded-md bg-black/85 hover:bg-red-600 text-zinc-300 hover:text-white transition-colors shadow-md border border-zinc-700"
                          title="Eliminar mi fotografía de la comunidad"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 flex flex-col justify-end text-left text-[10px] text-zinc-200 pointer-events-none">
                        <p className="line-clamp-2 leading-tight">
                          {photo.caption}
                        </p>
                        <div className="flex items-center justify-between mt-1 text-[9px] font-mono text-zinc-400 pointer-events-auto">
                          <span
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenUserProfile && onOpenUserProfile(photo.userId);
                            }}
                            className="truncate cursor-pointer hover:text-amber-400 hover:underline transition-colors"
                            title="Ver perfil del coleccionista"
                          >
                            @{photo.userName}
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleLikePhoto(photo.id);
                            }}
                            className="flex items-center gap-0.5 text-amber-400 hover:scale-110"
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
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-5 space-y-3.5 shadow-md">
            <h3 className="text-xs sm:text-sm font-bold text-zinc-100 flex items-center gap-1.5 border-b border-zinc-800/80 pb-2.5">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Figuras Relacionadas ({figure.franchise})</span>
            </h3>

            {relatedFigures.length === 0 ? (
              <p className="text-xs text-zinc-400 py-2">
                No hay otras figuras registradas de esta franquicia aún.
              </p>
            ) : (
              <div className="space-y-2">
                {relatedFigures.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectRelatedFigure(rel.id)}
                    className="group p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 hover:border-amber-500/60 flex items-center gap-3 cursor-pointer transition-colors"
                  >
                    <img
                      src={rel.image}
                      alt={rel.name}
                      className="w-11 h-11 rounded object-cover bg-zinc-800 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-zinc-200 truncate group-hover:text-amber-400">
                        {rel.character}
                      </h4>
                      <p className="text-[10px] text-zinc-400 truncate font-mono">
                        {rel.scale} • {rel.manufacturer}
                      </p>
                      <span className="text-xs font-mono font-bold text-amber-400">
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
