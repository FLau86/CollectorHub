import React, { useState } from 'react';
import { X, Plus, Sparkles, ShieldCheck } from 'lucide-react';
import { FigureCategory } from '../types';
import { useCollection } from '../context/CollectionContext';

interface AddFigureModalProps {
  onClose: () => void;
}

export const AddFigureModal: React.FC<AddFigureModalProps> = ({ onClose }) => {
  const { addFigure } = useCollection();

  const [name, setName] = useState('');
  const [character, setCharacter] = useState('');
  const [franchise, setFranchise] = useState('');
  const [manufacturer, setManufacturer] = useState('Good Smile Company');
  const [scale, setScale] = useState('1/7');
  const [category, setCategory] = useState<FigureCategory>('Scale');
  const [priceJPY, setPriceJPY] = useState<number>(19800);
  const [releaseDate, setReleaseDate] = useState('2025-05-30');
  const [sculptor, setSculptor] = useState('');
  const [janBarcode, setJanBarcode] = useState('');
  const [dimensions, setDimensions] = useState('H=240mm');
  const [material, setMaterial] = useState('PVC, ABS');
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800'
  );
  const [galleryInput, setGalleryInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !character || !franchise) return;

    const [yStr, mStr, dStr] = releaseDate.split('-');
    const year = Number(yStr) || 2025;
    const month = Number(mStr) || 1;
    const day = Number(dStr) || 1;

    const gallery = galleryInput
      .split('\n')
      .map((u) => u.trim())
      .filter(Boolean);

    addFigure({
      name,
      character,
      franchise,
      manufacturer,
      scale,
      category,
      priceJPY,
      releaseDate,
      year,
      month,
      day,
      sculptor,
      janBarcode,
      dimensions,
      material,
      image: imageUrl,
      gallery: gallery.length > 0 ? gallery : [imageUrl],
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#121216] border border-zinc-800 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl my-6">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="text-base font-bold text-zinc-100">
              Registrar Nuevo Artículo en Base de Datos (Admin RF-15)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300 text-lg leading-none"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Nombre Oficial del Artículo
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ej: Saber - Alter Kimono Ver."
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Nombre del Personaje
              </label>
              <input
                type="text"
                value={character}
                onChange={(e) => setCharacter(e.target.value)}
                placeholder="ej: Altria Pendragon"
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Franquicia / Serie
              </label>
              <input
                type="text"
                value={franchise}
                onChange={(e) => setFranchise(e.target.value)}
                placeholder="ej: Fate/Stay Night"
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Fabricante Oficial
              </label>
              <input
                type="text"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="ej: Alter, Good Smile Company..."
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Escala
              </label>
              <input
                type="text"
                value={scale}
                onChange={(e) => setScale(e.target.value)}
                placeholder="ej: 1/7, 1/4, Non-scale"
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                required
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
              >
                <option value="Scale">Scale Figure</option>
                <option value="Nendoroid">Nendoroid</option>
                <option value="Figma">Figma</option>
                <option value="Prize">Prize Figure</option>
                <option value="Goods">Goods / Coleccionable</option>
              </select>
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Precio Base en JPY (¥)
              </label>
              <input
                type="number"
                min={100}
                step={100}
                value={priceJPY}
                onChange={(e) => setPriceJPY(Number(e.target.value))}
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500 font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Fecha de Lanzamiento (YYYY-MM-DD)
              </label>
              <input
                type="date"
                value={releaseDate}
                onChange={(e) => setReleaseDate(e.target.value)}
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500 font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Escultor
              </label>
              <input
                type="text"
                value={sculptor}
                onChange={(e) => setSculptor(e.target.value)}
                placeholder="ej: Nobuta (Revolve)"
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div>
              <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                Código de Barras JAN / EAN
              </label>
              <input
                type="text"
                value={janBarcode}
                onChange={(e) => setJanBarcode(e.target.value)}
                placeholder="ej: 4580416940894"
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
              URL de Imagen Principal
            </label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500 font-mono"
              required
            />
          </div>

          <div>
            <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
              Galería Oficial (URLs adicionales, una por línea)
            </label>
            <textarea
              rows={2}
              value={galleryInput}
              onChange={(e) => setGalleryInput(e.target.value)}
              className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 font-mono text-[11px] focus:outline-none focus:border-amber-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded text-zinc-400 hover:text-white"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold transition-colors"
            >
              Registrar Figura
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
