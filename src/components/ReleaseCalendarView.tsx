import React, { useState, useMemo } from 'react';
import { Calendar, Grid, Clock, ChevronRight, Star, ArrowUpRight } from 'lucide-react';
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

export const ReleaseCalendarView: React.FC<ReleaseCalendarViewProps> = ({
  onSelectFigure,
  onSwitchToGrid,
}) => {
  const { figures, getFigureStatus, setFigureStatus } = useCollection();

  const [selectedYear, setSelectedYear] = useState<number>(2024);

  // Group figures by year and month
  const groupedFigures = useMemo(() => {
    const yearFiltered = figures.filter((f) => !f.hidden && f.year === selectedYear);

    // Group by month
    const monthsMap: { [month: number]: Figure[] } = {};
    for (let m = 1; m <= 12; m++) {
      monthsMap[m] = [];
    }

    yearFiltered.forEach((fig) => {
      if (monthsMap[fig.month]) {
        monthsMap[fig.month].push(fig);
      }
    });

    // Sort figures inside each month by releaseDate
    Object.keys(monthsMap).forEach((m) => {
      monthsMap[Number(m)].sort((a, b) => (a.day || 0) - (b.day || 0));
    });

    return monthsMap;
  }, [figures, selectedYear]);

  const availableYears = useMemo(() => {
    const years = Array.from(new Set(figures.map((f) => f.year)));
    return years.sort((a, b) => a - b);
  }, [figures]);

  return (
    <div className="space-y-6">
      {/* View Switcher and Year Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="flex items-center p-1 rounded-lg bg-[#121216] border border-zinc-800">
            <button
              onClick={onSwitchToGrid}
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
            >
              <Grid className="w-3.5 h-3.5" />
              Vista Cuadrícula
            </button>
            <button
              className="flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500 text-black shadow-sm"
            >
              <Calendar className="w-3.5 h-3.5" />
              Calendario de Lanzamientos
            </button>
          </div>
        </div>

        {/* Year Selector */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#121216] border border-zinc-800">
          {availableYears.map((year) => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-3 py-1 rounded text-xs font-mono font-semibold transition-colors ${
                selectedYear === year
                  ? 'bg-amber-500 text-black'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </div>

      {/* Calendar Timeline */}
      <div className="space-y-8">
        {Object.entries(groupedFigures).map(([monthStr, monthFigures]) => {
          const monthNum = Number(monthStr);
          const monthName = MONTH_NAMES[monthNum - 1];

          if (monthFigures.length === 0) return null;

          return (
            <div key={monthNum} className="space-y-3">
              <div className="flex items-center gap-3 sticky top-16 z-20 py-2 bg-[#0a0a0c]/95 backdrop-blur-md">
                <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
                <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-wider font-mono">
                  {monthName} {selectedYear}
                </h3>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-zinc-800 text-amber-400 border border-zinc-700">
                  {monthFigures.length} lanzamientos
                </span>
                <div className="flex-1 h-px bg-zinc-800/80" />
              </div>

              {/* Month Figures List */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {monthFigures.map((fig) => {
                  const status = getFigureStatus(fig.id);

                  return (
                    <div
                      key={fig.id}
                      onClick={() => onSelectFigure(fig.id)}
                      className="group p-3 rounded-lg bg-[#121216] border border-zinc-800/80 hover:border-amber-500/60 transition-all flex items-center gap-3.5 cursor-pointer hover:shadow-lg"
                    >
                      {/* Compact thumbnail */}
                      <div className="relative w-20 h-20 rounded-md overflow-hidden bg-zinc-900 flex-shrink-0">
                        <img
                          src={fig.image}
                          alt={fig.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                        />
                        {fig.day && (
                          <div className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-black/85 text-[10px] font-mono text-amber-400 font-bold border border-zinc-800">
                            Día {fig.day}
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-[10px] font-mono text-zinc-400 uppercase">
                            {fig.scale} • {fig.manufacturer}
                          </span>
                          <span className="text-xs font-mono font-bold text-amber-400">
                            ¥{fig.priceJPY.toLocaleString()}
                          </span>
                        </div>

                        <h4 className="text-xs font-semibold text-zinc-100 truncate group-hover:text-amber-400 transition-colors mt-0.5">
                          {fig.character}
                        </h4>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {fig.name}
                        </p>

                        <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-zinc-800/60">
                          <span className="text-[10px] font-mono text-zinc-400">
                            {fig.releaseDate}
                          </span>

                          {/* Quick 1-click status pills */}
                          <div
                            onClick={(e) => e.stopPropagation()}
                            className="flex items-center gap-1"
                          >
                            <button
                              onClick={() =>
                                setFigureStatus(
                                  fig.id,
                                  status === 'owned' ? null : 'owned'
                                )
                              }
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold ${
                                status === 'owned'
                                  ? 'bg-emerald-500 text-black'
                                  : 'bg-zinc-800 text-zinc-400 hover:text-white'
                              }`}
                            >
                              Own
                            </button>
                            <button
                              onClick={() =>
                                setFigureStatus(
                                  fig.id,
                                  status === 'ordered' ? null : 'ordered'
                                )
                              }
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold ${
                                status === 'ordered'
                                  ? 'bg-sky-500 text-black'
                                  : 'bg-zinc-800 text-zinc-400 hover:text-white'
                              }`}
                            >
                              Ord
                            </button>
                            <button
                              onClick={() =>
                                setFigureStatus(
                                  fig.id,
                                  status === 'wished' ? null : 'wished'
                                )
                              }
                              className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold ${
                                status === 'wished'
                                  ? 'bg-amber-500 text-black'
                                  : 'bg-zinc-800 text-zinc-400 hover:text-white'
                              }`}
                            >
                              Wish
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
