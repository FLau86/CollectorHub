import React, { useState } from 'react';
import {
  Coins,
  Settings,
  Sparkles,
  CheckCircle2,
  Clock,
  Heart,
  Camera,
  Plus,
  ShieldCheck,
  Calendar,
  Layers,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import { CollectionStatus } from '../types';

interface ProfileViewProps {
  onOpenEditProfile: () => void;
  onOpenFigure: (figureId: string) => void;
  onOpenLightbox?: (url: string, title?: string, subtitle?: string) => void;
  initialTab?: 'owned' | 'ordered' | 'wished';
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  onOpenEditProfile,
  onOpenFigure,
  onOpenLightbox,
  initialTab = 'owned',
}) => {
  const { user } = useAuth();
  const {
    figures,
    collectionItems,
    userPhotos,
    collectionStats,
  } = useCollection();

  const [activeTab, setActiveTab] = useState<'owned' | 'ordered' | 'wished'>(initialTab);
  const [collectionFilter, setCollectionFilter] = useState<string>('');

  if (!user) {
    return (
      <div className="py-20 text-center rounded-xl bg-[#121216]/90 backdrop-blur-md border border-zinc-800 max-w-xl mx-auto my-12 p-8">
        <p className="text-zinc-400 text-sm">Inicia sesión para visualizar tu perfil de coleccionista.</p>
      </div>
    );
  }

  // Filter figures for the selected tab (Owned, Ordered, Wished)
  const currentTabItems = collectionItems.filter((ci) => ci.status === activeTab);

  const displayedFigures = currentTabItems
    .map((item) => {
      const fig = figures.find((f) => f.id === item.figureId);
      return { item, fig };
    })
    .filter(({ fig }) => {
      if (!fig) return false;
      if (collectionFilter.trim()) {
        const q = collectionFilter.toLowerCase();
        return (
          fig.name.toLowerCase().includes(q) ||
          fig.character.toLowerCase().includes(q) ||
          fig.franchise.toLowerCase().includes(q) ||
          fig.manufacturer.toLowerCase().includes(q)
        );
      }
      return true;
    });

  // User uploaded community photos
  const myPhotos = userPhotos.filter((p) => p.userId === user.uid);

  // Extract 4 Grail / Featured slots from user's showcases
  const featuredShowcase =
    user.showcases.find((s) => s.type === 'featured_figures' || s.type === 'grails_showcase') ||
    user.showcases.find((s) => s.unlocked) ||
    user.showcases[0];

  const grailSlots = Array.from({ length: 4 }).map((_, slotIdx) => {
    const assigned = featuredShowcase?.slots.find((s) => s.slotIndex === slotIdx);
    const figure =
      assigned && assigned.itemType === 'figure'
        ? figures.find((f) => f.id === assigned.itemId)
        : null;
    return { slotIdx, assigned, figure };
  });

  return (
    /* 1. Fullscreen background container with user's customized cover */
    <div
      className="min-h-screen w-full bg-cover bg-center bg-fixed relative"
      style={{
        backgroundImage: `url("${
          user.coverUrl ||
          'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600&auto=format&fit=crop&q=80'
        }")`,
      }}
    >
      {/* Dark tint overlay for readability while keeping side margins visible */}
      <div className="absolute inset-0 bg-black/75 backdrop-blur-[1px] pointer-events-none" />

      {/* Centered container with fixed max-width (MyFigureCollection / Steam style) */}
      <div className="relative max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* 2. Cabecera y datos de usuario */}
        <div className="bg-[#121216]/90 backdrop-blur-md border border-zinc-800 rounded-xl p-5 sm:p-6 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          {/* Left: Square avatar with amber border & User details */}
          <div className="flex items-start sm:items-center gap-4">
            <img
              src={user.avatarUrl}
              alt={user.displayName}
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg object-cover border-2 border-amber-500/80 shadow-xl bg-zinc-900 flex-shrink-0"
            />

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-zinc-100 tracking-tight">
                  {user.displayName}
                </h1>
                {user.role === 'admin' && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Administrador
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-300 max-w-xl leading-relaxed line-clamp-2">
                {user.bio || 'Coleccionista activo en la base de datos de CollectorHub.'}
              </p>

              <div className="flex items-center gap-4 text-[11px] text-zinc-400 font-mono pt-1">
                <span className="flex items-center gap-1 text-zinc-400">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  Miembro desde {user.createdAt || '2023'}
                </span>
                <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  100% Reputación Positiva
                </span>
              </div>
            </div>
          </div>

          {/* Right: Highlighted points balance & Edit Profile Button */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-3 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-800/80">
            <div className="px-3.5 py-1.5 rounded-lg bg-zinc-900/90 border border-amber-500/40 text-left sm:text-right">
              <span className="text-[10px] font-mono uppercase text-zinc-400 block">
                Saldo de Puntos
              </span>
              <div className="flex items-center gap-1.5 text-amber-400 font-mono font-extrabold text-base">
                <Coins className="w-4 h-4 text-amber-400" />
                <span>{user.points.toLocaleString()}</span>
                <span className="text-[11px] text-amber-500/90 font-bold">PTS</span>
              </div>
            </div>

            <button
              onClick={onOpenEditProfile}
              className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-colors shadow-lg shadow-amber-500/20 flex-shrink-0"
            >
              <Settings className="w-4 h-4" />
              Editar Perfil
            </button>
          </div>
        </div>

        {/* 3. Estructura en 2 Columnas (65% / 35%) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* ================= COLUMNA PRINCIPAL (65% / 8 cols) ================= */}
          <div className="lg:col-span-8 space-y-6">
            {/* Expositor de "Griales / Figuras Destacadas" (4 ranuras cuadradas) */}
            <div className="bg-[#121216]/90 backdrop-blur-md border border-zinc-800 rounded-xl p-5 shadow-xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <h2 className="text-sm font-bold text-zinc-100">
                    Griales / Figuras Destacadas
                  </h2>
                </div>
                <button
                  onClick={onOpenEditProfile}
                  className="text-[11px] font-mono text-amber-400 hover:text-amber-300 font-semibold"
                >
                  Modificar vitrina →
                </button>
              </div>

              {/* 4 Interactive square slots with dark pedestal aesthetic */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {grailSlots.map(({ slotIdx, assigned, figure }) => {
                  const customSlotTitle = assigned?.customTitle;

                  if (figure) {
                    return (
                      <div
                        key={slotIdx}
                        onClick={() => onOpenFigure(figure.id)}
                        className="group relative aspect-square rounded-xl overflow-hidden bg-[#16161c] border border-amber-500/30 hover:border-amber-400 transition-all cursor-pointer shadow-inner flex flex-col justify-end"
                      >
                        <img
                          src={figure.image}
                          alt={figure.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />

                        {/* Pedestal label with gold accent */}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-2 text-center border-t border-amber-500/20">
                          {customSlotTitle && (
                            <span className="text-[9px] font-mono uppercase text-amber-400 font-bold tracking-wider block">
                              ★ {customSlotTitle}
                            </span>
                          )}
                          <p className="text-[11px] font-bold text-zinc-100 truncate group-hover:text-amber-400">
                            {figure.character}
                          </p>
                          <p className="text-[9px] font-mono text-zinc-400 truncate">
                            {figure.scale} • {figure.manufacturer}
                          </p>
                        </div>

                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity p-2.5 flex flex-col justify-between text-left">
                          <div>
                            <span className="text-[9px] uppercase font-mono px-1 rounded bg-zinc-800 text-amber-400 border border-amber-500/30">
                              {figure.scale}
                            </span>
                            <p className="text-xs font-bold text-zinc-100 line-clamp-2 mt-1 leading-snug">
                              {figure.name}
                            </p>
                            <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
                              {figure.manufacturer}
                            </p>
                          </div>
                          <span className="text-xs font-mono font-bold text-amber-400">
                            ¥{figure.priceJPY.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  if (assigned?.itemType === 'custom' && assigned.customImage) {
                    return (
                      <div
                        key={slotIdx}
                        onClick={onOpenEditProfile}
                        className="group relative aspect-square rounded-xl overflow-hidden bg-[#16161c] border border-amber-500/30 hover:border-amber-400 transition-all cursor-pointer shadow-inner flex flex-col justify-end"
                      >
                        <img
                          src={assigned.customImage}
                          alt={assigned.customTitle || 'Exhibición Personalizada'}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />

                        {/* Pedestal label */}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-2 text-center border-t border-amber-500/20">
                          <p className="text-[11px] font-bold text-amber-400 truncate">
                            {assigned.customTitle || 'Coleccionable'}
                          </p>
                          <p className="text-[9px] font-mono text-zinc-400 truncate">
                            {assigned.customSubtitle || 'Foto Personal'}
                          </p>
                        </div>

                        {/* Hover Overlay */}
                        <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between text-left">
                          <div>
                            <span className="text-[9px] uppercase font-mono px-1 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">
                              Personalizada
                            </span>
                            <p className="text-xs font-bold text-zinc-100 line-clamp-2 mt-1 leading-snug">
                              {assigned.customTitle || 'Exhibición Personal'}
                            </p>
                            <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
                              {assigned.customSubtitle || 'Foto subida por usuario'}
                            </p>
                          </div>
                          <span className="text-[10px] font-mono text-amber-400">
                            Editar en vitrina →
                          </span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={slotIdx}
                      onClick={onOpenEditProfile}
                      className="group aspect-square rounded-xl border border-dashed border-amber-500/30 hover:border-amber-400 bg-[#16161c] p-2 flex flex-col items-center justify-center cursor-pointer transition-all text-center shadow-inner"
                    >
                      <Plus className="w-5 h-5 text-zinc-600 group-hover:text-amber-400 transition-colors mb-1" />
                      <span className="text-[10px] text-zinc-400 font-mono group-hover:text-zinc-200">
                        Ranura {slotIdx + 1}
                      </span>
                      <span className="text-[9px] text-amber-400/80 mt-0.5">
                        + Asignar figura
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Colección del Usuario con Pestañas y Cuadrícula Densa */}
            <div className="bg-[#121216]/90 backdrop-blur-md border border-zinc-800 rounded-xl p-5 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-3">
                {/* Tabs for Owned, Ordered, Wished */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setActiveTab('owned')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                      activeTab === 'owned'
                        ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                        : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900/60'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Owned ({collectionStats.totalOwned})</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('ordered')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                      activeTab === 'ordered'
                        ? 'bg-sky-500 text-black shadow-md shadow-sky-500/20'
                        : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900/60'
                    }`}
                  >
                    <Clock className="w-3.5 h-3.5" />
                    <span>Ordered ({collectionStats.totalOrdered})</span>
                  </button>

                  <button
                    onClick={() => setActiveTab('wished')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                      activeTab === 'wished'
                        ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                        : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900/60'
                    }`}
                  >
                    <Heart className="w-3.5 h-3.5" />
                    <span>Wished ({collectionStats.totalWished})</span>
                  </button>
                </div>

                {/* Quick filter input */}
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Filtrar figuras..."
                    value={collectionFilter}
                    onChange={(e) => setCollectionFilter(e.target.value)}
                    className="w-full sm:w-44 pl-8 pr-2.5 py-1 rounded-md bg-zinc-900/80 border border-zinc-700/80 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Cuadrícula densa de miniaturas compactas (grid-cols-6 sm:grid-cols-8 gap-2) */}
              {displayedFigures.length === 0 ? (
                <div className="py-12 text-center text-zinc-500 text-xs">
                  <p>No hay artículos en esta categoría.</p>
                </div>
              ) : (
                <div className="grid grid-cols-6 sm:grid-cols-8 gap-2">
                  {displayedFigures.map(({ item, fig }) => {
                    if (!fig) return null;

                    return (
                      <div
                        key={item.id}
                        onClick={() => onOpenFigure(fig.id)}
                        className="group relative aspect-square rounded-md overflow-hidden bg-zinc-900 border border-zinc-800/80 hover:border-amber-500/80 cursor-pointer transition-all shadow select-none"
                      >
                        <img
                          src={fig.image}
                          alt={fig.name}
                          loading="lazy"
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />

                        {/* Dark hover overlay with key info */}
                        <div className="absolute inset-0 bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 flex flex-col justify-between text-left z-20">
                          <div>
                            <span className="text-[9px] font-mono text-amber-400 uppercase leading-none block">
                              {fig.scale}
                            </span>
                            <p className="text-[10px] font-bold text-zinc-100 line-clamp-2 mt-0.5 leading-tight">
                              {fig.character}
                            </p>
                          </div>
                          <span className="text-[10px] font-mono font-bold text-amber-400 block truncate">
                            ¥{fig.priceJPY.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* ================= COLUMNA LATERAL (35% / 4 cols) ================= */}
          <div className="lg:col-span-4 space-y-6">
            {/* Panel de Estadísticas (Total figuras y valor estimado) */}
            <div className="bg-[#121216]/90 backdrop-blur-md border border-zinc-800 rounded-xl p-5 shadow-xl space-y-4">
              <h2 className="text-sm font-bold text-zinc-100 border-b border-zinc-800/80 pb-2.5">
                Estadísticas de la Colección
              </h2>

              <div className="space-y-3 text-xs">
                {/* Total count */}
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/60 border border-zinc-800/80">
                  <span className="text-zinc-400">Total en Colección</span>
                  <span className="font-mono font-bold text-zinc-100 text-sm">
                    {collectionStats.totalOwned + collectionStats.totalOrdered} figuras
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                    <span className="text-[10px] font-mono text-zinc-400 block">Poseídas</span>
                    <span className="font-mono font-bold text-emerald-400 text-sm block mt-0.5">
                      {collectionStats.totalOwned}
                    </span>
                  </div>
                  <div className="p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                    <span className="text-[10px] font-mono text-zinc-400 block">En camino</span>
                    <span className="font-mono font-bold text-sky-400 text-sm block mt-0.5">
                      {collectionStats.totalOrdered}
                    </span>
                  </div>
                  <div className="p-2 rounded bg-zinc-900/60 border border-zinc-800/80">
                    <span className="text-[10px] font-mono text-zinc-400 block">Deseadas</span>
                    <span className="font-mono font-bold text-amber-400 text-sm block mt-0.5">
                      {collectionStats.totalWished}
                    </span>
                  </div>
                </div>

                {/* Estimated Value */}
                <div className="p-3 rounded-lg bg-gradient-to-br from-amber-500/10 via-zinc-900/80 to-zinc-900/80 border border-amber-500/30 space-y-1">
                  <span className="text-[10px] uppercase font-mono text-amber-400 font-bold block">
                    Valor Monetario Estimado
                  </span>
                  <div className="flex items-baseline justify-between">
                    <span className="text-lg font-mono font-black text-amber-400">
                      ¥{collectionStats.totalValueJPY.toLocaleString()} JPY
                    </span>
                    <span className="text-xs font-mono text-zinc-300">
                      ${collectionStats.totalValueUSD.toLocaleString()} USD
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-tight pt-1">
                    Calculado en base a precios oficiales y adquisiciones de figuras poseídas.
                  </p>
                </div>
              </div>
            </div>

            {/* Panel de "Fotos subidas por el usuario" (Cuadrícula compacta de 3 columnas) */}
            <div className="bg-[#121216]/90 backdrop-blur-md border border-zinc-800 rounded-xl p-5 shadow-xl space-y-3.5">
              <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <Camera className="w-4 h-4 text-amber-400" />
                  <h2 className="text-sm font-bold text-zinc-100">
                    Fotos del Usuario ({myPhotos.length})
                  </h2>
                </div>
              </div>

              {/* Compact 3-column photo grid */}
              {myPhotos.length === 0 ? (
                <div className="py-8 text-center text-zinc-500 text-xs space-y-1">
                  <p>Aún no has subido fotografías reales.</p>
                  <p className="text-[11px] text-zinc-400">
                    Comparte fotos desde la ficha de cualquier figura para ganar 100 PTS.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {myPhotos.map((photo) => (
                    <div
                      key={photo.id}
                      onClick={() => onOpenFigure(photo.figureId)}
                      className="group relative aspect-square rounded-md overflow-hidden bg-zinc-900 border border-zinc-800/80 hover:border-amber-500/80 cursor-pointer transition-all shadow"
                    >
                      <img
                        src={photo.photoUrl}
                        alt={photo.caption}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 flex flex-col justify-end text-left text-[9px] text-zinc-200">
                        <p className="line-clamp-2 leading-tight font-medium">
                          {photo.caption}
                        </p>
                        <span className="text-amber-400 font-mono mt-0.5 flex items-center gap-0.5">
                          ❤️ {photo.likes}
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
    </div>
  );
};
