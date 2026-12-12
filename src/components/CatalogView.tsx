import React, { useState, useMemo, useEffect } from 'react';
import {
  Grid,
  Calendar,
  Plus,
  Eye,
  EyeOff,
  Filter,
  Search,
  SlidersHorizontal,
  Sparkles,
  Package,
  Disc,
  Activity,
  Camera,
  MessageSquare,
  Clock,
  Heart,
  ThumbsUp,
  Star,
  ChevronRight,
  Layers,
  ArrowUpRight,
} from 'lucide-react';
import { Figure, FigureCategory } from '../types';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';
import { ReleaseCalendarView } from './ReleaseCalendarView';

export type DatabaseSection = 'items' | 'figures' | 'goods' | 'media' | 'calendar' | 'activity';

interface CatalogViewProps {
  onSelectFigure: (figureId: string) => void;
  onOpenAddFigureModal: () => void;
  onSwitchToCalendar?: () => void;
  searchQuery: string;
  initialSection?: DatabaseSection;
  onSectionChange?: (section: DatabaseSection) => void;
  onOpenUserProfile?: (userId: string) => void;
}

// Helpers de clasificación MFC
const isFiguresCategory = (cat: string) => ['Scale', 'Nendoroid', 'Figma', 'Prize'].includes(cat);
const isGoodsItem = (fig: Figure) => fig.category === 'Goods' && !fig.id.startsWith('media-');
const isMediaItem = (fig: Figure) => fig.category === 'CD' || fig.id.startsWith('media-');

