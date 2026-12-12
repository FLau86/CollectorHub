import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CollectionProvider, useCollection } from './context/CollectionContext';
import { Navbar, ActiveTab, DatabaseSection } from './components/Navbar';
import { Breadcrumbs } from './components/Breadcrumbs';
import { HomeView } from './components/HomeView';
import { DatabasesHubView } from './components/DatabasesHubView';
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
import { AdminDashboard } from './components/AdminDashboard';
import { DEMO_COMMUNITY_USERS } from './data/seedFigures';
import { MarketplaceListing, NavHistoryEntry } from './types';
import {
  Shield,
  ShoppingBag,
  Coins,
  Youtube,
  Facebook,
  Twitter,
  Mail,
  Info,
} from 'lucide-react';

const INITIAL_NAV_STACK: NavHistoryEntry[] = [
  { view: 'home', label: 'Inicio', searchQuery: '' },
];

const DATABASE_SECTION_LABELS: Record<DatabaseSection, string> = {
  items: 'Enciclopedia',
  figures: 'Figures',
  goods: 'Goods',
  media: 'Media',
  calendar: 'Calendario',
  activity: 'Actividad',
};

const TAB_LABELS: Record<ActiveTab, string> = {
  home: 'Inicio',
  'databases-hub': 'Databases',
  catalog: 'Catálogo',
  calendar: 'Calendario',
  pictures: 'Pictures',
  marketplace: 'Marketplace',
  inventory: 'Mi Colección',
  profile: 'Mi Perfil',
  admin: 'Panel Admin',
};

function buildHashRoute(entry: NavHistoryEntry): string {
  switch (entry.view) {
    case 'home':
      return 'inicio';
    case 'databases-hub':
      return 'databases';
    case 'catalog':
      return entry.databaseSection && entry.databaseSection !== 'items'
        ? `catalogo/${entry.databaseSection}`
        : 'catalogo';
    case 'calendar':
      return 'calendario';
    case 'pictures':
      return 'pictures';
    case 'marketplace':
      return 'marketplace';
    case 'inventory':
      return 'coleccion';
    case 'profile':
      return entry.viewedUserId ? `perfil/${entry.viewedUserId}` : 'perfil';
    case 'admin':
      return 'admin';
    case 'figure-detail':
      return `figura/${entry.figureId || ''}`;
    default:
      return 'inicio';
  }
}

function isSameNavEntry(a: NavHistoryEntry, b: NavHistoryEntry): boolean {
  return (
    a.view === b.view &&
    (a.figureId || null) === (b.figureId || null) &&
    (a.listingId || null) === (b.listingId || null) &&
    (a.databaseSection || null) === (b.databaseSection || null) &&
    (a.viewedUserId || null) === (b.viewedUserId || null)
  );
}

