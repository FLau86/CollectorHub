import React, { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, Grid, Filter, Sparkles, Package, Disc, Layers } from 'lucide-react';
import { Figure } from '../types';
import { useCollection } from '../context/CollectionContext';

export type CalendarTypeFilter = 'all' | 'figures' | 'goods' | 'media';

interface ReleaseCalendarViewProps {
  onSelectFigure: (figureId: string) => void;
  onSwitchToGrid?: () => void;
  initialTypeFilter?: CalendarTypeFilter;
}

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

// Helper para dar formato a fecha en español: "DíaSemana DD de Mes" (ej. "Sábado 31 de Octubre")
function formatReleaseDateHeader(dateStr: string): string {
  try {
    const [yStr, mStr, dStr] = dateStr.split('-');
    const year = Number(yStr);
    const month = Number(mStr) - 1;
    const day = Number(dStr);
    const date = new Date(year, month, day);

    const dayName = date.toLocaleDateString('es-ES', { weekday: 'long' });
    const capitalizedDay = dayName.charAt(0).toUpperCase() + dayName.slice(1);
    const monthName = MONTH_NAMES[month];

    return `${capitalizedDay} ${day} de ${monthName}`;
  } catch {
    return dateStr;
  }
}

// Filtro de categorización MFC
function matchesCalendarType(fig: Figure, type: CalendarTypeFilter): boolean {
  if (type === 'all') return true;
  if (type === 'figures') {
    return ['Scale', 'Nendoroid', 'Figma', 'Prize'].includes(fig.category);
  }
  if (type === 'goods') {
    return fig.category === 'Goods' && !fig.id.startsWith('media-');
  }
  if (type === 'media') {
    return fig.category === 'CD' || fig.id.startsWith('media-');
  }
  return true;
}

