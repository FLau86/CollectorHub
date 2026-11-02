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
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import { Figure } from '../types';

export type ActiveTab =
  | 'home'
  | 'catalog'
  | 'calendar'
  | 'pictures'
  | 'marketplace'
  | 'inventory'
  | 'profile';

export type DatabaseSection = 'items' | 'figures' | 'goods' | 'media' | 'calendar' | 'activity';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  databaseSection?: DatabaseSection;
  onSelectDatabaseSection?: (section: DatabaseSection) => void;
  onOpenFigure: (figureId: string) => void;
  onOpenAuthModal: () => void;
  onOpenEditProfile: () => void;
  onOpenPointsModal?: () => void;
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
  searchQuery,
  setSearchQuery,
}) => {
  const { user, logout } = useAuth();
  const { figures, wishlistAlerts, markAlertAsRead, clearAllAlerts } = useCollection();

  const [showDatabasesDropdown, setShowDatabasesDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);

  const databasesDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = wishlistAlerts.filter((a) => !a.read);

  // Live autocomplete results
  const searchResults: Figure[] = searchQuery.trim()
    ? figures
        .filter(
          (f) =>
            f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.character.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.franchise.toLowerCase().includes(searchQuery.toLowerCase()) ||
            f.manufacturer.toLowerCase().includes(searchQuery.toLowerCase())
        )
        .slice(0, 5)
    : [];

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
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Nav */}
        <div className="flex items-center gap-6">
          {/* Logo CollectorHub -> Home */}
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 group text-left cursor-pointer"
            title="CollectorHub Inicio"
          >
            <div className="w-9 h-9 rounded-xl bg-[#406D50] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
              <span className="font-extrabold text-white text-sm tracking-wider font-mono">
                CH
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-slate-900 tracking-tight text-base group-hover:text-[#406D50] transition-colors">
                  Collector<span className="text-[#406D50]">Hub</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-mono tracking-tight -mt-0.5">
                Japanese Boutique & Marketplace
              </p>
            </div>
          </button>

          {/* Nav Links (MFC Style: Databases, Pictures, Marketplace) */}
          <nav className="hidden md:flex items-center gap-1.5">
            {/* Databases dropdown */}
            <div
              ref={databasesDropdownRef}
              className="relative"
              onMouseEnter={() => setShowDatabasesDropdown(true)}
              onMouseLeave={() => setShowDatabasesDropdown(false)}
            >
              <button
                onClick={() => setShowDatabasesDropdown(!showDatabasesDropdown)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  activeTab === 'catalog' || activeTab === 'calendar'
                    ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold border border-[#406D50]/20'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Database className="w-3.5 h-3.5 text-[#406D50]" />
                <span>Databases</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>

              {/* Databases Submenu (MFC Structure) */}
              {showDatabasesDropdown && (
                <div className="absolute left-0 mt-1 w-64 rounded-xl bg-white border border-slate-200 shadow-xl p-1.5 z-50 text-xs divide-y divide-slate-100">
                  <div className="space-y-0.5 pb-1">
                    {/* 1. Figuras */}
                    <button
                      onClick={() => {
                        if (onSelectDatabaseSection) {
                          onSelectDatabaseSection('figures');
                        } else {
                          setActiveTab('catalog');
                        }
                        setShowDatabasesDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                        activeTab === 'catalog' && databaseSection === 'figures'
                          ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-[#406D50] flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="block font-medium">Figuras</span>
                        <span className="text-[10px] text-slate-500 font-mono truncate block">
                          Scale, Nendoroid, Figma, Prize
                        </span>
                      </div>
                    </button>

                    {/* 2. Goods */}
                    <button
                      onClick={() => {
                        if (onSelectDatabaseSection) {
                          onSelectDatabaseSection('goods');
                        } else {
                          setActiveTab('catalog');
                        }
                        setShowDatabasesDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                        activeTab === 'catalog' && databaseSection === 'goods'
                          ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold'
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

                    {/* 3. Media */}
                    <button
                      onClick={() => {
                        if (onSelectDatabaseSection) {
                          onSelectDatabaseSection('media');
                        } else {
                          setActiveTab('catalog');
                        }
                        setShowDatabasesDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                        activeTab === 'catalog' && databaseSection === 'media'
                          ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold'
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
                    {/* 4. Calendario de Salidas */}
                    <button
                      onClick={() => {
                        if (onSelectDatabaseSection) {
                          onSelectDatabaseSection('calendar');
                        } else {
                          setActiveTab('calendar');
                        }
                        setShowDatabasesDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                        (activeTab === 'calendar' || (activeTab === 'catalog' && databaseSection === 'calendar'))
                          ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold'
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

                    {/* 5. Actividad Reciente */}
                    <button
                      onClick={() => {
                        if (onSelectDatabaseSection) {
                          onSelectDatabaseSection('activity');
                        } else {
                          setActiveTab('catalog');
                        }
                        setShowDatabasesDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                        activeTab === 'catalog' && databaseSection === 'activity'
                          ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold'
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

                  {/* 6. Catálogo General / Todos los Items */}
                  <div className="pt-1">
                    <button
                      onClick={() => {
                        if (onSelectDatabaseSection) {
                          onSelectDatabaseSection('items');
                        } else {
                          setActiveTab('catalog');
                        }
                        setShowDatabasesDropdown(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                        activeTab === 'catalog' && databaseSection === 'items'
                          ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Layers className="w-4 h-4 text-slate-500 flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="block font-medium">Explorador General (Items)</span>
                        <span className="text-[10px] text-slate-500 font-mono truncate block">
                          Filtros densos multi-criterio
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Pictures link */}
            <button
              onClick={() => setActiveTab('pictures')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'pictures'
                  ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold border border-[#406D50]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              Pictures
            </button>

            {/* Marketplace link */}
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                activeTab === 'marketplace'
                  ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold border border-[#406D50]/20'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Marketplace
            </button>
          </nav>
        </div>

        {/* Quick Search Input */}
        <div className="flex-1 max-w-md relative hidden sm:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar figura, personaje, franquicia o fabricante..."
              className="w-full pl-9 pr-8 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-xs placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#406D50] focus:ring-1 focus:ring-[#406D50]/20 transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Right Corner: Points & User Dropdown */}
        <div className="flex items-center gap-2.5">
          {/* Points Counter Interactive Button */}
          {user && (
            <button
              onClick={onOpenPointsModal}
              title={`Saldo disponible: ${user.points.toLocaleString()} puntos. Haz clic para ver recompensas y canjear vitrinas.`}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 hover:border-amber-300 text-[#D97706] hover:bg-amber-100/60 text-xs font-mono font-medium shadow-xs transition-all cursor-pointer group"
            >
              <Coins className="w-3.5 h-3.5 text-[#D97706] group-hover:rotate-12 transition-transform" />
              <span className="font-bold">{user.points.toLocaleString()}</span>
              <span className="text-[10px] text-amber-700/80 font-bold">PTS</span>
            </button>
          )}

          {/* Wishlist Alerts */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setShowAlertsDropdown(!showAlertsDropdown)}
                className="relative p-2 rounded-xl bg-white border border-slate-200 text-slate-600 hover:text-[#406D50] hover:border-slate-300 transition-colors cursor-pointer shadow-xs"
                title="Alertas de Wishlist en Marketplace"
              >
                <Bell className="w-4 h-4" />
                {unreadAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse ring-2 ring-white">
                    {unreadAlerts.length}
                  </span>
                )}
              </button>

              {/* Alerts Dropdown (RF-30) */}
              {showAlertsDropdown && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white border border-slate-200 shadow-xl p-3 z-50">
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
                          className={`p-2 rounded-xl border text-xs cursor-pointer transition-colors ${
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

          {/* User profile dropdown (Mi Perfil, Mi Colección, Cerrar sesión) */}
          {user ? (
            <div ref={userDropdownRef} className="relative">
              <button
                onClick={() => setShowUserDropdown(!showUserDropdown)}
                className="flex items-center gap-2 p-1 pl-2.5 rounded-xl bg-white border border-slate-200 hover:border-slate-300 transition-colors shadow-xs cursor-pointer"
              >
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-semibold text-slate-800 block leading-tight">
                    {user.displayName}
                  </span>
                  <span className="text-[10px] text-[#406D50] font-mono">
                    Coleccionista Verificado
                  </span>
                </div>
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  className="w-7 h-7 rounded-lg object-cover border border-[#406D50]/30"
                />
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl p-2 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-slate-100 mb-1">
                    <p className="font-semibold text-slate-900">{user.displayName}</p>
                    <p className="text-slate-500 text-[11px] truncate">{user.email}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-[#D97706] font-mono">
                      <span>Racha: {user.loginStreak} días</span>
                      <span>{user.points} pts</span>
                    </div>
                  </div>

                  {/* 1. Mi Colección & Vitrinas */}
                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setShowUserDropdown(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                      activeTab === 'profile'
                        ? 'bg-[#EAF3ED] text-[#2D5A3E] font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <FolderHeart className="w-3.5 h-3.5 text-[#406D50] flex-shrink-0" />
                    <div>
                      <span className="block font-medium">Mi Colección & Vitrinas</span>
                      <span className="text-[10px] text-slate-500 font-mono block">
                        Owned, Ordered, Wished y Vitrinas
                      </span>
                    </div>
                  </button>

                  {/* 2. Editar Perfil */}
                  <button
                    onClick={() => {
                      onOpenEditProfile();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#406D50]" />
                    <span>Editar Perfil & Vitrinas</span>
                  </button>

                  {/* 4. Puntos & Recompensas */}
                  <button
                    onClick={() => {
                      if (onOpenPointsModal) onOpenPointsModal();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5">
                      <Coins className="w-3.5 h-3.5 text-[#D97706]" />
                      Puntos & Recompensas
                    </span>
                    <span className="text-[10px] font-mono text-[#D97706] font-bold px-1.5 py-0.5 rounded bg-amber-50 border border-amber-200">
                      {user.points.toLocaleString()} PTS
                    </span>
                  </button>

                  <div className="border-t border-slate-100 my-1" />

                  {/* Cerrar Sesión */}
                  <button
                    onClick={() => {
                      logout();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-red-600 hover:bg-red-50 hover:text-red-700 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Cerrar Sesión</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={onOpenAuthModal}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-[#406D50] hover:bg-[#345941] text-white transition-all shadow-xs cursor-pointer"
              >
                Iniciar Sesión
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile sub-nav */}
      <div className="md:hidden flex items-center justify-around border-t border-slate-200 bg-white py-2 px-1 text-slate-600">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'home' ? 'text-[#406D50] font-semibold' : 'text-slate-500'
          }`}
        >
          <Home className="w-4 h-4" />
          Inicio
        </button>
        <button
          onClick={() => {
            if (onSelectDatabaseSection) {
              onSelectDatabaseSection('items');
            } else {
              setActiveTab('catalog');
            }
          }}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'catalog' || activeTab === 'calendar' ? 'text-[#406D50] font-semibold' : 'text-slate-500'
          }`}
        >
          <Database className="w-4 h-4" />
          Databases
        </button>
        <button
          onClick={() => setActiveTab('pictures')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'pictures' ? 'text-[#406D50] font-semibold' : 'text-slate-500'
          }`}
        >
          <Camera className="w-4 h-4" />
          Pictures
        </button>
        <button
          onClick={() => setActiveTab('marketplace')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'marketplace' ? 'text-[#406D50] font-semibold' : 'text-slate-500'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Mercado
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'profile' || activeTab === 'inventory'
              ? 'text-[#406D50] font-semibold'
              : 'text-slate-500'
          }`}
        >
          <User className="w-4 h-4" />
          Perfil
        </button>
      </div>
    </header>
  );
};
