import React, { useState, useEffect } from 'react';
import {
  Send,
  X,
  ShieldCheck,
  ShoppingBag,
  Clock,
  CheckCircle2,
  Sparkles,
  ThumbsUp,
  Coins,
} from 'lucide-react';
import { MarketplaceListing } from '../types';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';

interface ChatModalProps {
  listing: MarketplaceListing;
  onClose: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({ listing, onClose }) => {
  const {
    chats,
    sendMessage,
    getMessagesForListing,
    updateListingStatus,
    leaveReputation,
    setFigureStatus,
  } = useCollection();
  const { user, addPoints } = useAuth();
  const [inputText, setInputText] = useState('');
  const [isTransacted, setIsTransacted] = useState(listing.status === 'sold');

  // Pre-cargar primer mensaje del vendedor si no existe conversación
  useEffect(() => {
    const existing = getMessagesForListing(listing.id);
    if (existing.length === 0 && user) {
      sendMessage(
        listing.id,
        listing.figureName,
        user.uid,
        user.displayName,
        `¡Hola ${user.displayName}! Gracias por tu interés en ${listing.figureName}. La pieza está lista para envío con empaque reforzado en condición ${listing.itemCondition}. ¿Tienes alguna consulta sobre la figura?`
      );
    }
  }, [listing.id]);

  const messages = getMessagesForListing(listing.id);
  const isMine = user?.uid === listing.sellerId;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    sendMessage(
      listing.id,
      listing.figureName,
      listing.sellerId,
      listing.sellerName,
      inputText.trim()
    );
    setInputText('');
  };

  const handleQuickQuestion = (text: string) => {
    if (!user) return;
    sendMessage(
      listing.id,
      listing.figureName,
      listing.sellerId,
      listing.sellerName,
      text
    );
  };

