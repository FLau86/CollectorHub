import React, { useState } from 'react';
import {
  Camera,
  Heart,
  Plus,
  Trash2,
  Maximize2,
  ExternalLink,
  MessageSquare,
  Sparkles,
  UploadCloud,
} from 'lucide-react';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';
import { UserPhoto } from '../types';

interface PicturesViewProps {
  onOpenFigure: (figureId: string) => void;
  onOpenLightbox: (imageUrl: string, title?: string, subtitle?: string) => void;
}

export const PicturesView: React.FC<PicturesViewProps> = ({
  onOpenFigure,
  onOpenLightbox,
}) => {
  const { userPhotos, figures, addUserPhoto, deleteUserPhoto, toggleLikePhoto } =
    useCollection();
  const { user } = useAuth();

  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [selectedFigureId, setSelectedFigureId] = useState<string>(
    figures[0]?.id || ''
  );
  const [uploadedBase64, setUploadedBase64] = useState<string>('');
  const [captionInput, setCaptionInput] = useState<string>('');
  const [searchFilter, setSearchFilter] = useState<string>('');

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

    const figure = figures.find((f) => f.id === selectedFigureId);
    const figureName = figure ? `${figure.character} — ${figure.name}` : 'Coleccionable';

    addUserPhoto(
      selectedFigureId,
      figureName,
      uploadedBase64,
      captionInput.trim() || 'Foto de exhibición en vitrina'
    );

    setShowUploadModal(false);
    setUploadedBase64('');
    setCaptionInput('');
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

  return (
    <div className="space-y-6 max-w-6xl mx-auto py-2">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#121216] border border-zinc-800/80 rounded-xl p-5 shadow-lg">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Camera className="w-4 h-4" />
            </div>
            <h1 className="text-lg font-bold text-zinc-100">
              Community Pictures
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-zinc-800 text-amber-400 border border-amber-500/20">
              {userPhotos.length} fotos
            </span>
          </div>
          <p className="text-xs text-zinc-400 mt-1">
            Galería comunitaria de fotografías tomadas por coleccionistas reales.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Filtrar por figura o usuario..."
            className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
          />

          {user && (
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-colors shadow-sm shadow-amber-500/20 flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              Subir Foto
            </button>
          )}
        </div>
      </div>

      {/* Grid of Community Photos (MFC style) */}
      {filteredPhotos.length === 0 ? (
        <div className="p-12 text-center rounded-xl bg-[#121216] border border-zinc-800 text-zinc-400 text-xs">
          No hay fotografías registradas con este criterio.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5">
          {filteredPhotos.map((photo) => {
            const isOwner = user?.uid === photo.userId || user?.role === 'admin';
            const isLiked = user && photo.likedUserIds?.includes(user.uid);

            return (
              <div
                key={photo.id}
                className="group relative rounded-lg overflow-hidden bg-[#121216] border border-zinc-800/80 hover:border-amber-500/70 transition-all flex flex-col shadow-md"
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
                  className="relative aspect-square w-full overflow-hidden bg-zinc-950 cursor-pointer"
                >
                  <img
                    src={photo.photoUrl}
                    alt={photo.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Top overlay badge & delete button */}
                  <div className="absolute top-2 inset-x-2 flex items-center justify-between pointer-events-none">
                    <span className="px-1.5 py-0.5 rounded bg-black/75 backdrop-blur-sm text-[9px] font-mono text-zinc-300 border border-zinc-800">
                      {photo.createdAt}
                    </span>

                    {isOwner && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteUserPhoto(photo.id);
                        }}
                        className="pointer-events-auto p-1 rounded bg-black/80 hover:bg-red-600 text-zinc-300 hover:text-white transition-colors border border-zinc-700"
                        title="Eliminar mi foto"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {/* Hover icon */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <div className="p-2 rounded-full bg-black/70 text-amber-400 border border-amber-500/40">
                      <Maximize2 className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* Card Info */}
                <div className="p-2.5 flex-1 flex flex-col justify-between space-y-2 text-xs">
                  <div>
                    <h3
                      onClick={() => onOpenFigure(photo.figureId)}
                      className="font-bold text-zinc-100 text-[11px] truncate hover:text-amber-400 cursor-pointer"
                      title={photo.figureName}
                    >
                      {photo.figureName}
                    </h3>
                    <p className="text-[10px] text-zinc-400 line-clamp-1 mt-0.5">
                      {photo.caption}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-zinc-800/60 text-[10px] text-zinc-400">
                    <div className="flex items-center gap-1.5 truncate">
                      <img
                        src={photo.userAvatar}
                        alt={photo.userName}
                        className="w-4 h-4 rounded-full object-cover border border-amber-500/20"
                      />
                      <span className="truncate">{photo.userName}</span>
                    </div>

                    <button
                      onClick={() => toggleLikePhoto(photo.id)}
                      className={`flex items-center gap-1 font-mono transition-colors ${
                        isLiked
                          ? 'text-red-400 font-bold'
                          : 'text-zinc-400 hover:text-red-400'
                      }`}
                    >
                      <Heart
                        className={`w-3 h-3 ${isLiked ? 'fill-red-400' : ''}`}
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

      {/* Upload Community Photo Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121216] border border-zinc-800 rounded-xl max-w-md w-full p-5 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                <Camera className="w-4 h-4 text-amber-500" />
                Subir Fotografía a la Comunidad
              </h3>
              <button
                onClick={() => setShowUploadModal(false)}
                className="text-zinc-500 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-zinc-400 mb-1 font-mono text-[10px] uppercase">
                  Figura del Catálogo
                </label>
                <select
                  value={selectedFigureId}
                  onChange={(e) => setSelectedFigureId(e.target.value)}
                  className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                >
                  {figures.map((fig) => (
                    <option key={fig.id} value={fig.id}>
                      {fig.character} — {fig.name} ({fig.manufacturer})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-zinc-400 mb-1 font-mono text-[10px] uppercase">
                  Foto Real (Archivo local)
                </label>
                <label className="flex flex-col items-center justify-center p-4 border border-dashed border-zinc-700 hover:border-amber-500 rounded-lg bg-zinc-900/60 cursor-pointer transition-colors">
                  <UploadCloud className="w-5 h-5 text-amber-500 mb-1" />
                  <span className="text-zinc-200 font-medium">Seleccionar imagen</span>
                  <span className="text-[10px] text-zinc-500 font-mono">PNG, JPG, WEBP (Base64)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                    required
                  />
                </label>
              </div>

              {uploadedBase64 && (
                <div className="relative w-24 h-24 rounded-lg overflow-hidden bg-zinc-950 border border-amber-500/40 mx-auto">
                  <img
                    src={uploadedBase64}
                    alt="Previsualización"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div>
                <label className="block text-zinc-400 mb-1 font-mono text-[10px] uppercase">
                  Pie de Foto / Comentario
                </label>
                <input
                  type="text"
                  placeholder="Ej: Iluminación cálida en vitrina Detolf..."
                  value={captionInput}
                  onChange={(e) => setCaptionInput(e.target.value)}
                  className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="px-3 py-1.5 rounded text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={!uploadedBase64}
                  className="px-4 py-1.5 rounded bg-amber-500 hover:bg-amber-400 text-black font-bold disabled:opacity-50 transition-colors"
                >
                  Publicar (+100 PTS)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
