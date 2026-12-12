import React, { useState } from 'react';
import {
  Camera,
  Heart,
  Plus,
  Trash2,
  Maximize2,
  Sparkles,
  UploadCloud,
  Layers,
  Tag,
  Search,
  CheckCircle2,
  X,
  FileText,
} from 'lucide-react';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';
import { Figure } from '../types';

interface PicturesViewProps {
  onOpenFigure: (figureId: string) => void;
  onOpenLightbox: (imageUrl: string, title?: string, subtitle?: string) => void;
  onOpenUserProfile?: (userId: string) => void;
  onOpenAuthModal?: () => void;
}

export const PicturesView: React.FC<PicturesViewProps> = ({
  onOpenFigure,
  onOpenLightbox,
  onOpenUserProfile,
  onOpenAuthModal,
}) => {
  const { userPhotos, figures, addUserPhoto, deleteUserPhoto, toggleLikePhoto } =
    useCollection();
  const { user } = useAuth();

  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [uploadMode, setUploadMode] = useState<'catalog' | 'manual'>('catalog');

  // Modo Catálogo state
  const [selectedFigureId, setSelectedFigureId] = useState<string>(
    figures[0]?.id || ''
  );
  const [figureSearchQuery, setFigureSearchQuery] = useState<string>('');

  // Modo Manual state
  const [manualTitle, setManualTitle] = useState<string>('');
  const [manualTags, setManualTags] = useState<string>('');

  // Estados comunes
  const [uploadedBase64, setUploadedBase64] = useState<string>('');
  const [captionInput, setCaptionInput] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState<string>('');

  const selectedFigure = figures.find((f) => f.id === selectedFigureId) || figures[0];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        setUploadedBase64(reader.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedBase64 || !user) return;

    if (uploadMode === 'catalog') {
      const figure = figures.find((f) => f.id === selectedFigureId) || figures[0];
      const figureName = figure ? `${figure.character} — ${figure.name}` : 'Coleccionable';

      addUserPhoto(
        figure ? figure.id : 'fig-custom',
        figureName,
        uploadedBase64,
        captionInput.trim() || 'Fotografía de exhibición en vitrina'
      );
    } else {
      // Modo Manual / Libre
      const formattedTitle = manualTitle.trim() || 'Vitrina & Colección General';
      const formattedCaption = manualTags.trim()
        ? `${captionInput.trim() || 'Foto de vitrina y espacio de exhibición'} [${manualTags.trim()}]`
        : captionInput.trim() || 'Foto de vitrina y espacio de exhibición';

      addUserPhoto(
        'free-photo',
        formattedTitle,
        uploadedBase64,
        formattedCaption
      );
    }

    // Reset y cierre
    setShowUploadModal(false);
    setUploadedBase64('');
    setCaptionInput('');
    setManualTitle('');
    setManualTags('');
  };

  const filteredPhotos = userPhotos.filter((p) => {
    if (!searchFilter.trim()) return true;
    const q = searchFilter.toLowerCase();
    return (
      p.figureName.toLowerCase().includes(q) ||
      p.userName.toLowerCase().includes(q) ||
      p.caption.toLowerCase().includes(q)
    );
  });

  const selectableFigures = figures.filter((f) => {
    if (!figureSearchQuery.trim()) return true;
    const q = figureSearchQuery.toLowerCase();
    return (
      f.name.toLowerCase().includes(q) ||
      f.character.toLowerCase().includes(q) ||
      f.manufacturer.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 max-w-6xl mx-auto py-2">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#EAF3ED] border border-[#406D50]/20 flex items-center justify-center text-[#2D5A3E]">
              <Camera className="w-4 h-4" />
            </div>
            <h1 className="text-lg font-bold text-slate-900">
              Community Pictures
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-[#EAF3ED] text-[#2D5A3E] font-medium border border-[#406D50]/20">
              {userPhotos.length} fotos
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Galería comunitaria de fotografías tomadas por coleccionistas reales (figuras del catálogo y vitrinas libres).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              placeholder="Filtrar por figura o usuario..."
              className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#406D50]"
            />
          </div>

          {user && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#406D50] hover:bg-[#345941] text-white font-semibold text-xs transition-colors shadow-xs flex-shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Subir Foto (+100 PTS)
            </button>
          )}
        </div>
      </div>

      {/* Grid of Community Photos (MFC style) */}
      {filteredPhotos.length === 0 ? (
        <div className="p-16 text-center rounded-xl bg-white border border-slate-200 text-slate-500 text-xs space-y-2 shadow-xs">
          <Camera className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="font-semibold text-slate-800">No hay fotografías registradas con este criterio.</p>
          <p className="text-slate-500">Sé el primero en compartir tu vitrina y gana 100 puntos.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {filteredPhotos.map((photo) => {
            const isOwner = user?.uid === photo.userId || user?.role === 'admin';
            const isLiked = user && photo.likedUserIds?.includes(user.uid);
            const isFreePhoto = photo.figureId === 'free-photo';

            return (
              <div
                key={photo.id}
                className="group relative rounded-lg overflow-hidden bg-white border border-slate-200 hover:border-[#406D50] transition-all flex flex-col shadow-xs hover:shadow-md"
              >
                {/* Square Photo with Hover Actions */}
                <div
                  onClick={() =>
                    onOpenLightbox(
                      photo.photoUrl,
                      photo.figureName,
                      `Foto por ${photo.userName} • ${photo.caption}`
                    )
                  }
                  className="relative aspect-square w-full overflow-hidden bg-slate-100 cursor-pointer"
                >
                  <img
                    src={photo.photoUrl}
                    alt={photo.caption}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Top overlay badge & delete button */}
                  <div className="absolute top-2 inset-x-2 flex items-center justify-between pointer-events-none">
                    <span className="px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[9px] font-mono text-white border border-white/20">
                      {isFreePhoto ? 'Vitrina Libre' : photo.createdAt}
                    </span>

                    {isOwner && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteUserPhoto(photo.id);
                        }}
                        className="pointer-events-auto p-1 rounded bg-black/80 hover:bg-red-600 text-white transition-colors border border-white/20"
                        title="Eliminar mi foto"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Hover icon */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <div className="p-2 rounded-full bg-black/70 text-white border border-white/30">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Card Info */}
                <div className="p-2.5 flex-1 flex flex-col justify-between space-y-2 text-xs">
                  <div>
                    <h3
                      onClick={() => {
                        if (!isFreePhoto) {
                          onOpenFigure(photo.figureId);
                        } else {
                          onOpenLightbox(photo.photoUrl, photo.figureName, photo.caption);
                        }
                      }}
                      className="font-bold text-slate-800 text-[11px] truncate hover:text-[#406D50] cursor-pointer"
                      title={photo.figureName}
                    >
                      {photo.figureName}
                    </h3>
                    <p className="text-[10px] text-slate-500 line-clamp-1 mt-0.5">
                      {photo.caption}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[10px] text-slate-500">
                    <div
                      onClick={() => onOpenUserProfile && onOpenUserProfile(photo.userId)}
                      className="flex items-center gap-1.5 truncate cursor-pointer group hover:text-[#406D50] transition-colors"
                      title="Ver perfil del coleccionista"
                    >
                      <img
                        src={photo.userAvatar}
                        alt={photo.userName}
                        className="w-4 h-4 rounded-full object-cover border border-slate-200 group-hover:border-[#406D50] transition-colors"
                      />
                      <span className="truncate group-hover:text-[#406D50] transition-colors font-medium text-slate-700">{photo.userName}</span>
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!user) {
                          onOpenAuthModal?.();
                          return;
                        }
                        toggleLikePhoto(photo.id);
                      }}
                      className={`flex items-center gap-1 font-mono transition-colors cursor-pointer ${
                        isLiked
                          ? 'text-rose-600 font-bold'
                          : 'text-slate-400 hover:text-rose-500'
                      }`}
                      title={user ? (isLiked ? 'Quitar Me gusta' : 'Me gusta') : 'Inicia sesión para dar Me gusta'}
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`}
                      />
                      <span>{photo.likes}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL DE SUBIDA DUAL: VINCULAR A CATÁLOGO VS SUBIDA LIBRE */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full p-5 sm:p-6 space-y-4 shadow-2xl my-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#EAF3ED] border border-[#406D50]/20 flex items-center justify-center text-[#2D5A3E]">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    Subir Fotografía a la Comunidad
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Gana +100 PTS al compartir tu colección con otros entusiastas
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Selector de Modalidad (Subida Dual) */}
            <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setUploadMode('catalog')}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg font-semibold transition-all ${
                  uploadMode === 'catalog'
                    ? 'bg-[#406D50] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Vincular a Catálogo</span>
              </button>

              <button
                type="button"
                onClick={() => setUploadMode('manual')}
                className={`flex items-center justify-center gap-2 py-2 rounded-lg font-semibold transition-all ${
                  uploadMode === 'manual'
                    ? 'bg-[#406D50] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Subida Libre / Vitrina</span>
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              {/* Opción A: Vincular a Figura del Catálogo */}
              {uploadMode === 'catalog' && (
                <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <label className="block text-slate-700 font-medium mb-1 flex items-center justify-between">
                      <span>Seleccionar Figura del Catálogo</span>
                      <span className="text-[10px] font-mono text-[#406D50]">Autocompletado</span>
                    </label>

                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Buscar figura por personaje o fabricante..."
                          value={figureSearchQuery}
                          onChange={(e) => setFigureSearchQuery(e.target.value)}
                          className="w-full pl-8 pr-2.5 py-1.5 rounded-md bg-white border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#406D50]"
                        />
                      </div>

                      <select
                        value={selectedFigureId}
                        onChange={(e) => setSelectedFigureId(e.target.value)}
                        className="w-full p-2 rounded-md bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] max-h-36"
                      >
                        {selectableFigures.map((fig) => (
                          <option key={fig.id} value={fig.id}>
                            {fig.character} — {fig.name} ({fig.manufacturer})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Ficha rápida de previsualización de la figura seleccionada */}
                  {selectedFigure && (
                    <div className="flex items-center gap-3 p-2.5 rounded-lg bg-white border border-slate-200">
                      <img
                        src={selectedFigure.image}
                        alt={selectedFigure.name}
                        className="w-12 h-12 rounded object-cover border border-slate-200 flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] font-mono uppercase text-[#406D50] font-bold block">
                          {selectedFigure.scale} • {selectedFigure.manufacturer}
                        </span>
                        <p className="text-xs font-bold text-slate-900 truncate">
                          {selectedFigure.character}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          {selectedFigure.franchise} • ¥{selectedFigure.priceJPY.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Opción B: Subida Libre / Manual */}
              {uploadMode === 'manual' && (
                <div className="space-y-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2 pb-1 border-b border-slate-200">
                    <FileText className="w-3.5 h-3.5 text-[#406D50]" />
                    <span className="text-xs font-bold text-slate-800">
                      Detalles de la Fotografía Independiente
                    </span>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-medium mb-1">
                      Título de la Fotografía / Vitrina
                    </label>
                    <input
                      type="text"
                      placeholder="Ej: Vitrina Principal Detolf con Iluminación Cálida"
                      value={manualTitle}
                      onChange={(e) => setManualTitle(e.target.value)}
                      className="w-full p-2 rounded-md bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] text-xs"
                      required={uploadMode === 'manual'}
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-medium mb-1">
                      Etiquetas Personalizadas (Opcional)
                    </label>
                    <div className="relative">
                      <Tag className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Ej: Detolf, Iluminación LED, Colección Mixta, Rincón Otaku"
                        value={manualTags}
                        onChange={(e) => setManualTags(e.target.value)}
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-md bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] text-xs"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Campo común: Archivo de Imagen */}
              <div>
                <label className="block text-slate-600 mb-1 font-mono text-[10px] uppercase font-medium">
                  Fotografía
                </label>
                <label className="flex flex-col items-center justify-center p-4 border border-dashed border-slate-300 hover:border-[#406D50] rounded-xl bg-slate-50 cursor-pointer transition-colors">
                  <UploadCloud className="w-6 h-6 text-[#406D50] mb-1" />
                  <span className="text-slate-800 font-medium">Subir imagen</span>
                  <span className="text-[10px] text-slate-400 font-mono">Formatos admitidos: PNG, JPG, JPEG, WEBP</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    required={!uploadedBase64}
                  />
                </label>
              </div>

              {uploadedBase64 && (
                <div className="relative w-28 h-28 rounded-xl overflow-hidden bg-slate-100 border-2 border-[#406D50] mx-auto shadow-md">
                  <img
                    src={uploadedBase64}
                    alt="Previsualización"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-1 inset-x-1 text-center py-0.5 rounded bg-black/80 text-[8px] font-mono text-white">
                    Previsualización
                  </div>
                </div>
              )}

              {/* Campo común: Pie de Foto / Descripción */}
              <div>
                <label className="block text-slate-600 mb-1 font-mono text-[10px] uppercase font-medium">
                  Pie de Foto / Comentario de la toma
                </label>
                <input
                  type="text"
                  placeholder="Ej: Foto tomada con lente macro 50mm, exhibida en estantería sellada..."
                  value={captionInput}
                  onChange={(e) => setCaptionInput(e.target.value)}
                  className="w-full p-2 rounded-md bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] text-xs"
                />
              </div>

              {/* Botones de acción */}
              <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                <span className="text-[11px] font-mono text-[#2D5A3E] font-semibold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#406D50]" />
                  +100 PTS al publicar
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="px-3.5 py-1.5 rounded-lg text-slate-500 hover:text-slate-800 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={!uploadedBase64}
                    className="px-4 py-1.5 rounded-lg bg-[#406D50] hover:bg-[#345941] text-white font-bold disabled:opacity-50 transition-all shadow-xs cursor-pointer"
                  >
                    Publicar Fotografía
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};