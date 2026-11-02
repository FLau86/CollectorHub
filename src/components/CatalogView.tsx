import React, { useState, useMemo } from 'react';
import {
  Grid,
  Calendar,
  Plus,
  Eye,
  EyeOff,
  Filter,
  Check,
  Search,
  SlidersHorizontal,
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
  const { figures, getFigureStatus, toggleHideFigure } = useCollection();
  const { user } = useAuth();

  // Multi-criteria filters
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMaker, setSelectedMaker] = useState<string>('all');
  const [selectedScale, setSelectedScale] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'price_asc' | 'price_desc' | 'rating'>('date_desc');

  // Extract distinct manufacturers and scales from figures data
  const manufacturers = useMemo(() => {
    const list = Array.from(new Set(figures.map((f) => f.manufacturer)));
    return list.sort();
  }, [figures]);

  const scales = useMemo(() => {
    const list = Array.from(new Set(figures.map((f) => f.scale)));
    return list.sort();
  }, [figures]);

  // Filter & sort logic
  const filteredFigures = useMemo(() => {
    return figures
      .filter((fig) => {
        if (fig.hidden && user?.role !== 'admin') return false;

        // Search Query filter
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = fig.name.toLowerCase().includes(q);
          const matchChar = fig.character.toLowerCase().includes(q);
          const matchFran = fig.franchise.toLowerCase().includes(q);
          const matchMaker = fig.manufacturer.toLowerCase().includes(q);
          if (!matchName && !matchChar && !matchFran && !matchMaker) return false;
        }

        // Category filter
        if (selectedCategory !== 'all' && fig.category !== selectedCategory) return false;

        // Manufacturer filter
        if (selectedMaker !== 'all' && fig.manufacturer !== selectedMaker) return false;

        // Scale filter
        if (selectedScale !== 'all' && fig.scale !== selectedScale) return false;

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
  }, [figures, searchQuery, selectedCategory, selectedMaker, selectedScale, sortBy, user]);

  return (
    <div className="space-y-4">
      {/* 3. Filtros y buscador: Barra superior compacta y sobria */}
      <div className="p-3 rounded-lg bg-[#121216] border border-zinc-800/80 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-md">
        {/* Left: View Switcher and counter */}
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-md bg-zinc-900 border border-zinc-800">
            <button
              className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-semibold bg-amber-500 text-black shadow-sm"
              title="Vista en cuadrícula densa compacta (MyFigureCollection style)"
            >
              <Grid className="w-3.5 h-3.5" />
              <span>Cuadrícula</span>
            </button>
            <button
              onClick={onSwitchToCalendar}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
              title="Organización cronológica por fechas de lanzamiento"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Calendario</span>
            </button>
          </div>

          <span className="text-xs text-zinc-400 font-mono hidden sm:inline">
            <strong className="text-zinc-200">{filteredFigures.length}</strong> figuras
          </span>
        </div>

        {/* Right: Compact dropdown filters */}
        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Categoría */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-2 py-1.5 rounded bg-zinc-900 border border-zinc-700/80 text-zinc-200 text-xs focus:outline-none focus:border-amber-500/80"
          >
            <option value="all">Categorías (Todas)</option>
            <option value="Scale">Scale Figure</option>
            <option value="Nendoroid">Nendoroid</option>
            <option value="Figma">Figma</option>
            <option value="Prize">Prize Figure</option>
            <option value="Goods">Goods</option>
          </select>

          {/* Fabricante */}
          <select
            value={selectedMaker}
            onChange={(e) => setSelectedMaker(e.target.value)}
            className="px-2 py-1.5 rounded bg-zinc-900 border border-zinc-700/80 text-zinc-200 text-xs focus:outline-none focus:border-amber-500/80 max-w-[140px] truncate"
          >
            <option value="all">Fabricantes (Todos)</option>
            {manufacturers.map((maker) => (
              <option key={maker} value={maker}>
                {maker}
              </option>
            ))}
          </select>

          {/* Escala */}
          <select
            value={selectedScale}
            onChange={(e) => setSelectedScale(e.target.value)}
            className="px-2 py-1.5 rounded bg-zinc-900 border border-zinc-700/80 text-zinc-200 text-xs focus:outline-none focus:border-amber-500/80"
          >
            <option value="all">Escalas (Todas)</option>
            {scales.map((scale) => (
              <option key={scale} value={scale}>
                {scale}
              </option>
            ))}
          </select>

          {/* Ordenar */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-2 py-1.5 rounded bg-zinc-900 border border-zinc-700/80 text-zinc-300 text-xs focus:outline-none focus:border-amber-500/80"
          >
            <option value="date_desc">Lanzamiento: Recientes</option>
            <option value="date_asc">Lanzamiento: Antiguos</option>
            <option value="price_asc">Precio: Menor</option>
            <option value="price_desc">Precio: Mayor</option>
            <option value="rating">Calificación</option>
          </select>

          {/* Admin Add Figure Button */}
          {user?.role === 'admin' && (
            <button
              onClick={onOpenAddFigureModal}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs shadow-sm transition-colors"
              title="Registrar nuevo artículo en la base de datos (Admin)"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva</span>
            </button>
          )}
        </div>
      </div>

      {/* 1. Cuadrícula de miniaturas de alta densidad (MyFigureCollection style) */}
      {filteredFigures.length === 0 ? (
        <div className="py-16 text-center rounded-xl bg-[#121216] border border-zinc-800">
          <Filter className="w-10 h-10 text-zinc-600 mx-auto mb-2" />
          <p className="text-zinc-300 font-medium text-sm">No se encontraron figuras con los filtros actuales.</p>
          <p className="text-zinc-500 text-xs mt-1">Prueba limpiando los términos de búsqueda o filtros.</p>
        </div>
      ) : (
        <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5">
          {filteredFigures.map((figure) => {
            const status = getFigureStatus(figure.id);

            return (
              <div
                key={figure.id}
                onClick={() => onSelectFigure(figure.id)}
                className={`group aspect-square bg-[#121216] border border-zinc-800/80 rounded-md overflow-hidden relative cursor-pointer hover:border-amber-500/80 transition-all select-none shadow-sm ${
                  figure.hidden ? 'opacity-40 border-dashed border-red-500/50' : ''
                }`}
              >
                {/* Clean square image without permanent text or stars underneath */}
                <img
                  src={figure.image}
                  alt={figure.name}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                />

                {/* 2. Tooltip / Overlay flotante suave en hover */}
                <div className="absolute inset-0 bg-black/85 p-2 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity z-20 text-left">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-zinc-100 line-clamp-2 leading-tight">
                      {figure.character}
                    </p>
                    <p className="text-[10px] text-zinc-400 truncate font-mono">
                      {figure.manufacturer}
                    </p>
                    <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
                      <span className="text-amber-400 font-bold">{figure.scale}</span>
                      <span className="text-zinc-300">¥{figure.priceJPY.toLocaleString()}</span>
                    </div>

                    {/* Collection status indicator if user has it */}
                    {status === 'owned' && (
                      <div className="pt-1">
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500 text-black">
                          ✓ Owned
                        </span>
                      </div>
                    )}
                    {status === 'ordered' && (
                      <div className="pt-1">
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-sky-500 text-black">
                          Ordered
                        </span>
                      </div>
                    )}
                    {status === 'wished' && (
                      <div className="pt-1">
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500 text-black">
                          Wished
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Admin quick hide button */}
                {user?.role === 'admin' && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleHideFigure(figure.id);
                    }}
                    className="absolute top-1 right-1 z-30 p-1 rounded bg-black/70 text-zinc-400 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                    title={figure.hidden ? 'Mostrar en catálogo' : 'Ocultar (Admin)'}
                  >
                    {figure.hidden ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
