import React, { useState, useMemo } from 'react';
import {
  Coins,
  Settings,
  Sparkles,
  CheckCircle2,
  Clock,
  Heart,
  Camera,
  Plus,
  ShieldCheck,
  Calendar,
  Layers,
  Search,
  Lock,
  Unlock,
  Award,
  ChevronRight,
  TrendingUp,
  PieChart,
  Eye,
  Maximize2,
  HelpCircle,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import { CollectionStatus, Figure, UserProfile } from '../types';
import { DEMO_COMMUNITY_USERS } from '../data/seedFigures';

interface ProfileViewProps {
  onOpenEditProfile: () => void;
  onOpenFigure: (figureId: string) => void;
  onOpenLightbox?: (url: string, title?: string, subtitle?: string) => void;
  onOpenPointsModal?: () => void;
  initialTab?: 'owned' | 'ordered' | 'wished';
  viewedUserId?: string | null;
  onBackToOwnProfile?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  onOpenEditProfile,
  onOpenFigure,
  onOpenLightbox,
  onOpenPointsModal,
  initialTab = 'owned',
  viewedUserId = null,
  onBackToOwnProfile,
}) => {
  const { user, updateProfileData, unlockShowcaseWithPoints } = useAuth();
  const {
    figures,
    collectionItems,
    userPhotos,
    collectionStats,
  } = useCollection();

  const [activeTab, setActiveTab] = useState<'owned' | 'ordered' | 'wished'>(initialTab);
  const [collectionFilter, setCollectionFilter] = useState<string>('');

  if (!user) {
    return (
      <div className="py-20 text-center rounded-xl bg-[#121216]/90 backdrop-blur-md border border-zinc-800 max-w-xl mx-auto my-12 p-8">
        <p className="text-zinc-400 text-sm">Inicia sesión para visualizar tu perfil de coleccionista.</p>
      </div>
    );
  }

  const isViewingOther = Boolean(viewedUserId && viewedUserId !== user?.uid);
  const activeUser: UserProfile = isViewingOther
    ? (DEMO_COMMUNITY_USERS[viewedUserId!] || {
        uid: viewedUserId!,
        email: 'collector@collectorhub.jp',
        displayName: 'Coleccionista Comunitario',
        avatarUrl: '/images/profilefoto2.jpeg',
        coverUrl: '/images/community2.jpeg',
        bio: 'Miembro activo de la comunidad CollectorHub.',
        role: 'user',
        points: 420,
        loginStreak: 1,
        lastLoginDate: '2024-11-01',
        isPublic: false,
        customLists: [],
        showcases: [],
        createdAt: '2024',
      })
    : user;

  // Si se visita el perfil de otro usuario y es privado, activar vista restringida (RF-3)
  if (isViewingOther && !activeUser.isPublic) {
    return (
      <div
        className="min-h-screen w-full bg-cover bg-center bg-fixed relative"
        style={{
          backgroundImage: `url("${activeUser.coverUrl || '/images/community2.jpeg'}")`,
        }}
      >
        <div className="absolute inset-0 bg-black/85 backdrop-blur-[3px] pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-4 py-8 space-y-6">
          {/* Back button */}
          <div className="flex items-center justify-between">
            <button
              onClick={onBackToOwnProfile}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#121216]/95 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 text-xs font-mono transition-colors shadow-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-amber-400" />
              <span>Volver a mi perfil</span>
            </button>
          </div>

          {/* Profile Header */}
          <div className="bg-[#121216]/95 backdrop-blur-md border border-zinc-800 rounded-2xl p-6 shadow-2xl flex items-center gap-5">
            <div className="relative">
              <img
                src={activeUser.avatarUrl}
                alt={activeUser.displayName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border-2 border-zinc-700 shadow-2xl bg-zinc-900 flex-shrink-0"
              />
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-zinc-800 text-zinc-400 flex items-center justify-center font-bold text-[10px] shadow-md border-2 border-[#121216]">
                <Lock className="w-3 h-3" />
              </div>
            </div>

            <div className="space-y-1 flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-zinc-100 tracking-tight">
                  {activeUser.displayName}
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-amber-500" />
                  Perfil Privado
                </span>
              </div>
              <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
                {activeUser.bio}
              </p>
              <div className="text-[11px] text-zinc-500 font-mono pt-1">
                Miembro desde {activeUser.createdAt || '2023'}
              </div>
            </div>
          </div>

          {/* Padlock Info Container (RF-3) */}
          <div className="py-16 px-6 rounded-2xl bg-[#121216]/95 backdrop-blur-md border border-zinc-800/80 text-center space-y-4 max-w-xl mx-auto shadow-2xl">
            <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
              <Lock className="w-8 h-8" />
            </div>
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-zinc-100">
                Este perfil es privado
              </h2>
              <p className="text-xs text-zinc-400 max-w-md mx-auto leading-relaxed">
                El coleccionista ha configurado su catálogo y vitrinas como privados. Sólo la información básica de su cuenta se encuentra visible para la comunidad.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Filtrado de figuras para la colección unificada
  const currentTabItems = collectionItems.filter((ci) => ci.status === activeTab);

  const displayedFigures = currentTabItems
    .map((item) => {
      const fig = figures.find((f) => f.id === item.figureId);
      return { item, fig };
    })
    .filter(({ fig }) => {
      if (!fig) return false;
      if (collectionFilter.trim()) {
        const q = collectionFilter.toLowerCase();
        return (
          fig.name.toLowerCase().includes(q) ||
          fig.character.toLowerCase().includes(q) ||
          fig.franchise.toLowerCase().includes(q) ||
          fig.manufacturer.toLowerCase().includes(q) ||
          fig.category.toLowerCase().includes(q)
        );
      }
      return true;
    });

  // Fotografías subidas por el usuario activo
  const myPhotos = userPhotos.filter((p) => p.userId === activeUser.uid);

  // MÓDULO 1: "Griales / Figuras Maestras"
  const userShowcases = activeUser.showcases || [];
  const mainShowcase =
    userShowcases.find((s) => s.type === 'featured_figures' || s.type === 'grails_showcase') ||
    userShowcases[0];

  const grailSlots = Array.from({ length: 4 }).map((_, slotIdx) => {
    const assigned = mainShowcase?.slots.find((s) => s.slotIndex === slotIdx);
    const figure =
      assigned && assigned.itemType === 'figure'
        ? figures.find((f) => f.id === assigned.itemId)
        : null;
    return { slotIdx, assigned, figure };
  });

  // MÓDULO 2: "Galería de Fotografía Real"
  const photoShowcase = userShowcases.find((s) => s.type === 'real_photos');

  // MÓDULO 3: "Lanzamientos del Año / Favoritos"
  const yearShowcase =
    userShowcases.find((s) => s.type === 'year_top' || s.type === 'favorites_grid') ||
    userShowcases[3];

  const yearSlots = Array.from({ length: 4 }).map((_, slotIdx) => {
    const assigned = yearShowcase?.slots.find((s) => s.slotIndex === slotIdx);
    const figure =
      assigned && assigned.itemType === 'figure'
        ? figures.find((f) => f.id === assigned.itemId)
        : null;
    return { slotIdx, assigned, figure };
  });

  // Desglose visual por tipo de artículo en la colección (Owned + Ordered)
  const categoryBreakdown = useMemo(() => {
    const ownedFiguresList = collectionItems
      .filter((ci) => ci.status === 'owned' || ci.status === 'ordered')
      .map((ci) => figures.find((f) => f.id === ci.figureId))
      .filter((f): f is Figure => Boolean(f));

    const total = ownedFiguresList.length || 1;
    const scales = ownedFiguresList.filter((f) => f.category === 'Scale').length;
    const nendos = ownedFiguresList.filter((f) => f.category === 'Nendoroid').length;
    const figmas = ownedFiguresList.filter((f) => f.category === 'Figma').length;
    const prizes = ownedFiguresList.filter((f) => f.category === 'Prize').length;
    const goods = ownedFiguresList.filter((f) => f.category === 'Goods').length;
    const cds = ownedFiguresList.filter((f) => f.category === 'CD').length;

    return {
      total: ownedFiguresList.length,
      scales: { count: scales, pct: Math.round((scales / total) * 100) },
      nendos: { count: nendos, pct: Math.round((nendos / total) * 100) },
      figmas: { count: figmas, pct: Math.round((figmas / total) * 100) },
      prizes: { count: prizes, pct: Math.round((prizes / total) * 100) },
      goods: { count: goods, pct: Math.round((goods / total) * 100) },
      cds: { count: cds, pct: Math.round((cds / total) * 100) },
    };
  }, [collectionItems, figures]);

  return (
    <div
      className="min-h-screen w-full bg-cover bg-center bg-fixed relative"
      style={{
        backgroundImage: `url("${activeUser.coverUrl || '/images/community2.jpeg'}")`,
      }}
    >
      {/* Dark tint overlay para legibilidad sobria */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-[2px] pointer-events-none" />

      {/* Contenedor centralizado (Estética Steam / MFC) */}
      <div className="relative max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Navegación de retorno al ver perfil de tercero */}
        {isViewingOther && (
          <div className="flex items-center justify-between pb-1">
            <button
              onClick={onBackToOwnProfile}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#121216]/95 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-800 text-xs font-mono transition-colors shadow-lg cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-amber-400" />
              <span>Volver a Mi Perfil</span>
            </button>
            <span className="text-[11px] font-mono text-zinc-400 bg-[#121216]/95 px-3 py-1.5 rounded-xl border border-zinc-800">
              Perfil Comunitario de <strong className="text-amber-400">{activeUser.displayName}</strong>
            </span>
          </div>
        )}

        {/* Notificación de demostración de perfil privado activo */}
        {!isViewingOther && !user.isPublic && (
          <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-between gap-3 text-xs shadow-lg backdrop-blur-md">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-amber-400 flex-shrink-0" />
              <span className="text-zinc-200">
                Tu perfil está en modo <strong>Privado</strong>. Los demás coleccionistas solo verán tu avatar, nombre y el candado informativo.
              </span>
            </div>
            <button
              onClick={() => updateProfileData({ isPublic: true })}
              className="px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] flex-shrink-0 transition-colors cursor-pointer"
            >
              Hacer Público
            </button>
          </div>
        )}

        {/* ================= 1. CABECERA Y DATOS DEL COLECCIONISTA ================= */}
        <div className="bg-[#121216]/95 backdrop-blur-md border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start sm:items-center gap-4">
            <div className="relative">
              <img
                src={activeUser.avatarUrl}
                alt={activeUser.displayName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border-2 border-amber-500/80 shadow-2xl bg-zinc-900 flex-shrink-0"
              />
              <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-500 text-black flex items-center justify-center font-bold text-[10px] shadow-md border-2 border-[#121216]">
                ★
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-zinc-100 tracking-tight">
                  {activeUser.displayName}
                </h1>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  Coleccionista Verificado
                </span>
                {!activeUser.isPublic && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-zinc-800 text-zinc-400 border border-zinc-700 flex items-center gap-1">
                    <Lock className="w-3 h-3 text-amber-500" />
                    Privado
                  </span>
                )}
              </div>

              <p className="text-xs text-zinc-300 max-w-xl leading-relaxed line-clamp-2">
                {activeUser.bio || 'Coleccionista activo en la base de datos enciclopédica de CollectorHub.'}
              </p>

              <div className="flex items-center gap-4 text-[11px] text-zinc-400 font-mono pt-1 flex-wrap">
                <span className="flex items-center gap-1 text-zinc-400">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  Miembro desde {activeUser.createdAt || '2023'}
                </span>
                <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  100% Reputación Positiva
                </span>
                <span className="flex items-center gap-1 text-orange-400 font-semibold">
                  🔥 Racha {activeUser.loginStreak || 1} días
                </span>
              </div>
            </div>
          </div>

          {/* Saldo de Puntos interactivo y botones */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2.5 pt-3 sm:pt-0 border-t sm:border-t-0 border-zinc-800/80">
            {!isViewingOther ? (
              <>
                <button
                  onClick={onOpenPointsModal}
                  className="px-4 py-2 rounded-xl bg-zinc-900/90 border border-amber-500/40 hover:border-amber-400 text-left sm:text-right shadow-lg shadow-amber-500/10 cursor-pointer group transition-all"
                  title="Haz clic para ver recompensas y canjear vitrinas"
                >
                  <span className="text-[10px] font-mono uppercase text-zinc-400 block group-hover:text-amber-400">
                    Puntos Disponibles
                  </span>
                  <div className="flex items-center gap-1.5 text-amber-400 font-mono font-extrabold text-lg">
                    <Coins className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
                    <span>{user.points.toLocaleString()}</span>
                    <span className="text-[11px] text-amber-500/90 font-bold">PTS</span>
                  </div>
                </button>

                <div className="flex items-center gap-2 flex-wrap sm:justify-end">
                  {/* Demo Switcher de Privacidad (RF-5) */}
                  <button
                    type="button"
                    onClick={() => updateProfileData({ isPublic: !user.isPublic })}
                    className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer shadow-md ${
                      user.isPublic
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                        : 'bg-amber-500/15 border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                    }`}
                    title="Alternar privacidad del perfil para demostración (RF-5)"
                  >
                    {user.isPublic ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                    <span>{user.isPublic ? 'Público (Demo)' : 'Privado (Demo)'}</span>
                  </button>

                  <button
                    onClick={onOpenEditProfile}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs transition-all shadow-lg shadow-amber-500/20 flex-shrink-0 cursor-pointer"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Personalizar</span>
                  </button>
                </div>
              </>
            ) : (
              <div className="text-right bg-zinc-900/60 p-3 rounded-xl border border-zinc-800">
                <span className="text-[10px] font-mono uppercase text-zinc-400 block">
                  Reputación Comunitaria
                </span>
                <span className="font-mono text-emerald-400 font-bold text-sm block">
                  100% Positiva ✓
                </span>
                <span className="text-[10px] font-mono text-amber-400 block mt-0.5">
                  {activeUser.points.toLocaleString()} PTS
                </span>
              </div>
            )}
          </div>
        </div>

        {/* ================= 2. TARJETA DE ESTADÍSTICAS DEL COLECCIONISTA ================= */}
        <div className="bg-[#121216]/95 backdrop-blur-md border border-zinc-800 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-amber-500" />
              <h2 className="text-sm font-bold text-zinc-100 uppercase tracking-tight">
                Estadísticas de la Colección
              </h2>
            </div>
            <span className="text-xs font-mono text-zinc-400">
              Valor estimado: <strong className="text-amber-400">¥{collectionStats.totalValueJPY.toLocaleString()} JPY</strong> (~${collectionStats.totalValueUSD.toLocaleString()} USD)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800/80">
              <span className="text-[10px] font-mono text-zinc-400 uppercase block">Total Coleccionado</span>
              <span className="text-xl font-mono font-black text-zinc-100 block mt-0.5">
                {collectionStats.totalOwned + collectionStats.totalOrdered} piezas
              </span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-emerald-500/30">
              <span className="text-[10px] font-mono text-emerald-400 uppercase block">En Propiedad (Owned)</span>
              <span className="text-xl font-mono font-black text-emerald-400 block mt-0.5">
                {collectionStats.totalOwned} piezas
              </span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-sky-500/30">
              <span className="text-[10px] font-mono text-sky-400 uppercase block">En Camino (Ordered)</span>
              <span className="text-xl font-mono font-black text-sky-400 block mt-0.5">
                {collectionStats.totalOrdered} piezas
              </span>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-amber-500/30">
              <span className="text-[10px] font-mono text-amber-400 uppercase block">Deseadas (Wished)</span>
              <span className="text-xl font-mono font-black text-amber-400 block mt-0.5">
                {collectionStats.totalWished} piezas
              </span>
            </div>
          </div>

          {/* Barra de progreso y desglose visual por tipo de categoría */}
          <div className="space-y-2 pt-1">
            <span className="text-[11px] font-mono text-zinc-400 block">
              Desglose Visual por Categoría de Artículos
            </span>

            {/* Segmented multi-color progress bar */}
            <div className="h-2.5 w-full rounded-full bg-zinc-900 overflow-hidden flex">
              <div
                style={{ width: `${categoryBreakdown.scales.pct}%` }}
                className="bg-amber-500 h-full transition-all"
                title={`Scale Figures: ${categoryBreakdown.scales.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.nendos.pct}%` }}
                className="bg-emerald-400 h-full transition-all"
                title={`Nendoroids: ${categoryBreakdown.nendos.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.figmas.pct}%` }}
                className="bg-sky-400 h-full transition-all"
                title={`Figmas / Action: ${categoryBreakdown.figmas.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.prizes.pct}%` }}
                className="bg-purple-400 h-full transition-all"
                title={`Prizes: ${categoryBreakdown.prizes.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.goods.pct}%` }}
                className="bg-rose-400 h-full transition-all"
                title={`Goods: ${categoryBreakdown.goods.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.cds.pct}%` }}
                className="bg-indigo-400 h-full transition-all"
                title={`Media / CDs: ${categoryBreakdown.cds.count}`}
              />
            </div>

            {/* Pills descriptivos */}
            <div className="flex items-center gap-3 flex-wrap text-[11px] font-mono pt-1 text-zinc-300">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Scales: {categoryBreakdown.scales.count} ({categoryBreakdown.scales.pct}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                Nendoroids: {categoryBreakdown.nendos.count}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400" />
                Figmas: {categoryBreakdown.figmas.count}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                Prizes: {categoryBreakdown.prizes.count}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                Goods: {categoryBreakdown.goods.count}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-400" />
                CD/Media: {categoryBreakdown.cds.count}
              </span>
            </div>
          </div>
        </div>

        {/* ================= 3. MÓDULOS DE VITRINAS INDEPENDIENTES (ESTILO STEAM) ================= */}

        {/* --- MÓDULO 1: Griales / Figuras Maestras (Showcase Principal) --- */}
        <div className="bg-[#121216]/95 backdrop-blur-md border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-amber-500" />
              <div>
                <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-tight">
                  Módulo 1: Griales / Figuras Maestras
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Pedestal de honor para las 4 piezas más preciadas de la vitrina
                </p>
              </div>
            </div>

            <button
              onClick={onOpenEditProfile}
              className="text-xs font-mono text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
            >
              <span>Personalizar vitrina</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 4 Ranuras cuadradas destacadas con pedestal y gradiente */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            {grailSlots.map(({ slotIdx, assigned, figure }) => {
              const customSlotTitle = assigned?.customTitle;

              if (figure) {
                return (
                  <div
                    key={slotIdx}
                    onClick={() => onOpenFigure(figure.id)}
                    className="group relative aspect-square rounded-xl overflow-hidden bg-gradient-to-b from-zinc-900 to-[#14141a] border-2 border-amber-500/40 hover:border-amber-400 transition-all cursor-pointer shadow-lg flex flex-col justify-end"
                  >
                    <img
                      src={figure.image}
                      alt={figure.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />

                    {/* Pedestal label con detalles técnicos */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-2.5 text-center border-t border-amber-500/20">
                      {customSlotTitle && (
                        <span className="text-[9px] font-mono uppercase text-amber-400 font-bold tracking-wider block truncate">
                          ★ {customSlotTitle}
                        </span>
                      )}
                      <p className="text-xs font-bold text-zinc-100 truncate group-hover:text-amber-400">
                        {figure.character}
                      </p>
                      <p className="text-[9px] font-mono text-zinc-400 truncate">
                        {figure.scale} • ¥{figure.priceJPY.toLocaleString()}
                      </p>
                    </div>

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between text-left">
                      <div>
                        <span className="text-[9px] uppercase font-mono px-1 rounded bg-zinc-800 text-amber-400 border border-amber-500/30">
                          {figure.scale}
                        </span>
                        <p className="text-xs font-bold text-zinc-100 line-clamp-2 mt-1 leading-snug">
                          {figure.name}
                        </p>
                        <p className="text-[10px] text-zinc-400 mt-0.5 truncate font-mono">
                          {figure.manufacturer}
                        </p>
                      </div>
                      <span className="text-xs font-mono font-bold text-amber-400">
                        ¥{figure.priceJPY.toLocaleString()} JPY
                      </span>
                    </div>
                  </div>
                );
              }

              if (assigned?.itemType === 'custom' && assigned.customImage) {
                return (
                  <div
                    key={slotIdx}
                    onClick={onOpenEditProfile}
                    className="group relative aspect-square rounded-xl overflow-hidden bg-gradient-to-b from-zinc-900 to-[#14141a] border-2 border-amber-500/40 hover:border-amber-400 transition-all cursor-pointer shadow-lg flex flex-col justify-end"
                  >
                    <img
                      src={assigned.customImage}
                      alt={assigned.customTitle || 'Exhibición Personal'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />

                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/80 to-transparent p-2.5 text-center border-t border-amber-500/20">
                      <p className="text-xs font-bold text-amber-400 truncate">
                        {assigned.customTitle || 'Coleccionable'}
                      </p>
                      <p className="text-[9px] font-mono text-zinc-400 truncate">
                        {assigned.customSubtitle || 'Foto Personal'}
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={slotIdx}
                  onClick={onOpenEditProfile}
                  className="group aspect-square rounded-xl border-2 border-dashed border-amber-500/30 hover:border-amber-400 bg-zinc-950/60 p-3 flex flex-col items-center justify-center cursor-pointer transition-all text-center shadow-inner"
                >
                  <Plus className="w-6 h-6 text-zinc-600 group-hover:text-amber-400 transition-colors mb-1" />
                  <span className="text-[11px] text-zinc-400 font-mono group-hover:text-zinc-200">
                    Ranura {slotIdx + 1}
                  </span>
                  <span className="text-[9px] text-amber-400/80 mt-0.5 font-mono">
                    + Asignar Grial
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* --- MÓDULO 2: Galería de Fotografía Real --- */}
        <div className="bg-[#121216]/95 backdrop-blur-md border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2.5">
              <Camera className="w-4 h-4 text-emerald-400" />
              <div>
                <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-tight">
                  Módulo 2: Galería de Fotografía Real
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Tomas reales de vitrinas, estanterías e iluminación subidas por el usuario
                </p>
              </div>
            </div>

            <span className="text-xs font-mono px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
              {myPhotos.length} fotos compartidas
            </span>
          </div>

          {myPhotos.length === 0 ? (
            <div className="py-10 text-center rounded-xl bg-zinc-950/40 border border-zinc-800/80 p-4 space-y-2">
              <Camera className="w-8 h-8 text-zinc-600 mx-auto" />
              <p className="text-xs font-medium text-zinc-300">
                Aún no has compartido fotografías de tus vitrinas.
              </p>
              <p className="text-[11px] text-zinc-500">
                Sube fotos en la sección de Pictures o desde la ficha de cualquier figura para exhibirlas aquí y ganar +100 PTS.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {myPhotos.slice(0, 8).map((photo) => (
                <div
                  key={photo.id}
                  onClick={() => {
                    if (onOpenLightbox) {
                      onOpenLightbox(photo.photoUrl, photo.figureName, photo.caption);
                    } else if (photo.figureId && photo.figureId !== 'free-photo') {
                      onOpenFigure(photo.figureId);
                    }
                  }}
                  className="group relative aspect-square rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 hover:border-emerald-500/80 cursor-pointer transition-all shadow-md"
                >
                  <img
                    src={photo.photoUrl}
                    alt={photo.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-black/85 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-end text-left text-[10px] text-zinc-200">
                    <p className="font-bold text-zinc-100 truncate">{photo.figureName}</p>
                    <p className="line-clamp-2 text-zinc-400 text-[9px] mt-0.5">{photo.caption}</p>
                    <span className="text-emerald-400 font-mono mt-1 text-[9px] flex items-center gap-1">
                      ❤️ {photo.likes} me gusta
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* --- MÓDULO 3: Lanzamientos del Año / Favoritos --- */}
        <div className="bg-[#121216]/95 backdrop-blur-md border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-sky-400" />
              <div>
                <h3 className="text-sm font-bold text-zinc-100 uppercase tracking-tight flex items-center gap-2">
                  <span>Módulo 3: Lanzamientos del Año / Favoritos</span>
                  {yearShowcase?.unlocked ? (
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                      DESBLOQUEADO
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                      {yearShowcase?.pointCost || 650} PTS
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Ranuras horizontales para figuras destacadas de la temporada
                </p>
              </div>
            </div>

            {yearShowcase?.unlocked && (
              <button
                onClick={onOpenEditProfile}
                className="text-xs font-mono text-sky-400 hover:text-sky-300 font-semibold flex items-center gap-1"
              >
                <span>Configurar ranuras</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Estado desbloqueado vs bloqueado */}
          {yearShowcase?.unlocked ? (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {yearSlots.map(({ slotIdx, assigned, figure }) => {
                if (figure) {
                  return (
                    <div
                      key={slotIdx}
                      onClick={() => onOpenFigure(figure.id)}
                      className="group p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 hover:border-sky-400/80 transition-all cursor-pointer flex items-center gap-3"
                    >
                      <img
                        src={figure.image}
                        alt={figure.name}
                        className="w-12 h-12 rounded-lg object-cover border border-zinc-700 flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] font-mono text-sky-400 font-bold block truncate">
                          {figure.releaseDate}
                        </span>
                        <p className="text-xs font-bold text-zinc-100 truncate group-hover:text-sky-400">
                          {figure.character}
                        </p>
                        <p className="text-[10px] text-zinc-400 truncate">
                          ¥{figure.priceJPY.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                }

                return (
                  <div
                    key={slotIdx}
                    onClick={onOpenEditProfile}
                    className="p-3 rounded-xl border border-dashed border-zinc-800 hover:border-sky-400/60 bg-zinc-950/40 flex items-center justify-center text-center cursor-pointer transition-all"
                  >
                    <span className="text-xs font-mono text-zinc-500 hover:text-sky-400">
                      + Ranura {slotIdx + 1}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-zinc-950/60 border border-zinc-800 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-zinc-900 border border-zinc-700 flex items-center justify-center mx-auto text-amber-400">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-zinc-200">
                  Expositor Bloqueado ({yearShowcase?.pointCost || 650} PTS)
                </h4>
                <p className="text-[11px] text-zinc-400 max-w-sm mx-auto mt-0.5">
                  Desbloquea este módulo para exhibir tus 4 figuras favoritas de la temporada directamente en tu perfil.
                </p>
              </div>

              <button
                onClick={() => {
                  if (yearShowcase) {
                    unlockShowcaseWithPoints(yearShowcase.id);
                  }
                }}
                disabled={user.points < (yearShowcase?.pointCost || 650)}
                className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs disabled:opacity-40 transition-all shadow-md shadow-amber-500/20 cursor-pointer inline-flex items-center gap-1.5"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Desbloquear Expositor ({yearShowcase?.pointCost || 650} PTS)</span>
              </button>
            </div>
          )}
        </div>

        {/* ================= 4. BLOQUE DE COLECCIÓN UNIFICADA ================= */}
        <div className="bg-[#121216]/95 backdrop-blur-md border border-zinc-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800 pb-3">
            {/* Pestañas Nativas de Colección */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-900 border border-zinc-800 text-xs">
              <button
                onClick={() => setActiveTab('owned')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'owned'
                    ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>En Propiedad ({collectionStats.totalOwned})</span>
              </button>

              <button
                onClick={() => setActiveTab('ordered')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'ordered'
                    ? 'bg-sky-500 text-black shadow-md shadow-sky-500/20'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>En Camino ({collectionStats.totalOrdered})</span>
              </button>

              <button
                onClick={() => setActiveTab('wished')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 ${
                  activeTab === 'wished'
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                    : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span>Deseadas ({collectionStats.totalWished})</span>
              </button>
            </div>

            {/* Buscador local de ítems de la colección */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
              <input
                type="text"
                placeholder="Buscar en mi colección..."
                value={collectionFilter}
                onChange={(e) => setCollectionFilter(e.target.value)}
                className="w-full sm:w-56 pl-8 pr-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700/80 text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Cuadrícula Densa MFC */}
          {displayedFigures.length === 0 ? (
            <div className="py-14 text-center text-zinc-500 text-xs space-y-1">
              <Layers className="w-7 h-7 text-zinc-600 mx-auto mb-1" />
              <p>No se encontraron artículos en esta sección de tu colección.</p>
              <p className="text-[11px] text-zinc-600">Explora la base de datos para añadir nuevas figuras.</p>
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2.5">
              {displayedFigures.map(({ item, fig }) => {
                if (!fig) return null;

                return (
                  <div
                    key={item.id}
                    onClick={() => onOpenFigure(fig.id)}
                    className="group relative aspect-square rounded-lg overflow-hidden bg-zinc-900 border border-zinc-800 hover:border-amber-500/80 cursor-pointer transition-all shadow select-none"
                  >
                    <img
                      src={fig.image}
                      alt={fig.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />

                    {/* Dark hover overlay with key info */}
                    <div className="absolute inset-0 bg-black/90 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 flex flex-col justify-between text-left z-20">
                      <div>
                        <span className="text-[9px] font-mono text-amber-400 uppercase leading-none block">
                          {fig.scale}
                        </span>
                        <p className="text-[10px] font-bold text-zinc-100 line-clamp-2 mt-0.5 leading-tight">
                          {fig.character}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-amber-400 block truncate">
                        ¥{fig.priceJPY.toLocaleString()}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
