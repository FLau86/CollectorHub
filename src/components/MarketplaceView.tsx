import React, { useState } from 'react';
import {
  ShoppingBag,
  Plus,
  MessageCircle,
  Sparkles,
  ShieldCheck,
  Star,
  MapPin,
  Filter,
  CheckCircle2,
  Clock,
  AlertCircle,
  Tag,
  ThumbsUp,
  Image as ImageIcon,
  Edit,
  Trash2,
} from 'lucide-react';
import {
  MarketplaceListing,
  ItemCondition,
  BoxCondition,
  Figure,
  ReputationRating,
} from '../types';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';

interface MarketplaceViewProps {
  onOpenChat: (listing: MarketplaceListing) => void;
  onOpenFigure: (figureId: string) => void;
  onOpenLightbox?: (url: string, title?: string, subtitle?: string) => void;
  onOpenUserProfile?: (userId: string) => void;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  onOpenChat,
  onOpenFigure,
  onOpenLightbox,
  onOpenUserProfile,
}) => {
  const {
    listings,
    figures,
    collectionItems,
    createListing,
    updateListingStatus,
    updateListingDetails,
    leaveReputation,
  } = useCollection();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<'all' | 'my_listings'>('all');
  const [filterCondition, setFilterCondition] = useState<string>('all');
  const [searchListingText, setSearchListingText] = useState<string>('');

  // Create Listing Modal state (RF-26, RF-27, RF-28)
  const [showCreateModal, setShowCreateModal] = useState<boolean>(false);
  const [creationMode, setCreationMode] = useState<'catalog' | 'manual'>('catalog');
  const [selectedFigureId, setSelectedFigureId] = useState<string>(figures[0]?.id || '');
  
  // Manual figure entry fields
  const [manualItemName, setManualItemName] = useState<string>('');
  const [manualCharacter, setManualCharacter] = useState<string>('');
  const [manualFranchise, setManualFranchise] = useState<string>('');
  const [manualManufacturer, setManualManufacturer] = useState<string>('');
  const [manualScale, setManualScale] = useState<string>('1/7');

  const [priceJPYInput, setPriceJPYInput] = useState<number>(20000);
  const [itemConditionInput, setItemConditionInput] = useState<ItemCondition>(
    'Como Nuevo (Abierto para inspección)'
  );
  const [boxConditionInput, setBoxConditionInput] = useState<BoxCondition>('Impecable');
  const [realPhotos, setRealPhotos] = useState<string[]>([]);
  const [descriptionInput, setDescriptionInput] = useState<string>('');

  // Reputation Modal state (RF-32)
  const [showReputationModal, setShowReputationModal] = useState<boolean>(false);
  const [targetListingForRep, setTargetListingForRep] = useState<MarketplaceListing | null>(null);
  const [repType, setRepType] = useState<'positive' | 'neutral' | 'negative'>('positive');
  const [repComment, setRepComment] = useState<string>('');

  // Handle local file upload via FileReader (RF-27)
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setRealPhotos((prev) => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemovePhoto = (index: number) => {
    setRealPhotos((prev) => prev.filter((_, i) => i !== index));
  };

  // Submit Listing
  const handleCreateListing = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    let figureId = '';
    let figureName = '';
    let character = '';
    let franchise = '';
    let manufacturer = '';
    let scale = '';
    let defaultImage = '/images/hassan.png';

    if (creationMode === 'catalog') {
      const fig = figures.find((f) => f.id === selectedFigureId);
      if (!fig) return;
      figureId = fig.id;
      figureName = fig.name;
      character = fig.character;
      franchise = fig.franchise;
      manufacturer = fig.manufacturer;
      scale = fig.scale;
      defaultImage = fig.image;
    } else {
      // Manual mode
      figureId = `manual-${Date.now()}`;
      figureName = manualItemName.trim() || 'Figura de Colección';
      character = manualCharacter.trim() || 'Personaje';
      franchise = manualFranchise.trim() || 'Franquicia General';
      manufacturer = manualManufacturer.trim() || 'Fabricante Japonés';
      scale = manualScale.trim() || 'Non-scale';
    }

    createListing({
      figureId,
      figureName,
      character,
      franchise,
      manufacturer,
      scale,
      sellerId: user.uid,
      sellerName: user.displayName,
      sellerAvatar: user.avatarUrl,
      priceJPY: priceJPYInput,
      priceUSD: Math.round(priceJPYInput / 150),
      itemCondition: itemConditionInput,
      boxCondition: boxConditionInput,
      description:
        descriptionInput ||
        `Figura en ${itemConditionInput}. Empaque en ${boxConditionInput}.`,
      realPhotos: realPhotos.length > 0 ? realPhotos : [defaultImage],
      status: 'active',
      location: 'Envíos asegurados',
    });

    setShowCreateModal(false);
    setDescriptionInput('');
    setRealPhotos([]);
    setManualItemName('');
    setManualCharacter('');
    setManualFranchise('');
    setManualManufacturer('');
  };

  // Handle reputation submission (RF-32)
  const handleSubmitReputation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !targetListingForRep) return;

    leaveReputation({
      listingId: targetListingForRep.id,
      sellerId: targetListingForRep.sellerId,
      buyerId: user.uid,
      buyerName: user.displayName,
      ratingType: repType,
      comment: repComment || 'Transacción rápida y embalaje seguro.',
    });

    setShowReputationModal(false);
    setTargetListingForRep(null);
    setRepComment('');
  };

  // Filter listings
  const filteredListings = listings.filter((l) => {
    if (activeTab === 'my_listings') {
      if (l.sellerId !== user?.uid) return false;
    }
    if (filterCondition !== 'all' && l.itemCondition !== filterCondition) return false;
    if (searchListingText.trim()) {
      const q = searchListingText.toLowerCase();
      return (
        l.figureName.toLowerCase().includes(q) ||
        l.character.toLowerCase().includes(q) ||
        l.sellerName.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-800">
        <div>
          <h2 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-amber-500" />
            Marketplace C2C de Coleccionistas
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Compra y venta directa entre coleccionistas certificados con verificación de autenticidad.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowCreateModal(true)}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-colors shadow-lg shadow-amber-500/20"
          >
            <Plus className="w-4 h-4" />
            Vender una Figura (+50 PTS)
          </button>
        </div>
      </div>

      {/* Tabs and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center p-1 rounded-lg bg-[#121216] border border-zinc-800">
          <button
            onClick={() => setActiveTab('all')}
            className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
              activeTab === 'all'
                ? 'bg-amber-500 text-black'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            Todos los Anuncios ({listings.length})
          </button>
          {user && (
            <button
              onClick={() => setActiveTab('my_listings')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'my_listings'
                  ? 'bg-amber-500 text-black'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Mis Anuncios ({listings.filter((l) => l.sellerId === user.uid).length})
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={filterCondition}
            onChange={(e) => setFilterCondition(e.target.value)}
            className="px-2.5 py-1.5 rounded bg-[#121216] border border-zinc-800 text-xs text-zinc-300 focus:outline-none focus:border-amber-500"
          >
            <option value="all">Todas las condiciones</option>
            <option value="Nuevo (Sellado)">Nuevo (Sellado)</option>
            <option value="Como Nuevo (Abierto para inspección)">Como Nuevo</option>
            <option value="Usado (En vitrina)">Usado (En vitrina)</option>
            <option value="Dañado / Con detalles">Con detalles</option>
          </select>

          <input
            type="text"
            placeholder="Filtrar por figura o vendedor..."
            value={searchListingText}
            onChange={(e) => setSearchListingText(e.target.value)}
            className="px-2.5 py-1.5 rounded bg-[#121216] border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* COMPACT HORIZONTAL ROW LISTINGS (MFC C2C Style) */}
      <div className="space-y-3">
        {filteredListings.length === 0 ? (
          <div className="py-16 text-center rounded-xl bg-[#121216] border border-zinc-800">
            <ShoppingBag className="w-10 h-10 text-zinc-600 mx-auto mb-2" />
            <p className="text-zinc-300 font-medium text-sm">No hay publicaciones con estos filtros.</p>
          </div>
        ) : (
          filteredListings.map((listing) => {
            const isMine = user?.uid === listing.sellerId;
            const isWished = collectionItems.some(
              (ci) => ci.figureId === listing.figureId && ci.status === 'wished'
            );

            return (
              <div
                key={listing.id}
                className="group p-3 sm:p-4 rounded-xl bg-[#121216] border border-zinc-800/80 hover:border-amber-500/50 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                {/* Left: Thumbnail & Details */}
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div
                    onClick={() => {
                      if (onOpenLightbox && listing.realPhotos?.[0]) {
                        onOpenLightbox(
                          listing.realPhotos[0],
                          `${listing.character} — ${listing.figureName}`,
                          `Vendedor: ${listing.sellerName} • ¥${listing.priceJPY.toLocaleString()} • Estado: ${listing.itemCondition}`
                        );
                      } else {
                        onOpenFigure(listing.figureId);
                      }
                    }}
                    className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 flex-shrink-0 cursor-pointer"
                    title="Clic para ampliar foto real"
                  >
                    <img
                      src={listing.realPhotos[0] || '/images/hassan.png'}
                      alt={listing.figureName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    {listing.realPhotos.length > 1 && (
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/80 text-[9px] font-mono text-zinc-200">
                        +{listing.realPhotos.length}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        onClick={() => onOpenFigure(listing.figureId)}
                        className="text-xs font-mono uppercase text-amber-500 hover:underline cursor-pointer"
                      >
                        {listing.manufacturer} • {listing.scale}
                      </span>
                      {/* Condition badge */}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          listing.itemCondition.includes('Nuevo')
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : listing.itemCondition.includes('Como Nuevo')
                            ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                            : 'bg-zinc-800 text-zinc-300'
                        }`}
                      >
                        {listing.itemCondition}
                      </span>
                      <span className="text-[10px] font-mono text-zinc-400">
                        Caja: {listing.boxCondition}
                      </span>
                      {/* Wishlist badge (RF-30) */}
                      {isWished && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1 shadow-sm">
                          ⭐ En tu Wishlist
                        </span>
                      )}
                      {/* Status badges */}
                      {listing.status === 'pending_confirmation' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          ⏳ Pendiente Aprobación
                        </span>
                      )}
                      {listing.status === 'sold' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-800 text-zinc-400 border border-zinc-700">
                          Vendido ✓
                        </span>
                      )}
                    </div>

                    <h3
                      onClick={() => onOpenFigure(listing.figureId)}
                      className="text-sm font-bold text-zinc-100 truncate hover:text-amber-400 cursor-pointer mt-0.5"
                    >
                      {listing.character} — {listing.figureName}
                    </h3>

                    <p className="text-xs text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                      {listing.description}
                    </p>

                    <div className="flex items-center gap-4 mt-2 text-[11px] text-zinc-400">
                      <div
                        onClick={() => onOpenUserProfile && onOpenUserProfile(listing.sellerId)}
                        className="flex items-center gap-1.5 cursor-pointer group hover:text-amber-400 transition-colors"
                        title="Ver perfil del coleccionista"
                      >
                        <img
                          src={listing.sellerAvatar}
                          alt={listing.sellerName}
                          className="w-4 h-4 rounded-full object-cover group-hover:ring-1 group-hover:ring-amber-400"
                        />
                        <span className="text-zinc-300 font-medium group-hover:text-amber-400 transition-colors">{listing.sellerName}</span>
                        <span className="font-mono text-emerald-400 text-[10px]">
                          ({listing.sellerReputation.positive} ventas ✓)
                        </span>
                      </div>
                      <span className="hidden sm:inline font-mono text-[10px]">
                        Publicado: {listing.createdAt}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Right: Price & Actions */}
                <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-zinc-800/80 gap-3">
                  <div className="text-left md:text-right">
                    <span className="text-lg font-mono font-extrabold text-amber-400 block leading-tight">
                      ¥{listing.priceJPY.toLocaleString()}
                    </span>
                    <span className="text-xs font-mono text-zinc-400 block">
                      ${listing.priceUSD} USD
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {isMine ? (
                      <div className="flex items-center gap-1.5">
                        <select
                          value={listing.status}
                          onChange={(e) =>
                            updateListingStatus(listing.id, e.target.value as any)
                          }
                          className="px-2 py-1 rounded bg-zinc-900 border border-zinc-700 text-xs font-semibold text-zinc-200"
                        >
                          <option value="active">Activo</option>
                          <option value="pending_confirmation">Pendiente de Confirmación</option>
                          <option value="reserved">Reservado</option>
                          <option value="sold">Vendido (+150 PTS)</option>
                        </select>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => onOpenChat(listing)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs transition-colors shadow-sm cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Comprar</span>
                        </button>

                        <button
                          onClick={() => onOpenChat(listing)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-100 font-medium text-xs transition-colors cursor-pointer"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-amber-400" />
                          <span>Contactar</span>
                        </button>

                        <button
                          onClick={() => {
                            setTargetListingForRep(listing);
                            setShowReputationModal(true);
                          }}
                          className="px-2.5 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs font-mono cursor-pointer"
                          title="Dejar calificación y reputación tras comprar"
                        >
                          Calificar
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* CREATE LISTING MODAL (RF-26, RF-27, RF-28) */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#121216] border border-zinc-800 rounded-xl max-w-2xl w-full p-6 space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-base font-bold text-zinc-100 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-amber-500" />
                Publicar Anuncio en el Marketplace
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-zinc-500 hover:text-zinc-300 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Mode Selector Tabs (RF-26) */}
            <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-2.5">
              <button
                type="button"
                onClick={() => setCreationMode('catalog')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  creationMode === 'catalog'
                    ? 'bg-amber-500 text-black shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900/60'
                }`}
              >
                1. Seleccionar figura del catálogo
              </button>
              <button
                type="button"
                onClick={() => setCreationMode('manual')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  creationMode === 'manual'
                    ? 'bg-amber-500 text-black shadow-sm'
                    : 'text-zinc-400 hover:text-zinc-200 bg-zinc-900/60'
                }`}
              >
                2. Ingresar figura manualmente
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4 text-xs">
              {creationMode === 'catalog' ? (
                /* Figure Selector from database */
                <div>
                  <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                    Seleccionar Figura del Catálogo
                  </label>
                  <select
                    value={selectedFigureId}
                    onChange={(e) => setSelectedFigureId(e.target.value)}
                    className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                  >
                    {figures.map((fig) => (
                      <option key={fig.id} value={fig.id}>
                        {fig.character} — {fig.name} ({fig.manufacturer}) [{fig.scale}]
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                /* Manual Figure Entry Fields */
                <div className="space-y-3 p-3.5 rounded-lg bg-zinc-900/40 border border-zinc-800">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                        Nombre del Artículo / Edición *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Saber Alter Vortigern"
                        value={manualItemName}
                        onChange={(e) => setManualItemName(e.target.value)}
                        className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                        Personaje *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Saber Alter"
                        value={manualCharacter}
                        onChange={(e) => setManualCharacter(e.target.value)}
                        className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                        Franquicia / Serie *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Fate/stay night"
                        value={manualFranchise}
                        onChange={(e) => setManualFranchise(e.target.value)}
                        className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                        Fabricante *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Alter / Good Smile"
                        value={manualManufacturer}
                        onChange={(e) => setManualManufacturer(e.target.value)}
                        className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                        Escala / Dimensiones
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: 1/7 o 240mm"
                        value={manualScale}
                        onChange={(e) => setManualScale(e.target.value)}
                        className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Price & Conditions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                    Precio en JPY (¥)
                  </label>
                  <input
                    type="number"
                    min={100}
                    step={100}
                    value={priceJPYInput}
                    onChange={(e) => setPriceJPYInput(Number(e.target.value))}
                    className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500 font-mono"
                    required
                  />
                  <span className="text-[10px] text-zinc-400 font-mono mt-0.5 block">
                    ~${Math.round(priceJPYInput / 150)} USD
                  </span>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                    Estado de la Figura
                  </label>
                  <select
                    value={itemConditionInput}
                    onChange={(e) => setItemConditionInput(e.target.value as any)}
                    className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Nuevo (Sellado)">Nuevo (Sellado)</option>
                    <option value="Como Nuevo (Abierto para inspección)">
                      Como Nuevo (Abierto para inspección)
                    </option>
                    <option value="Usado (En vitrina)">Usado (En vitrina)</option>
                    <option value="Dañado / Con detalles">Dañado / Con detalles</option>
                  </select>
                </div>

                <div>
                  <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                    Estado de la Caja
                  </label>
                  <select
                    value={boxConditionInput}
                    onChange={(e) => setBoxConditionInput(e.target.value as any)}
                    className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="Impecable">Impecable</option>
                    <option value="Buen estado">Buen estado</option>
                    <option value="Detalles de esquina">Detalles de esquina</option>
                    <option value="Sin caja">Sin caja</option>
                  </select>
                </div>
              </div>

              {/* Carga Local de Fotos Reales (RF-27) */}
              <div>
                <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                  Fotos Reales del Artículo (Carga local / archivo)
                </label>
                <label className="flex flex-col items-center justify-center p-3.5 border border-dashed border-zinc-700 hover:border-amber-500 rounded-lg bg-zinc-900/60 cursor-pointer transition-colors">
                  <ImageIcon className="w-5 h-5 text-zinc-500 mb-1" />
                  <span className="text-xs text-zinc-300 font-medium">Seleccionar fotos desde tu dispositivo</span>
                  <span className="text-[10px] text-zinc-500 font-mono">PNG, JPG, WEBP (conversión local Base64)</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
                {/* Thumbnails preview */}
                {realPhotos.length > 0 && (
                  <div className="flex items-center gap-2 mt-2 overflow-x-auto pb-1">
                    {realPhotos.map((photo, idx) => (
                      <div
                        key={idx}
                        className="relative w-14 h-14 rounded-md overflow-hidden bg-zinc-900 border border-zinc-700 flex-shrink-0 group"
                      >
                        <img src={photo} alt={`Foto ${idx}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => handleRemovePhoto(idx)}
                          className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-red-400"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Description TextArea (Manual RF-26 & RF-28) */}
              <div>
                <label className="block text-zinc-400 mb-1 font-mono uppercase text-[10px]">
                  Descripción del Anuncio
                </label>
                <textarea
                  rows={4}
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  placeholder="Describe detalladamente el estado de la figura, empaque/caja, accesorios incluidos y condiciones de envío..."
                  className="w-full p-2.5 rounded bg-zinc-900 border border-zinc-700 text-xs text-zinc-200 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-amber-500 text-black font-bold hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20"
                >
                  Publicar Anuncio
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REPUTATION RATING MODAL (RF-32) */}
      {showReputationModal && targetListingForRep && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#121216] border border-zinc-800 rounded-xl max-w-md w-full p-6 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-400" />
              Calificar al Vendedor: {targetListingForRep.sellerName}
            </h3>

            <form onSubmit={handleSubmitReputation} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRepType('positive')}
                  className={`p-2.5 rounded border text-center font-bold ${
                    repType === 'positive'
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                  }`}
                >
                  👍 Positiva
                </button>
                <button
                  type="button"
                  onClick={() => setRepType('neutral')}
                  className={`p-2.5 rounded border text-center font-bold ${
                    repType === 'neutral'
                      ? 'bg-amber-500/20 border-amber-500 text-amber-400'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                  }`}
                >
                  😐 Neutral
                </button>
                <button
                  type="button"
                  onClick={() => setRepType('negative')}
                  className={`p-2.5 rounded border text-center font-bold ${
                    repType === 'negative'
                      ? 'bg-red-500/20 border-red-500 text-red-400'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                  }`}
                >
                  👎 Negativa
                </button>
              </div>

              <textarea
                rows={3}
                placeholder="Comentario sobre el tiempo de despacho, estado de la caja y protección..."
                value={repComment}
                onChange={(e) => setRepComment(e.target.value)}
                className="w-full p-2 rounded bg-zinc-900 border border-zinc-700 text-zinc-200"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReputationModal(false)}
                  className="px-3 py-1.5 rounded text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-amber-500 text-black font-semibold"
                >
                  Enviar Calificación
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
