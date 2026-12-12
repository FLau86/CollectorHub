import React from 'react';
import { ChevronRight, Home } from 'lucide-react';
import { NavHistoryEntry } from '../types';

interface BreadcrumbsProps {
  items: NavHistoryEntry[];
  onNavigate: (index: number) => void;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, onNavigate }) => {
  // Only render when there is a path beyond the root Home view
  if (!items || items.length <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Ruta de navegación"
      className="w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-3 sm:pt-4 overflow-hidden"
    >
      <ol className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth whitespace-nowrap py-2 px-3 sm:px-3.5 rounded-xl bg-white/90 border border-[#E5DFD5] shadow-2xs text-xs max-w-full">
        {items.map((item, idx) => {
          const isLast = idx === items.length - 1;
          const isFirst = idx === 0;

          return (
            <li key={`${item.view}-${item.figureId || ''}-${idx}`} className="flex items-center gap-1.5 flex-shrink-0">
              {!isFirst && (
                <ChevronRight className="w-3.5 h-3.5 text-[#73985B]/60 flex-shrink-0" />
              )}

              {isLast ? (
                <span
                  aria-current="page"
                  className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-[#EEF4EB] text-[#1A3319] font-bold border border-[#73985B]/25 max-w-[220px] sm:max-w-[320px] truncate"
                  title={item.label}
                >
                  {isFirst && <Home className="w-3.5 h-3.5 text-[#73985B] flex-shrink-0" />}
                  <span className="truncate">{item.label}</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onNavigate(idx)}
                  className="inline-flex items-center gap-1.5 px-1.5 py-0.5 rounded-md text-slate-600 hover:text-[#73985B] hover:bg-[#FAF6F0] font-medium transition-colors cursor-pointer max-w-[180px] sm:max-w-[240px] truncate"
                  title={`Ir a ${item.label}`}
                >
                  {isFirst && <Home className="w-3.5 h-3.5 text-[#73985B] flex-shrink-0" />}
                  <span className="truncate">{item.label}</span>
                </button>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
