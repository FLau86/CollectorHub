import React, { useState } from 'react';
import { Send, X, ShieldCheck, ShoppingBag, Clock } from 'lucide-react';
import { MarketplaceListing } from '../types';
import { useCollection } from '../context/CollectionContext';
import { useAuth } from '../context/AuthContext';

interface ChatModalProps {
  listing: MarketplaceListing;
  onClose: () => void;
}

export const ChatModal: React.FC<ChatModalProps> = ({ listing, onClose }) => {
  const { chats, sendMessage, getMessagesForListing } = useCollection();
  const { user } = useAuth();
  const [inputText, setInputText] = useState('');

  const messages = getMessagesForListing(listing.id);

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

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#121216] border border-zinc-800 rounded-2xl max-w-lg w-full flex flex-col h-[520px] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-950/40">
          <div className="flex items-center gap-3">
            <img
              src={listing.sellerAvatar}
              alt={listing.sellerName}
              className="w-9 h-9 rounded-full object-cover border border-amber-500/40"
            />
            <div>
              <span className="text-xs font-bold text-zinc-100 block">
                {listing.sellerName}
              </span>
              <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Vendedor Verificado
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-300 text-lg leading-none"
          >
            ✕
          </button>
        </div>

        {/* Listing Bar */}
        <div className="px-4 py-2 bg-zinc-900/60 border-b border-zinc-800 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 truncate">
            <ShoppingBag className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            <span className="text-zinc-300 truncate font-medium">
              {listing.character} — {listing.figureName}
            </span>
          </div>
          <span className="font-mono font-bold text-amber-400 flex-shrink-0 ml-2">
            ¥{listing.priceJPY.toLocaleString()}
          </span>
        </div>

        {/* Messages Body */}
        <div className="flex-1 p-4 overflow-y-auto space-y-3">
          {messages.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-xs">
              <p>Inicia la conversación para consultar detalles de envío o medios de pago.</p>
              <p className="text-[11px] text-zinc-600 mt-1">
                Canal cifrado y protegido por CollectorHub.
              </p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.senderId === user?.uid;
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    isMine ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-xs ${
                      isMine
                        ? 'bg-amber-500 text-black font-medium rounded-tr-none'
                        : 'bg-zinc-800 text-zinc-200 rounded-tl-none'
                    }`}
                  >
                    <p className="leading-relaxed">{msg.message}</p>
                  </div>
                  <span className="text-[10px] text-zinc-500 font-mono mt-0.5 px-1">
                    {msg.timestamp}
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
            className="p-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