function MainAppContent() {
  const { user, allUsers } = useAuth();
  const { figures } = useCollection();

  // Navigation stack (Single source of truth synchronized with Browser History API)
  const [navStack, setNavStack] = useState<NavHistoryEntry[]>(INITIAL_NAV_STACK);
  const navStackRef = useRef<NavHistoryEntry[]>(INITIAL_NAV_STACK);
  const historyDepthRef = useRef<number>(0);
  const userRef = useRef(user);

  const [socialToast, setSocialToast] = useState<string | null>(null);

  // Modals state
  const [showEditProfileModal, setShowEditProfileModal] = useState<boolean>(false);
  const [showAddFigureModal, setShowAddFigureModal] = useState<boolean>(false);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [showPointsModal, setShowPointsModal] = useState<boolean>(false);
  const [activeChatListing, setActiveChatListing] = useState<MarketplaceListing | null>(null);

  // Global Image Lightbox state
  const [lightboxData, setLightboxData] = useState<{
    url: string;
    title?: string;
    subtitle?: string;
  } | null>(null);

  // Keep refs updated
  useEffect(() => {
    navStackRef.current = navStack;
  }, [navStack]);

  useEffect(() => {
    userRef.current = user;
  }, [user]);

  // Derived active view properties from the top of the navigation stack
  const currentEntry = navStack[navStack.length - 1] || INITIAL_NAV_STACK[0];
  const previousEntry = navStack.length > 1 ? navStack[navStack.length - 2] : null;
  const searchQuery = currentEntry.searchQuery || '';

  const selectedFigureId =
    currentEntry.view === 'figure-detail' ? currentEntry.figureId || null : null;

  const activeTab: ActiveTab =
    currentEntry.view === 'figure-detail'
      ? // Keep navbar highlight matched to the originating section
      (() => {
        for (let i = navStack.length - 2; i >= 0; i--) {
          if (navStack[i].view !== 'figure-detail') {
            return navStack[i].view as ActiveTab;
          }
        }
        return 'catalog';
      })()
      : (currentEntry.view as ActiveTab);

  const databaseSection: DatabaseSection = currentEntry.databaseSection || 'items';
  const viewedUserId: string | null =
    currentEntry.view === 'profile' || currentEntry.view === 'inventory'
      ? currentEntry.viewedUserId || null
      : null;

  // Initialize initial history state cleanly on mount
  useEffect(() => {
    try {
      window.history.replaceState({ navStack: INITIAL_NAV_STACK }, '', '#inicio');
    } catch {
      // ignore history errors in restricted environments
    }
  }, []);

  // Centralized navigation function synchronized with Browser History API
  const navigateTo = useCallback(
    (entry: NavHistoryEntry, options?: { resetRoot?: boolean }) => {
      const currentStack = navStackRef.current;
      const top = currentStack[currentStack.length - 1];

      let nextStack: NavHistoryEntry[];

      if (entry.view === 'home') {
        if (currentStack.length === 1 && top?.view === 'home') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        nextStack = INITIAL_NAV_STACK;
      } else if (options?.resetRoot) {
        if (currentStack.length === 2 && top && isSameNavEntry(top, entry)) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        nextStack = [INITIAL_NAV_STACK[0], entry];
      } else {
        if (top && isSameNavEntry(top, entry)) {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }
        nextStack = [...currentStack, entry];
      }

      navStackRef.current = nextStack;
      setNavStack(nextStack);

      try {
        window.history.pushState(
          { navStack: nextStack },
          '',
          '#' + buildHashRoute(entry)
        );
        historyDepthRef.current += 1;
      } catch {
        // fallback if pushState is restricted
      }

      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  // Navigate back one step (using native browser history when available, falling back safely to 'home')
  const goBack = useCallback(() => {
    if (navStackRef.current.length <= 1) {
      if (navStackRef.current[0]?.view !== 'home') {
        navStackRef.current = INITIAL_NAV_STACK;
        setNavStack(INITIAL_NAV_STACK);
        try {
          window.history.replaceState({ navStack: INITIAL_NAV_STACK }, '', '#inicio');
        } catch {
          // ignore
        }
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (historyDepthRef.current > 0) {
      window.history.back();
    } else {
      const fallbackStack = navStackRef.current.slice(0, -1);
      const safeStack = fallbackStack.length > 0 ? fallbackStack : INITIAL_NAV_STACK;
      navStackRef.current = safeStack;
      setNavStack(safeStack);
      try {
        window.history.replaceState(
          { navStack: safeStack },
          '',
          '#' + buildHashRoute(safeStack[safeStack.length - 1])
        );
      } catch {
        // ignore
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Jump directly to any previous breadcrumb index
  const navigateToBreadcrumb = useCallback((index: number) => {
    const currentStack = navStackRef.current;
    if (index < 0 || index >= currentStack.length - 1) return;

    const targetStack = currentStack.slice(0, index + 1);
    const targetEntry = targetStack[targetStack.length - 1] || INITIAL_NAV_STACK[0];

    navStackRef.current = targetStack;
    setNavStack(targetStack);

    try {
      window.history.pushState(
        { navStack: targetStack },
        '',
        '#' + buildHashRoute(targetEntry)
      );
      historyDepthRef.current += 1;
    } catch {
      // ignore
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Listen for native browser Back / Forward buttons (popstate)
  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      historyDepthRef.current = Math.max(0, historyDepthRef.current - 1);

      const candidate = e.state?.navStack;
      if (Array.isArray(candidate) && candidate.length > 0 && candidate[0]?.view) {
        const top: NavHistoryEntry = candidate[candidate.length - 1];
        const activeUser = userRef.current;

        // Enforce auth guards even on browser Back/Forward
        const isProtectedAdmin = top.view === 'admin' && (!activeUser || activeUser.role !== 'admin');
        const isProtectedOwnProfile =
          (top.view === 'profile' || top.view === 'inventory') &&
          !top.viewedUserId &&
          !activeUser;

        if (isProtectedAdmin || isProtectedOwnProfile) {
          navStackRef.current = INITIAL_NAV_STACK;
          setNavStack(INITIAL_NAV_STACK);
          try {
            window.history.replaceState({ navStack: INITIAL_NAV_STACK }, '', '#inicio');
          } catch {
            // ignore
          }
          window.scrollTo({ top: 0, behavior: 'smooth' });
          return;
        }

        navStackRef.current = candidate;
        setNavStack(candidate);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        // Safe fallback to 'home' if there is no prior stack state
        navStackRef.current = INITIAL_NAV_STACK;
        setNavStack(INITIAL_NAV_STACK);
        try {
          window.history.replaceState({ navStack: INITIAL_NAV_STACK }, '', '#inicio');
        } catch {
          // ignore
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Reset modals and redirect to home immediately upon logout
  const handleAfterLogout = () => {
    setShowEditProfileModal(false);
    setShowAddFigureModal(false);
    setShowAuthModal(false);
    setShowPointsModal(false);
    setActiveChatListing(null);
    setLightboxData(null);

    navStackRef.current = INITIAL_NAV_STACK;
    setNavStack(INITIAL_NAV_STACK);
    try {
      window.history.replaceState({ navStack: INITIAL_NAV_STACK }, '', '#inicio');
    } catch {
      // ignore
    }
    window.scrollTo(0, 0);
  };

  // Observe user state: close session-bound modals and redirect protected views to home when user === null
  useEffect(() => {
    if (user === null) {
      setShowEditProfileModal(false);
      setShowAddFigureModal(false);
      setShowPointsModal(false);
      setActiveChatListing(null);
      if (
        currentEntry.view === 'admin' ||
        currentEntry.view === 'inventory' ||
        (currentEntry.view === 'profile' && !currentEntry.viewedUserId)
      ) {
        navStackRef.current = INITIAL_NAV_STACK;
        setNavStack(INITIAL_NAV_STACK);
        try {
          window.history.replaceState({ navStack: INITIAL_NAV_STACK }, '', '#inicio');
        } catch {
          // ignore
        }
        window.scrollTo(0, 0);
      }
    } else if (currentEntry.view === 'admin' && user.role !== 'admin') {
      navStackRef.current = INITIAL_NAV_STACK;
      setNavStack(INITIAL_NAV_STACK);
      try {
        window.history.replaceState({ navStack: INITIAL_NAV_STACK }, '', '#inicio');
      } catch {
        // ignore
      }
      window.scrollTo(0, 0);
    }
  }, [currentEntry.view, currentEntry.viewedUserId, user]);

  const handleOpenLightbox = (url: string, title?: string, subtitle?: string) => {
    setLightboxData({ url, title, subtitle });
  };

  // Navigate to user profile from any cross-link
  const handleOpenUserProfile = (targetUserId: string) => {
    const matchedUser =
      allUsers.find((u) => u.uid === targetUserId) || DEMO_COMMUNITY_USERS[targetUserId];
    const isOwn = Boolean(user && targetUserId === user.uid);
    const label = isOwn ? 'Mi Perfil' : matchedUser?.displayName || 'Coleccionista';

    navigateTo({
      view: 'profile',
      viewedUserId: isOwn ? null : targetUserId,
      label,
    });
  };

  const handleSocialClick = (e: React.MouseEvent, network: string) => {
    e.preventDefault();
    setSocialToast(`Enlace oficial de la comunidad: ${network}`);
    setTimeout(() => {
      setSocialToast(null);
    }, 3500);
  };

  // Update contextual searchQuery bound to the active navigation stack entry
  const handleSearchQueryChange = useCallback(
    (q: string) => {
      const currentStack = navStackRef.current;
      const top = currentStack[currentStack.length - 1];
      if (!top) return;

      const isFilterableView = top.view === 'catalog' || top.view === 'marketplace';

      if (isFilterableView) {
        const updatedTop: NavHistoryEntry = { ...top, searchQuery: q };
        const updatedStack = [...currentStack.slice(0, -1), updatedTop];
        navStackRef.current = updatedStack;
        setNavStack(updatedStack);
        try {
          window.history.replaceState(
            { navStack: updatedStack },
            '',
            '#' + buildHashRoute(updatedTop)
          );
        } catch {
          // ignore
        }
      } else if (q.trim()) {
        // Searching from a non-filterable view opens Catalog and stores the search on that stack entry
        navigateTo({
          view: 'catalog',
          databaseSection: 'items',
          label: 'Catálogo',
          searchQuery: q,
        });
      }
    },
    [navigateTo]
  );

  // Navigate to figure technical sheet (clears header search while preserving it in previous stack entry)
  const handleOpenFigure = (figureId: string) => {
    const fig = figures.find((f) => f.id === figureId);
    const shortLabel = fig ? fig.character || fig.name : 'Detalle de Figura';
    navigateTo({
      view: 'figure-detail',
      figureId,
      label: shortLabel,
      searchQuery: '',
    });
  };

  const handleSelectDatabaseSection = (
    section: DatabaseSection,
    options?: { fromHub?: boolean; initialSearch?: string }
  ) => {
    const entry: NavHistoryEntry = {
      view: 'catalog',
      databaseSection: section,
      label: DATABASE_SECTION_LABELS[section] || 'Catálogo',
      searchQuery: options?.initialSearch || '',
    };
    navigateTo(entry, { resetRoot: !options?.fromHub });
  };

  const handleSelectTopTab = (tab: ActiveTab) => {
    if (tab === 'admin' && (!user || user.role !== 'admin')) {
      return;
    }
    if (tab === 'home') {
      navigateTo({ view: 'home', label: 'Inicio', searchQuery: '' });
      return;
    }
    if (tab === 'databases-hub') {
      navigateTo(
        { view: 'databases-hub', label: 'Databases', searchQuery: '' },
        { resetRoot: true }
      );
      return;
    }
    if (tab === 'catalog') {
      const nextSection = databaseSection === 'calendar' ? 'items' : databaseSection;
      navigateTo(
        {
          view: 'catalog',
          databaseSection: nextSection,
          label: DATABASE_SECTION_LABELS[nextSection] || 'Catálogo',
          searchQuery: '',
        },
        { resetRoot: true }
      );
      return;
    }
    navigateTo(
      {
        view: tab,
        viewedUserId: null,
        label: TAB_LABELS[tab] || 'Inicio',
        searchQuery: '',
      },
      { resetRoot: true }
    );
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#FAF6F0] text-slate-800 flex flex-col selection:bg-[#73985B] selection:text-white">
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleSelectTopTab}
        databaseSection={databaseSection}
        onSelectDatabaseSection={handleSelectDatabaseSection}
        onOpenFigure={handleOpenFigure}
        onOpenAuthModal={(mode = 'login') => {
          setAuthModalMode(mode);
          setShowAuthModal(true);
        }}
        onOpenEditProfile={() => setShowEditProfileModal(true)}
        onOpenPointsModal={() => setShowPointsModal(true)}
        onAfterLogout={handleAfterLogout}
        searchQuery={searchQuery}
        setSearchQuery={handleSearchQueryChange}
      />

      {/* Global Clickable Breadcrumbs */}
      <Breadcrumbs items={navStack} onNavigate={navigateToBreadcrumb} />

      {/* Main Content Area */}
      <main
        className={`flex-1 w-full max-w-full min-w-0 overflow-x-hidden ${(activeTab === 'profile' || activeTab === 'inventory') && !selectedFigureId
          ? ''
          : 'max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 py-4 sm:py-6'
          }`}
      >
        {/* Dedicated Full-Screen Technical Sheet */}
        {selectedFigureId ? (
          <FigureDetailView
            key={selectedFigureId}
            figureId={selectedFigureId}
            previousEntry={previousEntry}
            onBack={goBack}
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
                  } else if (tab === 'catalog') {
                    handleSelectDatabaseSection('items');
                  } else {
                    handleSelectTopTab(tab);
                  }
                }}
                onOpenLightbox={handleOpenLightbox}
                onOpenUserProfile={handleOpenUserProfile}
                onOpenAuthModal={() => {
                  setAuthModalMode('login');
                  setShowAuthModal(true);
                }}
              />
            )}

            {/* 1.5 DATABASES HUB */}
            {activeTab === 'databases-hub' && (
              <DatabasesHubView
                onSelectSection={(section, initialSearch) =>
                  handleSelectDatabaseSection(section, {
                    fromHub: true,
                    initialSearch,
                  })
                }
                onSelectFigure={handleOpenFigure}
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
                onSectionChange={(section) => handleSelectDatabaseSection(section)}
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
                onOpenAuthModal={() => {
                  setAuthModalMode('login');
                  setShowAuthModal(true);
                }}
              />
            )}

            {/* 5. MARKETPLACE C2C */}
            {activeTab === 'marketplace' && (
              <MarketplaceView
                onOpenChat={(listing) => setActiveChatListing(listing)}
                onOpenFigure={handleOpenFigure}
                onOpenLightbox={handleOpenLightbox}
                onOpenUserProfile={handleOpenUserProfile}
                searchQuery={searchQuery}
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
                previousEntry={previousEntry}
                onBackToOwnProfile={() => handleSelectTopTab('profile')}
                onBackToHome={goBack}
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
                previousEntry={previousEntry}
                onBackToOwnProfile={() => handleSelectTopTab('profile')}
                onBackToHome={goBack}
              />
            )}

            {/* 8. ADMIN PANEL (EXCLUSIVE TO ROLE === 'admin') */}
            {activeTab === 'admin' && (
              <AdminDashboard onBackToHome={goBack} />
            )}
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#5F804A] bg-[#73985B] text-white py-6 text-xs shadow-inner">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center justify-center md:justify-start gap-2 flex-wrap text-center md:text-left">
              <div className="w-6 h-6 rounded-md bg-white text-[#73985B] shadow-xs flex items-center justify-center font-mono font-bold text-xs flex-shrink-0">
                CH
              </div>
              <span className="font-bold text-white tracking-tight">
                Collector<span className="text-[#FAF6F0]">Hub</span> Archive
              </span>
              <span className="text-white/40 hidden sm:inline">|</span>
              <span className="text-[11px] font-mono text-white/85 w-full sm:w-auto">
                Base de Datos y Coleccionismo Japonés C2C
              </span>
            </div>

            {/* Redes y Contacto Oficial */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-white/70 uppercase tracking-wider mr-1">
                Comunidad:
              </span>
              <a
                href="#"
                onClick={(e) => handleSocialClick(e, 'Canal Oficial de YouTube (@CollectorHubJP)')}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white text-white hover:text-red-600 border border-white/20 transition-all hover:scale-105 cursor-pointer"
                title="Canal Oficial de YouTube"
              >
                <Youtube className="w-4 h-4" />
              </a>
              <a
                href="#"
                onClick={(e) =>
                  handleSocialClick(e, 'Comunidad Oficial de Facebook (@CollectorHubGlobal)')
                }
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white text-white hover:text-blue-600 border border-white/20 transition-all hover:scale-105 cursor-pointer"
                title="Facebook Comunidad Oficial"
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href="#"
                onClick={(e) => handleSocialClick(e, 'Cuenta Oficial en X / Twitter (@CollectorHubJP)')}
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white text-white hover:text-slate-900 border border-white/20 transition-all hover:scale-105 cursor-pointer"
                title="X / Twitter Oficial"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="#"
                onClick={(e) =>
                  handleSocialClick(e, 'Mesa de Ayuda y Correo (contacto@collectorhub.jp)')
                }
                className="p-1.5 rounded-lg bg-white/10 hover:bg-white text-white hover:text-[#1A3319] border border-white/20 transition-all hover:scale-105 cursor-pointer"
                title="Correo de Contacto Oficial"
              >
                <Mail className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-3 border-t border-white/15 font-mono text-[11px]">
            <div className="flex items-center justify-center sm:justify-start gap-4 sm:gap-6 flex-wrap">
              <span className="flex items-center gap-1.5 text-white/90">
                <Shield className="w-3.5 h-3.5 text-[#FAF6F0]" />
                Autenticidad Verificada
              </span>
              <span className="flex items-center gap-1.5 text-white/90">
                <ShoppingBag className="w-3.5 h-3.5 text-amber-300" />
                Mercado C2C Protegido
              </span>
              <span className="flex items-center gap-1.5 text-white/90">
                <Coins className="w-3.5 h-3.5 text-amber-300" />
                Sistema de Puntos & Vitrinas
              </span>
            </div>
            <span className="text-[10px] text-white/70">
              © {new Date().getFullYear()} CollectorHub Inc.
            </span>
          </div>
        </div>
      </footer>

      {/* Floating subtle toast for social links */}
      {socialToast && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-[#73985B]/40 text-slate-800 text-xs shadow-xl backdrop-blur-md animate-fade-in font-mono">
          <Info className="w-4 h-4 text-[#73985B] flex-shrink-0" />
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

      {showAuthModal && (
        <AuthModal
          initialMode={authModalMode}
          onClose={() => setShowAuthModal(false)}
        />
      )}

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
