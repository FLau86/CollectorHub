import React, { useState } from 'react';
import {
  ArrowLeft,
  Star,
  ThumbsUp,
  Image as ImageIcon,
  Share2,
  Trash2,
  Edit,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Heart,
  Plus,
  ExternalLink,
  MessageSquare,
  Sparkles,
  Camera,
  Coins,
  Bookmark,
} from 'lucide-react';
import { Figure, CollectionStatus } from '../types';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';

interface FigureDetailViewProps {
  figureId: string;
  onBack: () => void;
  onSelectRelatedFigure: (id: string) => void;
}

export const FigureDetailView: React.FC<FigureDetailViewProps> = ({
  figureId,
  onBack,
  onSelectRelatedFigure,
}) => {
  const {
    figures,
    reviews,
    userPhotos,
    getFigureStatus,
    setFigureStatus,
    toggleCustomListForFigure,
    addReview,
    deleteReview,
    toggleHelpfulReview,
    addUserPhoto,
    toggleLikePhoto,
  } = useCollection();

  const { user } = useAuth();

  const figure = figures.find((f) => f.id === figureId);
  const currentStatus = getFigureStatus(figureId);

  // Gallery main image
  const [activePhoto, setActivePhoto] = useState<string>(
    figure ? figure.image : ''
  );

  // New review form
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>('');
  const [showReviewSuccess, setShowReviewSuccess] = useState<boolean>(false);

  // Upload user photo modal
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [photoUrlInput, setPhotoUrlInput] = useState<string>('');
  const [photoCaptionInput, setPhotoCaptionInput] = useState<string>('');

  // Custom list creation
  const [newCustomListName, setNewCustomListName] = useState<string>('');

  if (!figure) {
    return (
      <div className="py-20 text-center">
        <p className="text-zinc-400">Figura no encontrada.</p>
        <button
          onClick={onBack}
          className="mt-4 px-4 py-2 rounded bg-amber-500 text-black font-semibold text-xs"
        >
          Volver al catálogo
        </button>
      </div>
    );
  }

  // Related figures (RF-14: same franchise or character)
  const relatedFigures = figures
    .filter(
      (f) =>
        f.id !== figure.id &&
        !f.hidden &&
        (f.franchise === figure.franchise || f.character === figure.character)
    )
    .slice(0, 4);

  // Filter reviews for this figure, sorted by helpfulVotes desc (RF-35)
  const figureReviews = reviews
    .filter((r) => r.figureId === figure.id)
    .sort((a, b) => b.helpfulVotes - a.helpfulVotes);

  // Filter user photos for this figure (RF-37)
  const figurePhotos = userPhotos.filter((p) => p.figureId === figure.id);

  // Handle Review submission
  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    addReview(figure.id, reviewRating, reviewComment.trim());
    setReviewComment('');
    setShowReviewSuccess(true);
    setTimeout(() => setShowReviewSuccess(false), 3000);
  };

  // Handle User Photo upload
  const handleUploadPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!photoUrlInput.trim()) return;
    addUserPhoto(
      figure.id,
      figure.name,
      photoUrlInput.trim(),
      photoCaptionInput.trim() || 'Fotografía de mi colección privada.'
    );
    setPhotoUrlInput('');
    setPhotoCaptionInput('');
    setShowUploadModal(false);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Breadcrumb & Back Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-amber-400 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al Catálogo
        </button>

        <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono">
          <span>{figure.franchise}</span>
          <span>/</span>
          <span className="text-zinc-200">{figure.character}</span>
        </div>
      </div>

      {/* DEDICATED FULL-SCREEN 2-COLUMN VIEW (60% / 40%) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* ================= LEFT COLUMN (60% / 7 cols) ================= */}
        <div className="lg:col-span-7 space-y-8">
          {/* Official Gallery */}
          <div className="space-y-3">
            <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#121216] border border-zinc-800 relative shadow-2xl">
              <img
                src={activePhoto || figure.image}
                alt={figure.name}
                className="w-full h-full object-contain p-2"
              />
              <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="px-2 py-1 rounded bg-black/80 backdrop-blur-md border border-zinc-700 text-amber-400 font-mono text-xs font-bold">
                  {figure.category}
                </span>
                <span className="px-2 py-1 rounded bg-black/80 backdrop-blur-md border border-zinc-700 text-zinc-200 font-mono text-xs">
                  {figure.scale}
                </span>
              </div>
            </div>

            {/* Gallery Thumbnails */}
            {figure.gallery && figure.gallery.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-2">
                {figure.gallery.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePhoto(imgUrl)}
                    className={`w-16 h-16 rounded-lg overflow-hidden border flex-shrink-0 bg-[#121216] transition-all ${
                      (activePhoto || figure.image) === imgUrl
                        ? 'border-amber-500 ring-2 ring-amber-500/30'
                        : 'border-zinc-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`Thumb ${idx}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Structured Technical Sheet */}
          <div className="rounded-xl bg-[#121216] border border-zinc-800/80 p-5 space-y-4">
            <div className="flex items-start justify-between gap-4 border-b border-zinc-800/80 pb-3">
              <div>
                <span className="text-xs font-mono text-amber-500 font-bold uppercase tracking-wider">
                  Ficha Técnica Oficial
                </span>
                <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-100 mt-0.5 leading-snug">
                  {figure.name}
                </h1>
                <p className="text-sm text-zinc-400 mt-1">
                  {figure.character} —{' '}
                  <span className="text-zinc-300 font-medium">{figure.franchise}</span>
                </p>
              </div>

              <div className="text-right flex-shrink-0">
                <span className="text-xs text-zinc-400 block font-mono">Precio Base (JPY)</span>
                <span className="text-xl font-mono font-bold text-amber-400">
                  ¥{figure.priceJPY.toLocaleString()}
                </span>
                <span className="text-[11px] text-zinc-400 block font-mono">
                  (~${Math.round(figure.priceJPY / 150)} USD)
                </span>
              </div>
            </div>

            {/* Specification Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-2.5 rounded bg-zinc-900/60 border border-zinc-800/80">
                <span className="text-[10px] uppercase font-mono text-zinc-400 block">
                  Fabricante
                </span>
                <span className="font-semibold text-zinc-200 block mt-0.5">
                  {figure.manufacturer}
                </span>
              </div>

              <div className="p-2.5 rounded bg-zinc-900/60 border border-zinc-800/80">
                <span className="text-[10px] uppercase font-mono text-zinc-400 block">
                  Escala
                </span>
                <span className="font-semibold text-zinc-200 block mt-0.5">
                  {figure.scale}
                </span>
              </div>

              <div className="p-2.5 rounded bg-zinc-900/60 border border-zinc-800/80">
                <span className="text-[10px] uppercase font-mono text-zinc-400 block">
                  Fecha de Lanzamiento
                </span>
                <span className="font-semibold text-zinc-200 block mt-0.5">
                  {figure.releaseDate}
                </span>
              </div>

              <div className="p-2.5 rounded bg-zinc-900/60 border border-zinc-800/80">
                <span className="text-[10px] uppercase font-mono text-zinc-400 block">
                  Escultor
                </span>
                <span className="font-semibold text-zinc-200 block mt-0.5 truncate">
                  {figure.sculptor || 'No especificado'}
                </span>
              </div>

              <div className="p-2.5 rounded bg-zinc-900/60 border border-zinc-800/80">
                <span className="text-[10px] uppercase font-mono text-zinc-400 block">
                  Dimensiones
                </span>
                <span className="font-semibold text-zinc-200 block mt-0.5 truncate">
                  {figure.dimensions || 'Estándar'}
                </span>
              </div>

              <div className="p-2.5 rounded bg-zinc-900/60 border border-zinc-800/80">
                <span className="text-[10px] uppercase font-mono text-zinc-400 block">
                  Materiales
                </span>
                <span className="font-semibold text-zinc-200 block mt-0.5">
                  {figure.material || 'PVC, ABS'}
                </span>
              </div>

              {figure.janBarcode && (
                <div className="p-2.5 rounded bg-zinc-900/60 border border-zinc-800/80 sm:col-span-3 flex items-center justify-between">
                  <span className="text-[10px] uppercase font-mono text-zinc-400">
                    Código de Barras JAN / EAN
                  </span>
                  <span className="font-mono text-xs text-amber-400 tracking-wider">
                    {figure.janBarcode}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Community Reviews Wall (RF-33, RF-34, RF-35, RF-36) */}
          <div className="rounded-xl bg-[#121216] border border-zinc-800/80 p-5 space-y-5">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
                <h3 className="text-base font-bold text-zinc-100">
                  Reseñas de Coleccionistas ({figureReviews.length})
                </h3>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-400 bg-zinc-900 px-2.5 py-1 rounded border border-zinc-800">
                <span>Promedio: {figure.rating} / 5.0</span>
              </div>
            </div>

            {/* Write Review Form */}
            {user ? (
              <form onSubmit={handleSubmitReview} className="space-y-3 p-4 rounded-lg bg-zinc-900/60 border border-zinc-800">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-200">
                    Escribe tu opinión de coleccionista (+100 PTS)
                  </span>
                  {/* Star Rating Picker */}
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setReviewRating(star)}
                        className="p-1 focus:outline-none"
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
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Comenta sobre la fidelidad de la escultura, calidad de pintura, estabilidad de la base o detalles de embalaje..."
                  className="w-full p-2.5 rounded bg-[#121216] border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/60"
                  required
                />

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-zinc-400">
                    Se publicará con tu cuenta <strong className="text-zinc-300">{user.displayName}</strong>
                  </span>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-colors shadow-sm"
                  >
                    Publicar Reseña
                  </button>
                </div>

                {showReviewSuccess && (
                  <p className="text-xs text-emerald-400 font-mono mt-1 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> ¡Reseña publicada! +100 puntos acreditados a tu cuenta.
                  </p>
                )}
              </form>
            ) : (
              <p className="text-xs text-zinc-400 bg-zinc-900/50 p-3 rounded border border-zinc-800">
                Inicia sesión para publicar tu reseña de esta figura y ganar puntos.
              </p>
            )}

            {/* Reviews List */}
            <div className="space-y-3.5">
              {figureReviews.length === 0 ? (
                <p className="text-xs text-zinc-400 py-4 text-center">
                  Aún no hay reseñas registradas para esta figura. ¡Sé el primero en compartir tu experiencia!
                </p>
              ) : (
                figureReviews.map((rev) => {
                  const isAuthor = user?.uid === rev.userId;
                  const hasUpvoted = user && rev.helpfulUserIds?.includes(user.uid);

                  return (
                    <div
                      key={rev.id}
                      className="p-3.5 rounded-lg bg-zinc-900/40 border border-zinc-800 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={rev.userAvatar}
                            alt={rev.userName}
                            className="w-7 h-7 rounded-full object-cover border border-amber-500/20"
                          />
                          <div>
                            <span className="text-xs font-semibold text-zinc-200 block leading-tight">
                              {rev.userName}
                            </span>
                            <span className="text-[10px] text-zinc-400 font-mono">
                              {rev.createdAt}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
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

                      <p className="text-xs text-zinc-300 leading-relaxed">
                        {rev.comment}
                      </p>

                      <div className="flex items-center justify-between pt-1.5 border-t border-zinc-800/60">
                        {/* Helpful Button (RF-35) */}
                        <button
                          onClick={() => toggleHelpfulReview(rev.id)}
                          className={`flex items-center gap-1.5 text-xs font-mono px-2 py-0.5 rounded transition-colors ${
                            hasUpvoted
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                              : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                          }`}
                          title="Marcar reseña como útil para posicionarla más alto"
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>Útil ({rev.helpfulVotes})</span>
                        </button>

                        {/* Author delete or Admin moderation (RF-34, RF-36) */}
                        <div className="flex items-center gap-2">
                          {(isAuthor || user?.role === 'admin') && (
                            <button
                              onClick={() => deleteReview(rev.id)}
                              className="text-zinc-400 hover:text-red-400 text-xs flex items-center gap-1 p-1 rounded hover:bg-zinc-800"
                              title={user?.role === 'admin' ? 'Eliminar como Administrador' : 'Borrar mi reseña'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span className="text-[10px]">
                                {user?.role === 'admin' && !isAuthor ? 'Moderar' : 'Borrar'}
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* ================= RIGHT COLUMN (40% / 5 cols) ================= */}
        <div className="lg:col-span-5 space-y-6">
          {/* Quick Collection Action Box (RF-18, RF-19, RF-20, RF-21) */}
          <div className="rounded-xl bg-[#121216] border border-zinc-800/80 p-5 space-y-4 shadow-xl">
            <span className="text-xs font-mono text-amber-500 font-bold uppercase tracking-wider block">
              Gestión de Colección Personal
            </span>

            {/* 3 Instant State Buttons with 1-click transition (RF-21) */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() =>
                  setFigureStatus(figure.id, currentStatus === 'owned' ? null : 'owned')
                }
                className={`py-2.5 px-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  currentStatus === 'owned'
                    ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 ring-2 ring-emerald-400'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-emerald-950/40 hover:text-emerald-300'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Poseído (Owned)</span>
              </button>

              <button
                onClick={() =>
                  setFigureStatus(figure.id, currentStatus === 'ordered' ? null : 'ordered')
                }
                className={`py-2.5 px-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  currentStatus === 'ordered'
                    ? 'bg-sky-500 text-black shadow-lg shadow-sky-500/20 ring-2 ring-sky-400'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-sky-950/40 hover:text-sky-300'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>En camino (Ord)</span>
              </button>

              <button
                onClick={() =>
                  setFigureStatus(figure.id, currentStatus === 'wished' ? null : 'wished')
                }
                className={`py-2.5 px-2 rounded-lg text-xs font-bold flex flex-col items-center justify-center gap-1 transition-all ${
                  currentStatus === 'wished'
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20 ring-2 ring-amber-400'
                    : 'bg-zinc-900 border border-zinc-800 text-zinc-300 hover:bg-amber-950/40 hover:text-amber-300'
                }`}
              >
                <Heart className="w-4 h-4" />
                <span>Deseo (Wished)</span>
              </button>
            </div>

            {/* Custom Sub-Lists Selector (RF-23) */}
            {user && (
              <div className="pt-3 border-t border-zinc-800/80 space-y-2">
                <span className="text-[11px] font-mono text-zinc-400 block">
                  Asignar a Listas Personalizadas:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {user.customLists.map((listName) => (
                    <button
                      key={listName}
                      onClick={() => toggleCustomListForFigure(figure.id, listName)}
                      className="px-2 py-1 rounded bg-zinc-900 text-zinc-300 hover:text-amber-400 border border-zinc-800 text-[11px] flex items-center gap-1"
                    >
                      <Bookmark className="w-3 h-3 text-amber-500" />
                      {listName}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Real Community Photos Section (RF-37) */}
          <div className="rounded-xl bg-[#121216] border border-zinc-800/80 p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-400" />
                <h3 className="text-sm font-bold text-zinc-100">
                  Fotos de la Comunidad ({figurePhotos.length})
                </h3>
              </div>

              <button
                onClick={() => setShowUploadModal(true)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold shadow-sm transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Subir mi foto (+100 PTS)
              </button>
            </div>

            {/* Photo Upload Modal / Inline Card */}
            {showUploadModal && (
              <form onSubmit={handleUploadPhoto} className="p-3.5 rounded-lg bg-zinc-900 border border-amber-500/40 space-y-2.5">
                <span className="text-xs font-semibold text-zinc-200 block">
                  Compartir foto real de tu figura
                </span>
                <input
                  type="url"
                  placeholder="URL de la imagen (ej: https://...)"
                  value={photoUrlInput}
                  onChange={(e) => setPhotoUrlInput(e.target.value)}
                  className="w-full p-2 rounded bg-[#121216] border border-zinc-700 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                  required
                />
                <input
                  type="text"
                  placeholder="Pie de foto / iluminación de vitrina..."
                  value={photoCaptionInput}
                  onChange={(e) => setPhotoCaptionInput(e.target.value)}
                  className="w-full p-2 rounded bg-[#121216] border border-zinc-700 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                />
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="px-3 py-1 rounded text-xs text-zinc-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 rounded bg-amber-500 text-black font-semibold text-xs"
                  >
                    Publicar Foto
                  </button>
                </div>
              </form>
            )}

            {/* Photos Grid */}
            {figurePhotos.length === 0 ? (
              <p className="text-xs text-zinc-400 py-4 text-center">
                Aún no hay fotos de usuarios subidas para esta figura.
              </p>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {figurePhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800"
                  >
                    <img
                      src={photo.photoUrl}
                      alt={photo.caption}
                      className="w-full aspect-square object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-2 flex flex-col justify-end text-left">
                      <p className="text-[11px] text-zinc-200 line-clamp-2 leading-snug">
                        {photo.caption}
                      </p>
                      <div className="flex items-center justify-between mt-1 text-[10px] text-zinc-400 font-mono">
                        <span>@{photo.userName}</span>
                        <button
                          onClick={() => toggleLikePhoto(photo.id)}
                          className="flex items-center gap-1 text-amber-400 hover:scale-110 transition-transform"
                        >
                          <Heart className="w-3 h-3 fill-amber-400" />
                          <span>{photo.likes}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Related Figures (RF-14: same franchise / character) */}
          <div className="rounded-xl bg-[#121216] border border-zinc-800/80 p-5 space-y-4">
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Artículos Relacionados ({figure.franchise})
            </h3>

            {relatedFigures.length === 0 ? (
              <p className="text-xs text-zinc-400 py-2">
                No hay otras figuras registradas de esta franquicia aún.
              </p>
            ) : (
              <div className="space-y-2.5">
                {relatedFigures.map((rel) => (
                  <div
                    key={rel.id}
                    onClick={() => onSelectRelatedFigure(rel.id)}
                    className="group p-2 rounded-lg bg-zinc-900/60 border border-zinc-800 hover:border-amber-500/50 flex items-center gap-3 cursor-pointer transition-colors"
                  >
                    <img
                      src={rel.image}
                      alt={rel.name}
                      className="w-12 h-12 rounded object-cover bg-zinc-800 flex-shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-semibold text-zinc-200 truncate group-hover:text-amber-400">
                        {rel.character}
                      </h4>
                      <p className="text-[11px] text-zinc-400 truncate font-mono">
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
