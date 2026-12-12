import React, { useState } from 'react';
import {
  Sparkles,
  Camera,
  ShoppingBag,
  Grid,
  ChevronRight,
  Maximize2,
  Heart,
  Star,
  MessageSquare,
  Clock,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { useCollection } from '../context/CollectionContext';
import { useAuth, DEFAULT_GENERIC_AVATAR } from '../context/AuthContext';
import { UserPhoto } from '../types';

interface HomeViewProps {
  onSelectFigure: (figureId: string) => void;
  onNavigateTab: (tab: 'catalog' | 'calendar' | 'pictures' | 'marketplace') => void;
  onOpenLightbox: (imageUrl: string, title?: string, subtitle?: string) => void;
  onOpenUserProfile?: (userId: string) => void;
  onOpenAuthModal?: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onSelectFigure,
  onNavigateTab,
  onOpenLightbox,
  onOpenUserProfile,
  onOpenAuthModal,
}) => {
  const { figures, userPhotos, listings, reviews, toggleLikePhoto } = useCollection();
  const { user } = useAuth();

  // Active featured photo state (defaults to first photo)
  const [selectedFeaturedPhotoId, setSelectedFeaturedPhotoId] = useState<string>(
    userPhotos[0]?.id || ''
  );

  const featuredPhoto: UserPhoto | undefined =
    userPhotos.find((p) => p.id === selectedFeaturedPhotoId) || userPhotos[0];

  const isFeaturedLiked = Boolean(
    user && featuredPhoto?.likedUserIds?.includes(user.uid)
  );

  const handleToggleFeaturedLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!featuredPhoto) return;
    if (!user) {
      onOpenAuthModal?.();
      return;
    }
    toggleLikePhoto(featuredPhoto.id);
  };

  // Thumbnail strip of 4 user photos
  const thumbnailPhotos = userPhotos.slice(0, 4);

  // Latest additions in database (sorted or sliced)
  const latestFigures = figures.slice(0, 20);

  // Top 5 classifieds
  const recentListings = listings.slice(0, 5);

  // Recent activity (merge recent reviews & photos)
  const recentReviews = reviews.slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto w-full min-w-0 space-y-5 sm:space-y-6">
      {/* 2-Column MFC Portal Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* ================= COLUMNA IZQUIERDA (65% / 8 cols) ================= */}
        <div className="lg:col-span-8 space-y-5 sm:space-y-6 min-w-0">
          {/* 1. SECCIÓN: FOTO DESTACADA */}
          <div className="bg-white border border-[#E5DFD5] rounded-xl p-3.5 sm:p-5 shadow-xs space-y-3 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-[#EEF4EB] border border-[#73985B]/25 flex items-center justify-center text-[#1A3319]">
                  <Camera className="w-3.5 h-3.5 text-[#73985B]" />
                </div>
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                  Foto Destacada
                </h2>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EEF4EB] text-[#1A3319] font-medium border border-[#73985B]/25">
                  Comunidad
                </span>
              </div>

              <button
                onClick={() => onNavigateTab('pictures')}
                className="text-xs text-[#73985B] hover:text-[#5F804A] font-semibold flex items-center gap-1 group cursor-pointer"
              >
                <span>Ver galería completa</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Featured Photo Display */}
            {featuredPhoto ? (
              <div className="space-y-3">
                <div
                  onClick={() =>
                    onOpenLightbox(
                      featuredPhoto.photoUrl,
                      featuredPhoto.figureName,
                      `Fotografía por ${featuredPhoto.userName} • ${featuredPhoto.caption}`
                    )
                  }
                  className="group relative w-full h-72 sm:h-96 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 cursor-pointer shadow-xs"
                >
                  <img
                    src={featuredPhoto.photoUrl}
                    alt={featuredPhoto.caption}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />

                  {/* Gradient overlay for readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-between p-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-1 rounded bg-black/60 backdrop-blur-sm text-[10px] font-mono text-white border border-white/20">
                        Foto Destacada
                      </span>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenLightbox(
                            featuredPhoto.photoUrl,
                            featuredPhoto.figureName,
                            `Fotografía por ${featuredPhoto.userName} • ${featuredPhoto.caption}`
                          );
                        }}
                        className="p-1.5 rounded-lg bg-black/60 backdrop-blur-sm text-white/90 hover:text-white hover:bg-black/80 border border-white/20 transition-colors"
                        title="Ampliar en pantalla completa"
                      >
                        <Maximize2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <h3
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectFigure(featuredPhoto.figureId);
                        }}
                        className="text-base sm:text-lg font-extrabold text-white hover:text-emerald-300 transition-colors drop-shadow"
                      >
                        {featuredPhoto.figureName}
                      </h3>

                      <p className="text-xs text-slate-200 drop-shadow line-clamp-1">
                        "{featuredPhoto.caption}"
                      </p>

                      <div className="flex items-center justify-between gap-2 flex-wrap pt-1 text-[11px] text-slate-300">
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenUserProfile && onOpenUserProfile(featuredPhoto.userId);
                          }}
                          className="flex items-center gap-1.5 sm:gap-2 cursor-pointer group hover:text-white transition-colors min-w-0"
                          title="Ver perfil del coleccionista"
                        >
                          <img
                            src={featuredPhoto.userAvatar || DEFAULT_GENERIC_AVATAR}
                            alt={featuredPhoto.userName}
                            className="w-5 h-5 rounded-full object-cover border border-white/40 group-hover:border-white flex-shrink-0"
                          />
                          <span className="text-white font-medium group-hover:underline truncate max-w-[125px] sm:max-w-none">
                            {featuredPhoto.userName}
                          </span>
                          <span className="font-mono text-slate-300 hidden min-[390px]:inline">
                            • {featuredPhoto.createdAt}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={handleToggleFeaturedLike}
                          title={
                            user
                              ? isFeaturedLiked
                                ? 'Quitar Me gusta'
                                : 'Me gusta esta foto'
                              : 'Inicia sesión para dar Me gusta'
                          }
                          className={`flex items-center gap-1.5 font-mono px-2.5 py-1 rounded-lg border transition-all cursor-pointer select-none ${
                            isFeaturedLiked
                              ? 'bg-rose-600/90 hover:bg-rose-600 text-white border-rose-400 shadow-sm'
                              : 'bg-black/65 hover:bg-black/85 text-amber-200 hover:text-white border-white/25'
                          }`}
                        >
                          <Heart
                            className={`w-3.5 h-3.5 transition-transform ${
                              isFeaturedLiked
                                ? 'fill-white text-white scale-110'
                                : 'text-rose-400'
                            }`}
                          />
                          <span className="font-bold">
                            {featuredPhoto.likes} {featuredPhoto.likes === 1 ? 'voto' : 'votos'}
                          </span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row of 4 Clickable Thumbnails */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-mono mb-1.5">
                    <span>Más fotos de la comunidad</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {thumbnailPhotos.map((photo) => {
                      const isSelected = photo.id === featuredPhoto.id;
                      return (
                        <div
                          key={photo.id}
                          onClick={() => setSelectedFeaturedPhotoId(photo.id)}
                          className={`relative aspect-square rounded-lg overflow-hidden bg-slate-100 border cursor-pointer transition-all ${
                            isSelected
                              ? 'border-[#406D50] ring-2 ring-[#406D50]/30 shadow-xs'
                              : 'border-slate-200 hover:border-slate-400 opacity-80 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={photo.photoUrl}
                            alt={photo.caption}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-black/75 px-1 py-0.5 text-[9px] text-white font-mono truncate text-center">
                            {photo.userName}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-slate-400 text-xs">
                No hay fotos destacadas en este momento.
              </div>
            )}
          </div>

          {/* 2. SECCIÓN: DATABASES - LATEST ADDITIONS */}
          <div className="bg-white border border-slate-200 rounded-xl p-3.5 sm:p-5 shadow-xs space-y-3.5 min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-[#EAF3ED] border border-[#406D50]/20 flex items-center justify-center text-[#2D5A3E]">
                  <Grid className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                    Últimas Adiciones al Catálogo
                  </h2>
                  <p className="text-[11px] text-slate-500 font-mono -mt-0.5">
                    Nuevos ingresos a la enciclopedia
                  </p>
                </div>
              </div>

              <button
                onClick={() => onNavigateTab('catalog')}
                className="text-xs text-[#406D50] hover:text-[#345941] font-medium flex items-center gap-1 group"
              >
                <span>Ver catálogo completo</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Compact grid of items per row (2 clean cols on mobile, scaling up on tablet/desktop) */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2.5">
              {latestFigures.map((fig) => (
                <div
                  key={fig.id}
                  onClick={() => onSelectFigure(fig.id)}
                  className="group relative aspect-square rounded-md overflow-hidden bg-slate-50 border border-slate-200 hover:border-[#406D50] hover:shadow-md transition-all cursor-pointer"
                  title={`${fig.character} — ${fig.name} (${fig.manufacturer})`}
                >
                  <img
                    src={fig.image}
                    alt={fig.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />

                  {/* Tooltip Overlay flotante en hover */}
                  <div className="absolute inset-0 bg-slate-950/90 p-1.5 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-opacity text-left z-20 pointer-events-none">
                    <div>
                      <span className="text-[8px] uppercase font-mono px-1 rounded bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/20 block w-fit">
                        {fig.scale}
                      </span>
                      <p className="text-[10px] font-bold text-white line-clamp-2 mt-0.5 leading-tight">
                        {fig.character}
                      </p>
                      <p className="text-[9px] text-slate-300 truncate mt-0.5">
                        {fig.manufacturer}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-amber-300">
                      ¥{fig.priceJPY.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ================= COLUMNA DERECHA (35% / 4 cols) ================= */}
        <div className="lg:col-span-4 space-y-5 sm:space-y-6 min-w-0">
          {/* 1. SECCIÓN: CLASSIFIEDS / MARKETPLACE */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-[#EAF3ED] border border-[#406D50]/20 flex items-center justify-center text-[#2D5A3E]">
                  <ShoppingBag className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                  Marketplace
                </h2>
              </div>

              <button
                onClick={() => onNavigateTab('marketplace')}
                className="text-[11px] text-[#406D50] hover:text-[#345941] font-medium flex items-center gap-0.5 group"
              >
                <span>Ver todo</span>
                <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* 5 recent listings */}
            <div className="space-y-2.5">
              {recentListings.map((listing) => {
                const photo =
                  listing.realPhotos?.[0] ||
                  '/images/community2.jpeg';

                return (
                  <div
                    key={listing.id}
                    onClick={() => {
                      if (listing.figureId) {
                        onSelectFigure(listing.figureId);
                      } else {
                        onNavigateTab('marketplace');
                      }
                    }}
                    className="group p-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-[#406D50]/50 hover:bg-[#EAF3ED]/20 transition-all flex items-center gap-3 cursor-pointer"
                  >
                    <div className="relative w-12 h-12 rounded overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                      <img
                        src={photo}
                        alt={listing.figureName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-mono text-slate-500 truncate">
                          {listing.manufacturer} • {listing.scale}
                        </span>
                        <span
                          className={`text-[9px] px-1.5 py-0.5 rounded font-semibold ${
                            listing.itemCondition.includes('Nuevo')
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {listing.itemCondition.includes('Nuevo')
                            ? 'Nuevo'
                            : 'Usado'}
                        </span>
                      </div>

                      <h4 className="text-xs font-bold text-slate-800 truncate group-hover:text-[#406D50]">
                        {listing.character} — {listing.figureName}
                      </h4>

                      <div className="flex items-center justify-between mt-1 text-[10px]">
                        <span className="font-mono font-bold text-[#D97706]">
                          ¥{listing.priceJPY.toLocaleString()}
                        </span>
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenUserProfile && onOpenUserProfile(listing.sellerId);
                          }}
                          className="text-slate-500 font-mono hover:text-[#406D50] cursor-pointer transition-colors"
                          title="Ver perfil del vendedor"
                        >
                          por {listing.sellerName}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. SECCIÓN: ACTIVITY / COMMUNITY */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-[#EAF3ED] border border-[#406D50]/20 flex items-center justify-center text-[#2D5A3E]">
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                  Actividad de la Comunidad
                </h2>
              </div>
              <span className="text-[10px] font-mono text-slate-400">En vivo</span>
            </div>

            {/* List of recent reviews and community activities */}
            <div className="space-y-3">
              {recentReviews.map((rev) => {
                const figure = figures.find((f) => f.id === rev.figureId);
                return (
                  <div
                    key={rev.id}
                    onClick={() => onSelectFigure(rev.figureId)}
                    className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 cursor-pointer hover:border-[#406D50]/40 hover:bg-[#EAF3ED]/10 transition-colors"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenUserProfile && onOpenUserProfile(rev.userId);
                        }}
                        className="flex items-center gap-1.5 truncate cursor-pointer group hover:text-[#406D50] transition-colors"
                        title="Ver perfil del coleccionista"
                      >
                        <img
                          src={rev.userAvatar}
                          alt={rev.userName}
                          className="w-4 h-4 rounded-full object-cover border border-slate-200 group-hover:border-[#406D50]"
                        />
                        <span className="font-semibold text-slate-800 truncate group-hover:text-[#406D50] transition-colors">
                          {rev.userName}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-2.5 h-2.5 ${
                              s <= rev.rating
                                ? 'text-amber-500 fill-amber-500'
                                : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-800 font-medium line-clamp-1">
                      {figure?.character || 'Figura'}
                    </p>

                    <p className="text-[11px] text-slate-600 italic line-clamp-2 leading-relaxed break-words">
                      "{rev.comment}"
                    </p>

                    <div className="flex items-center justify-between text-[9px] text-slate-500 font-mono pt-0.5">
                      <span>{rev.createdAt}</span>
                      <span>{rev.helpfulVotes} votos útiles</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};