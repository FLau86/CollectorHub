import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CollectionProvider, useCollection } from './context/CollectionContext';
import { Navbar, ActiveTab } from './components/Navbar';
import { CatalogView } from './components/CatalogView';
import { ReleaseCalendarView } from './components/ReleaseCalendarView';
import { FigureDetailView } from './components/FigureDetailView';
import { MarketplaceView } from './components/MarketplaceView';
import { ProfileView } from './components/ProfileView';
import { EditProfileModal } from './components/EditProfileModal';
import { ChatModal } from './components/ChatModal';
import { AddFigureModal } from './components/AddFigureModal';
import { AuthModal } from './components/AuthModal';
import { MarketplaceListing } from './types';
import { Shield, ShoppingBag, Coins, HelpCircle } from 'lucide-react';

function MainAppContent() {
  const { user } = useAuth();
  const { figures } = useCollection();

  // Navigation state
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [selectedFigureId, setSelectedFigureId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modals state
  const [showEditProfileModal, setShowEditProfileModal] = useState<boolean>(false);
  const [showAddFigureModal, setShowAddFigureModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [activeChatListing, setActiveChatListing] = useState<MarketplaceListing | null>(null);

  // Navigate to figure technical sheet
  const handleOpenFigure = (figureId: string) => {
    setSelectedFigureId(figureId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Close technical sheet and return to catalog/calendar
  const handleBackFromFigure = () => {
    setSelectedFigureId(null);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-zinc-100 flex flex-col selection:bg-amber-500 selection:text-black">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          setActiveTab(tab);
          setSelectedFigureId(null); // return from dedicated detail view when switching tab
        }}
        onOpenFigure={handleOpenFigure}
        onOpenAuthModal={() => setShowAuthModal(true)}
        onOpenEditProfile={() => setShowEditProfileModal(true)}
        searchQuery={searchQuery}
        setSearchQuery={(q) => {
          setSearchQuery(q);
          if (activeTab !== 'catalog' && q.trim()) {
            setActiveTab('catalog');
          }
        }}
      />

      {/* Main Content Area */}
      <main
        className={`flex-1 w-full ${
          (activeTab === 'profile' || activeTab === 'inventory') && !selectedFigureId
            ? ''
            : 'max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6'
        }`}
      >
        {/* Dedicated Full-Screen Technical Sheet (PROHIBITED to use cramped modal) */}
        {selectedFigureId ? (
          <FigureDetailView
            figureId={selectedFigureId}
            onBack={handleBackFromFigure}
            onSelectRelatedFigure={handleOpenFigure}
          />
        ) : (
          <>
            {activeTab === 'catalog' && (
              <CatalogView
                onSelectFigure={handleOpenFigure}
                onOpenAddFigureModal={() => setShowAddFigureModal(true)}
                onSwitchToCalendar={() => setActiveTab('calendar')}
                searchQuery={searchQuery}
              />
            )}

            {activeTab === 'calendar' && (
              <ReleaseCalendarView
                onSelectFigure={handleOpenFigure}
                onSwitchToGrid={() => setActiveTab('catalog')}
              />
            )}

            {activeTab === 'marketplace' && (
              <MarketplaceView
                onOpenChat={(listing) => setActiveChatListing(listing)}
                onOpenFigure={handleOpenFigure}
              />
            )}

            {activeTab === 'inventory' && (
              <ProfileView
                onOpenEditProfile={() => setShowEditProfileModal(true)}
                onOpenFigure={handleOpenFigure}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                onOpenEditProfile={() => setShowEditProfileModal(true)}
                onOpenFigure={handleOpenFigure}
              />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800/80 bg-[#0c0c10] py-6 text-xs text-zinc-400">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-amber-500 flex items-center justify-center font-mono font-bold text-black text-[10px]">
              CH
            </div>
            <span className="font-semibold text-zinc-300">
              Collector<span className="text-amber-500">Hub</span> Archive
            </span>
            <span className="text-zinc-600">|</span>
            <span className="text-[11px] font-mono">
              Base de Datos y Coleccionismo Japonés C2C
            </span>
          </div>

          <div className="flex items-center gap-6 font-mono text-[11px]">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <Shield className="w-3.5 h-3.5 text-emerald-400" />
              Autenticidad Verificada
            </span>
            <span className="flex items-center gap-1.5 text-zinc-400">
              <ShoppingBag className="w-3.5 h-3.5 text-amber-400" />
              Mercado C2C Protegido
            </span>
            <span className="flex items-center gap-1.5 text-zinc-400">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              Sistema de Puntos & Vitrinas
            </span>
          </div>
        </div>
      </footer>

      {/* Global Modals */}
      {showEditProfileModal && (
        <EditProfileModal onClose={() => setShowEditProfileModal(false)} />
      )}

      {showAddFigureModal && (
        <AddFigureModal onClose={() => setShowAddFigureModal(false)} />
      )}

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}

      {activeChatListing && (
        <ChatModal
          listing={activeChatListing}
          onClose={() => setActiveChatListing(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CollectionProvider>
        <MainAppContent />
      </CollectionProvider>
    </AuthProvider>
  );
}
