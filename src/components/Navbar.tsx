import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  FolderHeart,
  ShoppingBag,
  Bell,
  Coins,
  ChevronDown,
  Sparkles,
  Database,
  Camera,
  Calendar,
  Layers,
  Package,
  Disc,
  Activity,
  LogOut,
  X,
  Home,
  User,
  Shield,
  Menu,
} from 'lucide-react';
import { useAuth, DEFAULT_GENERIC_AVATAR } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';

export type ActiveTab =
  | 'home'
  | 'databases-hub'
  | 'catalog'
  | 'calendar'
  | 'pictures'
  | 'marketplace'
  | 'inventory'
  | 'profile'
  | 'admin';

export type DatabaseSection = 'items' | 'figures' | 'goods' | 'media' | 'calendar' | 'activity';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  databaseSection?: DatabaseSection;
  onSelectDatabaseSection?: (section: DatabaseSection) => void;
  onOpenFigure: (figureId: string) => void;
  onOpenAuthModal: (mode?: 'login' | 'register') => void;
  onOpenEditProfile: () => void;
  onOpenPointsModal?: () => void;
  onAfterLogout?: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  databaseSection = 'items',
  onSelectDatabaseSection,
  onOpenFigure,
  onOpenAuthModal,
  onOpenEditProfile,
  onOpenPointsModal,
  onAfterLogout,
  searchQuery,
  setSearchQuery,
}) => {
  const { user, logout } = useAuth();
  const { wishlistAlerts, markAlertAsRead, clearAllAlerts } = useCollection();

  const [showDatabasesDropdown, setShowDatabasesDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const [mobileDatabasesOpen, setMobileDatabasesOpen] = useState(true);

  const databasesDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);
  const alertsDropdownRef = useRef<HTMLDivElement>(null);
  const closeDatabasesTimerRef = useRef<number | null>(null);

  const cancelCloseDatabasesTimer = () => {
    if (closeDatabasesTimerRef.current !== null) {
      window.clearTimeout(closeDatabasesTimerRef.current);
      closeDatabasesTimerRef.current = null;
    }
  };

  const handleOpenDatabasesDropdown = () => {
    cancelCloseDatabasesTimer();
    setShowDatabasesDropdown(true);
  };

  const handleScheduleCloseDatabasesDropdown = () => {
    cancelCloseDatabasesTimer();
    closeDatabasesTimerRef.current = window.setTimeout(() => {
      setShowDatabasesDropdown(false);
      closeDatabasesTimerRef.current = null;
    }, 250);
  };

  const handleCloseDatabasesNow = () => {
    cancelCloseDatabasesTimer();
    setShowDatabasesDropdown(false);
  };

  useEffect(() => {
    return () => {
      cancelCloseDatabasesTimer();
    };
  }, []);

  const unreadAlerts = wishlistAlerts.filter((a) => !a.read);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        databasesDropdownRef.current &&
        !databasesDropdownRef.current.contains(e.target as Node)
      ) {
        setShowDatabasesDropdown(false);
      }
      if (
        userDropdownRef.current &&
        !userDropdownRef.current.contains(e.target as Node)
      ) {
        setShowUserDropdown(false);
      }
      if (
        alertsDropdownRef.current &&
        !alertsDropdownRef.current.contains(e.target as Node)
      ) {
        setShowAlertsDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navigateFromMobile = (action: () => void) => {
    setShowMobileMenu(false);
    setShowAlertsDropdown(false);
    setShowUserDropdown(false);
    action();
  };

  const handleDatabaseSectionClick = (section: DatabaseSection) => {
    handleCloseDatabasesNow();
    setShowMobileMenu(false);
    if (onSelectDatabaseSection) {
      onSelectDatabaseSection(section);
    } else if (section === 'calendar') {
      setActiveTab('calendar');
    } else {
      setActiveTab('catalog');
    }
  };

  const handleLogoutClick = async () => {
    setShowUserDropdown(false);
    setShowAlertsDropdown(false);
    setShowDatabasesDropdown(false);
    setShowMobileMenu(false);
    if (onAfterLogout) {
      onAfterLogout();
    } else {
      setActiveTab('home');
      window.scrollTo(0, 0);
    }
    await logout();
  };

  return (
    <header className="sticky top-0 z-40 w-full max-w-full bg-[#73985B] text-white border-b border-[#5F804A] shadow-md">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
        {/* Brand & Desktop Nav */}
        <div className="flex items-center gap-3 lg:gap-6 min-w-0">
          {/* Logo CollectorHub -> Home */}
          <button
            onClick={() => navigateFromMobile(() => setActiveTab('home'))}
            className="flex items-center gap-2 sm:gap-2.5 group text-left cursor-pointer flex-shrink-0 min-w-0"
            title="CollectorHub Inicio"
          >
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white text-[#73985B] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform flex-shrink-0">
              <span className="font-extrabold text-xs sm:text-sm tracking-wider font-mono">
                CH
              </span>
            </div>
            <div className="min-w-0">
              <span className="font-bold text-white tracking-tight text-sm sm:text-base group-hover:text-[#FAF6F0] transition-colors block leading-tight truncate">
                Collector<span className="text-[#FAF6F0]">Hub</span>
              </span>
              <p className="hidden lg:block text-[11px] text-[#FAF6F0]/85 font-mono tracking-tight -mt-0.5 truncate">
                Japanese Boutique & Marketplace
              </p>
            </div>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            {/* Databases dropdown with continuous hover bridge and 250ms close timer */}
            <div
              ref={databasesDropdownRef}
              className="relative"
              onMouseEnter={handleOpenDatabasesDropdown}
              onMouseLeave={handleScheduleCloseDatabasesDropdown}
            >
              <button
                type="button"
                onMouseEnter={handleOpenDatabasesDropdown}
                onClick={() => {
                  handleCloseDatabasesNow();
                  setActiveTab('databases-hub');
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'databases-hub' || activeTab === 'catalog' || activeTab === 'calendar'
                    ? 'bg-white/20 text-white font-semibold border border-white/30 shadow-xs'
                    : 'text-white/90 hover:text-white hover:bg-white/10'
                }`}
              >
                <Database className="w-3.5 h-3.5 text-[#FAF6F0]" />
                <span>Databases</span>
                <ChevronDown
                  className={`w-3 h-3 text-white/80 transition-transform duration-150 ${
                    showDatabasesDropdown ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showDatabasesDropdown && (
                <div
                  onMouseEnter={handleOpenDatabasesDropdown}
                  onMouseLeave={handleScheduleCloseDatabasesDropdown}
                  className="absolute left-0 top-full pt-2 z-50"
                >
                  <div className="w-64 rounded-xl bg-white border border-[#E5DFD5] shadow-xl p-1.5 text-xs divide-y divide-slate-100">
                    <div className="space-y-0.5 pb-1">
                      <button
                        onClick={() => handleDatabaseSectionClick('figures')}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          activeTab === 'catalog' && databaseSection === 'figures'
                            ? 'bg-[#EEF4EB] text-[#1A3319] font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <Sparkles className="w-4 h-4 text-[#73985B] flex-shrink-0" />
                        <div className="min-w-0">
                          <span className="block font-medium">Figuras</span>
                          <span className="text-[10px] text-slate-500 font-mono truncate block">
                            Scale, Nendoroid, Figma, Prize
                          </span>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDatabaseSectionClick('goods')}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          activeTab === 'catalog' && databaseSection === 'goods'
                            ? 'bg-[#EEF4EB] text-[#1A3319] font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <Package className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <span className="block font-medium">Goods</span>
                          <span className="text-[10px] text-slate-500 font-mono truncate block">
                            Peluches, llaveros, réplicas, pins
                          </span>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDatabaseSectionClick('media')}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          activeTab === 'catalog' && databaseSection === 'media'
                            ? 'bg-[#EEF4EB] text-[#1A3319] font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <Disc className="w-4 h-4 text-purple-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <span className="block font-medium">Media</span>
                          <span className="text-[10px] text-slate-500 font-mono truncate block">
                            CDs, soundtracks, manga, artbooks
                          </span>
                        </div>
                      </button>
                    </div>

                    <div className="space-y-0.5 pt-1 pb-1">
                      <button
                        onClick={() => handleDatabaseSectionClick('calendar')}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          activeTab === 'calendar' ||
                          (activeTab === 'catalog' && databaseSection === 'calendar')
                            ? 'bg-[#EEF4EB] text-[#1A3319] font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <Calendar className="w-4 h-4 text-sky-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <span className="block font-medium">Calendario de Salidas</span>
                          <span className="text-[10px] text-slate-500 font-mono truncate block">
                            Lanzamientos por mes y día
                          </span>
                        </div>
                      </button>

                      <button
                        onClick={() => handleDatabaseSectionClick('activity')}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          activeTab === 'catalog' && databaseSection === 'activity'
                            ? 'bg-[#EEF4EB] text-[#1A3319] font-semibold'
                            : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <Activity className="w-4 h-4 text-rose-600 flex-shrink-0" />
                        <div className="min-w-0">
                          <span className="block font-medium">Actividad Reciente</span>
                          <span className="text-[10px] text-slate-500 font-mono truncate block">
                            Últimas adiciones, fotos y reseñas
                          </span>
                        </div>
                      </button>
                    </div>

                    <div className="pt-1">
                      <button
                        onClick={() => handleDatabaseSectionClick('items')}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                          activeTab === 'catalog' && databaseSection === 'items'
                            ? 'bg-[#EEF4EB] text-[#1A3319] font-semibold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                        }`}
                      >
                        <Layers className="w-4 h-4 text-slate-500 flex-shrink-0" />
                        <div className="min-w-0">
                          <span className="block font-medium">Enciclopedia Completa</span>
                          <span className="text-[10px] text-slate-500 font-mono truncate block">
                            Explorador general y fabricantes
                          </span>
                        </div>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setActiveTab('pictures')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'pictures'
                  ? 'bg-white/20 text-white font-semibold border border-white/30 shadow-xs'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <Camera className="w-3.5 h-3.5 text-[#FAF6F0]" />
              Pictures
            </button>

            <button
              onClick={() => setActiveTab('marketplace')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'marketplace'
                  ? 'bg-white/20 text-white font-semibold border border-white/30 shadow-xs'
                  : 'text-white/90 hover:text-white hover:bg-white/10'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-[#FAF6F0]" />
              Marketplace
            </button>

            {user?.role === 'admin' && (
              <button
                onClick={() => setActiveTab('admin')}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-amber-300 text-[#1A3319] border border-amber-200 shadow-xs'
                    : 'bg-[#1A3319]/25 hover:bg-[#1A3319]/40 text-amber-200 border border-amber-300/40'
                }`}
                title="Panel de Administración"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Panel Admin</span>
              </button>
            )}
          </nav>
        </div>

        {/* Desktop / Tablet Quick Search Input */}
        <div className="flex-1 max-w-md relative hidden sm:block min-w-0">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/70" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar figura, personaje o fabricante..."
              className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-white/15 border border-white/30 text-white placeholder:text-white/75 text-xs focus:bg-white focus:text-slate-900 focus:placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/40 transition-all shadow-inner"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/70 hover:text-white cursor-pointer"
                aria-label="Limpiar búsqueda"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right Corner: Mobile Search Toggle, Points, Bell, Auth/User & Mobile Menu */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
          {/* Mobile Search Toggle Button (<640px) */}
          <button
            type="button"
            onClick={() => setShowMobileSearch((prev) => !prev)}
            aria-label="Buscar en CollectorHub"
            className={`sm:hidden min-w-[38px] min-h-[38px] p-2 rounded-xl border transition-colors flex items-center justify-center cursor-pointer ${
              showMobileSearch || searchQuery
                ? 'bg-white text-[#1A3319] border-white shadow-xs'
                : 'bg-white/15 hover:bg-white/25 border-white/25 text-white'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>

          {/* Points Counter Interactive Button (Desktop) */}
          {user && (
            <button
              onClick={onOpenPointsModal}
              title={`Saldo disponible: ${user.points.toLocaleString()} puntos.`}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FAF6F0] border border-amber-300/80 text-[#B45309] hover:bg-white text-xs font-mono font-medium shadow-xs transition-all cursor-pointer group"
            >
              <Coins className="w-3.5 h-3.5 text-amber-600 group-hover:rotate-12 transition-transform" />
              <span className="font-bold">{user.points.toLocaleString()}</span>
              <span className="text-[10px] text-amber-800 font-bold">PTS</span>
            </button>
          )}

          {/* Wishlist Alerts Bell */}
          {user && (
            <div ref={alertsDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowAlertsDropdown(!showAlertsDropdown);
                  setShowUserDropdown(false);
                }}
                className="relative min-w-[38px] min-h-[38px] p-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white transition-colors cursor-pointer shadow-xs flex items-center justify-center"
                title="Alertas de Wishlist en Marketplace"
              >
                <Bell className="w-4 h-4" />
                {unreadAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse ring-2 ring-[#73985B]">
                    {unreadAlerts.length}
                  </span>
                )}
              </button>

              {/* Viewport-safe Alerts Dropdown opening strictly downward */}
              {showAlertsDropdown && (
                <div className="absolute top-full -right-20 sm:right-0 mt-2 w-72 sm:w-80 max-w-[calc(100vw-1.5rem)] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 mb-2">
                    <span className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-[#406D50]" />
                      Alertas de Wishlist ({wishlistAlerts.length})
                    </span>
                    {wishlistAlerts.length > 0 && (
                      <button
                        onClick={clearAllAlerts}
                        className="text-[11px] text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>

                  {wishlistAlerts.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center">
                      No hay alertas activas de wishlist.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {wishlistAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          onClick={() => {
                            markAlertAsRead(alert.id);
                            onOpenFigure(alert.figureId);
                            setShowAlertsDropdown(false);
                          }}
                          className={`p-2.5 rounded-xl border text-xs cursor-pointer transition-colors break-words ${
                            alert.read
                              ? 'bg-slate-50 border-slate-200 text-slate-500'
                              : 'bg-[#EAF3ED] border-[#406D50]/30 text-slate-800 font-medium'
                          }`}
                        >
                          <p className="line-clamp-2">
                            ¡En tu Wishlist! {alert.figureName} a ¥{alert.priceJPY.toLocaleString()} por {alert.sellerName}
                          </p>
                          <span className="text-[10px] font-mono text-slate-400 mt-1 block">
                            {alert.createdAt}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* User Profile Dropdown or Auth Buttons */}
          {user ? (
            <div ref={userDropdownRef} className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowUserDropdown(!showUserDropdown);
                  setShowAlertsDropdown(false);
                }}
                className="min-h-[38px] flex items-center gap-1.5 sm:gap-2 p-1 sm:pl-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 transition-colors shadow-xs cursor-pointer text-white"
              >
                <div className="text-right hidden sm:block max-w-[130px]">
                  <span className="text-xs font-semibold text-white block leading-tight truncate">
                    {user.displayName}
                  </span>
                  <span className="text-[10px] text-[#FAF6F0]/90 font-mono block truncate">
                    Coleccionista Verificado
                  </span>
                </div>
                <img
                  src={user.avatarUrl || DEFAULT_GENERIC_AVATAR}
                  alt={user.displayName}
                  className="w-7 h-7 rounded-lg object-cover border border-white/40 bg-white flex-shrink-0"
                />
                <ChevronDown className="w-3.5 h-3.5 text-white/80 hidden sm:block" />
              </button>

              {showUserDropdown && (
                <div className="absolute top-full right-0 mt-2 w-64 max-w-[calc(100vw-1.5rem)] max-h-[calc(100vh-5rem)] overflow-y-auto rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="font-semibold text-slate-900 truncate">{user.displayName}</p>
                    <p className="text-slate-500 text-[11px] truncate">{user.email}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#D97706] font-mono">
                      <span>Racha: {user.loginStreak} días</span>
                      <span>{user.points.toLocaleString()} pts</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setShowUserDropdown(false);
                    }}
                    className={`w-full min-h-[42px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      activeTab === 'profile'
                        ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <FolderHeart className="w-4 h-4 text-[#406D50] flex-shrink-0" />
                    <div className="min-w-0">
                      <span className="block font-medium">Mi Colección & Vitrinas</span>
                      <span className="text-[10px] text-slate-500 font-mono block truncate">
                        Owned, Ordered, Wished y Vitrinas
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      onOpenEditProfile();
                      setShowUserDropdown(false);
                    }}
                    className="w-full min-h-[42px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 text-[#406D50] flex-shrink-0" />
                    <span>Editar Perfil & Vitrinas</span>
                  </button>

                  <button
                    onClick={() => {
                      if (onOpenPointsModal) onOpenPointsModal();
                      setShowUserDropdown(false);
                    }}
                    className="w-full min-h-[42px] flex items-center justify-between px-3 py-2 rounded-xl text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Coins className="w-4 h-4 text-[#D97706] flex-shrink-0" />
                      Puntos & Recompensas
                    </span>
                    <span className="text-[10px] font-mono text-[#D97706] font-bold px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200">
                      {user.points.toLocaleString()} PTS
                    </span>
                  </button>

                  {user?.role === 'admin' && (
                    <button
                      onClick={() => {
                        setActiveTab('admin');
                        setShowUserDropdown(false);
                      }}
                      className={`w-full min-h-[42px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                        activeTab === 'admin'
                          ? 'bg-amber-50 text-amber-800 font-semibold'
                          : 'text-amber-700 hover:bg-amber-50'
                      }`}
                    >
                      <Shield className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      <span>Panel de Administración</span>
                    </button>
                  )}

                  <div className="border-t border-slate-100 my-1" />

                  <button
                    onClick={handleLogoutClick}
                    className="w-full min-h-[42px] flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 flex-shrink-0" />
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                onClick={() => onOpenAuthModal('login')}
                className="min-h-[38px] px-2.5 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-white/15 hover:bg-white/25 text-white border border-white/30 transition-all cursor-pointer whitespace-nowrap"
              >
                <span className="sm:hidden">Ingresar</span>
                <span className="hidden sm:inline">Iniciar Sesión</span>
              </button>
              <button
                onClick={() => onOpenAuthModal('register')}
                className="hidden sm:inline-flex min-h-[38px] items-center px-3.5 py-1.5 rounded-xl text-xs font-bold bg-[#FAF6F0] hover:bg-white text-[#1A3319] transition-all shadow-xs cursor-pointer whitespace-nowrap"
              >
                Registrarse
              </button>
            </div>
          )}

          {/* Mobile Drawer Menu Toggle (<768px) */}
          <button
            type="button"
            onClick={() => setShowMobileMenu((prev) => !prev)}
            aria-label="Abrir menú de navegación"
            className="md:hidden min-w-[38px] min-h-[38px] p-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white transition-colors flex items-center justify-center cursor-pointer"
          >
            {showMobileMenu ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Collapsible Mobile Search Row (<640px) */}
      {(showMobileSearch || Boolean(searchQuery)) && (
        <div className="sm:hidden px-3 pb-2.5 pt-1 bg-[#73985B] border-t border-white/15">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar figura, personaje, serie..."
              className="w-full min-h-[42px] pl-9 pr-9 py-2 rounded-xl bg-white text-slate-900 placeholder:text-slate-400 text-xs border border-[#E5DFD5] focus:outline-none focus:ring-2 focus:ring-white/50 shadow-xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar texto"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Compact Mobile Quick-Access Sub-Nav Bar (<768px) */}
      <div className="md:hidden flex items-center justify-between border-t border-[#5F804A] bg-[#678B50] py-1.5 px-2 text-white/85 overflow-x-auto no-scrollbar">
        <button
          onClick={() => navigateFromMobile(() => setActiveTab('home'))}
          className={`min-w-[56px] py-1 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] flex-shrink-0 cursor-pointer ${
            activeTab === 'home' ? 'text-white font-bold bg-white/15' : 'text-white/75'
          }`}
        >
          <Home className="w-4 h-4" />
          <span>Inicio</span>
        </button>
        <button
          onClick={() => navigateFromMobile(() => setActiveTab('databases-hub'))}
          className={`min-w-[60px] py-1 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] flex-shrink-0 cursor-pointer ${
            activeTab === 'databases-hub' || activeTab === 'catalog' || activeTab === 'calendar'
              ? 'text-white font-bold bg-white/15'
              : 'text-white/75'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>Databases</span>
        </button>
        <button
          onClick={() => navigateFromMobile(() => setActiveTab('pictures'))}
          className={`min-w-[56px] py-1 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] flex-shrink-0 cursor-pointer ${
            activeTab === 'pictures' ? 'text-white font-bold bg-white/15' : 'text-white/75'
          }`}
        >
          <Camera className="w-4 h-4" />
          <span>Pictures</span>
        </button>
        <button
          onClick={() => navigateFromMobile(() => setActiveTab('marketplace'))}
          className={`min-w-[56px] py-1 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] flex-shrink-0 cursor-pointer ${
            activeTab === 'marketplace' ? 'text-white font-bold bg-white/15' : 'text-white/75'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Mercado</span>
        </button>
        <button
          onClick={() =>
            navigateFromMobile(() => {
              if (!user) {
                onOpenAuthModal('login');
              } else {
                setActiveTab('profile');
              }
            })
          }
          className={`min-w-[52px] py-1 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] flex-shrink-0 cursor-pointer ${
            activeTab === 'profile' || activeTab === 'inventory'
              ? 'text-white font-bold bg-white/15'
              : 'text-white/75'
          }`}
        >
          <User className="w-4 h-4" />
          <span>Perfil</span>
        </button>
        {user?.role === 'admin' && (
          <button
            onClick={() => navigateFromMobile(() => setActiveTab('admin'))}
            className={`min-w-[52px] py-1 px-1.5 rounded-lg flex flex-col items-center gap-0.5 text-[10px] flex-shrink-0 cursor-pointer ${
              activeTab === 'admin'
                ? 'text-amber-200 font-bold bg-[#1A3319]/40'
                : 'text-amber-200/85'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>Admin</span>
          </button>
        )}
      </div>

      {/* Expandable Full Mobile Navigation Drawer (<768px) with all Database Subsections */}
      {showMobileMenu && (
        <div className="md:hidden bg-white text-slate-800 border-t border-[#E5DFD5] shadow-2xl max-h-[80vh] overflow-y-auto px-3.5 py-4 space-y-3 text-xs">
          {/* Guest Auth Actions or User Points Summary */}
          {user ? (
            <div className="p-3 rounded-xl bg-[#FAF6F0] border border-[#E5DFD5] flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={user.avatarUrl || DEFAULT_GENERIC_AVATAR}
                  alt={user.displayName}
                  className="w-9 h-9 rounded-lg object-cover border border-[#73985B]/30 bg-white flex-shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate">{user.displayName}</p>
                  <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  navigateFromMobile(() => {
                    onOpenPointsModal?.();
                  })
                }
                className="min-h-[38px] px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-[#D97706] font-mono font-bold text-xs flex items-center gap-1 flex-shrink-0 cursor-pointer"
              >
                <Coins className="w-3.5 h-3.5" />
                <span>{user.points.toLocaleString()} PTS</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => navigateFromMobile(() => onOpenAuthModal('login'))}
                className="min-h-[44px] px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs cursor-pointer"
              >
                Iniciar Sesión
              </button>
              <button
                type="button"
                onClick={() => navigateFromMobile(() => onOpenAuthModal('register'))}
                className="min-h-[44px] px-3 py-2.5 rounded-xl bg-[#73985B] hover:bg-[#5F804A] text-white font-bold text-xs shadow-xs cursor-pointer"
              >
                Registrarse
              </button>
            </div>
          )}

          {/* Primary Sections */}
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigateFromMobile(() => setActiveTab('home'))}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-left cursor-pointer ${
                activeTab === 'home'
                  ? 'bg-[#EEF4EB] text-[#1A3319]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Home className="w-4 h-4 text-[#73985B]" />
              <span>Inicio</span>
            </button>

            {/* Databases Accordion with Hub + 6 Subsections */}
            <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-50/60">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => navigateFromMobile(() => setActiveTab('databases-hub'))}
                  className={`flex-1 min-h-[44px] flex items-center gap-3 px-3 py-2 font-semibold text-left cursor-pointer ${
                    activeTab === 'databases-hub'
                      ? 'bg-[#EEF4EB] text-[#1A3319]'
                      : 'text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Database className="w-4 h-4 text-[#73985B]" />
                  <span>Databases (Vista General)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileDatabasesOpen((prev) => !prev)}
                  aria-label="Alternar subsecciones de Databases"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer border-l border-slate-200"
                >
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      mobileDatabasesOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              {mobileDatabasesOpen && (
                <div className="border-t border-slate-200 bg-white p-1.5 grid grid-cols-2 gap-1">
                  <button
                    type="button"
                    onClick={() => handleDatabaseSectionClick('figures')}
                    className={`min-h-[42px] flex items-center gap-2 px-2.5 py-2 rounded-lg text-left cursor-pointer ${
                      activeTab === 'catalog' && databaseSection === 'figures'
                        ? 'bg-[#EEF4EB] text-[#1A3319] font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#73985B] flex-shrink-0" />
                    <span className="truncate">Figuras</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDatabaseSectionClick('goods')}
                    className={`min-h-[42px] flex items-center gap-2 px-2.5 py-2 rounded-lg text-left cursor-pointer ${
                      activeTab === 'catalog' && databaseSection === 'goods'
                        ? 'bg-[#EEF4EB] text-[#1A3319] font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Package className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                    <span className="truncate">Goods</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDatabaseSectionClick('media')}
                    className={`min-h-[42px] flex items-center gap-2 px-2.5 py-2 rounded-lg text-left cursor-pointer ${
                      activeTab === 'catalog' && databaseSection === 'media'
                        ? 'bg-[#EEF4EB] text-[#1A3319] font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Disc className="w-3.5 h-3.5 text-purple-600 flex-shrink-0" />
                    <span className="truncate">Media</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDatabaseSectionClick('calendar')}
                    className={`min-h-[42px] flex items-center gap-2 px-2.5 py-2 rounded-lg text-left cursor-pointer ${
                      activeTab === 'calendar' ||
                      (activeTab === 'catalog' && databaseSection === 'calendar')
                        ? 'bg-[#EEF4EB] text-[#1A3319] font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5 text-sky-600 flex-shrink-0" />
                    <span className="truncate">Calendario</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDatabaseSectionClick('activity')}
                    className={`min-h-[42px] flex items-center gap-2 px-2.5 py-2 rounded-lg text-left cursor-pointer ${
                      activeTab === 'catalog' && databaseSection === 'activity'
                        ? 'bg-[#EEF4EB] text-[#1A3319] font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5 text-rose-600 flex-shrink-0" />
                    <span className="truncate">Actividad</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDatabaseSectionClick('items')}
                    className={`min-h-[42px] flex items-center gap-2 px-2.5 py-2 rounded-lg text-left cursor-pointer ${
                      activeTab === 'catalog' && databaseSection === 'items'
                        ? 'bg-[#EEF4EB] text-[#1A3319] font-bold'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                    <span className="truncate">Enciclopedia</span>
                  </button>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => navigateFromMobile(() => setActiveTab('marketplace'))}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-left cursor-pointer ${
                activeTab === 'marketplace'
                  ? 'bg-[#EEF4EB] text-[#1A3319]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <ShoppingBag className="w-4 h-4 text-[#73985B]" />
              <span>Marketplace C2C</span>
            </button>

            <button
              type="button"
              onClick={() => navigateFromMobile(() => setActiveTab('pictures'))}
              className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-left cursor-pointer ${
                activeTab === 'pictures'
                  ? 'bg-[#EEF4EB] text-[#1A3319]'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Camera className="w-4 h-4 text-[#73985B]" />
              <span>Galería de Fotos (Pictures)</span>
            </button>

            {user && (
              <>
                <button
                  type="button"
                  onClick={() => navigateFromMobile(() => setActiveTab('profile'))}
                  className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-left cursor-pointer ${
                    activeTab === 'profile' || activeTab === 'inventory'
                      ? 'bg-[#EEF4EB] text-[#1A3319]'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <User className="w-4 h-4 text-[#73985B]" />
                  <span>Mi Perfil & Colección</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigateFromMobile(() => onOpenEditProfile())}
                  className="w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-left text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-[#73985B]" />
                  <span>Personalizar Perfil & Vitrinas</span>
                </button>
              </>
            )}

            {user?.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigateFromMobile(() => setActiveTab('admin'))}
                className={`w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl font-bold text-left cursor-pointer ${
                  activeTab === 'admin'
                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200'
                }`}
              >
                <Shield className="w-4 h-4 text-amber-600" />
                <span>Panel de Administración</span>
              </button>
            )}

            {user && (
              <button
                type="button"
                onClick={handleLogoutClick}
                className="w-full min-h-[44px] flex items-center gap-3 px-3 py-2 rounded-xl font-semibold text-left text-rose-600 hover:bg-rose-50 cursor-pointer border-t border-slate-100 mt-1 pt-2.5"
              >
                <LogOut className="w-4 h-4" />
                <span>Cerrar Sesión</span>
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
