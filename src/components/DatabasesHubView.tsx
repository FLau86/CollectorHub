import React, { useMemo } from 'react';
import {
  Database,
  Sparkles,
  Package,
  Disc,
  Calendar,
  Activity,
  BookOpen,
  ChevronRight,
  Star,
  ThumbsUp,
  Building2,
  Hammer,
} from 'lucide-react';
import { Figure } from '../types';
import { useCollection } from '../context/CollectionContext';
import { DEFAULT_GENERIC_AVATAR } from '../context/AuthContext';
import { DatabaseSection } from './Navbar';

interface DatabasesHubViewProps {
  onSelectSection: (section: DatabaseSection, initialSearch?: string) => void;
  onSelectFigure: (figureId: string) => void;
  onOpenUserProfile?: (userId: string) => void;
}

const isFiguresCategory = (cat: string) =>
  ['Scale', 'Nendoroid', 'Figma', 'Prize'].includes(cat);
const isGoodsItem = (fig: Figure) =>
  fig.category === 'Goods' && !fig.id.startsWith('media-');
const isMediaItem = (fig: Figure) =>
  fig.category === 'CD' || fig.id.startsWith('media-');

export const DatabasesHubView: React.FC<DatabasesHubViewProps> = ({
  onSelectSection,
  onSelectFigure,
  onOpenUserProfile,
}) => {
  const { figures, reviews } = useCollection();

  const visibleFigures = useMemo(
    () => figures.filter((f) => !f.hidden),
    [figures]
  );

  // 1. Figures preview (4 featured figures)
  const previewFigures = useMemo(
    () => visibleFigures.filter((f) => isFiguresCategory(f.category)).slice(0, 4),
    [visibleFigures]
  );

  // 2. Goods preview (4 items)
  const previewGoods = useMemo(
    () => visibleFigures.filter(isGoodsItem).slice(0, 4),
    [visibleFigures]
  );

  // 3. Media preview (4 items)
  const previewMedia = useMemo(
    () => visibleFigures.filter(isMediaItem).slice(0, 4),
    [visibleFigures]
  );

  // 4. Calendar preview (next 4 upcoming releases)
  const upcomingReleases = useMemo(() => {
    const nowTime = new Date().getTime();
    const sorted = [...visibleFigures].sort(
      (a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime()
    );
    const future = sorted.filter((f) => new Date(f.releaseDate).getTime() >= nowTime);
    return (future.length >= 3 ? future : sorted.slice().reverse()).slice(0, 4);
  }, [visibleFigures]);

  // 5. Activity preview (latest 3 community reviews)
  const recentReviews = useMemo(() => reviews.slice(0, 3), [reviews]);

  // 6. Encyclopedia preview (top 4 manufacturers with sculptors and sample thumbnails)
  const topManufacturers = useMemo(() => {
    const map = new Map<
      string,
      {
        manufacturer: string;
        count: number;
        sculptors: Set<string>;
        samples: Figure[];
      }
    >();

    visibleFigures.forEach((fig) => {
      const key = fig.manufacturer || 'Fabricante Oficial';
      const entry = map.get(key) || {
        manufacturer: key,
        count: 0,
        sculptors: new Set<string>(),
        samples: [],
      };
      entry.count += 1;
      if (fig.sculptor && fig.sculptor.trim()) {
        entry.sculptors.add(fig.sculptor.trim());
      }
      if (entry.samples.length < 3) {
        entry.samples.push(fig);
      }
      map.set(key, entry);
    });

    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }, [visibleFigures]);

  const renderItemCard = (item: Figure) => (
    <div
      key={item.id}
      onClick={() => onSelectFigure(item.id)}
      className="group bg-[#FAF6F0]/50 hover:bg-[#EEF4EB]/40 border border-[#E5DFD5] hover:border-[#73985B]/60 rounded-xl overflow-hidden transition-all cursor-pointer flex flex-col shadow-2xs hover:shadow-sm"
    >
      <div className="relative aspect-square bg-slate-100 overflow-hidden">
        <img
          src={item.image}
          alt={item.name}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-xs text-white font-mono text-[10px] font-bold">
          {item.category}
        </span>
        {item.scale && (
          <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-white/90 text-[#1A3319] font-mono text-[10px] font-semibold border border-[#E5DFD5]">
            {item.scale}
          </span>
        )}
      </div>
      <div className="p-3 flex-1 flex flex-col justify-between gap-1.5 bg-white">
        <div>
          <p className="text-xs font-bold text-slate-900 group-hover:text-[#73985B] transition-colors line-clamp-1">
            {item.character || item.name}
          </p>
          <p className="text-[11px] text-slate-500 line-clamp-1">{item.franchise}</p>
        </div>
        <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 font-mono text-[11px]">
          <span className="font-bold text-[#D97706]">¥{item.priceJPY.toLocaleString()}</span>
          <span className="text-[10px] text-slate-400 truncate max-w-[110px]">
            {item.manufacturer}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Hub Header */}
      <div className="bg-white border border-[#E5DFD5] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#73985B] text-white flex items-center justify-center shadow-sm flex-shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Databases Hub
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Explora una vista previa curada de figuras, merchandising, media, calendario, actividad comunitaria y enciclopedia oficial.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-[11px] font-mono">
          <span className="px-3 py-1.5 rounded-xl bg-[#EEF4EB] text-[#1A3319] border border-[#73985B]/25 font-bold">
            {visibleFigures.length} artículos en archivo
          </span>
          <button
            onClick={() => onSelectSection('items')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#73985B] hover:bg-[#5F804A] text-white font-semibold transition-colors cursor-pointer"
          >
            <span>Explorar todo</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 1. FIGURES */}
      <section className="bg-white border border-[#E5DFD5] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#EEF4EB] text-[#73985B] flex items-center justify-center border border-[#73985B]/20">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">Figures</h2>
              <p className="text-[11px] text-slate-500">
                Selección destacada en Scale, Nendoroid, Figma y Prize
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectSection('figures')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#73985B] hover:text-[#1A3319] hover:bg-[#EEF4EB] transition-colors cursor-pointer"
          >
            <span>Ver todo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {previewFigures.map(renderItemCard)}
        </div>
      </section>

      {/* 2. GOODS */}
      <section className="bg-white border border-[#E5DFD5] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-200">
              <Package className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">Goods</h2>
              <p className="text-[11px] text-slate-500">
                Peluches, llaveros, acrílicos, réplicas y pines oficiales
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectSection('goods')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#73985B] hover:text-[#1A3319] hover:bg-[#EEF4EB] transition-colors cursor-pointer"
          >
            <span>Ver todo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {previewGoods.map(renderItemCard)}
        </div>
      </section>

      {/* 3. MEDIA */}
      <section className="bg-white border border-[#E5DFD5] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-200">
              <Disc className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">Media</h2>
              <p className="text-[11px] text-slate-500">
                Artbooks, manga, soundtracks originales y ediciones Blu-ray
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectSection('media')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#73985B] hover:text-[#1A3319] hover:bg-[#EEF4EB] transition-colors cursor-pointer"
          >
            <span>Ver todo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {previewMedia.map(renderItemCard)}
        </div>
      </section>

      {/* 4. CALENDARIO & 5. ACTIVIDAD (Balanced 2-column row on large screens) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 4. CALENDARIO */}
        <section className="bg-white border border-[#E5DFD5] rounded-2xl p-5 shadow-xs space-y-4 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center border border-sky-200">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">Calendario</h2>
                <p className="text-[11px] text-slate-500">
                  Próximos lanzamientos programados en Japón
                </p>
              </div>
            </div>
            <button
              onClick={() => onSelectSection('calendar')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#73985B] hover:text-[#1A3319] hover:bg-[#EEF4EB] transition-colors cursor-pointer"
            >
              <span>Ver todo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5 flex-1">
            {upcomingReleases.map((fig) => (
              <div
                key={fig.id}
                onClick={() => onSelectFigure(fig.id)}
                className="group p-2.5 rounded-xl bg-[#FAF6F0]/60 hover:bg-[#EEF4EB]/40 border border-[#E5DFD5] hover:border-[#73985B]/60 transition-all flex items-center gap-3 cursor-pointer"
              >
                <img
                  src={fig.image}
                  alt={fig.name}
                  className="w-14 h-14 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200 font-mono text-[10px] font-bold">
                      {fig.releaseDate}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400">
                      {fig.category} • {fig.scale}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 group-hover:text-[#73985B] truncate mt-1">
                    {fig.character || fig.name}
                  </p>
                  <p className="text-[11px] text-slate-500 truncate">
                    {fig.manufacturer} •{' '}
                    <span className="font-mono font-bold text-[#D97706]">
                      ¥{fig.priceJPY.toLocaleString()}
                    </span>
                  </p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#73985B] flex-shrink-0" />
              </div>
            ))}
          </div>
        </section>

        {/* 5. ACTIVIDAD */}
        <section className="bg-white border border-[#E5DFD5] rounded-2xl p-5 shadow-xs space-y-4 flex flex-col">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-200">
                <Activity className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-bold text-slate-900">Actividad</h2>
                <p className="text-[11px] text-slate-500">
                  Últimos comentarios y reseñas recientes de la comunidad
                </p>
              </div>
            </div>
            <button
              onClick={() => onSelectSection('activity')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#73985B] hover:text-[#1A3319] hover:bg-[#EEF4EB] transition-colors cursor-pointer"
            >
              <span>Ver todo</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3 flex-1">
            {recentReviews.map((rev) => {
              const fig = figures.find((f) => f.id === rev.figureId);
              return (
                <div
                  key={rev.id}
                  onClick={() => onSelectFigure(rev.figureId)}
                  className="group p-3 rounded-xl bg-[#FAF6F0]/60 hover:bg-[#EEF4EB]/40 border border-[#E5DFD5] hover:border-[#73985B]/60 transition-all cursor-pointer space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenUserProfile?.(rev.userId);
                      }}
                      className="flex items-center gap-2 min-w-0 cursor-pointer hover:text-[#73985B]"
                      title="Ver perfil del coleccionista"
                    >
                      <img
                        src={rev.userAvatar || DEFAULT_GENERIC_AVATAR}
                        alt={rev.userName}
                        className="w-6 h-6 rounded-full object-cover border border-slate-200 flex-shrink-0"
                      />
                      <span className="text-xs font-semibold text-slate-800 truncate">
                        {rev.userName}
                      </span>
                    </div>
                    <div className="flex items-center gap-0.5 flex-shrink-0">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`w-3 h-3 ${
                            idx < rev.rating
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 italic leading-relaxed">
                    "{rev.comment}"
                  </p>

                  <div className="flex items-center justify-between pt-1.5 border-t border-slate-200/70 text-[10px] font-mono text-slate-500">
                    <span className="truncate font-semibold text-[#1A3319] group-hover:text-[#73985B]">
                      {fig ? fig.character || fig.name : rev.figureId}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <ThumbsUp className="w-3 h-3" />
                      {rev.helpfulVotes}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* 6. ENCICLOPEDIA (Fabricantes y Escultores Principales) */}
      <section className="bg-white border border-[#E5DFD5] rounded-2xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center border border-amber-200">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-slate-900">Enciclopedia</h2>
              <p className="text-[11px] text-slate-500">
                Fabricantes y escultores principales registrados en el archivo
              </p>
            </div>
          </div>
          <button
            onClick={() => onSelectSection('items')}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold text-[#73985B] hover:text-[#1A3319] hover:bg-[#EEF4EB] transition-colors cursor-pointer"
          >
            <span>Ver todo</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {topManufacturers.map((maker) => {
            const sculptorList = Array.from(maker.sculptors).slice(0, 2);
            return (
              <div
                key={maker.manufacturer}
                onClick={() => onSelectSection('items', maker.manufacturer)}
                className="group p-4 rounded-xl bg-[#FAF6F0]/60 hover:bg-[#EEF4EB]/40 border border-[#E5DFD5] hover:border-[#73985B]/60 transition-all cursor-pointer flex flex-col justify-between gap-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 group-hover:text-[#73985B] truncate">
                      <Building2 className="w-3.5 h-3.5 text-[#73985B] flex-shrink-0" />
                      <span className="truncate">{maker.manufacturer}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-white border border-[#E5DFD5] text-[10px] font-mono font-bold text-[#1A3319] flex-shrink-0">
                      {maker.count} ítems
                    </span>
                  </div>

                  <div className="flex items-start gap-1.5 text-[11px] text-slate-500">
                    <Hammer className="w-3 h-3 text-slate-400 mt-0.5 flex-shrink-0" />
                    <span className="line-clamp-1">
                      {sculptorList.length > 0
                        ? `Escultores: ${sculptorList.join(', ')}`
                        : 'Escultores oficiales certificados'}
                    </span>
                  </div>
                </div>

                {/* Mini sample thumbnails */}
                <div className="flex items-center gap-1.5 pt-2 border-t border-[#E5DFD5]/80">
                  {maker.samples.map((s) => (
                    <img
                      key={s.id}
                      src={s.image}
                      alt={s.character}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 bg-white"
                    />
                  ))}
                  <span className="ml-auto text-[10px] font-mono text-[#73985B] font-semibold inline-flex items-center gap-0.5">
                    Ver
                    <ChevronRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