export const ReleaseCalendarView: React.FC<ReleaseCalendarViewProps> = ({
  onSelectFigure,
  onSwitchToGrid,
  initialTypeFilter = 'all',
}) => {
  const { figures, getFigureStatus } = useCollection();

  // Años disponibles en catálogo (2024, 2025, 2026, 2027)
  const availableYears = useMemo(() => {
    const yearsSet = new Set(figures.map((f) => f.year));
    yearsSet.add(2024);
    yearsSet.add(2025);
    yearsSet.add(2026);
    yearsSet.add(2027);
    return Array.from(yearsSet).sort((a, b) => a - b);
  }, [figures]);

  // Estados de navegación temporal y tipo
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    return availableYears.includes(2026) ? 2026 : availableYears[0] || 2024;
  });
  const [selectedMonth, setSelectedMonth] = useState<number>(10); // Por defecto Octubre
  const [selectedType, setSelectedType] = useState<CalendarTypeFilter>(initialTypeFilter);

  // Figuras filtradas para el año, mes y tipo seleccionados
  const monthFigures = useMemo(() => {
    return figures.filter(
      (fig) =>
        !fig.hidden &&
        fig.year === selectedYear &&
        fig.month === selectedMonth &&
        matchesCalendarType(fig, selectedType)
    );
  }, [figures, selectedYear, selectedMonth, selectedType]);

  // Conteos por mes para los badges de la barra de meses
  const monthCounts = useMemo(() => {
    const counts: { [m: number]: number } = {};
    for (let m = 1; m <= 12; m++) counts[m] = 0;

    figures.forEach((f) => {
      if (!f.hidden && f.year === selectedYear && matchesCalendarType(f, selectedType)) {
        counts[f.month] = (counts[f.month] || 0) + 1;
      }
    });
    return counts;
  }, [figures, selectedYear, selectedType]);

  // Conteos por tipo dentro del mes seleccionado
  const typeCounts = useMemo(() => {
    const inMonth = figures.filter(
      (f) => !f.hidden && f.year === selectedYear && f.month === selectedMonth
    );
    return {
      all: inMonth.length,
      figures: inMonth.filter((f) => matchesCalendarType(f, 'figures')).length,
      goods: inMonth.filter((f) => matchesCalendarType(f, 'goods')).length,
      media: inMonth.filter((f) => matchesCalendarType(f, 'media')).length,
    };
  }, [figures, selectedYear, selectedMonth]);

  // Agrupación por días exactos con orden cronológico
  const groupedByDay = useMemo(() => {
    const map: { [releaseDate: string]: Figure[] } = {};

    monthFigures.forEach((fig) => {
      const dateKey = fig.releaseDate;
      if (!map[dateKey]) {
        map[dateKey] = [];
      }
      map[dateKey].push(fig);
    });

    const sortedDateKeys = Object.keys(map).sort((a, b) => a.localeCompare(b));

    return sortedDateKeys.map((dateKey) => ({
      date: dateKey,
      header: formatReleaseDateHeader(dateKey),
      figures: map[dateKey],
    }));
  }, [monthFigures]);

  return (
    <div className="space-y-5">
      {/* 1. Cabecera limpia y técnica del Calendario */}
      <div className="p-4 rounded-xl bg-[#121216] border border-zinc-800 space-y-4 shadow-md">
        {/* Fila 1: Título / Switcher y Selector de Año */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
          <div className="flex items-center gap-3">
            {onSwitchToGrid && (
              <div className="flex items-center p-1 rounded-lg bg-zinc-900 border border-zinc-800">
                <button
                  onClick={onSwitchToGrid}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                  title="Volver a la vista de cuadrícula"
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Cuadrícula</span>
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500 text-black shadow-sm">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  <span>Calendario</span>
                </button>
              </div>
            )}

            {!onSwitchToGrid && (
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-amber-500" />
                <h2 className="text-sm font-bold text-zinc-100 tracking-tight">
                  Calendario de Salidas
                </h2>
              </div>
            )}

            <span className="text-xs text-zinc-400 font-mono hidden md:inline">
              Lanzamientos en {MONTH_NAMES[selectedMonth - 1]} {selectedYear}:{' '}
              <strong className="text-amber-400">{monthFigures.length}</strong>
            </span>
          </div>

          {/* Selector de Año (2024, 2025, 2026, 2027) */}
          <div className="flex items-center gap-1 bg-zinc-900/80 p-1 rounded-lg border border-zinc-800 self-start sm:self-center">
            {availableYears.map((year) => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-3 py-1 rounded text-xs font-mono font-bold transition-all ${
                  selectedYear === year
                    ? 'bg-amber-500 text-black shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800'
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>

        {/* Fila 2: Filtro rápido de tipo [Todos] [Figuras] [Goods] [Media] */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-zinc-900/90 border border-zinc-800 text-xs">
            <button
              onClick={() => setSelectedType('all')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all ${
                selectedType === 'all'
                  ? 'bg-zinc-800 text-amber-400 font-bold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Todos</span>
              <span className="text-[10px] font-mono px-1 rounded bg-black/40 text-zinc-300">
                {typeCounts.all}
              </span>
            </button>

            <button
              onClick={() => setSelectedType('figures')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all ${
                selectedType === 'figures'
                  ? 'bg-zinc-800 text-amber-400 font-bold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>Figuras</span>
              <span className="text-[10px] font-mono px-1 rounded bg-black/40 text-zinc-300">
                {typeCounts.figures}
              </span>
            </button>

            <button
              onClick={() => setSelectedType('goods')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all ${
                selectedType === 'goods'
                  ? 'bg-zinc-800 text-amber-400 font-bold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Package className="w-3.5 h-3.5 text-emerald-400" />
              <span>Goods</span>
              <span className="text-[10px] font-mono px-1 rounded bg-black/40 text-zinc-300">
                {typeCounts.goods}
              </span>
            </button>

            <button
              onClick={() => setSelectedType('media')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all ${
                selectedType === 'media'
                  ? 'bg-zinc-800 text-amber-400 font-bold shadow-sm'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Disc className="w-3.5 h-3.5 text-purple-400" />
              <span>Media</span>
              <span className="text-[10px] font-mono px-1 rounded bg-black/40 text-zinc-300">
                {typeCounts.media}
              </span>
            </button>
          </div>

          <span className="text-[11px] font-mono text-zinc-500">
            {MONTH_NAMES[selectedMonth - 1]} {selectedYear} • {selectedType.toUpperCase()}
          </span>
        </div>

        {/* Fila 3: Barra de 12 Meses (Enero a Diciembre) con badge numérico */}
        <div className="grid grid-cols-4 sm:grid-cols-6 lg:grid-cols-12 gap-1.5">
          {MONTH_NAMES.map((name, idx) => {
            const monthNumber = idx + 1;
            const count = monthCounts[monthNumber] || 0;
            const isSelected = selectedMonth === monthNumber;

            return (
              <button
                key={name}
                onClick={() => setSelectedMonth(monthNumber)}
                className={`p-2 rounded-lg text-xs font-medium transition-all text-center flex flex-col items-center justify-center relative ${
                  isSelected
                    ? 'bg-amber-500 text-black font-bold shadow-md shadow-amber-500/20 ring-1 ring-amber-400'
                    : 'bg-zinc-900/80 text-zinc-300 hover:bg-zinc-800 hover:text-white border border-zinc-800/80'
                }`}
              >
                <span className="truncate text-xs">{name}</span>
                {count > 0 && (
                  <span
                    className={`text-[9px] font-mono mt-0.5 px-1 rounded-full ${
                      isSelected
                        ? 'bg-black/30 text-black font-extrabold'
                        : 'bg-zinc-800 text-amber-400 border border-zinc-700'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Agrupación Cronológica por Días Exactos */}
      {groupedByDay.length === 0 ? (
        <div className="py-20 text-center rounded-xl bg-[#121216] border border-zinc-800 shadow-md space-y-2">
          <CalendarIcon className="w-10 h-10 text-zinc-600 mx-auto" />
          <h3 className="text-sm font-semibold text-zinc-200">
            No hay lanzamientos programados
          </h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            No se han registrado salidas oficiales para {MONTH_NAMES[selectedMonth - 1]} de {selectedYear} con el filtro actual. Selecciona otro mes o tipo de artículo en la barra superior.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByDay.map(({ date, header, figures: dayFigures }) => (
            <div
              key={date}
              className="bg-[#121216]/80 border border-zinc-800/80 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-sm"
            >
              {/* Encabezado elegante en español: "DíaSemana DD de Mes" */}
              <div className="flex items-center gap-3 border-b border-zinc-800/80 pb-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50 flex-shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold text-zinc-100 font-mono tracking-tight uppercase">
                  {header}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 text-amber-400 border border-zinc-700/80">
                  {dayFigures.length} {dayFigures.length === 1 ? 'artículo' : 'artículos'}
                </span>
                <div className="flex-1 h-px bg-zinc-800/80" />
              </div>

              {/* Cuadrícula compacta de miniaturas cuadradas */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5">
                {dayFigures.map((figure) => {
                  const status = getFigureStatus(figure.id);

                  return (
                    <div
                      key={figure.id}
                      onClick={() => onSelectFigure(figure.id)}
                      className="group aspect-square bg-zinc-900 border border-zinc-800/90 rounded-md overflow-hidden relative cursor-pointer hover:border-amber-500/80 transition-all select-none shadow-sm"
                    >
                      <img
                        src={figure.image}
                        alt={figure.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />

                      {/* Tooltip / Overlay flotante en hover */}
                      <div className="absolute inset-0 bg-black/85 p-2 flex flex-col justify-end opacity-0 group-hover:opacity-100 transition-opacity z-20 text-left">
                        <div className="space-y-0.5">
                          <p className="text-xs font-bold text-zinc-100 line-clamp-2 leading-tight">
                            {figure.character || figure.name}
                          </p>
                          <p className="text-[10px] text-zinc-400 truncate font-mono">
                            {figure.manufacturer}
                          </p>
                          <div className="flex items-center justify-between pt-1 text-[10px] font-mono">
                            <span className="text-amber-400 font-bold">{figure.scale}</span>
                            <span className="text-zinc-300">¥{figure.priceJPY.toLocaleString()}</span>
                          </div>

                          {status && (
                            <div className="pt-1">
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                                  status === 'owned'
                                    ? 'bg-emerald-500 text-black'
                                    : status === 'ordered'
                                    ? 'bg-sky-500 text-black'
                                    : 'bg-amber-500 text-black'
                                }`}
                              >
                                {status.toUpperCase()}
                              </span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
