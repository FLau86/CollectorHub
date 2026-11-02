import React, { useState } from 'react';
import {
  Coins,
  Settings,
  Sparkles,
  CheckCircle2,
  Clock,
  Heart,
  Grid,
  Calendar,
  Layers,
  Camera,
  FolderHeart,
  Plus,
  Trash2,
  ArrowRight,
  ExternalLink,
  Shield,
  Search,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import { CollectionStatus, Figure } from '../types';

interface ProfileViewProps {
  onOpenEditProfile: () => void;
  onOpenFigure: (figureId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  onOpenEditProfile,
  onOpenFigure,
}) => {
  const { user } = useAuth();
  const {
    figures,
    collectionItems,
    userPhotos,
    setFigureStatus,
    removeFigureFromCollection,
    collectionStats,
  } = useCollection();

  const [activeTab, setActiveTab] = useState<
    'owned' | 'ordered' | 'wished' | 'photos' | 'custom_lists'
  >('owned');

  const [localSearch, setLocalSearch] = useState<string>('');
  const [selectedCustomList, setSelectedCustomList] = useState<string>('all');

  if (!user) {
    return (
      <div className="py-20 text-center rounded-xl bg-[#121216] border border-zinc-800">
        <p className="text-zinc-400">Inicia sesión para ver tu perfil de coleccionista.</p>
      </div>
    );
  }

  // Filter figures in collection by current status
  const currentTabItems = collectionItems.filter((ci) => {
    if (activeTab === 'custom_lists') {
      if (selectedCustomList === 'all') return ci.customLists.length > 0;
      return ci.customLists.includes(selectedCustomList);
    }
    return ci.status === activeTab;
  });

  // Match with full figure data and apply local search (RF-22)
  const displayedFigures = currentTabItems
    .map((item) => {
      const fig = figures.find((f) => f.id === item.figureId);
      return { item, fig };
    })
    .filter(({ fig }) => {
      if (!fig) return false;
      if (localSearch.trim()) {
        const q = localSearch.toLowerCase();
        return (
          fig.name.toLowerCase().includes(q) ||
          fig.character.toLowerCase().includes(q) ||
          fig.franchise.toLowerCase().includes(q) ||
          fig.manufacturer.toLowerCase().includes(q)
        );
      }
      return true;
    });

  // User uploaded photos
  const myPhotos = userPhotos.filter((p) => p.userId === user.uid);

  // Unlocked showcases
  const unlockedShowcases = user.showcases.filter((s) => s.unlocked);

  return (
    <div className="space-y-8 pb-16">
      {/* FULL-WIDTH CUSTOM COVER BANNER & PROFILE HEADER (RF-41) */}
      <div className="relative rounded-2xl overflow-hidden border border-zinc-800/80 bg-[#121216] shadow-2xl">
        {/* Banner image with overlay */}
        <div className="h-48 sm:h-64 w-full relative overflow-hidden bg-zinc-950">
          <img
            src={user.coverUrl}
            alt="Profile Cover"
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121216] via-[#121216]/50 to-transparent" />
        </div>

        {/* Profile Info Row */}
        <div className="px-6 pb-6 pt-0 relative flex flex-col sm:flex-row sm:items-end justify-between gap-4 -mt-16 sm:-mt-20">
          {/* Avatar and names */}
          <div className="flex items-end gap-4">
            <div className="relative">
              <img
                src={user.avatarUrl}
                alt={user.displayName}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-amber-500 shadow-2xl bg-zinc-900"
              />
              <span className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500 text-black shadow">
                PRO
              </span>
            </div>

            <div className="mb-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black text-zinc-100 tracking-tight">
                  {user.displayName}
                </h1>
                {user.role === 'admin' && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    Administrador
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400 font-mono mt-0.5">{user.email}</p>
              <p className="text-xs text-zinc-300 max-w-xl mt-2 line-clamp-2 leading-relaxed">
                {user.bio}
              </p>
            </div>
          </div>

          {/* Action buttons & Points */}
          <div className="flex items-center gap-3 flex-wrap self-start sm:self-end">
            {/* Points pill (RF-38, RF-39) */}
            <div className="px-3.5 py-2 rounded-xl bg-zinc-900/90 border border-amber-500/40 text-right">
              <div className="flex items-center gap-1.5 text-amber-400 font-mono font-bold text-sm">
                <Coins className="w-4 h-4 text-amber-400" />
                <span>{user.points.toLocaleString()}</span>
                <span className="text-[11px] text-amber-500/80">PTS</span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono block">
                Racha: {user.loginStreak} días consecutivos
              </span>
            </div>

            <button
              onClick={onOpenEditProfile}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-colors shadow-lg shadow-amber-500/20"
            >
              <Settings className="w-4 h-4" />
              Editar Perfil & Vitrinas
            </button>
          </div>
        </div>

        {/* Statistical Summary Bar (RF-25) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 border-t border-zinc-800/80 divide-x divide-zinc-800/80 bg-zinc-950/40 text-center py-3 text-xs">
          <div>
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">
              Poseídos (Owned)
            </span>
            <span className="text-base font-bold text-emerald-400 font-mono mt-0.5 block">
              {collectionStats.totalOwned}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">
              En Camino (Ordered)
            </span>
            <span className="text-base font-bold text-sky-400 font-mono mt-0.5 block">
              {collectionStats.totalOrdered}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">
              Deseados (Wishlist)
            </span>
            <span className="text-base font-bold text-amber-400 font-mono mt-0.5 block">
              {collectionStats.totalWished}
            </span>
          </div>

          <div>
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">
              Valor Total Estimado (JPY)
            </span>
            <span className="text-base font-bold text-amber-400 font-mono mt-0.5 block">
              ¥{collectionStats.totalValueJPY.toLocaleString()}
            </span>
          </div>

          <div className="col-span-2 sm:col-span-1">
            <span className="text-[10px] font-mono text-zinc-400 uppercase block">
              Equivalente en USD
            </span>
            <span className="text-base font-bold text-zinc-200 font-mono mt-0.5 block">
              ${collectionStats.totalValueUSD.toLocaleString()} USD
            </span>
          </div>
        </div>
      </div>

      {/* STEAM-STYLE MODULAR PROFILE SHOWCASES (RF-40, RF-41) */}
      <div className="space-y-6">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
          <h2 className="text-base font-bold text-zinc-100 flex items-center gap-2">
            <Layers className="w-4 h-4 text-amber-500" />
            Vitrinas y Expositores de Perfil
          </h2>
          <button
            onClick={onOpenEditProfile}
            className="text-xs text-amber-400 hover:text-amber-300 font-semibold"
          >
            Configurar en Editar Perfil →
          </button>
        </div>

        {unlockedShowcases.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-[#121216] border border-dashed border-zinc-800">
            <p className="text-zinc-400 text-xs">
              No tienes vitrinas activadas aún. Desbloquéalas usando tus puntos desde el menú "Editar Perfil".
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {unlockedShowcases.map((showcase) => (
              <div
                key={showcase.id}
                className="rounded-2xl bg-[#121216] border border-zinc-800/80 p-5 space-y-4 shadow-xl relative overflow-hidden"
              >
                {/* Showcase title banner */}
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
                  <div>
                    <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      {showcase.title}
                    </h3>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {showcase.description}
                    </p>
                  </div>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-zinc-900 text-amber-400 border border-zinc-700">
                    {showcase.slots.length} / {showcase.maxSlots} Ranuras Asignadas
                  </span>
                </div>

                {/* Slots display */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                  {Array.from({ length: showcase.maxSlots }).map((_, slotIdx) => {
                    const assigned = showcase.slots.find(
                      (s) => s.slotIndex === slotIdx
                    );
                    const fig = assigned
                      ? figures.find((f) => f.id === assigned.itemId)
                      : null;

                    if (fig) {
                      return (
                        <div
                          key={slotIdx}
                          onClick={() => onOpenFigure(fig.id)}
                          className="group relative rounded-xl overflow-hidden bg-gradient-to-b from-[#181822] to-black border border-zinc-800 hover:border-amber-500/80 cursor-pointer transition-all shadow-md"
                        >
                          <div className="aspect-[3/4] overflow-hidden p-1.5">
                            <img
                              src={fig.image}
                              alt={fig.name}
                              className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform"
                            />
                          </div>

                          {/* Base pedestal indicator */}
                          <div className="p-2 border-t border-zinc-800/80 bg-black/60 text-center">
                            <span className="text-[11px] font-bold text-zinc-100 block truncate group-hover:text-amber-400">
                              {fig.character}
                            </span>
                            <span className="text-[9px] font-mono text-zinc-400 block truncate">
                              {fig.scale} • {fig.manufacturer}
                            </span>
                          </div>
                        </div>
                      );
                    }

                    return (
                      <div
                        key={slotIdx}
                        onClick={onOpenEditProfile}
                        className="group aspect-[3/4] rounded-xl border border-dashed border-zinc-800 hover:border-amber-500/60 bg-zinc-950/40 p-3 flex flex-col items-center justify-center cursor-pointer transition-colors text-center"
                      >
                        <Plus className="w-6 h-6 text-zinc-600 group-hover:text-amber-400 transition-colors mb-1" />
                        <span className="text-[10px] text-zinc-500 font-mono group-hover:text-zinc-300">
                          Ranura {slotIdx + 1}
                        </span>
                        <span className="text-[9px] text-zinc-400 mt-1">
                          + Asignar figura
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* USER INVENTORY TABS (RF-22) */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-2">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
            <button
              onClick={() => setActiveTab('owned')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'owned'
                  ? 'bg-emerald-500 text-black'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Poseídos ({collectionStats.totalOwned})
            </button>
            <button
              onClick={() => setActiveTab('ordered')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'ordered'
                  ? 'bg-sky-500 text-black'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              En Camino ({collectionStats.totalOrdered})
            </button>
            <button
              onClick={() => setActiveTab('wished')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'wished'
                  ? 'bg-amber-500 text-black'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Deseados ({collectionStats.totalWished})
            </button>
            <button
              onClick={() => setActiveTab('photos')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'photos'
                  ? 'bg-purple-500 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Mis Fotos ({myPhotos.length})
            </button>
            <button
              onClick={() => setActiveTab('custom_lists')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                activeTab === 'custom_lists'
                  ? 'bg-zinc-800 text-amber-400 border border-amber-500/40'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Listas Especiales
            </button>
          </div>

          {/* Local inventory search filter (RF-22) */}
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
            <input
              type="text"
              placeholder="Buscar en mi inventario..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="pl-8 pr-3 py-1 rounded-md bg-[#121216] border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        {/* Custom Lists Selector if on custom_lists tab (RF-23) */}
        {activeTab === 'custom_lists' && (
          <div className="flex items-center gap-2 flex-wrap pb-2">
            <button
              onClick={() => setSelectedCustomList('all')}
              className={`px-2.5 py-1 rounded text-xs font-mono ${
                selectedCustomList === 'all'
                  ? 'bg-amber-500 text-black font-bold'
                  : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
              }`}
            >
              Todas las Listas
            </button>
            {user.customLists.map((cl) => (
              <button
                key={cl}
                onClick={() => setSelectedCustomList(cl)}
                className={`px-2.5 py-1 rounded text-xs font-mono ${
                  selectedCustomList === cl
                    ? 'bg-amber-500 text-black font-bold'
                    : 'bg-zinc-900 text-zinc-400 border border-zinc-800'
                }`}
              >
                {cl}
              </button>
            ))}
          </div>
        )}

        {/* Photos Tab */}
        {activeTab === 'photos' ? (
          <div>
            {myPhotos.length === 0 ? (
              <p className="text-xs text-zinc-400 py-12 text-center rounded-xl bg-[#121216] border border-zinc-800">
                Aún no has compartido fotos de tu colección. Sube fotos desde la ficha técnica de cualquier figura para ganar 100 PTS.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {myPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="group relative aspect-square rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shadow-md"
                  >
                    <img
                      src={photo.photoUrl}
                      alt={photo.caption}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent p-2.5 flex flex-col justify-end">
                      <span className="text-xs font-bold text-zinc-100 line-clamp-1">
                        {photo.figureName}
                      </span>
                      <p className="text-[11px] text-zinc-300 line-clamp-2 mt-0.5">
                        {photo.caption}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Figures Inventory Grid */
          <div>
            {displayedFigures.length === 0 ? (
              <div className="py-16 text-center rounded-xl bg-[#121216] border border-zinc-800">
                <p className="text-zinc-300 text-xs">
                  No hay figuras en esta sección de tu inventario.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
                {displayedFigures.map(({ item, fig }) => {
                  if (!fig) return null;

                  return (
                    <div
                      key={item.id}
                      onClick={() => onOpenFigure(fig.id)}
                      className="group relative aspect-square rounded-xl overflow-hidden bg-[#121216] border border-zinc-800/80 hover:border-amber-500/60 cursor-pointer shadow-md select-none"
                    >
                      <img
                        src={fig.image}
                        alt={fig.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />

                      {/* Status indicator badge */}
                      <div className="absolute top-1.5 left-1.5">
                        {item.status === 'owned' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500 text-black">
                            OWNED
                          </span>
                        )}
                        {item.status === 'ordered' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-sky-500 text-black">
                            ORDERED
                          </span>
                        )}
                        {item.status === 'wished' && (
                          <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500 text-black">
                            WISHED
                          </span>
                        )}
                      </div>

                      {/* Hover Overlay with 1-click state transition (RF-21) and remove (RF-24) */}
                      <div className="absolute inset-0 bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-between text-left">
                        <div>
                          <span className="text-[10px] font-mono text-amber-400 block">
                            {fig.scale} • {fig.manufacturer}
                          </span>
                          <h4 className="text-xs font-bold text-zinc-100 line-clamp-2 mt-0.5">
                            {fig.character}
                          </h4>
                          <span className="text-[11px] font-mono font-bold text-amber-400 mt-1 block">
                            ¥{fig.priceJPY.toLocaleString()}
                          </span>
                        </div>

                        {/* State transitions (RF-21) */}
                        <div className="pt-2 border-t border-zinc-800 space-y-1">
                          {item.status === 'ordered' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setFigureStatus(fig.id, 'owned'); // 1-click move from Ordered to Owned!
                              }}
                              className="w-full py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-black font-semibold text-[10px] flex items-center justify-center gap-1"
                              title="¡Llegó a mi puerta! Mover a Poseídos (Owned)"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Marcar Recibido (Owned)
                            </button>
                          )}

                          {item.status === 'wished' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setFigureStatus(fig.id, 'ordered');
                              }}
                              className="w-full py-1 rounded bg-sky-500 hover:bg-sky-400 text-black font-semibold text-[10px] flex items-center justify-center gap-1"
                            >
                              <Clock className="w-3 h-3" />
                              Mover a En Camino (Ord)
                            </button>
                          )}

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFigureFromCollection(fig.id); // Remove (RF-24)
                            }}
                            className="w-full py-0.5 rounded text-[9px] text-zinc-400 hover:text-red-400 hover:bg-zinc-900 flex items-center justify-center gap-1"
                          >
                            <Trash2 className="w-2.5 h-2.5" />
                            Quitar de inventario
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
