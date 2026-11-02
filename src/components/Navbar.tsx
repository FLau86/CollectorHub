import React, { useState } from 'react';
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
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';

export type ActiveTab = 'catalog' | 'calendar' | 'marketplace' | 'inventory' | 'profile';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenFigure: (figureId: string) => void;
  onOpenAuthModal: () => void;
  onOpenEditProfile: () => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenFigure,
  onOpenAuthModal,
  onOpenEditProfile,
  searchQuery,
  setSearchQuery,
}) => {
  const { user, logout, toggleAdminRole, loginAsDemoUser } = useAuth();
  const { wishlistAlerts, markAlertAsRead, clearAllAlerts } = useCollection();

  const [showAlertsDropdown, setShowAlertsDropdown] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const unreadAlerts = wishlistAlerts.filter((a) => !a.read);

  return (
    <header className="sticky top-0 z-40 bg-[#0a0a0c]/90 backdrop-blur-md border-b border-zinc-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setActiveTab('catalog')}
            className="flex items-center gap-2.5 group text-left"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <span className="font-extrabold text-black text-sm tracking-wider font-mono">CH</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-zinc-100 tracking-tight text-base group-hover:text-amber-400 transition-colors">
                  Collector<span className="text-amber-500">Hub</span>
                </span>
                <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-800 text-amber-400/90 border border-amber-500/30">
                  DB
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-mono tracking-tight -mt-0.5">
                Archive & C2C Market
              </p>
            </div>
          </button>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeTab === 'catalog'
                  ? 'bg-zinc-800 text-amber-400 shadow-inner'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <Grid className="w-3.5 h-3.5" />
              Catálogo
            </button>
            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeTab === 'calendar'
                  ? 'bg-zinc-800 text-amber-400 shadow-inner'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Lanzamientos
            </button>
            <button
              onClick={() => setActiveTab('marketplace')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeTab === 'marketplace'
                  ? 'bg-zinc-800 text-amber-400 shadow-inner'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              Marketplace
            </button>
            <button
              onClick={() => setActiveTab('inventory')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeTab === 'inventory'
                  ? 'bg-zinc-800 text-amber-400 shadow-inner'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900'
              }`}
            >
              <FolderHeart className="w-3.5 h-3.5" />
              Mi Colección
            </button>
          </nav>
        </div>

        {/* Search Bar in real time */}
        <div className="flex-1 max-w-md relative hidden sm:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por personaje, franquicia o fabricante..."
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

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {/* Points Counter (RF-38, RF-39) */}
          {user && (
            <div
              title={`Saldo disponible: ${user.points} puntos. Gana puntos por racha de login diaria, publicar reseñas y fotos.`}
              className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#121216] border border-amber-500/30 text-amber-400 text-xs font-mono font-medium shadow-sm shadow-amber-500/10 cursor-default"
            >
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              <span>{user.points.toLocaleString()}</span>
              <span className="text-[10px] text-amber-500/80">PTS</span>
            </div>
          )}

          {/* Wishlist Alerts (RF-30) */}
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

          {/* User profile / session */}
          {user ? (
            <div className="relative">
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
                <div className="absolute right-0 mt-2 w-56 rounded-lg bg-[#121216] border border-zinc-800 shadow-2xl p-2 z-50 text-xs">
                  <div className="px-3 py-2 border-b border-zinc-800 mb-1">
                    <p className="font-semibold text-zinc-100">{user.displayName}</p>
                    <p className="text-zinc-400 text-[11px] truncate">{user.email}</p>
                    <div className="mt-2 flex items-center justify-between text-[11px] text-amber-400 font-mono">
                      <span>Racha diaria: {user.loginStreak} días</span>
                      <span>{user.points} pts</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setActiveTab('profile');
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    Ver Perfil & Expositores
                  </button>

                  <button
                    onClick={() => {
                      onOpenEditProfile();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded text-zinc-300 hover:bg-zinc-800 hover:text-white"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    Editar Perfil (Desbloquear Vitrinas)
                  </button>

                  <button
                    onClick={() => {
                      toggleAdminRole();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 rounded text-zinc-300 hover:bg-zinc-800"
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

                  <div className="border-t border-zinc-800 my-1"></div>

                  <button
                    onClick={() => {
                      logout();
                      setShowUserDropdown(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 rounded text-red-400 hover:bg-red-500/10 hover:text-red-300"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Cerrar Sesión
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
          onClick={() => setActiveTab('catalog')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'catalog' ? 'text-amber-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <Grid className="w-4 h-4" />
          Catálogo
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'calendar' ? 'text-amber-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Calendario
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
          onClick={() => setActiveTab('inventory')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'inventory' ? 'text-amber-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <FolderHeart className="w-4 h-4" />
          Inventario
        </button>
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 text-[11px] ${
            activeTab === 'profile' ? 'text-amber-400 font-semibold' : 'text-zinc-400'
          }`}
        >
          <User className="w-4 h-4" />
          Perfil
        </button>
      </div>
    </header>
  );
};