  // RF-31 & RF-32: Simulación de compra con reputación y asignación de puntos
  const handleConfirmPurchase = () => {
    if (!user || isTransacted) return;

    // 1. Otorgar reputación positiva al vendedor (+1 Positiva / 100%)
    leaveReputation({
      listingId: listing.id,
      sellerId: listing.sellerId,
      buyerId: user.uid,
      buyerName: user.displayName,
      ratingType: 'positive',
      comment: '¡Transacción verificada y completada con éxito! Vendedor 100% recomendado.',
    });

    // 2. Marcar anuncio como vendido
    updateListingStatus(listing.id, 'sold');

    // 3. Otorgar puntos al comprador (+50 PTS)
    addPoints(50, '¡Compra concretada en Marketplace!');

    // 4. Añadir la figura a la colección del comprador como 'owned'
    setFigureStatus(listing.figureId, 'owned');

    // 5. Enviar mensaje del sistema al chat
    sendMessage(
      listing.id,
      listing.figureName,
      listing.sellerId,
      listing.sellerName,
      `🎉 ¡Compra confirmada por ${user.displayName}! Transacción C2C completada exitosamente. Se ha otorgado calificación positiva (+1 / 100% Reputación) y +50 PTS al comprador.`
    );

    setIsTransacted(true);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#121216] border border-zinc-800 rounded-2xl max-w-lg w-full flex flex-col h-[580px] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-3.5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/60">
          <div className="flex items-center gap-3">
            <img
              src={listing.sellerAvatar}
              alt={listing.sellerName}
              className="w-9 h-9 rounded-full object-cover border border-amber-500/40"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-zinc-100 block">
                  {listing.sellerName}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3" /> Verificado
                </span>
              </div>
              <span className="text-[10px] text-zinc-400 font-mono block">
                Reputación: {listing.sellerReputation.positive} Positivas (100%)
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300 text-lg leading-none cursor-pointer p-1"
          >
            ✕
          </button>
        </div>

        {/* Listing Bar */}
        <div className="px-4 py-2.5 bg-zinc-900/70 border-b border-zinc-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate">
            <ShoppingBag className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            <span className="text-zinc-200 truncate font-semibold">
              {listing.character} — {listing.figureName}
            </span>
          </div>
          <div className="text-right flex-shrink-0 ml-2">
            <span className="font-mono font-bold text-amber-400 block text-xs">
              ¥{listing.priceJPY.toLocaleString()}
            </span>
            <span className="font-mono text-[10px] text-zinc-400 block">
              ${listing.priceUSD} USD
            </span>
          </div>
        </div>

        {/* C2C Transaction Banner (RF-31, RF-32) */}
        {!isMine && (
          <div className="px-4 py-2 bg-gradient-to-r from-amber-500/10 via-zinc-900/60 to-amber-500/10 border-b border-amber-500/20 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <div className="min-w-0">
                <span className="font-bold text-zinc-200 block truncate text-[11px]">
                  {isTransacted
                    ? '¡Compra confirmada con éxito!'
                    : 'Transacción Directa C2C'}
                </span>
                <span className="text-[10px] text-zinc-400 font-mono block truncate">
                  {isTransacted
                    ? 'Reputación positiva otorgada • +50 PTS ganados'
                    : 'Confirma la compra para sumar +50 PTS y calificar'}
                </span>
              </div>
            </div>

            {!isTransacted ? (
              <button
                type="button"
                onClick={handleConfirmPurchase}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-colors shadow-md shadow-amber-500/20 flex-shrink-0 cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirmar Compra</span>
              </button>
            ) : (
              <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold border border-emerald-500/30 flex-shrink-0">
                <ThumbsUp className="w-3 h-3" />
                Vendido ✓
              </span>
            )}
          </div>
        )}

        {/* Quick Question Chips */}
        <div className="px-4 py-1.5 bg-[#0e0e12] border-b border-zinc-800/60 flex items-center gap-1.5 overflow-x-auto text-[10px]">
          <span className="text-zinc-500 font-mono flex-shrink-0">Rápido:</span>
          <button
            type="button"
            onClick={() => handleQuickQuestion('¿El producto sigue disponible para entrega inmediata?')}
            className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 flex-shrink-0 transition-colors"
          >
            ¿Disponible?
          </button>
          <button
            type="button"
            onClick={() => handleQuickQuestion('¿La caja incluye todos los accesorios y blister sellado?')}
            className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 flex-shrink-0 transition-colors"
          >
            ¿Accesorios completos?
          </button>
          <button
            type="button"
            onClick={() => handleQuickQuestion('¿Haces envíos asegurados por DHL o EMS?')}
            className="px-2 py-0.5 rounded bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 flex-shrink-0 transition-colors"
          >
            ¿Envío DHL/EMS?
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#0a0a0c]/40">
          {messages.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-xs">
              <p>Inicia la conversación para consultar detalles de envío o medios de pago.</p>
              <p className="text-[11px] text-zinc-600 mt-1">
                Canal cifrado y protegido por CollectorHub.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isUserSender = msg.senderId === user?.uid;
              const isSystem = msg.message.includes('🎉') || msg.message.includes('completada exitosamente');

              if (isSystem) {
                return (
                  <div
                    key={msg.id}
                    className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-center my-2"
                  >
                    <p className="text-xs text-amber-300 font-medium leading-relaxed">
                      {msg.message}
                    </p>
                    <span className="text-[9px] text-amber-400/60 font-mono mt-1 block">
                      {msg.timestamp}
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isUserSender ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-xs leading-relaxed ${
                      isUserSender
                        ? 'bg-amber-500 text-black font-medium rounded-tr-none shadow-sm shadow-amber-500/20'
                        : 'bg-zinc-800/90 text-zinc-200 rounded-tl-none border border-zinc-700/50'
                    }`}
                  >
                    <p>{msg.message}</p>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono mt-0.5 px-1">
                    {msg.senderName} • {msg.timestamp}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Input Footer */}
        <form
          onSubmit={handleSend}
          className="p-3 border-t border-zinc-800 flex items-center gap-2 bg-[#121216]"
        >
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Escribe un mensaje al vendedor..."
            className="flex-1 py-2 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
          />
          <button
            type="submit"
            className="p-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
