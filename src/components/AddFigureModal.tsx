import React, { useState } from 'react';
import { X, Plus, ShieldCheck, Image as ImageIcon, Trash2 } from 'lucide-react';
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
  const [imageUrl, setImageUrl] = useState('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !character || !franchise) return;

    const [yStr, mStr, dStr] = releaseDate.split('-');
    const year = Number(yStr) || 2025;
    const month = Number(mStr) || 1;
    const day = Number(dStr) || 1;

    const finalMainImage =
      imageUrl ||
      '/images/hassan.png';
    const finalGallery =
      galleryImages.length > 0 ? galleryImages : [finalMainImage];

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
      image: finalMainImage,
      gallery: finalGallery,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full p-6 space-y-4 shadow-2xl my-6">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#406D50]" />
            <h3 className="text-base font-bold text-slate-900">
              Registrar Nuevo Artículo en Base de Datos (Admin RF-15)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-lg leading-none"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Nombre Oficial del Artículo
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ej: Saber - Alter Kimono Ver."
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Nombre del Personaje
              </label>
              <input
                type="text"
                value={character}
                onChange={(e) => setCharacter(e.target.value)}
                placeholder="ej: Altria Pendragon"
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Franquicia / Serie
              </label>
              <input
                type="text"
                value={franchise}
                onChange={(e) => setFranchise(e.target.value)}
                placeholder="ej: Fate/Stay Night"
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Fabricante Oficial
              </label>
              <input
                type="text"
                value={manufacturer}
                onChange={(e) => setManufacturer(e.target.value)}
                placeholder="ej: Alter, Good Smile Company..."
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Escala
              </label>
              <input
                type="text"
                value={scale}
                onChange={(e) => setScale(e.target.value)}
                placeholder="ej: 1/7, 1/4, Non-scale"
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
              >
                <option value="Scale">Scale Figure</option>
                <option value="Nendoroid">Nendoroid</option>
                <option value="Figma">Figma</option>
                <option value="Prize">Prize Figure</option>
                <option value="Goods">Goods / Coleccionable</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Precio Base en JPY (¥)
              </label>
              <input
                type="number"
                min={100}
                step={100}
                value={priceJPY}
                onChange={(e) => setPriceJPY(Number(e.target.value))}
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Fecha de Lanzamiento (YYYY-MM-DD)
              </label>
              <input
                type="date"
                value={releaseDate}
                onChange={(e) => setReleaseDate(e.target.value)}
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] font-mono"
                required
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Escultor
              </label>
              <input
                type="text"
                value={sculptor}
                onChange={(e) => setSculptor(e.target.value)}
                placeholder="ej: Nobuta (Revolve)"
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
              />
            </div>

            <div>
              <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                Código de Barras JAN / EAN
              </label>
              <input
                type="text"
                value={janBarcode}
                onChange={(e) => setJanBarcode(e.target.value)}
                placeholder="ej: 4580416940894"
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] font-mono"
              />
            </div>
          </div>

          {/* Main Image File Upload */}
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <label className="block text-slate-600 font-mono uppercase text-[10px] font-medium">
              Foto Principal Oficial (Subida local de archivo)
            </label>
            <div className="flex items-center gap-3">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="Main Figure Preview"
                  className="w-14 h-14 rounded-lg object-cover border border-[#406D50] bg-slate-100 flex-shrink-0"
                />
              ) : (
                <div className="w-14 h-14 rounded-lg bg-slate-100 border border-dashed border-slate-300 flex items-center justify-center text-slate-400 flex-shrink-0">
                  <ImageIcon className="w-6 h-6" />
                </div>
              )}
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  id="figure-main-img-input"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        if (typeof event.target?.result === 'string') {
                          setImageUrl(event.target.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="hidden"
                />
                <label
                  htmlFor="figure-main-img-input"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer font-medium text-[11px] transition-colors"
                >
                  <ImageIcon className="w-3.5 h-3.5 text-[#406D50]" />
                  {imageUrl ? 'Cambiar foto principal' : 'Seleccionar archivo local'}
                </label>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="ml-2 text-[10px] text-red-500 hover:underline"
                  >
                    Quitar
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Gallery Photos File Upload */}
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-slate-600 font-mono uppercase text-[10px] font-medium">
                Galería Adicional Oficial (Múltiples fotos locales)
              </label>
              <span className="text-[10px] text-slate-400 font-mono">
                {galleryImages.length} fotos cargadas
              </span>
            </div>

            <input
              type="file"
              accept="image/*"
              multiple
              id="figure-gallery-img-input"
              onChange={(e) => {
                const files = e.target.files;
                if (files && files.length > 0) {
                  Array.from(files).forEach((file: File) => {
                    const reader = new FileReader();
                    reader.onload = (event) => {
                      if (typeof event.target?.result === 'string') {
                        setGalleryImages((prev) => [...prev, event.target!.result as string]);
                      }
                    };
                    reader.readAsDataURL(file as Blob);
                  });
                }
              }}
              className="hidden"
            />

            <label
              htmlFor="figure-gallery-img-input"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 cursor-pointer font-medium text-[11px] transition-colors"
            >
              <Plus className="w-3.5 h-3.5 text-[#406D50]" />
              Añadir fotos a la galería
            </label>

            {galleryImages.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {galleryImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="relative w-12 h-12 rounded border border-slate-200 overflow-hidden group bg-slate-100"
                  >
                    <img
                      src={img}
                      alt={`Gallery item ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute inset-0 bg-red-600/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded text-slate-500 hover:text-slate-800"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded bg-[#406D50] hover:bg-[#345941] text-white font-bold transition-colors shadow-xs"
            >
              Registrar Figura
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};