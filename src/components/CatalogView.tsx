import React, { useState, useMemo } from 'react';
import {
  Filter,
  Grid,
  Calendar,
  Plus,
  Eye,
  EyeOff,
  Star,
  CheckCircle2,
  Clock,
  Heart,
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  Tag,
  Sparkles,
} from 'lucide-react';
import { Figure, FigureCategory, CollectionStatus } from '../types';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';

interface CatalogViewProps {
  onSelectFigure: (figureId: string) => void;
  onOpenAddFigureModal: () => void;
  onSwitchToCalendar: () => void;
  searchQuery: string;
}

export const CatalogView: React.FC<CatalogViewProps> = ({
  onSelectFigure,
  onOpenAddFigureModal,
  onSwitchToCalendar,
  searchQuery,
}) => {
  const { figures, getFigureStatus, setFigureStatus, toggleHideFigure } = useCollection();
  const { user } = useAuth();

  // Multi-criteria filters (RF-12)
  const [selectedScale, setSelectedScale] = useState<string>('all');
  const [selectedMaker, setSelectedMaker] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'price_asc' | 'price_desc' | 'rating'>('date_desc');
  const [showFiltersPanel, setShowFiltersPanel] = useState<boolean>(false);

  // Extract distinct manufacturers and scales from data
  const manufacturers = useMemo(() => {
    const list = Array.from(new Set(figures.map((f) => f.manufacturer)));
    return list.sort();
  }, [figures]);

  const scales = useMemo(() => {
    const list = Array.from(new Set(figures.map((f) => f.scale)));
    return list.sort();
  }, [figures]);

  // Filter & sort logic (RF-11, RF-12, RF-13)
  const filteredFigures = useMemo(() => {
    return figures
      .filter((fig) => {
        // If hidden and not admin, skip
        if (fig.hidden && user?.role !== 'admin') return false;

        // Text search (RF-11)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = fig.name.toLowerCase().includes(q);
          const matchChar = fig.character.toLowerCase().includes(q);
          const matchFran = fig.franchise.toLowerCase().includes(q);
          const matchMaker = fig.manufacturer.toLowerCase().includes(q);
          if (!matchName && !matchChar && !matchFran && !matchMaker) return false;
        }

        // Scale
        if (selectedScale !== 'all' && fig.scale !== selectedScale) return false;

        // Maker
        if (selectedMaker !== 'all' && fig.manufacturer !== selectedMaker) return false;

        // Category
        if (selectedCategory !== 'all' && fig.category !== selectedCategory) return false;

        // Year
        if (selectedYear !== 'all' && fig.year.toString() !== selectedYear) return false;

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'date_desc') {
          return new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
        }
        if (sortBy === 'date_asc') {
          return new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime();
        }
        if (sortBy === 'price_asc') {
          return a.priceJPY - b.priceJPY;
        }
        if (sortBy === 'price_desc') {
          return b.priceJPY - a.priceJPY;
        }
        if (sortBy === 'rating') {
          return b.rating - a.rating;
        }
        return 0;
      });
  }, [
    figures,
    searchQuery,
    selectedScale,
    selectedMaker,
    selectedCategory,
    selectedYear,
    sortBy,
    user,
  ]);

  const handleQuickStatus = (
    e: React.MouseEvent,
    figureId: string,
    targetStatus: CollectionStatus
  ) => {
    e.stopPropagation();
    const current = getFigureStatus(figureId);
    if (current === targetStatus) {
      setFigureStatus(figureId, null);
    } else {
      setFigureStatus(figureId, targetStatus);
    }
  };

  return (
    <div className="space-y-5">
      {/* View Switcher & Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-lg bg-[#121216] border border-zinc-800">
            <button
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500 text-black shadow-sm"
              title="Vista en cuadrícula densa compacta (MyFigureCollection style)"
            >
              <Grid className="w-3.5 h-3.5" />
              Vista Cuadrícula
            </button>
            <button
              onClick={onSwitchToCalendar}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
              title="Organización cronológica por fechas de lanzamiento"
            >
              <Calendar className="w-3.5 h-3.5" />
              Calendario de Lanzamientos
            </button>
          </div>

          <span className="text-xs text-zinc-400 font-mono hidden sm:inline">
            Mostrando <strong className="text-zinc-200">{filteredFigures.length}</strong> artículos
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => setShowFiltersPanel(!showFiltersPanel)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border transition-colors ${
              showFiltersPanel
                ? 'bg-zinc-800 border-amber-500/50 text-amber-400'
                : 'bg-[#121216] border-zinc-800 text-zinc-300 hover:border-zinc-700'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filtros</span>
            {(selectedScale !== 'all' ||
              selectedMaker !== 'all' ||
              selectedCategory !== 'all' ||
              selectedYear !== 'all') && (
              <span className="w-2 h-2 rounded-full bg-amber-500 ml-1" />
            )}
          </button>

          {/* Sort selector */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2.5 py-1.5 rounded-md bg-[#121216] border border-zinc-800 text-zinc-300 text-xs focus:outline-none focus:border-amber-500/60"
          >
            <option value="date_desc">Lanzamiento: Más reciente</option>
            <option value="date_asc">Lanzamiento: Más antiguo</option>
            <option value="price_asc">Precio: Menor a mayor</option>
            <option value="price_desc">Precio: Mayor a menor</option>
            <option value="rating">Mejor Calificación</option>
          </select>

          {/* Admin Add Figure Button (RF-15) */}
          {user?.role === 'admin' && (
            <button
              onClick={onOpenAddFigureModal}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm transition-colors"
              title="Registrar nuevo artículo en la base de datos (Admin)"
            >
              <Plus className="w-3.5 h-3.5" />
              Nueva Figura
            </button>
          )}
        </div>
      </div>

      {/* Filter drawer / collapsible panel */}
      {showFiltersPanel && (
        <div className="p-4 rounded-lg bg-[#121216] border border-zinc-800 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
              Escala
            </label>
            <select
              value={selectedScale}
              onChange={(e) => setSelectedScale(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todas las escalas</option>
              {scales.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
              Fabricante
            </label>
            <select
              value={selectedMaker}
              onChange={(e) => setSelectedMaker(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todos los fabricantes</option>
              {manufacturers.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
              Categoría
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todas las categorías</option>
              <option value="Scale">Scale Figure</option>
              <option value="Nendoroid">Nendoroid</option>
              <option value="Figma">Figma</option>
              <option value="Prize">Prize Figure</option>
              <option value="Goods">Goods / Coleccionable</option>
            </select>
          </div>

          <div>
            <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
              Año de Salida
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-2.5 py-1.5 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
            >
              <option value="all">Todos los años</option>
              <option value="2024">2024</option>
              <option value="2025">2025</option>
              <option value="2026">2026</option>
            </select>
          </div>

          <div className="sm:col-span-2 md:col-span-4 flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
            <button
              onClick={() => {
                setSelectedScale('all');
                setSelectedMaker('all');
                setSelectedCategory('all');
                setSelectedYear('all');
              }}
              className="text-xs text-zinc-400 hover:text-zinc-200"
            >
              Restablecer filtros
            </button>
          </div>
        </div>
      )}

      {/* Compact Square Thumbnail Grid (MFC Style) */}
      {filteredFigures.length === 0 ? (
        <div className="py-16 text-center rounded-xl bg-[#121216] border border-zinc-800">
          <Filter className="w-10 h-10 text-zinc-600 mx-auto mb-2" />
          <p className="text-zinc-300 font-medium text-sm">No se encontraron figuras con los filtros actuales.</p>
          <p className="text-zinc-400 text-xs mt-1">Prueba limpiando los términos de búsqueda o filtros.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-3.5">
          {filteredFigures.map((figure) => {
            const status = getFigureStatus(figure.id);

            return (
              <div
                key={figure.id}
                onClick={() => onSelectFigure(figure.id)}
                className={`group relative aspect-square rounded-lg overflow-hidden bg-[#121216] border cursor-pointer transition-all duration-200 select-none ${
                  figure.hidden
                    ? 'opacity-50 border-dashed border-red-500/50'
                    : 'border-zinc-800/80 hover:border-amber-500/60 hover:shadow-xl hover:shadow-black/60'
                }`}
              >
                {/* Main Square Photo */}
                <img
                  src={figure.image}
                  alt={figure.name}
                  loading="lazy"
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />

                {/* Constant Status Badge (Top Left) if in collection */}
                {status && (
                  <div className="absolute top-1.5 left-1.5 z-10">
                    {status === 'owned' && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/90 text-black shadow-md">
                        OWNED
                      </span>
                    )}
                    {status === 'ordered' && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-sky-500/90 text-black shadow-md">
                        ORDERED
                      </span>
                    )}
                    {status === 'wished' && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/90 text-black shadow-md">
                        WISHED
                      </span>
                    )}
                  </div>
                )}

                {/* Rating Badge (Top Right) */}
                <div className="absolute top-1.5 right-1.5 z-10 px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-sm border border-zinc-800 flex items-center gap-1 text-[10px] font-mono font-semibold text-amber-400">
                  <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                  <span>{figure.rating}</span>
                </div>

                {/* Scale & Maker tag always visible at bottom subtly */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-2 pt-5 transition-opacity group-hover:opacity-0">
                  <p className="text-[11px] font-semibold text-zinc-100 truncate leading-tight">
                    {figure.character}
                  </p>
                  <p className="text-[10px] text-zinc-400 truncate font-mono mt-0.5">
                    {figure.scale} • ¥{figure.priceJPY.toLocaleString()}
                  </p>
                </div>

                {/* Sleek Hover Overlay with Full Key Details & 1-Click Collection Actions */}
                <div className="absolute inset-0 bg-black/92 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-2.5 flex flex-col justify-between text-left z-20">
                  <div>
                    <span className="text-[10px] uppercase font-mono px-1 rounded bg-zinc-800 text-amber-400 border border-amber-500/20">
                      {figure.category}
                    </span>
                    <h4 className="text-xs font-bold text-zinc-100 line-clamp-2 mt-1 leading-snug">
                      {figure.name}
                    </h4>
                    <p className="text-[11px] text-amber-400 font-medium truncate mt-0.5">
                      {figure.character}
                    </p>
                    <p className="text-[10px] text-zinc-400 truncate mt-0.5">
                      {figure.franchise}
                    </p>

                    <div className="mt-2 space-y-0.5 text-[10px] text-zinc-400 font-mono">
                      <div>Fabricante: <span className="text-zinc-200">{figure.manufacturer}</span></div>
                      <div>Escala: <span className="text-zinc-200">{figure.scale}</span></div>
                      <div>Salida: <span className="text-zinc-200">{figure.releaseDate}</span></div>
                      <div>Precio: <span className="text-amber-400 font-bold">¥{figure.priceJPY.toLocaleString()}</span></div>
                    </div>
                  </div>

                  {/* Quick Action Dots */}
                  <div className="pt-2 border-t border-zinc-800/80">
                    <div className="flex items-center justify-between gap-1">
                      <button
                        onClick={(e) => handleQuickStatus(e, figure.id, 'owned')}
                        title={status === 'owned' ? 'Remover de Poseídos' : 'Marcar como Poseído (Owned)'}
                        className={`flex-1 py-1 rounded text-[10px] font-semibold flex items-center justify-center transition-colors ${
                          status === 'owned'
                            ? 'bg-emerald-500 text-black'
                            : 'bg-zinc-800/80 text-zinc-300 hover:bg-emerald-900/40 hover:text-emerald-300'
                        }`}
                      >
                        Own
                      </button>
                      <button
                        onClick={(e) => handleQuickStatus(e, figure.id, 'ordered')}
                        title={status === 'ordered' ? 'Remover de Pre-orden' : 'Marcar como En Camino (Ordered)'}
                        className={`flex-1 py-1 rounded text-[10px] font-semibold flex items-center justify-center transition-colors ${
                          status === 'ordered'
                            ? 'bg-sky-500 text-black'
                            : 'bg-zinc-800/80 text-zinc-300 hover:bg-sky-900/40 hover:text-sky-300'
                        }`}
                      >
                        Ord
                      </button>
                      <button
                        onClick={(e) => handleQuickStatus(e, figure.id, 'wished')}
                        title={status === 'wished' ? 'Remover de Deseos' : 'Añadir a Deseos (Wished)'}
                        className={`flex-1 py-1 rounded text-[10px] font-semibold flex items-center justify-center transition-colors ${
                          status === 'wished'
                            ? 'bg-amber-500 text-black'
                            : 'bg-zinc-800/80 text-zinc-300 hover:bg-amber-900/40 hover:text-amber-300'
                        }`}
                      >
                        Wish
                      </button>
                    </div>

                    {/* Admin Moderation Button (RF-16) */}
                    {user?.role === 'admin' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleHideFigure(figure.id);
                        }}
                        className="w-full mt-1.5 py-0.5 rounded text-[9px] font-mono bg-zinc-900 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 flex items-center justify-center gap-1"
                      >
                        {figure.hidden ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
                        {figure.hidden ? 'Mostrar en catálogo' : 'Ocultar artículo (Admin)'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