export const CatalogView: React.FC<CatalogViewProps> = ({
  onSelectFigure,
  onOpenAddFigureModal,
  onSwitchToCalendar,
  searchQuery,
  initialSection = 'items',
  onSectionChange,
  onOpenUserProfile,
}) => {
  const { figures, userPhotos, reviews, getFigureStatus, toggleHideFigure } = useCollection();
  const { user } = useAuth();

  // Sección activa de navegación MFC
  const [activeSection, setActiveSection] = useState<DatabaseSection>(initialSection);

  // Sincronización cuando cambia initialSection desde el exterior (Navbar)
  useEffect(() => {
    if (initialSection) {
      setActiveSection(initialSection);
    }
  }, [initialSection]);

  const handleSelectSection = (section: DatabaseSection) => {
    setActiveSection(section);
    if (onSectionChange) {
      onSectionChange(section);
    }
  };

  // Filtros para la sección "Items" (Explorador Denso)
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMaker, setSelectedMaker] = useState<string>('all');
  const [selectedScale, setSelectedScale] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'date_desc' | 'date_asc' | 'price_asc' | 'price_desc' | 'rating'>('date_desc');

  // Filtro interno para la pestaña "Actividad"
  const [activityFeedFilter, setActivityFeedFilter] = useState<'all' | 'figures' | 'photos' | 'reviews'>('all');

  // Fabricantes y Escalas dinámicos
  const manufacturers = useMemo(() => {
    const list = Array.from(new Set(figures.map((f) => f.manufacturer)));
    return list.sort();
  }, [figures]);

  const scales = useMemo(() => {
    const list = Array.from(new Set(figures.map((f) => f.scale)));
    return list.sort();
  }, [figures]);

  // Conteos por categoría para la barra superior
  const counts = useMemo(() => {
    return {
      items: figures.filter((f) => !f.hidden).length,
      figures: figures.filter((f) => !f.hidden && isFiguresCategory(f.category)).length,
      goods: figures.filter((f) => !f.hidden && isGoodsItem(f)).length,
      media: figures.filter((f) => !f.hidden && isMediaItem(f)).length,
    };
  }, [figures]);

  // 1. Filtrado para "Items" (General Catalog)
  const filteredItems = useMemo(() => {
    return figures
      .filter((fig) => {
        if (fig.hidden && user?.role !== 'admin') return false;

        // Búsqueda por texto
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchName = fig.name.toLowerCase().includes(q);
          const matchChar = fig.character.toLowerCase().includes(q);
          const matchFran = fig.franchise.toLowerCase().includes(q);
          const matchMaker = fig.manufacturer.toLowerCase().includes(q);
          if (!matchName && !matchChar && !matchFran && !matchMaker) return false;
        }

        if (selectedCategory !== 'all' && fig.category !== selectedCategory) return false;
        if (selectedMaker !== 'all' && fig.manufacturer !== selectedMaker) return false;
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
        if (sortBy === 'price_asc') return a.priceJPY - b.priceJPY;
        if (sortBy === 'price_desc') return b.priceJPY - a.priceJPY;
        if (sortBy === 'rating') return b.rating - a.rating;
        return 0;
      });
  }, [figures, searchQuery, selectedCategory, selectedMaker, selectedScale, sortBy, user]);

  // Helper de búsqueda compartida para las vistas segmentadas
  const matchesQuery = (fig: Figure) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      fig.name.toLowerCase().includes(q) ||
      fig.character.toLowerCase().includes(q) ||
      fig.franchise.toLowerCase().includes(q) ||
      fig.manufacturer.toLowerCase().includes(q)
    );
  };

  // 2. Datos segmentados para "Figuras"
  const figuresData = useMemo(() => {
    const list = figures.filter(
      (f) => !f.hidden && isFiguresCategory(f.category) && matchesQuery(f)
    );
    const latest = [...list].sort((a, b) => b.id.localeCompare(a.id));
    const releases = [...list].sort(
      (a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime()
    );
    return { latest, releases };
  }, [figures, searchQuery]);

  // 3. Datos segmentados para "Goods"
  const goodsData = useMemo(() => {
    const list = figures.filter((f) => !f.hidden && isGoodsItem(f) && matchesQuery(f));
    const latest = [...list].sort((a, b) => b.id.localeCompare(a.id));
    const releases = [...list].sort(
      (a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime()
    );
    return { latest, releases };
  }, [figures, searchQuery]);

  // 4. Datos segmentados para "Media"
  const mediaData = useMemo(() => {
    const list = figures.filter((f) => !f.hidden && isMediaItem(f) && matchesQuery(f));
    const latest = [...list].sort((a, b) => b.id.localeCompare(a.id));
    const releases = [...list].sort(
      (a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime()
    );
    return { latest, releases };
  }, [figures, searchQuery]);

  // Renderizador reutilizable de miniatura cuadrada con tooltip flotante MFC
  const renderThumbnail = (figure: Figure) => {
    const status = getFigureStatus(figure.id);

    return (
      <div
        key={figure.id}
        onClick={() => onSelectFigure(figure.id)}
        className={`group aspect-square bg-slate-50 border border-slate-200 rounded-md overflow-hidden relative cursor-pointer hover:border-[#406D50] hover:shadow-md transition-all select-none ${
          figure.hidden ? 'opacity-40 border-dashed border-red-400' : ''
        }`}
      >
        <img
          src={figure.image}
          alt={figure.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
        />

        {/* Tooltip / Overlay flotante suave en hover */}
        <div className="absolute inset-0 bg-slate-950/90 p-2 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity z-20 text-left">
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-white line-clamp-2 leading-tight">
              {figure.character || figure.name}
            </p>
            <p className="text-[10px] text-slate-300 truncate font-mono">
              {figure.manufacturer}
            </p>
            <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
              <span className="text-[#EAF3ED] font-bold">{figure.scale}</span>
              <span className="text-amber-300 font-bold">¥{figure.priceJPY.toLocaleString()}</span>
            </div>
            {figure.releaseDate && (
              <p className="text-[9px] text-slate-400 font-mono">
                {figure.releaseDate}
              </p>
            )}

            {/* Badge de estado en colección */}
            {status === 'owned' && (
              <div className="pt-1">
                <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#406D50] text-white">
                  ✓ En Colección
                </span>
              </div>
            )}
            {status === 'ordered' && (
              <div className="pt-1">
                <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-sky-600 text-white">
                  Reservado
                </span>
              </div>
            )}
            {status === 'wished' && (
              <div className="pt-1">
                <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-600 text-white">
                  Deseado
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Botón rápido de ocultar (Admin) */}
        {user?.role === 'admin' && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              toggleHideFigure(figure.id);
            }}
            className="absolute top-1 right-1 z-30 p-1 rounded bg-black/70 text-slate-200 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
            title={figure.hidden ? 'Mostrar en catálogo' : 'Ocultar del catálogo'}
          >
            {figure.hidden ? <Eye className="w-2.5 h-2.5" /> : <EyeOff className="w-2.5 h-2.5" />}
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      {/* 1. BARRA DE PESTAÑAS SUPERIOR ESTILO MFC */}
      <div className="bg-white border border-slate-200 rounded-xl p-2 shadow-xs flex items-center justify-between gap-2 overflow-x-auto no-scrollbar">
        <div className="flex items-center gap-1.5">
          {/* [Items] */}
          <button
            onClick={() => handleSelectSection('items')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeSection === 'items'
                ? 'bg-[#406D50] text-white font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Items</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeSection === 'items' ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {counts.items}
            </span>
          </button>

          {/* [Figuras] */}
          <button
            onClick={() => handleSelectSection('figures')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeSection === 'figures'
                ? 'bg-[#406D50] text-white font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Figuras</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeSection === 'figures' ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {counts.figures}
            </span>
          </button>

          {/* [Goods] */}
          <button
            onClick={() => handleSelectSection('goods')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeSection === 'goods'
                ? 'bg-[#406D50] text-white font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>Goods</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeSection === 'goods' ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {counts.goods}
            </span>
          </button>

          {/* [Media] */}
          <button
            onClick={() => handleSelectSection('media')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeSection === 'media'
                ? 'bg-[#406D50] text-white font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Disc className="w-3.5 h-3.5" />
            <span>Media</span>
            <span
              className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                activeSection === 'media' ? 'bg-white/20 text-white font-bold' : 'bg-slate-100 text-slate-600'
              }`}
            >
              {counts.media}
            </span>
          </button>

          {/* [Calendario] */}
          <button
            onClick={() => handleSelectSection('calendar')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeSection === 'calendar'
                ? 'bg-[#406D50] text-white font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Calendario</span>
          </button>

          {/* [Actividad] */}
          <button
            onClick={() => handleSelectSection('activity')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
              activeSection === 'activity'
                ? 'bg-[#406D50] text-white font-bold shadow-xs'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            <span>Actividad</span>
          </button>
        </div>

        {/* Acceso directo a Registrar Nueva Figura (Admin) */}
        {user?.role === 'admin' && (
          <button
            onClick={onOpenAddFigureModal}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#406D50] hover:bg-[#345941] text-white font-semibold text-xs shadow-xs transition-colors whitespace-nowrap ml-2"
            title="Registrar nuevo artículo en el catálogo"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Nueva Entrada</span>
          </button>
        )}
      </div>

      {/* 2. CONTENIDO SEGÚN LA PESTAÑA ACTIVA */}

      {/* --- VISTA: FIGURAS --- */}
      {activeSection === 'figures' && (
        <div className="space-y-6">
          {/* Bloque A: Últimas Adiciones */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#406D50]" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
                    Últimas Adiciones
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Figuras Scale, Nendoroid, Figma y Prize agregadas recientemente
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EAF3ED] text-[#2D5A3E] font-medium border border-[#406D50]/20">
                {figuresData.latest.length} registradas
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2.5">
              {figuresData.latest.map(renderThumbnail)}
            </div>
          </div>

          {/* Bloque B: Salidas de la Temporada / Este Mes */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-sky-600" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
                    Salidas de la Temporada / Próximos Lanzamientos
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Figuras programadas según cronograma de fabricantes
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleSelectSection('calendar')}
                className="flex items-center gap-1 text-[11px] font-medium text-[#406D50] hover:text-[#345941] transition-colors"
              >
                <span>Ver en Calendario</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2.5">
              {figuresData.releases.map(renderThumbnail)}
            </div>
          </div>
        </div>
      )}

      {/* --- VISTA: GOODS --- */}
      {activeSection === 'goods' && (
        <div className="space-y-6">
          {/* Bloque A: Últimas Adiciones en Goods */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#406D50]" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
                    Últimas Adiciones en Goods
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Peluches gigantes, réplicas oficiales, llaveros y pins conmemorativos
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EAF3ED] text-[#2D5A3E] font-medium border border-[#406D50]/20">
                {goodsData.latest.length} artículos
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2.5">
              {goodsData.latest.map(renderThumbnail)}
            </div>
          </div>

          {/* Bloque B: Salidas del Mes / Próximos Lanzamientos */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
                    Salidas del Mes / Próximos Lanzamientos
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Disponibilidad oficial de réplicas y mercadería japonesa
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleSelectSection('calendar')}
                className="flex items-center gap-1 text-[11px] font-medium text-[#406D50] hover:text-[#345941] transition-colors"
              >
                <span>Ver en Calendario</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2.5">
              {goodsData.releases.map(renderThumbnail)}
            </div>
          </div>
        </div>
      )}

      {/* --- VISTA: MEDIA --- */}
      {activeSection === 'media' && (
        <div className="space-y-6">
          {/* Bloque A: Últimas Adiciones en Media */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#406D50]" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
                    Últimas Adiciones en Media
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Soundtracks originales, ediciones especiales en Blu-ray y artbooks
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EAF3ED] text-[#2D5A3E] font-medium border border-[#406D50]/20">
                {mediaData.latest.length} publicaciones
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2.5">
              {mediaData.latest.map(renderThumbnail)}
            </div>
          </div>

          {/* Bloque B: Lanzamientos Oficiales */}
          <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 tracking-tight">
                    Lanzamientos Programados de Media
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Cronograma de álbumes y ediciones memoriales
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleSelectSection('calendar')}
                className="flex items-center gap-1 text-[11px] font-medium text-[#406D50] hover:text-[#345941] transition-colors"
              >
                <span>Ver en Calendario</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2.5">
              {mediaData.releases.map(renderThumbnail)}
            </div>
          </div>
        </div>
      )}

      {/* --- VISTA: CALENDARIO DE SALIDAS (EMBEBIDO) --- */}
      {activeSection === 'calendar' && (
        <div>
          <ReleaseCalendarView
            onSelectFigure={onSelectFigure}
            onSwitchToGrid={() => handleSelectSection('items')}
          />
        </div>
      )}

      {/* --- VISTA: ACTIVIDAD RECIENTE (COMMUNITY ACTIVITY FEED) --- */}
      {activeSection === 'activity' && (
        <div className="space-y-6">
          {/* Barra de filtros de Actividad */}
          <div className="p-3 rounded-xl bg-white border border-slate-200 flex items-center justify-between flex-wrap gap-3 shadow-xs">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#406D50]" />
              <span className="text-xs font-bold text-slate-900">
                Flujo de Actividad Comunitaria
              </span>
            </div>

            <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-100 border border-slate-200 text-xs overflow-x-auto no-scrollbar max-w-full">
              <button
                onClick={() => setActivityFeedFilter('all')}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  activityFeedFilter === 'all'
                    ? 'bg-white text-[#406D50] font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Todo
              </button>
              <button
                onClick={() => setActivityFeedFilter('figures')}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  activityFeedFilter === 'figures'
                    ? 'bg-white text-[#406D50] font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Artículos
              </button>
              <button
                onClick={() => setActivityFeedFilter('photos')}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  activityFeedFilter === 'photos'
                    ? 'bg-white text-[#406D50] font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Fotos
              </button>
              <button
                onClick={() => setActivityFeedFilter('reviews')}
                className={`px-3 py-1 rounded-md font-medium transition-all ${
                  activityFeedFilter === 'reviews'
                    ? 'bg-white text-[#406D50] font-bold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Reseñas
              </button>
            </div>
          </div>

          {/* VISTA GENERAL: TODA LA ACTIVIDAD (3 COLUMNAS BALANCEADAS) */}
          {activityFeedFilter === 'all' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Columna 1: Últimas Figuras Agregadas */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#73985B]" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-tight">
                      Nuevas Figuras
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Enciclopedia</span>
                </div>

                <div className="space-y-2.5">
                  {figures.slice(0, 6).map((fig) => (
                    <div
                      key={fig.id}
                      onClick={() => onSelectFigure(fig.id)}
                      className="group p-2 rounded-lg bg-slate-50 border border-slate-200 hover:border-[#73985B]/50 hover:bg-[#EEF4EB]/30 transition-all flex items-center gap-3 cursor-pointer"
                    >
                      <div className="w-12 h-12 rounded overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                        <img
                          src={fig.image}
                          alt={fig.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-800 group-hover:text-[#73985B] transition-colors truncate">
                          {fig.character || fig.name}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate font-mono">
                          {fig.franchise} • {fig.scale}
                        </p>
                        <div className="flex items-center justify-between pt-0.5 text-[10px] font-mono text-slate-500">
                          <span className="font-bold text-[#D97706]">¥{fig.priceJPY.toLocaleString()}</span>
                          <span className="text-[#73985B] font-medium">{fig.category}</span>
                        </div>
                      </div>
                      <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#73985B] transition-colors" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Columna 2: Fotos Subidas por Coleccionistas */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-[#73985B]" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-tight">
                      Fotos de Vitrinas
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Comunidad</span>
                </div>

                <div className="space-y-3">
                  {userPhotos.slice(0, 5).map((photo) => (
                    <div
                      key={photo.id}
                      onClick={() => onSelectFigure(photo.figureId)}
                      className="group p-2.5 rounded-lg bg-slate-50 border border-slate-200 hover:border-[#73985B]/50 hover:bg-[#EEF4EB]/30 transition-all cursor-pointer space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenUserProfile && onOpenUserProfile(photo.userId);
                          }}
                          className="flex items-center gap-2 min-w-0 cursor-pointer group hover:text-[#73985B] transition-colors"
                          title="Ver perfil del coleccionista"
                        >
                          <img
                            src={photo.userAvatar}
                            alt={photo.userName}
                            className="w-5 h-5 rounded-full object-cover border border-slate-200 group-hover:border-[#73985B] transition-colors"
                          />
                          <span className="text-xs font-medium text-slate-800 truncate group-hover:text-[#73985B] transition-colors">
                            {photo.userName}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {photo.createdAt}
                        </span>
                      </div>

                      <div className="relative aspect-video rounded overflow-hidden bg-slate-100 border border-slate-200">
                        <img
                          src={photo.photoUrl}
                          alt={photo.caption}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                        />
                        <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-amber-300 flex items-center gap-1">
                          <Heart className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                          <span>{photo.likes}</span>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-600 line-clamp-2 leading-relaxed">
                        {photo.caption}
                      </p>

                      <div className="text-[10px] font-mono text-slate-500 group-hover:text-[#73985B] transition-colors flex items-center justify-between pt-1 border-t border-slate-200">
                        <span className="truncate">{photo.figureName}</span>
                        <ArrowUpRight className="w-3 h-3 flex-shrink-0" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Columna 3: Reseñas Recientes */}
              <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4 shadow-xs">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-4 h-4 text-[#73985B]" />
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-tight">
                      Reseñas Recientes
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">Opiniones</span>
                </div>

                <div className="space-y-3">
                  {reviews.map((rev) => {
                    const fig = figures.find((f) => f.id === rev.figureId);
                    return (
                      <div
                        key={rev.id}
                        onClick={() => onSelectFigure(rev.figureId)}
                        className="group p-3 rounded-lg bg-slate-50 border border-slate-200 hover:border-[#73985B]/50 hover:bg-[#EEF4EB]/30 transition-all cursor-pointer space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenUserProfile && onOpenUserProfile(rev.userId);
                            }}
                            className="flex items-center gap-2 min-w-0 cursor-pointer group hover:text-[#73985B] transition-colors"
                            title="Ver perfil del coleccionista"
                          >
                            <img
                              src={rev.userAvatar}
                              alt={rev.userName}
                              className="w-5 h-5 rounded-full object-cover border border-slate-200 group-hover:border-[#73985B] transition-colors"
                            />
                            <span className="text-xs font-medium text-slate-800 truncate group-hover:text-[#73985B] transition-colors">
                              {rev.userName}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < rev.rating
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-[11px] text-slate-600 line-clamp-3 leading-relaxed italic">
                          "{rev.comment}"
                        </p>

                        <div className="text-[10px] font-mono text-slate-500 group-hover:text-[#73985B] transition-colors flex items-center justify-between pt-1 border-t border-slate-200">
                          <span className="truncate">{fig ? fig.character || fig.name : rev.figureId}</span>
                          <span className="text-slate-400 flex items-center gap-1">
                            <ThumbsUp className="w-2.5 h-2.5" />
                            {rev.helpfulVotes}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* VISTAS FILTRADAS INDIVIDUALES: ANCHO COMPLETO Y DISTRIBUCIÓN SIMÉTRICA */}

          {/* 1. Artículos / Figuras (Grid responsivo simétrico en ancho completo) */}
          {activityFeedFilter === 'figures' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 shadow-xs w-full">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <Sparkles className="w-5 h-5 text-[#73985B]" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                      Nuevas Figuras en la Enciclopedia
                    </h4>
                    <p className="text-xs text-slate-500">Últimas adiciones al catálogo general</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
                  {figures.length} artículos registrados
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {figures.map((fig) => (
                  <div
                    key={fig.id}
                    onClick={() => onSelectFigure(fig.id)}
                    className="group p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#73985B]/60 hover:bg-[#EEF4EB]/30 transition-all flex flex-col justify-between cursor-pointer shadow-2xs hover:shadow-sm"
                  >
                    <div className="space-y-2.5">
                      <div className="aspect-square rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                        <img
                          src={fig.image}
                          alt={fig.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div>
                        <div className="flex items-center justify-between gap-1 text-[10px] font-mono text-slate-500">
                          <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 font-semibold text-[#73985B]">
                            {fig.category}
                          </span>
                          <span>{fig.scale}</span>
                        </div>
                        <h5 className="text-xs font-bold text-slate-900 group-hover:text-[#73985B] transition-colors line-clamp-1 mt-1">
                          {fig.character || fig.name}
                        </h5>
                        <p className="text-[11px] text-slate-500 line-clamp-1">
                          {fig.franchise}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2.5 mt-2.5 border-t border-slate-200/80 text-xs font-mono">
                      <span className="font-bold text-[#D97706]">¥{fig.priceJPY.toLocaleString()}</span>
                      <span className="flex items-center gap-1 text-slate-400 group-hover:text-[#73985B] transition-colors text-[11px]">
                        Ver Ficha <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 2. Fotos de Vitrinas (Grid responsivo simétrico en ancho completo) */}
          {activityFeedFilter === 'photos' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 shadow-xs w-full">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <Camera className="w-5 h-5 text-[#73985B]" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                      Galería de Fotos de Vitrinas
                    </h4>
                    <p className="text-xs text-slate-500">Capturas reales compartidas por coleccionistas de la comunidad</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
                  {userPhotos.length} fotos comunitarias
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-5">
                {userPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    onClick={() => onSelectFigure(photo.figureId)}
                    className="group p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#73985B]/60 hover:bg-[#EEF4EB]/30 transition-all cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-sm space-y-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenUserProfile && onOpenUserProfile(photo.userId);
                          }}
                          className="flex items-center gap-2 min-w-0 cursor-pointer group/user hover:text-[#73985B] transition-colors"
                          title="Ver perfil del coleccionista"
                        >
                          <img
                            src={photo.userAvatar}
                            alt={photo.userName}
                            className="w-6 h-6 rounded-full object-cover border border-slate-200 group-hover/user:border-[#73985B] transition-colors"
                          />
                          <span className="text-xs font-medium text-slate-800 truncate group-hover/user:text-[#73985B] transition-colors">
                            {photo.userName}
                          </span>
                        </div>
                        <span className="text-[10px] font-mono text-slate-400">
                          {photo.createdAt}
                        </span>
                      </div>

                      <div className="relative aspect-4/3 rounded-lg overflow-hidden bg-slate-100 border border-slate-200">
                        <img
                          src={photo.photoUrl}
                          alt={photo.caption}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute bottom-1.5 right-1.5 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-xs text-[11px] font-mono text-amber-300 flex items-center gap-1.5">
                          <Heart className="w-3 h-3 fill-amber-400 text-amber-400" />
                          <span>{photo.likes}</span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {photo.caption}
                      </p>
                    </div>

                    <div className="text-[11px] font-mono text-slate-500 group-hover:text-[#73985B] transition-colors flex items-center justify-between pt-2 border-t border-slate-200">
                      <span className="truncate">{photo.figureName}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 flex-shrink-0" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3. Reseñas Recientes (Grid responsivo simétrico en ancho completo) */}
          {activityFeedFilter === 'reviews' && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-5 shadow-xs w-full">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="w-5 h-5 text-[#73985B]" />
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                      Reseñas Recientes de Coleccionistas
                    </h4>
                    <p className="text-xs text-slate-500">Evaluaciones técnicas y opiniones detalladas de la comunidad</p>
                  </div>
                </div>
                <span className="text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1 rounded-md border border-slate-200">
                  {reviews.length} reseñas publicadas
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                {reviews.map((rev) => {
                  const fig = figures.find((f) => f.id === rev.figureId);
                  return (
                    <div
                      key={rev.id}
                      onClick={() => onSelectFigure(rev.figureId)}
                      className="group p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#73985B]/60 hover:bg-[#EEF4EB]/30 transition-all cursor-pointer flex flex-col justify-between shadow-2xs hover:shadow-sm space-y-3"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenUserProfile && onOpenUserProfile(rev.userId);
                            }}
                            className="flex items-center gap-2.5 min-w-0 cursor-pointer group/user hover:text-[#73985B] transition-colors"
                            title="Ver perfil del coleccionista"
                          >
                            <img
                              src={rev.userAvatar}
                              alt={rev.userName}
                              className="w-7 h-7 rounded-full object-cover border border-slate-200 group-hover/user:border-[#73985B] transition-colors"
                            />
                            <span className="text-xs font-semibold text-slate-800 truncate group-hover/user:text-[#73985B] transition-colors">
                              {rev.userName}
                            </span>
                          </div>
                          <div className="flex items-center gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3.5 h-3.5 ${
                                  i < rev.rating
                                    ? 'text-amber-500 fill-amber-500'
                                    : 'text-slate-200'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <p className="text-xs text-slate-600 line-clamp-4 leading-relaxed italic bg-white p-3 rounded-lg border border-slate-100">
                          "{rev.comment}"
                        </p>
                      </div>

                      <div className="text-[11px] font-mono text-slate-500 group-hover:text-[#73985B] transition-colors flex items-center justify-between pt-2.5 border-t border-slate-200">
                        <span className="truncate font-medium">{fig ? fig.character || fig.name : rev.figureId}</span>
                        <span className="text-slate-400 flex items-center gap-1">
                          <ThumbsUp className="w-3 h-3" />
                          {rev.helpfulVotes}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* --- VISTA: ITEMS (EXPLORADOR DENSO GENERAL) --- */}
      {activeSection === 'items' && (
        <div className="space-y-4">
          {/* Barra de Filtros Compacta y Sobria */}
          <div className="p-3 rounded-xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
            {/* Indicador de conteo */}
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 font-mono">
                Mostrando <strong className="text-[#406D50]">{filteredItems.length}</strong> artículos en la enciclopedia
              </span>
            </div>

            {/* Dropdowns de Filtro */}
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 sm:flex-wrap text-xs w-full md:w-auto">
              {/* Categoría */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-[#406D50] w-full sm:w-auto"
              >
                <option value="all">Categorías (Todas)</option>
                <option value="Scale">Scale Figure</option>
                <option value="Nendoroid">Nendoroid</option>
                <option value="Figma">Figma</option>
                <option value="Prize">Prize Figure</option>
                <option value="Goods">Goods</option>
                <option value="CD">CD / Media</option>
              </select>

              {/* Fabricante */}
              <select
                value={selectedMaker}
                onChange={(e) => setSelectedMaker(e.target.value)}
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-[#406D50] w-full sm:max-w-[150px] truncate"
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
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-[#406D50] w-full sm:w-auto"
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
                className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-800 text-xs focus:outline-none focus:border-[#406D50] w-full sm:w-auto"
              >
                <option value="date_desc">Lanzamiento: Recientes</option>
                <option value="date_asc">Lanzamiento: Antiguos</option>
                <option value="price_asc">Precio: Menor</option>
                <option value="price_desc">Precio: Mayor</option>
                <option value="rating">Calificación</option>
              </select>
            </div>
          </div>

          {/* Cuadrícula de miniaturas de alta densidad */}
          {filteredItems.length === 0 ? (
            <div className="py-16 text-center rounded-xl bg-white border border-slate-200 shadow-xs">
              <Filter className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <p className="text-slate-800 font-semibold text-sm">
                No se encontraron artículos con los filtros actuales.
              </p>
              <p className="text-slate-500 text-xs mt-1">
                Prueba limpiando los términos de búsqueda o filtros.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-10 gap-2.5">
              {filteredItems.map(renderThumbnail)}
            </div>
          )}
        </div>
      )}
    </div>
  );
};