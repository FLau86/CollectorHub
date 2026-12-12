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
    isChatThreadClosed,
  } = useCollection();
  const threadClosed = isChatThreadClosed(listing.id);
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

  // Estado del flujo comercial C2C en dos pasos (RF-31, RF-32)
  const [transactionStatus, setTransactionStatus] = useState<'active' | 'pending_confirmation' | 'sold'>(
    listing.status === 'sold'
      ? 'sold'
      : listing.status === 'pending_confirmation'
      ? 'pending_confirmation'
      : 'active'
  );
  const [simulatedAsSeller, setSimulatedAsSeller] = useState(false);
  const [hasRated, setHasRated] = useState(false);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || threadClosed) return;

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

  // Paso 1 (Comprador): Solicitar Compra -> Pasa a Pendiente de Confirmación del Vendedor
  const handleRequestPurchase = () => {
    if (!user || transactionStatus !== 'active') return;

    updateListingStatus(listing.id, 'pending_confirmation', user.uid, user.displayName);
    setTransactionStatus('pending_confirmation');

    sendMessage(
      listing.id,
      listing.figureName,
      listing.sellerId,
      listing.sellerName,
      `📦 Solicitud Formal de Compra: ${user.displayName} ha solicitado adquirir esta figura por ¥${listing.priceJPY.toLocaleString()}. Estado: Pendiente de Confirmación del Vendedor.`
    );
  };

  // Paso 2 (Vendedor): Aceptar Venta / Confirmar Trato -> Pasa a Vendido y dispara puntos
  const handleAcceptSale = () => {
    if (!user || transactionStatus !== 'pending_confirmation') return;

    // 1. Marcar anuncio como vendido
    updateListingStatus(listing.id, 'sold');
    setTransactionStatus('sold');

    // 2. Acreditar puntos comunitarios (RF-39)
    addPoints(50, '¡Compra concretada en Marketplace! (+50 PTS)');
    addPoints(150, '¡Venta concretada en Marketplace! (+150 PTS)');

    // 3. Añadir la figura a la colección del comprador como 'owned'
    setFigureStatus(listing.figureId, 'owned');

    // 4. Registrar mensaje formal en el chat
    sendMessage(
      listing.id,
      listing.figureName,
      listing.sellerId,
      listing.sellerName,
      `🎉 ¡Trato Confirmado y Venta Aceptada! El vendedor ${listing.sellerName} ha aceptado la compra. Estado: Vendido. Se acreditaron +50 PTS al comprador y +150 PTS al vendedor.`
    );
  };

  // Paso 3 (Reputación): Calificación con reputación positiva tras la venta
  const handleRateSeller = () => {
    if (!user || hasRated) return;

    leaveReputation({
      listingId: listing.id,
      sellerId: listing.sellerId,
      buyerId: user.uid,
      buyerName: user.displayName,
      ratingType: 'positive',
      comment: '¡Transacción verificada y completada con éxito! Vendedor 100% recomendado.',
    });

    setHasRated(true);

    sendMessage(
      listing.id,
      listing.figureName,
      listing.sellerId,
      listing.sellerName,
      `⭐ Reputación Asignada: ${user.displayName} otorgó una calificación positiva (+1 / 100% de reputación) a ${listing.sellerName}.`
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full flex flex-col h-[85vh] sm:h-[580px] max-h-[90vh] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <img
              src={listing.sellerAvatar}
              alt={listing.sellerName}
              className="w-9 h-9 rounded-full object-cover border border-slate-200"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-900 block">
                  {listing.sellerName}
                </span>
                <span className="text-[10px] text-[#2D5A3E] font-mono flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#406D50]" /> Verificado
                </span>
              </div>
              <span className="text-[10px] text-slate-500 font-mono block">
                Reputación: {listing.sellerReputation.positive} Positivas (100%)
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 text-lg leading-none cursor-pointer p-1"
          >
            ✕
          </button>
        </div>

        {/* Listing Bar */}
        <div className="px-4 py-2.5 bg-white border-b border-slate-100 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate">
            <ShoppingBag className="w-3.5 h-3.5 text-[#406D50] flex-shrink-0" />
            <span className="text-slate-800 truncate font-semibold">
              {listing.character} — {listing.figureName}
            </span>
          </div>
          <div className="text-right flex-shrink-0 ml-2">
            <span className="font-mono font-bold text-[#D97706] block text-xs">
              ¥{listing.priceJPY.toLocaleString()}
            </span>
            <span className="font-mono text-[10px] text-slate-400 block">
              ${listing.priceUSD} USD
            </span>
          </div>
        </div>

        {/* C2C Transaction Banner (RF-31, RF-32: Flujo en Dos Pasos) */}
        <div className="px-4 py-2.5 bg-[#EAF3ED]/60 border-b border-[#406D50]/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-4 h-4 text-[#406D50] flex-shrink-0" />
            <div className="min-w-0">
              <span className="font-bold text-slate-900 block truncate text-[11px]">
                {transactionStatus === 'sold'
                  ? 'Trato Cerrado • Artículo Vendido ✓'
                  : transactionStatus === 'pending_confirmation'
                  ? 'Paso 2: Pendiente de Confirmación del Vendedor'
                  : 'Paso 1: Solicitud de Compra C2C'}
              </span>
              <span className="text-[10px] text-slate-600 font-mono block truncate">
                {transactionStatus === 'sold'
                  ? (hasRated ? '✓ Calificación y reputación positiva registradas' : 'Venta concretada (+50 PTS comprador / +150 PTS vendedor)')
                  : transactionStatus === 'pending_confirmation'
                  ? 'El comprador solicitó la pieza. El vendedor debe confirmar el trato.'
                  : 'Inicia la solicitud formal para reservar este coleccionable.'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
            {transactionStatus === 'active' && !isMine && (
              <button
                type="button"
                onClick={handleRequestPurchase}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#406D50] hover:bg-[#345941] text-white font-bold text-xs transition-all shadow-xs cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Solicitar Compra</span>
              </button>
            )}

            {transactionStatus === 'pending_confirmation' && (
              <div className="flex items-center gap-2">
                <span className="px-2 py-1 rounded bg-amber-50 text-amber-700 font-mono text-[10px] font-semibold border border-amber-200">
                  ⏳ En espera de vendedor
                </span>
                {(isMine || simulatedAsSeller) ? (
                  <button
                    type="button"
                    onClick={handleAcceptSale}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Aceptar Venta / Confirmar Trato</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSimulatedAsSeller(true)}
                    className="text-[10px] text-[#406D50] underline font-mono cursor-pointer hover:text-[#345941]"
                    title="Confirmar trato y aceptar venta"
                  >
                    Confirmar Trato
                  </button>
                )}
              </div>
            )}

            {transactionStatus === 'sold' && (
              <div className="flex items-center gap-2">
                <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-50 text-emerald-700 font-mono text-[10px] font-bold border border-emerald-200">
                  <ThumbsUp className="w-3 h-3 text-emerald-600" />
                  Vendido ✓
                </span>
                {!hasRated && !isMine && (
                  <button
                    type="button"
                    onClick={handleRateSeller}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#406D50] hover:bg-[#345941] text-white font-bold text-[10px] shadow-xs cursor-pointer"
                  >
                    ★ Calificar Vendedor
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Quick Question Chips */}
        <div className="px-4 py-1.5 bg-slate-50 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto text-[10px]">
          <span className="text-slate-400 font-mono flex-shrink-0">Rápido:</span>
          <button
            type="button"
            onClick={() => handleQuickQuestion('¿El producto sigue disponible para entrega inmediata?')}
            className="px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 flex-shrink-0 transition-colors shadow-2xs"
          >
            ¿Disponible?
          </button>
          <button
            type="button"
            onClick={() => handleQuickQuestion('¿La caja incluye todos los accesorios y blister sellado?')}
            className="px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 flex-shrink-0 transition-colors shadow-2xs"
          >
            ¿Accesorios completos?
          </button>
          <button
            type="button"
            onClick={() => handleQuickQuestion('¿Haces envíos asegurados por DHL o EMS?')}
            className="px-2.5 py-1 rounded bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 flex-shrink-0 transition-colors shadow-2xs"
          >
            ¿Envío DHL/EMS?
          </button>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#F8FAFC]">
          {messages.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs">
              <p>Inicia la conversación para consultar detalles de envío o medios de pago.</p>
              <p className="text-[11px] text-slate-500 mt-1">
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
                    className="p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-center my-2 shadow-xs"
                  >
                    <p className="text-xs text-amber-800 font-medium leading-relaxed">
                      {msg.message}
                    </p>
                    <span className="text-[9px] text-amber-600 font-mono mt-1 block">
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
                        ? 'bg-[#406D50] text-white font-medium rounded-tr-none shadow-xs'
                        : 'bg-white text-slate-800 rounded-tl-none border border-slate-200 shadow-xs'
                    }`}
                  >
                    <p>{msg.message}</p>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono mt-0.5 px-1">
                    {msg.senderName} • {msg.timestamp}
                  </span>
                </div>
              );
            })
          )}
        </div>

        {/* Input Footer */}
        {threadClosed ? (
          <div className="p-3 border-t border-rose-200 bg-rose-50 text-center text-xs text-rose-700 font-medium">
            Este hilo de conversación ha sido cerrado por moderación administrativa.
          </div>
        ) : (
          <form
            onSubmit={handleSend}
            className="p-3 border-t border-slate-200 flex items-center gap-2 bg-white"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Escribe un mensaje al vendedor..."
              className="flex-1 py-2 px-3 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#73985B]"
            />
            <button
              type="submit"
              className="p-2.5 rounded-lg bg-[#73985B] hover:bg-[#5F804A] text-white transition-all shadow-xs cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
};