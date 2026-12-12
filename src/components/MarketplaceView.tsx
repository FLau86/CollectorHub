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
  searchQuery?: string;
}

export const MarketplaceView: React.FC<MarketplaceViewProps> = ({
  onOpenChat,
  onOpenFigure,
  onOpenLightbox,
  onOpenUserProfile,
  searchQuery = '',
}) => {
  const {
    listings,
    figures,
    collectionItems,
    createListing,
    updateListingStatus,
    updateListingDetails,
    leaveReputation,
    setFigureStatus,
  } = useCollection();
  const { user, addPoints } = useAuth();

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

  // Quick Accept Sale (RF-31, RF-32)
  const handleQuickAcceptSale = (listing: MarketplaceListing) => {
    updateListingStatus(listing.id, 'sold');
    addPoints(150, '¡Venta concretada en Marketplace! (+150 PTS)');
    addPoints(50, '¡Compra concretada en Marketplace! (+50 PTS)');
    setFigureStatus(listing.figureId, 'owned');
    leaveReputation({
      listingId: listing.id,
      sellerId: listing.sellerId,
      buyerId: user?.uid || 'user-01',
      buyerName: user?.displayName || 'Coleccionista',
      ratingType: 'positive',
      comment: '¡Trato confirmado y venta aceptada con éxito en la plataforma!',
    });
  };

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

  // Filter listings (combines contextual navbar searchQuery and local search filter)
  const effectiveSearch = (searchQuery.trim() || searchListingText.trim()).toLowerCase();
  const filteredListings = listings.filter((l) => {
    if (activeTab === 'my_listings') {
      if (l.sellerId !== user?.uid) return false;
    }
    if (filterCondition !== 'all' && l.itemCondition !== filterCondition) return false;
    if (effectiveSearch) {
      return (
        l.figureName.toLowerCase().includes(effectiveSearch) ||
        l.character.toLowerCase().includes(effectiveSearch) ||
        l.franchise.toLowerCase().includes(effectiveSearch) ||
        l.manufacturer.toLowerCase().includes(effectiveSearch) ||
        l.sellerName.toLowerCase().includes(effectiveSearch)
      );
    }
    return true;
  });

  return (
    <div className="space-y-5 sm:space-y-6 w-full min-w-0">
      {/* Header and Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-slate-200">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#406D50] flex-shrink-0" />
            <span className="break-words">Marketplace C2C de Coleccionistas</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Compra y venta directa entre coleccionistas certificados con verificación de autenticidad.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setShowCreateModal(true)}
            className="min-h-[42px] w-full sm:w-auto flex items-center justify-center gap-2 px-3.5 py-2 rounded-xl bg-[#406D50] hover:bg-[#345941] text-white font-semibold text-xs transition-colors shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Vender una Figura (+50 PTS)
          </button>
        </div>
      </div>

      {/* Tabs and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200 overflow-x-auto no-scrollbar max-w-full">
          <button
            onClick={() => setActiveTab('all')}
            className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
              activeTab === 'all'
                ? 'bg-white text-[#406D50] shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Todos los Anuncios ({listings.length})
          </button>
          {user && (
            <button
              onClick={() => setActiveTab('my_listings')}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap flex-shrink-0 ${
                activeTab === 'my_listings'
                  ? 'bg-white text-[#406D50] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mis Anuncios ({listings.filter((l) => l.sellerId === user.uid).length})
            </button>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <select
            value={filterCondition}
            onChange={(e) => setFilterCondition(e.target.value)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#406D50] w-full sm:w-auto"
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
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#406D50] w-full sm:w-auto"
          />
        </div>
      </div>

      {/* COMPACT HORIZONTAL ROW LISTINGS (MFC C2C Style) */}
      <div className="space-y-3">
        {filteredListings.length === 0 ? (
          <div className="py-16 text-center rounded-xl bg-white border border-slate-200 shadow-xs">
            <ShoppingBag className="w-10 h-10 text-slate-400 mx-auto mb-2" />
            <p className="text-slate-800 font-semibold text-sm">No hay publicaciones con estos filtros.</p>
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
                className="group p-3 sm:p-4 rounded-xl bg-white border border-slate-200 hover:border-[#406D50]/60 transition-all flex flex-col md:flex-row md:items-center justify-between gap-3.5 sm:gap-4 shadow-xs hover:shadow-md min-w-0 overflow-hidden"
              >
                {/* Left: Thumbnail & Details */}
                <div className="flex items-start gap-3 sm:gap-4 flex-1 min-w-0">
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
                    className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0 cursor-pointer"
                    title="Clic para ampliar foto real"
                  >
                    <img
                      src={listing.realPhotos[0] || '/images/hassan.png'}
                      alt={listing.figureName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    {listing.realPhotos.length > 1 && (
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/75 text-[9px] font-mono text-white">
                        +{listing.realPhotos.length}
                      </span>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        onClick={() => onOpenFigure(listing.figureId)}
                        className="text-xs font-mono uppercase text-[#406D50] hover:underline cursor-pointer font-semibold"
                      >
                        {listing.manufacturer} • {listing.scale}
                      </span>
                      {/* Condition badge */}
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                          listing.itemCondition.includes('Nuevo')
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : listing.itemCondition.includes('Como Nuevo')
                            ? 'bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/20'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {listing.itemCondition}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        Caja: {listing.boxCondition}
                      </span>
                      {/* Wishlist badge (RF-30) */}
                      {isWished && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 shadow-xs">
                          ⭐ En tu Wishlist
                        </span>
                      )}
                      {/* Status badges */}
                      {listing.status === 'pending_confirmation' && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          ⏳ Pendiente Aprobación
                        </span>
                      )}
                      {listing.status === 'sold' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-500 border border-slate-200">
                          Vendido ✓
                        </span>
                      )}
                      {listing.status === 'paused' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-slate-100 text-slate-600 border border-slate-300">
                          ⏸ Pausado
                        </span>
                      )}
                      {listing.status === 'cancelled' && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          ✕ Cancelado
                        </span>
                      )}
                    </div>

                    <h3
                      onClick={() => onOpenFigure(listing.figureId)}
                      className="text-sm font-bold text-slate-900 line-clamp-2 sm:truncate hover:text-[#406D50] cursor-pointer mt-0.5 break-words"
                    >
                      {listing.character} — {listing.figureName}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-2 mt-1 leading-relaxed break-words">
                      {listing.description}
                    </p>

                    <div className="flex items-center gap-2.5 sm:gap-4 mt-2 text-[11px] text-slate-500 flex-wrap">
                      <div
                        onClick={() => onOpenUserProfile && onOpenUserProfile(listing.sellerId)}
                        className="flex items-center gap-1.5 cursor-pointer group hover:text-[#406D50] transition-colors"
                        title="Ver perfil del coleccionista"
                      >
                        <img
                          src={listing.sellerAvatar}
                          alt={listing.sellerName}
                          className="w-4 h-4 rounded-full object-cover group-hover:ring-1 group-hover:ring-[#406D50] border border-slate-200"
                        />
                        <span className="text-slate-800 font-medium group-hover:text-[#406D50] transition-colors">{listing.sellerName}</span>
                        <span className="font-mono text-emerald-700 text-[10px]">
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
                <div className="flex flex-col sm:flex-row md:flex-col items-stretch sm:items-center md:items-end justify-between border-t md:border-t-0 pt-3 md:pt-0 border-slate-100 gap-2.5 sm:gap-3">
                  <div className="flex sm:block items-baseline justify-between text-left md:text-right">
                    <span className="text-lg font-mono font-extrabold text-[#D97706] block leading-tight">
                      ¥{listing.priceJPY.toLocaleString()}
                    </span>
                    <span className="text-xs font-mono text-slate-500 block">
                      ${listing.priceUSD} USD
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap justify-end">
                    {isMine ? (
                      <div className="flex items-center gap-1.5">
                        <select
                          value={listing.status}
                          onChange={(e) =>
                            updateListingStatus(listing.id, e.target.value as any)
                          }
                          className="px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:border-[#406D50]"
                        >
                          <option value="active">Activo</option>
                          <option value="pending_confirmation">Pendiente de Confirmación</option>
                          <option value="reserved">Reservado</option>
                          <option value="sold">Vendido (+150 PTS)</option>
                        </select>
                        {listing.status === 'pending_confirmation' && (
                          <button
                            type="button"
                            onClick={() => handleQuickAcceptSale(listing)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs cursor-pointer"
                            title="Aceptar venta y acreditar puntos"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Aceptar Venta</span>
                          </button>
                        )}
                      </div>
                    ) : listing.status === 'paused' ? (
                      <span className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 font-mono text-xs font-semibold border border-slate-200">
                        Anuncio Pausado
                      </span>
                    ) : listing.status === 'cancelled' ? (
                      <span className="px-3 py-1.5 rounded-lg bg-rose-50 text-rose-600 font-mono text-xs font-semibold border border-rose-200">
                        Venta Cancelada
                      </span>
                    ) : listing.status === 'sold' ? (
                      <div className="flex items-center gap-1.5">
                        <span className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 font-mono text-xs font-bold border border-slate-200">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          Vendido ✓
                        </span>
                        <button
                          onClick={() => onOpenChat(listing)}
                          className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono transition-colors cursor-pointer"
                        >
                          Ver Trato
                        </button>
                        <button
                          onClick={() => {
                            setTargetListingForRep(listing);
                            setShowReputationModal(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 text-xs font-mono cursor-pointer border border-slate-200"
                        >
                          Calificar
                        </button>
                      </div>
                    ) : listing.status === 'pending_confirmation' ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleQuickAcceptSale(listing)}
                          className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer"
                          title="Confirmar venta y cerrar trato con +150 PTS al vendedor y +50 PTS al comprador"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Aceptar Venta</span>
                        </button>
                        <button
                          onClick={() => onOpenChat(listing)}
                          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-mono transition-colors cursor-pointer border border-slate-200"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#406D50]" />
                          <span>Chat</span>
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          onClick={() => onOpenChat(listing)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#406D50] hover:bg-[#345941] text-white font-bold text-xs transition-all shadow-xs cursor-pointer"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Comprar</span>
                        </button>

                        <button
                          onClick={() => onOpenChat(listing)}
                          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-700 font-medium text-xs transition-colors cursor-pointer border border-slate-200"
                        >
                          <MessageCircle className="w-3.5 h-3.5 text-[#406D50]" />
                          <span>Contactar</span>
                        </button>

                        <button
                          onClick={() => {
                            setTargetListingForRep(listing);
                            setShowReputationModal(true);
                          }}
                          className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 text-xs font-mono cursor-pointer border border-slate-200"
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 space-y-4 shadow-2xl my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#406D50]" />
                Publicar Anuncio en el Marketplace
              </h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600 text-sm"
              >
                ✕
              </button>
            </div>

            {/* Mode Selector Tabs (RF-26) */}
            <div className="flex items-center gap-2 border-b border-slate-100 pb-2.5 overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => setCreationMode('catalog')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  creationMode === 'catalog'
                    ? 'bg-[#406D50] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 bg-slate-100'
                }`}
              >
                1. Seleccionar figura del catálogo
              </button>
              <button
                type="button"
                onClick={() => setCreationMode('manual')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                  creationMode === 'manual'
                    ? 'bg-[#406D50] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 bg-slate-100'
                }`}
              >
                2. Ingresar figura manualmente
              </button>
            </div>

            <form onSubmit={handleCreateListing} className="space-y-4 text-xs">
              {creationMode === 'catalog' ? (
                /* Figure Selector from database */
                <div>
                  <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                    Seleccionar Figura del Catálogo
                  </label>
                  <select
                    value={selectedFigureId}
                    onChange={(e) => setSelectedFigureId(e.target.value)}
                    className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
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
                <div className="space-y-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                        Nombre del Artículo / Edición *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Saber Alter Vortigern"
                        value={manualItemName}
                        onChange={(e) => setManualItemName(e.target.value)}
                        className="w-full p-2.5 rounded bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                        Personaje *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Saber Alter"
                        value={manualCharacter}
                        onChange={(e) => setManualCharacter(e.target.value)}
                        className="w-full p-2.5 rounded bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                        Franquicia / Serie *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Fate/stay night"
                        value={manualFranchise}
                        onChange={(e) => setManualFranchise(e.target.value)}
                        className="w-full p-2.5 rounded bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                        Fabricante *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Alter / Good Smile"
                        value={manualManufacturer}
                        onChange={(e) => setManualManufacturer(e.target.value)}
                        className="w-full p-2.5 rounded bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                        Escala / Dimensiones
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: 1/7 o 240mm"
                        value={manualScale}
                        onChange={(e) => setManualScale(e.target.value)}
                        className="w-full p-2.5 rounded bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Price & Conditions */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                    Precio en JPY (¥)
                  </label>
                  <input
                    type="number"
                    min={100}
                    step={100}
                    value={priceJPYInput}
                    onChange={(e) => setPriceJPYInput(Number(e.target.value))}
                    className="w-full p-2.5 rounded bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50] font-mono"
                    required
                  />
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">
                    ~${Math.round(priceJPYInput / 150)} USD
                  </span>
                </div>

                <div>
                  <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                    Estado de la Figura
                  </label>
                  <select
                    value={itemConditionInput}
                    onChange={(e) => setItemConditionInput(e.target.value as any)}
                    className="w-full p-2.5 rounded bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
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
                  <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                    Estado de la Caja
                  </label>
                  <select
                    value={boxConditionInput}
                    onChange={(e) => setBoxConditionInput(e.target.value as any)}
                    className="w-full p-2.5 rounded bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-[#406D50]"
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
                <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                  Fotografías Reales del Artículo
                </label>
                <label className="flex flex-col items-center justify-center p-3.5 border border-dashed border-slate-300 hover:border-[#406D50] rounded-lg bg-slate-50 cursor-pointer transition-colors">
                  <ImageIcon className="w-5 h-5 text-slate-400 mb-1" />
                  <span className="text-xs text-slate-700 font-medium">Subir imágenes</span>
                  <span className="text-[10px] text-slate-400 font-mono">Formatos admitidos: PNG, JPG, WEBP</span>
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
                        className="relative w-14 h-14 rounded-md overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0 group"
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
                <label className="block text-slate-600 mb-1 font-mono uppercase text-[10px] font-medium">
                  Descripción del Anuncio
                </label>
                <textarea
                  rows={4}
                  value={descriptionInput}
                  onChange={(e) => setDescriptionInput(e.target.value)}
                  placeholder="Describe detalladamente el estado de la figura, empaque/caja, accesorios incluidos y condiciones de envío..."
                  className="w-full p-2.5 rounded bg-white border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#406D50]"
                  required
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded text-slate-500 hover:text-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded bg-[#406D50] text-white font-bold hover:bg-[#345941] transition-colors shadow-xs"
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
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-2xl my-auto">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              Calificar al Vendedor: {targetListingForRep.sellerName}
            </h3>

            <form onSubmit={handleSubmitReputation} className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setRepType('positive')}
                  className={`p-2.5 rounded border text-center font-bold ${
                    repType === 'positive'
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  👍 Positiva
                </button>
                <button
                  type="button"
                  onClick={() => setRepType('neutral')}
                  className={`p-2.5 rounded border text-center font-bold ${
                    repType === 'neutral'
                      ? 'bg-amber-50 border-amber-300 text-amber-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  😐 Neutral
                </button>
                <button
                  type="button"
                  onClick={() => setRepType('negative')}
                  className={`p-2.5 rounded border text-center font-bold ${
                    repType === 'negative'
                      ? 'bg-red-50 border-red-300 text-red-700'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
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
                className="w-full p-2.5 rounded bg-slate-50 border border-slate-200 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#406D50]"
              />

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReputationModal(false)}
                  className="px-3 py-1.5 rounded text-slate-500 hover:text-slate-800"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-[#406D50] hover:bg-[#345941] text-white font-semibold shadow-xs"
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