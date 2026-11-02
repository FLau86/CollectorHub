import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Grid,
  Calendar,
  ShoppingBag,
  User,
  Bell,
  Coins,
  ShieldCheck,
  Sparkles,
  LogOut,
  FolderHeart,
  ChevronDown,
  Camera,
  Layers,
  Database,
  X,
  Home,
  Package,
  Disc,
  Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';

export type ActiveTab =
  | 'home'
  | 'catalog'
  | 'calendar'
  | 'pictures'
  | 'marketplace'
  | 'inventory'
  | 'profile';

export type DatabaseSection =
  | 'items'
  | 'figures'
  | 'goods'
  | 'media'
  | 'calendar'
  | 'activity';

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
  const { user, logout, toggleAdminRole, loginAsDemoUser } = useAuth();
  const { wishlistAlerts, markAlertAsRead, clearAllAlerts } = useCollection();

  const [showDatabasesDropdown, setShowDatabasesDropdown] = useState(false);
  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const databasesDropdownRef = useRef<HTMLDivElement>(null);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const unreadAlerts = wishlistAlerts.filter((a) => !a.read);

  // Close dropdowns on outside click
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
    <header className="sticky top-0 z-40 bg-[#0a0a0c]/90 backdrop-blur-md border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand & Nav */}
        <div className="flex items-center gap-6">
          {/* Logo CollectorHub -> Home */}
          <button
            onClick={() => setActiveTab('home')}
            className="flex items-center gap-2.5 group text-left cursor-pointer"
            title="CollectorHub Inicio"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <span className="font-extrabold text-black text-sm tracking-wider font-mono">
                CH
              </span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-zinc-100 tracking-tight text-base group-hover:text-amber-400 transition-colors">
                  Collector<span className="text-amber-500">Hub</span>
                </span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-amber-400/90 border border-amber-500/30">
                  MFC
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-mono tracking-tight -mt-0.5">
                Database & C2C Market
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
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  activeTab === 'catalog' || activeTab === 'calendar'
                    ? 'bg-zinc-800 text-amber-400 shadow-inner'
                    : 'text-zinc-300 hover:text-white hover:bg-zinc-900'
                }`}
              >
                <Database className="w-3.5 h-3.5" />
                <span>Databases</span>
                <ChevronDown className="w-3 h-3 text-zinc-400" />
              </button>

              {/* Databases Submenu (MFC Structure) */}
              {showDatabasesDropdown && (
                <div className="absolute left-0 mt-1 w-64 rounded-xl bg-[#121216] border border-zinc-800 shadow-2xl p-1.5 z-50 text-xs divide-y divide-zinc-800/60">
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
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === 'catalog' && databaseSection === 'figures'
                          ? 'bg-zinc-800 text-amber-400 font-semibold'
                          : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="block font-medium">Figuras</span>
                        <span className="text-[10px] text-zinc-500 font-mono truncate block">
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
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === 'catalog' && databaseSection === 'goods'
                          ? 'bg-zinc-800 text-amber-400 font-semibold'
                          : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      <Package className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="block font-medium">Goods</span>
                        <span className="text-[10px] text-zinc-500 font-mono truncate block">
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
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === 'catalog' && databaseSection === 'media'
                          ? 'bg-zinc-800 text-amber-400 font-semibold'
                          : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      <Disc className="w-4 h-4 text-purple-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="block font-medium">Media</span>
                        <span className="text-[10px] text-zinc-500 font-mono truncate block">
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
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                        (activeTab === 'calendar' || (activeTab === 'catalog' && databaseSection === 'calendar'))
                          ? 'bg-zinc-800 text-amber-400 font-semibold'
                          : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      <Calendar className="w-4 h-4 text-sky-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="block font-medium">Calendario de Salidas</span>
                        <span className="text-[10px] text-zinc-500 font-mono truncate block">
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
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === 'catalog' && databaseSection === 'activity'
                          ? 'bg-zinc-800 text-amber-400 font-semibold'
                          : 'text-zinc-300 hover:bg-zinc-900 hover:text-white'
                      }`}
                    >
                      <Activity className="w-4 h-4 text-rose-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="block font-medium">Actividad Reciente</span>
                        <span className="text-[10px] text-zinc-500 font-mono truncate block">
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
                      className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-colors ${
                        activeTab === 'catalog' && databaseSection === 'items'
                          ? 'bg-zinc-800 text-amber-400 font-semibold'
                          : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200'
                      }`}
                    >
                      <Layers className="w-4 h-4 text-zinc-500 flex-shrink-0" />
                      <div className="min-w-0">
                        <span className="block font-medium">Explorador General (Items)</span>
                        <span className="text-[10px] text-zinc-500 font-mono truncate block">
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
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeTab === 'pictures'
                  ? 'bg-zinc-800 text-amber-400 shadow-inner'
                  : 'text-zinc-300 hover:text-white hover:bg-zinc-900'
              }`}
            >
              <Camera className="w-3.5 h-3.5" />
              Pictures
            </button>

            {/* Marketplace link */}
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeTab === 'marketplace'
                  ? 'bg-zinc-800 text-amber-400 shadow-inner'
                  : 'text-zinc-300 hover:text-white hover:bg-zinc-900'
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
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar figura, personaje, franquicia o fabricante..."
              className="w-full pl-9 pr-8 py-1.5 rounded-md bg-[#121216] border border-zinc-800 text-zinc-200 text-xs placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/70 focus:ring-1 focus:ring-amber-500/30 transition-colors"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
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
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121216] border border-amber-500/40 hover:border-amber-400 text-amber-400 hover:text-amber-300 text-xs font-mono font-medium shadow-sm shadow-amber-500/10 transition-all hover:scale-105 cursor-pointer group"
            >
              <Coins className="w-3.5 h-3.5 text-amber-400 group-hover:rotate-12 transition-transform" />
              <span className="font-bold">{user.points.toLocaleString()}</span>
              <span className="text-[10px] text-amber-500/80 font-bold">PTS</span>
            </button>
          )}

          {/* Wishlist Alerts */}
          {user && (
            <div className="relative">
              <button
                onClick={() => setShowAlertsDropdown(!showAlertsDropdown)}
                className="relative p-2 rounded-md bg-[#121216] border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 transition-colors"
                title="Alertas de Wishlist"
              >
                <Bell className="w-4 h-4" />
                {unreadAlerts.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-black text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {unreadAlerts.length}
                  </span>
                )}
              </button>

              {/* Alerts Dropdown */}
              {showAlertsDropdown && (
                <div className="absolute right-0 mt-2 w-80 rounded-lg bg-[#121216] border border-zinc-800 shadow-2xl p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-zinc-800 mb-2">
                    <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                      Alertas de Wishlist ({wishlistAlerts.length})
                    </span>
                    {wishlistAlerts.length > 0 && (
                      <button
                        onClick={clearAllAlerts}
                        className="text-[11px] text-zinc-400 hover:text-zinc-200"
                      >
                        Limpiar
                      </button>
                    )}
                  </div>
                  {wishlistAlerts.length === 0 ? (
                    <p className="text-xs text-zinc-400 py-3 text-center">
                      No hay alertas pendientes en tu lista de deseos.
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {wishlistAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          className={`p-2 rounded border text-xs cursor-pointer transition-colors ${
                            alert.read
                              ? 'bg-zinc-900/40 border-zinc-800 text-zinc-400'
                              : 'bg-zinc-900 border-amber-500/30 text-zinc-200'
                          }`}
                          onClick={() => {
                            markAlertAsRead(alert.id);
                            onOpenFigure(alert.figureId);
                            setShowAlertsDropdown(false);
                          }}
                        >
                          <div className="flex items-start justify-between">
                            <span className="font-semibold text-amber-400 line-clamp-1">
                              ¡En venta!: {alert.figureName}
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400 mt-0.5">
                            Publicado por {alert.sellerName} por ¥{alert.priceJPY.toLocaleString()}
                          </p>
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
                className="flex items-center gap-2 p-1 pl-2 rounded-md bg-[#121216] border border-zinc-800 hover:border-zinc-700 transition-colors"
              >
                <div className="text-right hidden sm:block">
                  <span className="text-xs font-semibold text-zinc-200 block leading-tight">
                    {user.displayName}
                  </span>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    {user.role === 'admin' ? '🛡️ Admin' : 'Coleccionista'}
                  </span>
                </div>
                <img
                  src={user.avatarUrl}
                  alt={user.displayName}
                  className="w-7 h-7 rounded object-cover border border-amber-500/30"
                />
                <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
              </button>

              {showUserDropdown && (
                <div className="absolute right-0 mt-2 w-60 rounded-lg bg-[#121216] border border-zinc-800 shadow-2xl p-2 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-zinc-800 mb-1">
                    <p className="font-semibold text-zinc-100">{user.displayName}</p>
                    <p className="text-zinc-400 text-[11px] truncate">{user.email}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-amber-400 font-mono">
                      <span>Racha: {user.loginStreak} días</span>
                      <span>{user.points} pts</span>
                    </div>
                  </div>

                  {/* 1. Mi Perfil */}
                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setShowUserDropdown(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-left transition-colors ${
                      activeTab === 'profile'
                        ? 'bg-zinc-800 text-amber-400 font-semibold'
                        : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>Mi Perfil & Vitrinas</span>
                  </button>

                  {/* 2. Mi Colección (Owned / Ordered / Wished) */}
                  <button
                    onClick={() => {
                      setActiveTab('inventory');
                      setShowUserDropdown(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-2 rounded text-left transition-colors ${
                      activeTab === 'inventory'
                        ? 'bg-zinc-800 text-amber-400 font-semibold'
                        : 'text-zinc-300 hover:bg-zinc-800 hover:text-white'
                    }`}
                  >
                    <FolderHeart className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Mi Colección (Owned / Ordered / Wished)</span>
                  </button>

                  {/* 3. Editar Perfil */}
                  <button
                    onClick={() => {
                      onOpenEditProfile();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-left text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Editar Perfil & Vitrinas</span>
                  </button>

                  {/* 4. Puntos & Recompensas */}
                  <button
                    onClick={() => {
                      if (onOpenPointsModal) onOpenPointsModal();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded text-left text-zinc-300 hover:bg-zinc-800 hover:text-white transition-colors"
                  >
                    <span className="flex items-center gap-2.5">
                      <Coins className="w-3.5 h-3.5 text-amber-400" />
                      Puntos & Recompensas
                    </span>
                    <span className="text-[10px] font-mono text-amber-400 font-bold px-1.5 py-0.5 rounded bg-amber-500/10 border border-amber-500/20">
                      {user.points.toLocaleString()} PTS
                    </span>
                  </button>

                  {/* 5. Modo Admin */}
                  <button
                    onClick={() => {
                      toggleAdminRole();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded text-left text-zinc-300 hover:bg-zinc-800"
                  >
                    <span className="flex items-center gap-2">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Modo Admin
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${
                        user.role === 'admin'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {user.role === 'admin' ? 'ACTIVO' : 'INACTIVO'}
                    </span>
                  </button>

                  <div className="border-t border-zinc-800 my-1" />

                  {/* 5. Cerrar Sesión */}
                  <button
                    onClick={() => {
                      logout();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded text-left text-red-400 hover:bg-red-500/10 hover:text-red-300"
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
                onClick={() => loginAsDemoUser(true)}
                className="px-2.5 py-1.5 rounded-md text-xs font-mono bg-zinc-800 text-amber-400 hover:bg-zinc-700"
                title="Acceder con cuenta de coleccionista demo"
              >
                Demo Rápido
              </button>
              <button
                onClick={onOpenAuthModal}
                className="px-3 py-1.5 rounded-md text-xs font-semibold bg-amber-500 text-black hover:bg-amber-400 transition-colors shadow-sm shadow-amber-500/20"
              >
                Iniciar Sesión
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile sub-nav */}
      <div className="md:hidden flex items-center justify-around border-t border-zinc-800/60 bg-[#0a0a0c] py-2 px-1">
        <button
          onClick={() => setActiveTab('home')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'home' ? 'text-amber-400 font-semibold' : 'text-zinc-400'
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
            activeTab === 'catalog' || activeTab === 'calendar' ? 'text-amber-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <Database className="w-4 h-4" />
          Databases
        </button>
        <button
          onClick={() => setActiveTab('pictures')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'pictures' ? 'text-amber-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <Camera className="w-4 h-4" />
          Pictures
        </button>
        <button
          onClick={() => setActiveTab('marketplace')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'marketplace' ? 'text-amber-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <ShoppingBag className="w-4 h-4" />
          Mercado
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'profile' || activeTab === 'inventory'
              ? 'text-amber-400 font-semibold'
              : 'text-zinc-400'
          }`}
        >
          <User className="w-4 h-4" />
          Perfil
        </button>
      </div>
    </header>
  );
};
