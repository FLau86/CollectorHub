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
      <div className="p-4 rounded-xl bg-white border border-slate-200 space-y-4 shadow-xs">
        {/* Fila 1: Título / Switcher y Selector de Año */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            {onSwitchToGrid && (
              <div className="flex items-center p-1 rounded-lg bg-slate-100 border border-slate-200">
                <button
                  onClick={onSwitchToGrid}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors"
                  title="Volver a la vista de cuadrícula"
                >
                  <Grid className="w-3.5 h-3.5" />
                  <span>Cuadrícula</span>
                </button>
                <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-[#406D50] text-white shadow-xs">
                  <CalendarIcon className="w-3.5 h-3.5" />
                  <span>Calendario</span>
                </button>
              </div>
            )}

            {!onSwitchToGrid && (
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-[#406D50]" />
                <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                  Calendario de Salidas
                </h2>
              </div>
            )}

            <span className="text-xs text-slate-500 font-mono hidden md:inline">
              Lanzamientos en {MONTH_NAMES[selectedMonth - 1]} {selectedYear}:{' '}
              <strong className="text-[#406D50] font-bold">{monthFigures.length}</strong>
            </span>
          </div>

          {/* Selector de Año (2024, 2025, 2026, 2027) */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 self-start sm:self-center">
            {availableYears.map((year) => (
              <button
                key={year}
                onClick={() => setSelectedYear(year)}
                className={`px-3 py-1 rounded text-xs font-mono font-bold transition-all ${
                  selectedYear === year
                    ? 'bg-[#406D50] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                }`}
              >
                {year}
              </button>
            ))}
          </div>
        </div>

        {/* Fila 2: Filtro rápido de tipo [Todos] [Figuras] [Goods] [Media] */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 p-1 rounded-lg bg-slate-100 border border-slate-200 text-xs">
            <button
              onClick={() => setSelectedType('all')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all ${
                selectedType === 'all'
                  ? 'bg-white text-[#406D50] font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Todos</span>
              <span className="text-[10px] font-mono px-1 rounded bg-slate-200 text-slate-700">
                {typeCounts.all}
              </span>
            </button>

            <button
              onClick={() => setSelectedType('figures')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all ${
                selectedType === 'figures'
                  ? 'bg-white text-[#406D50] font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-[#406D50]" />
              <span>Figuras</span>
              <span className="text-[10px] font-mono px-1 rounded bg-slate-200 text-slate-700">
                {typeCounts.figures}
              </span>
            </button>

            <button
              onClick={() => setSelectedType('goods')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all ${
                selectedType === 'goods'
                  ? 'bg-white text-[#406D50] font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Package className="w-3.5 h-3.5 text-emerald-600" />
              <span>Goods</span>
              <span className="text-[10px] font-mono px-1 rounded bg-slate-200 text-slate-700">
                {typeCounts.goods}
              </span>
            </button>

            <button
              onClick={() => setSelectedType('media')}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-all ${
                selectedType === 'media'
                  ? 'bg-white text-[#406D50] font-bold shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Disc className="w-3.5 h-3.5 text-indigo-600" />
              <span>Media</span>
              <span className="text-[10px] font-mono px-1 rounded bg-slate-200 text-slate-700">
                {typeCounts.media}
              </span>
            </button>
          </div>

          <span className="text-[11px] font-mono text-slate-400">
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
                    ? 'bg-[#406D50] text-white font-bold shadow-xs ring-1 ring-[#406D50]'
                    : 'bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900 border border-slate-200'
                }`}
              >
                <span className="truncate text-xs">{name}</span>
                {count > 0 && (
                  <span
                    className={`text-[9px] font-mono mt-0.5 px-1.5 py-0.2 rounded-full ${
                      isSelected
                        ? 'bg-white/20 text-white font-bold'
                        : 'bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/20 font-semibold'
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
        <div className="py-20 text-center rounded-xl bg-white border border-slate-200 shadow-xs space-y-2">
          <CalendarIcon className="w-10 h-10 text-slate-400 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-800">
            No hay lanzamientos programados
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No se han registrado salidas oficiales para {MONTH_NAMES[selectedMonth - 1]} de {selectedYear} con el filtro actual. Selecciona otro mes o tipo de artículo en la barra superior.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByDay.map(({ date, header, figures: dayFigures }) => (
            <div
              key={date}
              className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-xs"
            >
              {/* Encabezado elegante en español: "DíaSemana DD de Mes" */}
              <div className="flex items-center gap-3 border-b border-slate-100 pb-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-[#406D50] flex-shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 font-mono tracking-tight uppercase">
                  {header}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#EAF3ED] text-[#2D5A3E] font-medium border border-[#406D50]/20">
                  {dayFigures.length} {dayFigures.length === 1 ? 'artículo' : 'artículos'}
                </span>
                <div className="flex-1 h-px bg-slate-100" />
              </div>

              {/* Cuadrícula compacta de miniaturas cuadradas */}
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5">
                {dayFigures.map((figure) => {
                  const status = getFigureStatus(figure.id);

                  return (
                    <div
                      key={figure.id}
                      onClick={() => onSelectFigure(figure.id)}
                      className="group aspect-square bg-slate-50 border border-slate-200 rounded-md overflow-hidden relative cursor-pointer hover:border-[#406D50] hover:shadow-md transition-all select-none"
                    >
                      <img
                        src={figure.image}
                        alt={figure.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />

                      {/* Tooltip / Overlay flotante en hover */}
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

                          {status && (
                            <div className="pt-1">
                              <span
                                className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${
                                  status === 'owned'
                                    ? 'bg-[#406D50] text-white'
                                    : status === 'ordered'
                                    ? 'bg-sky-600 text-white'
                                    : 'bg-amber-600 text-white'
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