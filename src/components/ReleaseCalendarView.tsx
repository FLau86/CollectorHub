import React, { useState, useMemo } from 'react';
import { Calendar as CalendarIcon, Grid, Clock, ChevronRight, Filter } from 'lucide-react';
import { Figure, CollectionStatus } from '../types';
import { useCollection } from '../context/CollectionContext';

interface ReleaseCalendarViewProps {
  onSelectFigure: (figureId: string) => void;
  onSwitchToGrid: () => void;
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

// Helper to format date into "DíaSemana DD de Mes" (ej. "Sábado 31 de Octubre")
function formatReleaseDateHeader(dateStr: string): string {
  try {
    const [yStr, mStr, dStr] = dateStr.split('-');
    const year = Number(yStr);
    const month = Number(mStr) - 1;
    const day = Number(dStr);
    const date = new Date(year, month, day);

    // Get weekday in Spanish
    const dayName = date.toLocaleDateString('es-ES', { weekday: 'long' });
    const capitalizedDay = dayName.charAt(0).toUpperCase() + dayName.slice(1);
    const monthName = MONTH_NAMES[month];

    return `${capitalizedDay} ${day} de ${monthName}`;
  } catch {
    return dateStr;
  }
}

export const ReleaseCalendarView: React.FC<ReleaseCalendarViewProps> = ({
  onSelectFigure,
  onSwitchToGrid,
}) => {
  const { figures, getFigureStatus } = useCollection();

  // Distinct available years in catalog + future defaults
  const availableYears = useMemo(() => {
    const yearsSet = new Set(figures.map((f) => f.year));
    yearsSet.add(2024);
    yearsSet.add(2025);
    yearsSet.add(2026);
    yearsSet.add(2027);
    return Array.from(yearsSet).sort((a, b) => a - b);
  }, [figures]);

  // Current year & month state
  const [selectedYear, setSelectedYear] = useState<number>(() => {
    return availableYears.includes(2026) ? 2026 : availableYears[0] || 2024;
  });
  const [selectedMonth, setSelectedMonth] = useState<number>(10); // Default to October (mes 10)

  // Filter figures for selected year and month
  const monthFigures = useMemo(() => {
    return figures.filter(
      (fig) => !fig.hidden && fig.year === selectedYear && fig.month === selectedMonth
    );
  }, [figures, selectedYear, selectedMonth]);

  // Group figures by exact releaseDate
  const groupedByDay = useMemo(() => {
    const map: { [releaseDate: string]: Figure[] } = {};

    monthFigures.forEach((fig) => {
      const dateKey = fig.releaseDate;
      if (!map[dateKey]) {
        map[dateKey] = [];
      }
      map[dateKey].push(fig);
    });

    // Sort dates chronologically ascending
    const sortedDateKeys = Object.keys(map).sort((a, b) => a.localeCompare(b));

    return sortedDateKeys.map((dateKey) => ({
      date: dateKey,
      header: formatReleaseDateHeader(dateKey),
      figures: map[dateKey],
    }));
  }, [monthFigures]);

  // Figure counts per month in the selected year for badge indicators
  const monthCounts = useMemo(() => {
    const counts: { [m: number]: number } = {};
    for (let m = 1; m <= 12; m++) counts[m] = 0;

    figures.forEach((f) => {
      if (!f.hidden && f.year === selectedYear) {
        counts[f.month] = (counts[f.month] || 0) + 1;
      }
    });
    return counts;
  }, [figures, selectedYear]);

  return (
    <div className="space-y-5">
      {/* 1. Selector Temporal: Barra Superior con Año y Meses */}
      <div className="p-4 rounded-xl bg-[#121216] border border-zinc-800 space-y-4 shadow-md">
        {/* Top line: Switcher, Title and Year Selector */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/80">
          <div className="flex items-center gap-3">
            <div className="flex items-center p-1 rounded-lg bg-zinc-900 border border-zinc-800">
              <button
                onClick={onSwitchToGrid}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                title="Volver a la vista de cuadrícula general"
              >
                <Grid className="w-3.5 h-3.5" />
                <span>Cuadrícula</span>
              </button>
              <button
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500 text-black shadow-sm"
              >
                <CalendarIcon className="w-3.5 h-3.5" />
                <span>Calendario de Salidas</span>
              </button>
            </div>

            <span className="text-xs text-zinc-400 font-mono hidden md:inline">
              Salidas en {MONTH_NAMES[selectedMonth - 1]} {selectedYear}:{' '}
              <strong className="text-zinc-200">{monthFigures.length}</strong>
            </span>
          </div>

          {/* Year selector buttons */}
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

        {/* Month Tabs Bar (Enero a Diciembre) */}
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
        /* 3. Estado Vacío Sobrio */
        <div className="py-20 text-center rounded-xl bg-[#121216] border border-zinc-800 shadow-md space-y-2">
          <CalendarIcon className="w-10 h-10 text-zinc-600 mx-auto" />
          <h3 className="text-sm font-semibold text-zinc-200">
            No hay lanzamientos programados
          </h3>
          <p className="text-xs text-zinc-400 max-w-sm mx-auto">
            No se han registrado salidas oficiales para {MONTH_NAMES[selectedMonth - 1]} de {selectedYear}. Selecciona otro mes o año en la barra superior.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {groupedByDay.map(({ date, header, figures: dayFigures }) => (
            <div
              key={date}
              className="bg-[#121216]/80 border border-zinc-800/80 rounded-xl p-4 sm:p-5 space-y-3.5 shadow-sm"
            >
              {/* Encabezado divisor con el día exacto (ej. "Sábado 31 de Octubre") */}
              <div className="flex items-center gap-3 border-b border-zinc-800/80 pb-2.5">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50 flex-shrink-0" />
                <h3 className="text-xs sm:text-sm font-bold text-zinc-100 font-mono tracking-tight uppercase">
                  {header}
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 text-amber-400 border border-zinc-700/80">
                  {dayFigures.length} {dayFigures.length === 1 ? 'figura' : 'figuras'}
                </span>
                <div className="flex-1 h-px bg-zinc-800/80" />
              </div>

              {/* Cuadrícula compacta de miniaturas cuadradas para este día específico */}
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
                            {figure.character}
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
