import React, { useEffect } from 'react';
import { X, ZoomIn, ZoomOut, Maximize2 } from 'lucide-react';

interface ImageLightboxModalProps {
  imageUrl: string;
  title?: string;
  subtitle?: string;
  onClose: () => void;
}

export const ImageLightboxModal: React.FC<ImageLightboxModalProps> = ({
  imageUrl,
  title,
  subtitle,
  onClose,
}) => {
  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col items-center justify-between p-4 sm:p-6 animate-in fade-in duration-200"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="w-full max-w-6xl flex items-center justify-between text-zinc-300 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
          <div>
            <h4 className="text-sm font-bold text-zinc-100 truncate max-w-md">
              {title || 'Visor de Imagen en Alta Resolución'}
            </h4>
            {subtitle && (
              <p className="text-xs text-zinc-400 font-mono">{subtitle}</p>
            )}
          </div>
        </div>

        <button
          onClick={onClose}
          className="p-2 rounded-lg bg-zinc-900/90 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          title="Cerrar visor (Esc)"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Image Container */}
      <div
        className="flex-1 w-full max-w-6xl flex items-center justify-center py-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative group max-h-[82vh] max-w-full flex items-center justify-center">
          <img
            src={imageUrl}
            alt={title || 'Foto de figura'}
            className="max-h-[80vh] max-w-full object-contain rounded-lg shadow-2xl border border-zinc-800/80 select-none transition-all"
          />
        </div>
      </div>

      {/* Footer / Helper note */}
      <div
        className="w-full max-w-6xl flex items-center justify-between text-[11px] text-zinc-400 font-mono pt-2 border-t border-zinc-900"
        onClick={(e) => e.stopPropagation()}
      >
        <span>CollectorHub Archive • Visor de Imágenes</span>
        <span>Presiona <kbd className="px-1.5 py-0.5 rounded bg-zinc-800 border border-zinc-700 text-zinc-300">Esc</kbd> o haz clic afuera para cerrar</span>
      </div>
    </div>
  );
};
