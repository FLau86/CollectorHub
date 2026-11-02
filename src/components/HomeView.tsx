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
import { Figure, UserPhoto, MarketplaceListing, Review } from '../types';

interface HomeViewProps {
  onSelectFigure: (figureId: string) => void;
  onNavigateTab: (tab: 'catalog' | 'calendar' | 'pictures' | 'marketplace') => void;
  onOpenLightbox: (imageUrl: string, title?: string, subtitle?: string) => void;
  onOpenUserProfile?: (userId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  onSelectFigure,
  onNavigateTab,
  onOpenLightbox,
  onOpenUserProfile,
}) => {
  const { figures, userPhotos, listings, reviews } = useCollection();

  // Active featured photo state (defaults to first photo)
  const [selectedFeaturedPhotoId, setSelectedFeaturedPhotoId] = useState<string>(
    userPhotos[0]?.id || ''
  );

  const featuredPhoto: UserPhoto | undefined =
    userPhotos.find((p) => p.id === selectedFeaturedPhotoId) || userPhotos[0];

  // Thumbnail strip of 4 user photos
  const thumbnailPhotos = userPhotos.slice(0, 4);

  // Latest additions in database (sorted or sliced)
  const latestFigures = figures.slice(0, 20);

  // Top 5 classifieds
  const recentListings = listings.slice(0, 5);

  // Recent activity (merge recent reviews & photos)
  const recentReviews = reviews.slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* 2-Column MFC Portal Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ================= COLUMNA IZQUIERDA (65% / 8 cols) ================= */}
        <div className="lg:col-span-8 space-y-6">
          {/* 1. SECCIÓN: FEATURED PICTURE */}
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-4 sm:p-5 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Camera className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-sm font-bold text-zinc-100 tracking-tight">
                  Featured Picture
                </h2>
                <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-amber-400 border border-amber-500/20">
                  Comunidad
                </span>
              </div>

              <button
                onClick={() => onNavigateTab('pictures')}
                className="text-xs text-amber-400 hover:text-amber-300 font-mono flex items-center gap-1 group"
              >
                <span>Ver todas en Pictures</span>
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
                  className="group relative w-full h-72 sm:h-96 rounded-lg overflow-hidden bg-zinc-950 border border-zinc-800 cursor-pointer shadow-lg"
                >
                  <img
                    src={featuredPhoto.photoUrl}
                    alt={featuredPhoto.caption}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                  />

                  {/* Gradient overlay for readability */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent flex flex-col justify-between p-4">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded bg-black/70 backdrop-blur-sm text-[10px] font-mono text-zinc-300 border border-zinc-700">
                        Foto Destacada del Día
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
                        className="p-1.5 rounded-lg bg-black/70 backdrop-blur-sm text-zinc-300 hover:text-white hover:bg-black/90 border border-zinc-700 transition-colors"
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
                        className="text-base sm:text-lg font-extrabold text-zinc-100 hover:text-amber-400 transition-colors drop-shadow"
                      >
                        {featuredPhoto.figureName}
                      </h3>

                      <p className="text-xs text-zinc-300 drop-shadow line-clamp-1">
                        "{featuredPhoto.caption}"
                      </p>

                      <div className="flex items-center justify-between pt-1 text-[11px] text-zinc-400">
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenUserProfile && onOpenUserProfile(featuredPhoto.userId);
                          }}
                          className="flex items-center gap-2 cursor-pointer group hover:text-amber-400 transition-colors"
                          title="Ver perfil del coleccionista"
                        >
                          <img
                            src={featuredPhoto.userAvatar}
                            alt={featuredPhoto.userName}
                            className="w-5 h-5 rounded-full object-cover border border-amber-500/40 group-hover:border-amber-400"
                          />
                          <span className="text-zinc-200 font-medium group-hover:text-amber-400 transition-colors">
                            {featuredPhoto.userName}
                          </span>
                          <span className="font-mono text-zinc-400">
                            • {featuredPhoto.createdAt}
                          </span>
                        </div>

                        <div className="flex items-center gap-1 font-mono text-amber-400 bg-black/60 px-2 py-0.5 rounded border border-zinc-800">
                          <Heart className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                          <span>{featuredPhoto.likes} votos</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Row of 4 Clickable Thumbnails */}
                <div>
                  <div className="flex items-center justify-between text-[11px] text-zinc-400 font-mono mb-1.5">
                    <span>Otras tomas comunitarias (clic para seleccionar o ampliar):</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {thumbnailPhotos.map((photo) => {
                      const isSelected = photo.id === featuredPhoto.id;
                      return (
                        <div
                          key={photo.id}
                          onClick={() => setSelectedFeaturedPhotoId(photo.id)}
                          className={`relative aspect-square rounded-lg overflow-hidden bg-zinc-950 border cursor-pointer transition-all ${
                            isSelected
                              ? 'border-amber-500 ring-2 ring-amber-500/40'
                              : 'border-zinc-800 hover:border-zinc-600 opacity-75 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={photo.photoUrl}
                            alt={photo.caption}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-black/80 px-1 py-0.5 text-[9px] text-zinc-300 font-mono truncate text-center">
                            {photo.userName}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center text-zinc-500 text-xs">
                No hay fotos destacadas en este momento.
              </div>
            )}
          </div>

          {/* 2. SECCIÓN: DATABASES - LATEST ADDITIONS */}
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-4 sm:p-5 shadow-xl space-y-3.5">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <Grid className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-zinc-100 tracking-tight">
                    Databases - Latest Additions
                  </h2>
                  <p className="text-[11px] text-zinc-400 font-mono -mt-0.5">
                    Nuevos ingresos a la enciclopedia
                  </p>
                </div>
              </div>

              <button
                onClick={() => onNavigateTab('catalog')}
                className="text-xs text-amber-400 hover:text-amber-300 font-mono flex items-center gap-1 group"
              >
                <span>Ver catálogo completo</span>
                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </button>
            </div>

            {/* Compact grid of 8-10 items per row (MFC style) */}
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2">
              {latestFigures.map((fig) => (
                <div
                  key={fig.id}
                  onClick={() => onSelectFigure(fig.id)}
                  className="group relative aspect-square rounded-md overflow-hidden bg-[#16161c] border border-zinc-800/80 hover:border-amber-500/80 transition-all cursor-pointer shadow-sm"
                  title={`${fig.character} — ${fig.name} (${fig.manufacturer})`}
                >
                  <img
                    src={fig.image}
                    alt={fig.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                  />

                  {/* Tooltip Overlay flotante en hover */}
                  <div className="absolute inset-0 bg-black/90 p-1.5 flex flex-col justify-between opacity-0 group-hover:opacity-100 transition-opacity text-left z-20 pointer-events-none">
                    <div>
                      <span className="text-[8px] uppercase font-mono px-1 rounded bg-zinc-800 text-amber-400 border border-amber-500/30 block w-fit">
                        {fig.scale}
                      </span>
                      <p className="text-[10px] font-bold text-zinc-100 line-clamp-2 mt-0.5 leading-tight">
                        {fig.character}
                      </p>
                      <p className="text-[9px] text-zinc-400 truncate mt-0.5">
                        {fig.manufacturer}
                      </p>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-amber-400">
                      ¥{fig.priceJPY.toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ================= COLUMNA DERECHA (35% / 4 cols) ================= */}
        <div className="lg:col-span-4 space-y-6">
          {/* 1. SECCIÓN: CLASSIFIEDS / MARKETPLACE */}
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <ShoppingBag className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-sm font-bold text-zinc-100 tracking-tight">
                  Classifieds / Marketplace
                </h2>
              </div>

              <button
                onClick={() => onNavigateTab('marketplace')}
                className="text-[11px] text-amber-400 hover:text-amber-300 font-mono flex items-center gap-0.5 group"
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
                    className="group p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 hover:border-amber-500/50 transition-all flex items-center gap-3 cursor-pointer"
                  >
                    <div className="relative w-12 h-12 rounded overflow-hidden bg-zinc-950 flex-shrink-0 border border-zinc-800">
                      <img
                        src={photo}
                        alt={listing.figureName}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] font-mono text-zinc-400 truncate">
                          {listing.manufacturer} • {listing.scale}
                        </span>
                        <span
                          className={`text-[9px] px-1 rounded font-semibold ${
                            listing.itemCondition.includes('Nuevo')
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : 'bg-zinc-800 text-zinc-300'
                          }`}
                        >
                          {listing.itemCondition.includes('Nuevo')
                            ? 'Nuevo'
                            : 'Usado'}
                        </span>
                      </div>

                      <h4 className="text-xs font-bold text-zinc-200 truncate group-hover:text-amber-400">
                        {listing.character} — {listing.figureName}
                      </h4>

                      <div className="flex items-center justify-between mt-1 text-[10px]">
                        <span className="font-mono font-bold text-amber-400">
                          ¥{listing.priceJPY.toLocaleString()}
                        </span>
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenUserProfile && onOpenUserProfile(listing.sellerId);
                          }}
                          className="text-zinc-500 font-mono hover:text-amber-400 cursor-pointer transition-colors"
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
          <div className="bg-[#121216] border border-zinc-800/80 rounded-xl p-4 shadow-xl space-y-3">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
                  <TrendingUp className="w-3.5 h-3.5" />
                </div>
                <h2 className="text-sm font-bold text-zinc-100 tracking-tight">
                  Activity / Community
                </h2>
              </div>
              <span className="text-[10px] font-mono text-zinc-500">En vivo</span>
            </div>

            {/* List of recent reviews and community activities */}
            <div className="space-y-3">
              {recentReviews.map((rev) => {
                const figure = figures.find((f) => f.id === rev.figureId);
                return (
                  <div
                    key={rev.id}
                    onClick={() => onSelectFigure(rev.figureId)}
                    className="p-2.5 rounded-lg bg-zinc-900/40 border border-zinc-800/80 space-y-1.5 cursor-pointer hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex items-center justify-between text-[11px]">
                      <div
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenUserProfile && onOpenUserProfile(rev.userId);
                        }}
                        className="flex items-center gap-1.5 truncate cursor-pointer group hover:text-amber-400 transition-colors"
                        title="Ver perfil del coleccionista"
                      >
                        <img
                          src={rev.userAvatar}
                          alt={rev.userName}
                          className="w-4 h-4 rounded-full object-cover border border-amber-500/20 group-hover:border-amber-400"
                        />
                        <span className="font-semibold text-zinc-300 truncate group-hover:text-amber-400 transition-colors">
                          {rev.userName}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star
                            key={s}
                            className={`w-2.5 h-2.5 ${
                              s <= rev.rating
                                ? 'text-amber-400 fill-amber-400'
                                : 'text-zinc-700'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-zinc-300 font-medium line-clamp-1">
                      {figure?.character || 'Figura'}
                    </p>

                    <p className="text-[11px] text-zinc-400 italic line-clamp-2 leading-relaxed">
                      "{rev.comment}"
                    </p>

                    <div className="flex items-center justify-between text-[9px] text-zinc-500 font-mono pt-0.5">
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
