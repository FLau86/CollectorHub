import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CollectionProvider, useCollection } from './context/CollectionContext';
import { Navbar, ActiveTab, DatabaseSection } from './components/Navbar';
import { HomeView } from './components/HomeView';
import { CatalogView } from './components/CatalogView';
import { ReleaseCalendarView } from './components/ReleaseCalendarView';
import { PicturesView } from './components/PicturesView';
import { FigureDetailView } from './components/FigureDetailView';
import { MarketplaceView } from './components/MarketplaceView';
import { ProfileView } from './components/ProfileView';
import { EditProfileModal } from './components/EditProfileModal';
import { ChatModal } from './components/ChatModal';
import { AddFigureModal } from './components/AddFigureModal';
import { AuthModal } from './components/AuthModal';
import { PointsModal } from './components/PointsModal';
import { ImageLightboxModal } from './components/ImageLightboxModal';
import { MarketplaceListing } from './types';
import { Shield, ShoppingBag, Coins, Database, Camera, Youtube, Facebook, Twitter, Mail, Info } from 'lucide-react';

function MainAppContent() {
  const { user } = useAuth();
  const { figures } = useCollection();

  // Navigation state (Defaults to MFC Home Portal)
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [databaseSection, setDatabaseSection] = useState<DatabaseSection>('items');
  const [selectedFigureId, setSelectedFigureId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewedUserId, setViewedUserId] = useState<string | null>(null);
  const [socialToast, setSocialToast] = useState<string | null>(null);

  // Modals state
  const [showEditProfileModal, setShowEditProfileModal] = useState<boolean>(false);
  const [showAddFigureModal, setShowAddFigureModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showPointsModal, setShowPointsModal] = useState<boolean>(false);
  const [activeChatListing, setActiveChatListing] = useState<MarketplaceListing | null>(null);

  // Global Image Lightbox state
  const [lightboxData, setLightboxData] = useState<{
    url: string;
    title?: string;
    subtitle?: string;
  } | null>(null);

  // Browser native history back/forward support for profiles
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      if (e.state && e.state.viewedUserId) {
        setViewedUserId(e.state.viewedUserId);
        setActiveTab('profile');
      } else {
        setViewedUserId(null);
        if (e.state && e.state.tab) {
          setActiveTab(e.state.tab);
        }
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleOpenLightbox = (url: string, title?: string, subtitle?: string) => {
    setLightboxData({ url, title, subtitle });
  };

  // Navigate to user profile from any cross-link (RF-3)
  const handleOpenUserProfile = (userId: string) => {
    try {
      window.history.pushState({ viewedUserId: userId, tab: 'profile' }, '', '');
    } catch {
      // fallback
    }
    setViewedUserId(userId);
    setSelectedFigureId(null);
    setActiveTab('profile');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSocialClick = (e: React.MouseEvent, network: string) => {
    e.preventDefault();
    setSocialToast(`Enlace oficial de la comunidad: ${network}`);
    setTimeout(() => {
      setSocialToast(null);
    }, 3500);
  };

  // Navigate to figure technical sheet
  const handleOpenFigure = (figureId: string) => {
    setSelectedFigureId(figureId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Close technical sheet and return to previous view
  const handleBackFromFigure = () => {
    setSelectedFigureId(null);
  };

  const handleSelectDatabaseSection = (section: DatabaseSection) => {
    setDatabaseSection(section);
    setActiveTab('catalog');
    setSelectedFigureId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col selection:bg-[#406D50] selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (tab === 'profile') {
            setViewedUserId(null);
          }
          setActiveTab(tab);
          if (tab === 'catalog' && databaseSection === 'calendar') {
            setDatabaseSection('items');
          }
          setSelectedFigureId(null);
        }}
        databaseSection={databaseSection}
        onSelectDatabaseSection={handleSelectDatabaseSection}
        onOpenFigure={handleOpenFigure}
        onOpenAuthModal={() => setShowAuthModal(true)}
        onOpenEditProfile={() => setShowEditProfileModal(true)}
        onOpenPointsModal={() => setShowPointsModal(true)}
        searchQuery={searchQuery}
        setSearchQuery={(q) => {
          setSearchQuery(q);
          if (activeTab !== 'catalog' && q.trim()) {
            setActiveTab('catalog');
            setDatabaseSection('items');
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
        {/* Dedicated Full-Screen Technical Sheet */}
        {selectedFigureId ? (
          <FigureDetailView
            figureId={selectedFigureId}
            onBack={handleBackFromFigure}
            onSelectRelatedFigure={handleOpenFigure}
            onOpenLightbox={handleOpenLightbox}
            onOpenUserProfile={handleOpenUserProfile}
          />
        ) : (
          <>
            {/* 1. HOME PORTAL */}
            {activeTab === 'home' && (
              <HomeView
                onSelectFigure={handleOpenFigure}
                onNavigateTab={(tab) => {
                  if (tab === 'calendar') {
                    handleSelectDatabaseSection('calendar');
                  } else {
                    setActiveTab(tab);
                    if (tab === 'catalog') {
                      setDatabaseSection('items');
                    }
                  }
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onOpenLightbox={handleOpenLightbox}
                onOpenUserProfile={handleOpenUserProfile}
              />
            )}

            {/* 2. DATABASES - CATALOG */}
            {activeTab === 'catalog' && (
              <CatalogView
                onSelectFigure={handleOpenFigure}
                onOpenAddFigureModal={() => setShowAddFigureModal(true)}
                onSwitchToCalendar={() => handleSelectDatabaseSection('calendar')}
                searchQuery={searchQuery}
                initialSection={databaseSection}
                onSectionChange={(section) => setDatabaseSection(section)}
                onOpenUserProfile={handleOpenUserProfile}
              />
            )}

            {/* 3. DATABASES - CALENDAR */}
            {activeTab === 'calendar' && (
              <ReleaseCalendarView
                onSelectFigure={handleOpenFigure}
                onSwitchToGrid={() => handleSelectDatabaseSection('items')}
              />
            )}

            {/* 4. PICTURES - COMMUNITY PHOTO WALL */}
            {activeTab === 'pictures' && (
              <PicturesView
                onOpenFigure={handleOpenFigure}
                onOpenLightbox={handleOpenLightbox}
                onOpenUserProfile={handleOpenUserProfile}
              />
            )}

            {/* 5. MARKETPLACE C2C */}
            {activeTab === 'marketplace' && (
              <MarketplaceView
                onOpenChat={(listing) => setActiveChatListing(listing)}
                onOpenFigure={handleOpenFigure}
                onOpenLightbox={handleOpenLightbox}
                onOpenUserProfile={handleOpenUserProfile}
              />
            )}

            {/* 6. USER INVENTORY (OWNED / ORDERED / WISHED) */}
            {activeTab === 'inventory' && (
              <ProfileView
                onOpenEditProfile={() => setShowEditProfileModal(true)}
                onOpenFigure={handleOpenFigure}
                onOpenLightbox={handleOpenLightbox}
                onOpenPointsModal={() => setShowPointsModal(true)}
                initialTab="owned"
                viewedUserId={viewedUserId}
                onBackToOwnProfile={() => setViewedUserId(null)}
                onBackToHome={() => {
                  setViewedUserId(null);
                  setActiveTab('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}

            {/* 7. FULL USER PROFILE & SHOWCASES */}
            {activeTab === 'profile' && (
              <ProfileView
                onOpenEditProfile={() => setShowEditProfileModal(true)}
                onOpenFigure={handleOpenFigure}
                onOpenLightbox={handleOpenLightbox}
                onOpenPointsModal={() => setShowPointsModal(true)}
                viewedUserId={viewedUserId}
                onBackToOwnProfile={() => setViewedUserId(null)}
                onBackToHome={() => {
                  setViewedUserId(null);
                  setActiveTab('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              />
            )}
          </>
        )}
      </main>

      {/* Footer con Enlaces Sociales Simulados (RF-2) */}
      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded bg-[#406D50] shadow-xs flex items-center justify-center font-mono font-bold text-white text-[10px]">
                CH
              </div>
              <span className="font-semibold text-slate-900">
                Collector<span className="text-[#406D50]">Hub</span> Archive
              </span>
              <span className="text-slate-300">|</span>
              <span className="text-[11px] font-mono text-slate-500">
                Base de Datos y Coleccionismo Japonés C2C
              </span>
            </div>

            {/* Redes y Contacto Oficial */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider mr-1">Comunidad:</span>
              <a
                href="#"
                onClick={(e) => handleSocialClick(e, 'Canal Oficial de YouTube (@CollectorHubJP)')}
                className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-300 transition-all hover:scale-105 cursor-pointer"
                title="Canal Oficial de YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href="#"
                onClick={(e) => handleSocialClick(e, 'Comunidad Oficial de Facebook (@CollectorHubGlobal)')}
                className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-blue-600 hover:border-blue-300 transition-all hover:scale-105 cursor-pointer"
                title="Facebook Comunidad Oficial"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#"
                onClick={(e) => handleSocialClick(e, 'Cuenta Oficial en X / Twitter (@CollectorHubJP)')}
                className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-sky-600 hover:border-sky-300 transition-all hover:scale-105 cursor-pointer"
                title="X / Twitter Oficial"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#"
                onClick={(e) => handleSocialClick(e, 'Mesa de Ayuda y Correo (contacto@collectorhub.jp)')}
                className="p-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-[#406D50] hover:border-[#406D50]/40 transition-all hover:scale-105 cursor-pointer"
                title="Correo de Contacto Oficial"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-slate-100 font-mono text-[11px]">
            <div className="flex items-center gap-6 flex-wrap">
              <span className="flex items-center gap-1.5 text-slate-600">
                <Shield className="w-3.5 h-3.5 text-[#406D50]" />
                Autenticidad Verificada
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <ShoppingBag className="w-3.5 h-3.5 text-amber-600" />
                Mercado C2C Protegido
              </span>
              <span className="flex items-center gap-1.5 text-slate-600">
                <Coins className="w-3.5 h-3.5 text-[#D97706]" />
                Sistema de Puntos & Vitrinas
              </span>
            </div>
            <span className="text-[10px] text-slate-400">
              © {new Date().getFullYear()} CollectorHub Inc.
            </span>
          </div>
        </div>
      </footer>

      {/* Floating subtle toast for social links */}
      {socialToast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#406D50]/30 text-slate-800 text-xs shadow-xl backdrop-blur-md animate-fade-in font-mono">
          <Info className="w-4 h-4 text-[#406D50] flex-shrink-0" />
          <span>{socialToast}</span>
        </div>
      )}

      {/* Global Modals */}
      {lightboxData && (
        <ImageLightboxModal
          imageUrl={lightboxData.url}
          title={lightboxData.title}
          subtitle={lightboxData.subtitle}
          onClose={() => setLightboxData(null)}
        />
      )}

      {showEditProfileModal && (
        <EditProfileModal onClose={() => setShowEditProfileModal(false)} />
      )}

      {showAddFigureModal && (
        <AddFigureModal onClose={() => setShowAddFigureModal(false)} />
      )}

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}

      {showPointsModal && (
        <PointsModal
          isOpen={showPointsModal}
          onClose={() => setShowPointsModal(false)}
          onOpenEditProfile={() => {
            setShowPointsModal(false);
            setShowEditProfileModal(true);
          }}
        />
      )}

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
