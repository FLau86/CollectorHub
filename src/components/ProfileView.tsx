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
import { useAuth, DEFAULT_GENERIC_AVATAR } from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import { CollectionStatus, Figure, UserProfile, NavHistoryEntry } from '../types';
import { DEMO_COMMUNITY_USERS } from '../data/seedFigures';

function getProfileBackLabel(previousEntry?: NavHistoryEntry | null): string {
  if (!previousEntry) return 'Volver al Inicio';
  switch (previousEntry.view) {
    case 'home':
      return 'Volver al Inicio';
    case 'databases-hub':
      return 'Volver a Databases';
    case 'catalog':
      return 'Volver al Catálogo';
    case 'calendar':
      return 'Volver al Calendario';
    case 'marketplace':
      return 'Volver al Marketplace';
    case 'pictures':
      return 'Volver a Pictures';
    case 'admin':
      return 'Volver al Panel Admin';
    case 'figure-detail': {
      const shortName =
        previousEntry.label.length > 26
          ? previousEntry.label.slice(0, 25).trimEnd() + '…'
          : previousEntry.label;
      return `Volver a ${shortName}`;
    }
    default:
      return 'Volver';
  }
}

interface ProfileViewProps {
  onOpenEditProfile: () => void;
  onOpenFigure: (figureId: string) => void;
  onOpenLightbox?: (url: string, title?: string, subtitle?: string) => void;
  onOpenPointsModal?: () => void;
  initialTab?: 'owned' | 'ordered' | 'wished';
  viewedUserId?: string | null;
  previousEntry?: NavHistoryEntry | null;
  onBackToOwnProfile?: () => void;
  onBackToHome?: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  onOpenEditProfile,
  onOpenFigure,
  onOpenLightbox,
  onOpenPointsModal,
  initialTab = 'owned',
  viewedUserId = null,
  previousEntry = null,
  onBackToOwnProfile,
  onBackToHome,
}) => {
  const { user, updateProfileData, unlockShowcaseWithPoints } = useAuth();
  const {
    figures,
    collectionItems,
    userPhotos,
  } = useCollection();

  const handleBackNavigation = onBackToHome || onBackToOwnProfile;
  const backButtonLabel = getProfileBackLabel(previousEntry);

  const [activeTab, setActiveTab] = useState<'owned' | 'ordered' | 'wished'>(initialTab);
  const [collectionFilter, setCollectionFilter] = useState<string>('');

  const isViewingOther = Boolean(viewedUserId && viewedUserId !== user?.uid);
  const activeUser: UserProfile | null = isViewingOther
    ? DEMO_COMMUNITY_USERS[viewedUserId!] || {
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
      }
    : user;

  const targetUid = activeUser?.uid || '';

  const userItems = useMemo(
    () => (targetUid ? collectionItems.filter((ci) => ci.userId === targetUid) : []),
    [collectionItems, targetUid]
  );

  const userStats = useMemo(() => {
    const owned = userItems.filter((i) => i.status === 'owned');
    const ordered = userItems.filter((i) => i.status === 'ordered');
    const wished = userItems.filter((i) => i.status === 'wished');
    const totalJPY = owned.reduce((acc, curr) => {
      if (curr.purchasePriceJPY) return acc + curr.purchasePriceJPY;
      const f = figures.find((fig) => fig.id === curr.figureId);
      return acc + (f?.priceJPY || 0);
    }, 0);
    const totalUSD = Math.round(totalJPY / 150);
    return {
      totalOwned: owned.length,
      totalOrdered: ordered.length,
      totalWished: wished.length,
      totalValueJPY: totalJPY,
      totalValueUSD: totalUSD,
    };
  }, [userItems, figures]);

  // Desglose visual por tipo de artículo en la colección (Owned + Ordered)
  const categoryBreakdown = useMemo(() => {
    const ownedFiguresList = userItems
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
  }, [userItems, figures]);

  // Null-safety guard AFTER all React hooks have run unconditionally
  if (!activeUser) {
    return null;
  }

  // Si se visita el perfil de otro usuario y es privado, activar vista restringida
  if (isViewingOther && !activeUser.isPublic) {
    return (
      <div className="min-h-screen w-full bg-[#FAF6F0] py-8">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          {/* Back button */}
          <div className="flex items-center justify-between">
            <button
              onClick={handleBackNavigation}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-[#73985B] border border-slate-200 text-xs font-mono transition-colors shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#73985B]" />
              <span>{backButtonLabel}</span>
            </button>
          </div>

          {/* Profile Header */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs flex items-center gap-5">
            <div className="relative">
              <img
                src={activeUser.avatarUrl || DEFAULT_GENERIC_AVATAR}
                alt={activeUser.displayName}
                className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border-2 border-slate-200 shadow-xs bg-slate-50 flex-shrink-0"
              />
              <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#73985B] text-white flex items-center justify-center font-bold text-[10px] shadow-xs border-2 border-white">
                ★
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                  {activeUser.displayName}
                </h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EEF4EB] text-[#1A3319] border border-[#73985B]/20">
                  Coleccionista Verificado
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                  <Lock className="w-3 h-3 text-[#D97706]" />
                  Perfil Privado
                </span>
              </div>

              <p className="text-xs text-slate-500 max-w-xl leading-relaxed">
                {activeUser.bio}
              </p>

              <div className="flex items-center gap-4 text-[11px] text-slate-400 font-mono pt-1">
                <span>Miembro desde {activeUser.createdAt || '2024'}</span>
                <span className="text-[#D97706] font-bold">
                  {(activeUser.points ?? 0).toLocaleString()} PTS
                </span>
              </div>
            </div>
          </div>

          {/* Candado informativo */}
          <div className="p-10 rounded-2xl bg-white border border-slate-200 text-center space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center mx-auto text-[#73985B]">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              Este perfil está configurado como Privado
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              El usuario {activeUser.displayName} ha decidido mantener la visibilidad de su vitrina de figuras y fotos en reserva.
            </p>
          </div>
        </div>
      </div>
    );
  }

  const userShowcases = activeUser.showcases || [];
  const myPhotos = userPhotos.filter((p) => p.userId === activeUser.uid);

  const displayedFigures = userItems
    .filter((ci) => ci.status === activeTab)
    .map((ci) => ({
      item: ci,
      fig: figures.find((f) => f.id === ci.figureId),
    }))
    .filter(({ fig }) => {
      if (!fig) return false;
      if (!collectionFilter.trim()) return true;
      const q = collectionFilter.toLowerCase();
      return (
        fig.name.toLowerCase().includes(q) ||
        fig.character.toLowerCase().includes(q) ||
        fig.franchise.toLowerCase().includes(q) ||
        fig.manufacturer.toLowerCase().includes(q)
      );
    });

  // Expositor Principal: Figuras Destacadas / Griales (sincronizado 1:1 con EditProfileModal)
  const mainShowcase =
    userShowcases.find((s) => s.type === 'featured_figures' || s.type === 'grails_showcase') ||
    userShowcases[0];

  const mainSlotCount = mainShowcase?.maxSlots || 4;
  const grailSlots = Array.from({ length: mainSlotCount }).map((_, slotIdx) => {
    const assigned = mainShowcase?.slots.find((s) => s.slotIndex === slotIdx);
    const figure =
      assigned && assigned.itemType === 'figure'
        ? figures.find((f) => f.id === assigned.itemId)
        : null;
    return { slotIdx, assigned, figure };
  });

  // Galería de Fotografía Real (incluye ranuras asignadas en vitrina + fotos comunitarias)
  const photoShowcase = userShowcases.find((s) => s.type === 'real_photos');
  const assignedPhotoShowcaseItems = (photoShowcase?.slots || [])
    .map((slot) => {
      if (slot.itemType === 'custom' && slot.customImage) {
        return {
          id: `slot-custom-${slot.slotIndex}`,
          photoUrl: slot.customImage,
          title: slot.customTitle || 'Fotografía de Vitrina',
          subtitle: slot.customSubtitle || 'Galería Personal',
          figureId: undefined as string | undefined,
        };
      }
      if (slot.itemType === 'figure' && slot.itemId) {
        const f = figures.find((fig) => fig.id === slot.itemId);
        if (f) {
          return {
            id: `slot-fig-${slot.slotIndex}-${f.id}`,
            photoUrl: f.image,
            title: slot.customTitle || f.character,
            subtitle: `${f.franchise} • ${f.scale}`,
            figureId: f.id,
          };
        }
      }
      return null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  // Grilla de Santo Grial / Grails (favorites_grid)
  const favoritesShowcase = userShowcases.find((s) => s.type === 'favorites_grid');
  const favoritesSlots = Array.from({ length: favoritesShowcase?.maxSlots || 6 }).map((_, slotIdx) => {
    const assigned = favoritesShowcase?.slots.find((s) => s.slotIndex === slotIdx);
    const figure =
      assigned && assigned.itemType === 'figure'
        ? figures.find((f) => f.id === assigned.itemId)
        : null;
    return { slotIdx, assigned, figure };
  });

  // Lanzamientos Destacados y Favoritos (year_top)
  const yearShowcase =
    userShowcases.find((s) => s.type === 'year_top') ||
    userShowcases[3];

  const yearSlots = Array.from({ length: yearShowcase?.maxSlots || 4 }).map((_, slotIdx) => {
    const assigned = yearShowcase?.slots.find((s) => s.slotIndex === slotIdx);
    const figure =
      assigned && assigned.itemType === 'figure'
        ? figures.find((f) => f.id === assigned.itemId)
        : null;
    return { slotIdx, assigned, figure };
  });

  return (
    <div className="min-h-screen w-full bg-[#FAF6F0]">
      {/* Contenedor centralizado */}
      <div className="max-w-5xl mx-auto px-4 py-6 space-y-6">
        {/* Navegación de retorno al ver perfil de tercero */}
        {isViewingOther && (
          <div className="flex items-center justify-between pb-1">
            <button
              onClick={handleBackNavigation}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 hover:text-[#73985B] border border-[#E5DFD5] text-xs font-mono transition-colors shadow-xs cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 text-[#73985B]" />
              <span>{backButtonLabel}</span>
            </button>
            <span className="text-[11px] font-mono text-slate-600 bg-white px-3 py-1.5 rounded-xl border border-[#E5DFD5] shadow-xs">
              Perfil Comunitario de <strong className="text-[#73985B]">{activeUser.displayName}</strong>
            </span>
          </div>
        )}

        {/* Notificación de perfil privado activo */}
        {!isViewingOther && user && !user.isPublic && (
          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between gap-3 text-xs shadow-xs">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#D97706] flex-shrink-0" />
              <span className="text-slate-700">
                Tu perfil está en modo <strong>Privado</strong>. Los demás coleccionistas solo verán tu avatar, nombre y el candado informativo.
              </span>
            </div>
            <button
              onClick={() => updateProfileData({ isPublic: true })}
              className="px-3 py-1.5 rounded-lg bg-[#73985B] hover:bg-[#5F804A] text-white font-bold text-[11px] flex-shrink-0 transition-all shadow-xs cursor-pointer"
            >
              Hacer Público
            </button>
          </div>
        )}

        {/* ================= 1. CABECERA Y DATOS DEL COLECCIONISTA ================= */}
        <div className="bg-white border border-[#E5DFD5] rounded-2xl overflow-hidden shadow-xs">
          {/* Banner superior claramente separado de la zona de texto */}
          <div className="h-36 sm:h-48 w-full relative overflow-hidden border-b border-[#E5DFD5] bg-gradient-to-r from-[#A8C39F]/30 via-[#FAF6F0] to-[#73985B]/20">
            {activeUser.coverUrl ? (
              <img
                src={activeUser.coverUrl}
                alt="Banner de perfil"
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-[#73985B]/15 via-[#FAF6F0] to-[#A8C39F]/20">
                <span className="text-[11px] font-mono tracking-widest text-[#73985B]/60 uppercase">
                  CollectorHub • Perfil de Coleccionista
                </span>
              </div>
            )}
          </div>

          {/* Zona inferior blanca: avatar superpuesto a la izquierda y textos 100% dentro del fondo blanco */}
          <div className="px-4 sm:px-6 pb-5 sm:pb-6 bg-white relative flex flex-col lg:flex-row lg:items-start justify-between gap-4 sm:gap-5">
            <div className="flex flex-col sm:flex-row sm:items-start gap-3.5 sm:gap-5 min-w-0 flex-1">
              {/* Avatar con margen negativo exclusivo (no arrastra el texto hacia el banner) */}
              <div className="relative -mt-12 sm:-mt-16 self-start flex-shrink-0 z-10">
                <img
                  src={activeUser.avatarUrl || DEFAULT_GENERIC_AVATAR}
                  alt={activeUser.displayName}
                  className="w-22 h-22 sm:w-28 sm:h-28 rounded-2xl object-cover border-4 border-white shadow-md bg-white"
                />
                <div className="absolute -bottom-1.5 -right-1.5 w-6 h-6 rounded-full bg-[#73985B] text-white flex items-center justify-center font-bold text-[10px] shadow-xs border-2 border-white">
                  ★
                </div>
              </div>

              {/* Bloque de nombre, insignias, biografía y metadatos con aire superior sobre blanco */}
              <div className="pt-1 sm:pt-4 space-y-1.5 min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-tight break-words">
                    {activeUser.displayName}
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EEF4EB] text-[#1A3319] border border-[#73985B]/30">
                    Coleccionista Verificado
                  </span>
                  {!activeUser.isPublic && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1">
                      <Lock className="w-3 h-3 text-[#D97706]" />
                      Perfil Privado
                    </span>
                  )}
                </div>

                <p className="text-xs text-slate-600 max-w-xl leading-relaxed break-words">
                  {activeUser.bio || 'Coleccionista activo en la base de datos enciclopédica de CollectorHub.'}
                </p>

                <div className="flex items-center gap-4 text-[11px] text-slate-500 font-mono pt-1 flex-wrap">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" />
                    Miembro desde {activeUser.createdAt || '2023'}
                  </span>
                  <span className="flex items-center gap-1 text-[#1A3319] font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#73985B]" />
                    100% Reputación Positiva
                  </span>
                  <span className="flex items-center gap-1 text-[#D97706] font-semibold">
                    🔥 Racha {activeUser.loginStreak || 1} días
                  </span>
                </div>
              </div>
            </div>

            {/* Saldo de Puntos interactivo y botones dentro del área blanca */}
            <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between lg:justify-start gap-2.5 pt-3 lg:pt-4 border-t lg:border-t-0 border-slate-100 flex-shrink-0">
              {!isViewingOther && user ? (
                <>
                  <button
                    onClick={onOpenPointsModal}
                    className="px-4 py-2 rounded-xl bg-amber-50 border border-amber-200 hover:border-amber-300 text-left lg:text-right shadow-xs cursor-pointer group transition-all"
                    title="Haz clic para ver recompensas y canjear vitrinas"
                  >
                    <span className="text-[10px] font-mono uppercase text-slate-500 block">
                      Puntos Disponibles
                    </span>
                    <div className="flex items-center gap-1.5 text-[#D97706] font-mono font-extrabold text-lg">
                      <Coins className="w-4 h-4 text-[#D97706] group-hover:rotate-12 transition-transform" />
                      <span>{(user?.points ?? 0).toLocaleString()}</span>
                      <span className="text-[11px] text-amber-700 font-bold">PTS</span>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 flex-wrap lg:justify-end">
                    {/* Switcher de Privacidad */}
                    <button
                      type="button"
                      onClick={() => updateProfileData({ isPublic: !user.isPublic })}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer shadow-xs ${
                        user.isPublic
                          ? 'bg-[#EEF4EB] border-[#73985B]/30 text-[#1A3319] hover:bg-[#EEF4EB]/70'
                          : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                      }`}
                      title="Alternar privacidad del perfil"
                    >
                      {user.isPublic ? <Eye className="w-3.5 h-3.5 text-[#73985B]" /> : <Lock className="w-3.5 h-3.5 text-[#D97706]" />}
                      <span>{user.isPublic ? 'Perfil Público' : 'Perfil Privado'}</span>
                    </button>

                    <button
                      onClick={onOpenEditProfile}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#73985B] hover:bg-[#5F804A] text-white font-bold text-xs transition-all shadow-xs flex-shrink-0 cursor-pointer"
                    >
                      <Settings className="w-3.5 h-3.5" />
                      <span>Personalizar</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-right bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block">
                    Reputación Comunitaria
                  </span>
                  <span className="font-mono text-[#1A3319] font-bold text-sm block">
                    100% Positiva ✓
                  </span>
                  <span className="text-[10px] font-mono text-[#D97706] block mt-0.5">
                    {(activeUser.points ?? 0).toLocaleString()} PTS
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= 2. TARJETA DE ESTADÍSTICAS DEL COLECCIONISTA ================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <PieChart className="w-4 h-4 text-[#73985B]" />
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                Estadísticas de la Colección
              </h2>
            </div>
            <span className="text-xs font-mono text-slate-500">
              Valor estimado: <strong className="text-[#D97706]">¥{userStats.totalValueJPY.toLocaleString()} JPY</strong> (~${userStats.totalValueUSD.toLocaleString()} USD)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-mono text-slate-500 uppercase block">Total Coleccionado</span>
              <span className="text-xl font-mono font-black text-slate-900 block mt-0.5">
                {userStats.totalOwned + userStats.totalOrdered} piezas
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#EEF4EB]/50 border border-[#73985B]/20">
              <span className="text-[10px] font-mono text-[#1A3319] uppercase block">En Propiedad (Owned)</span>
              <span className="text-xl font-mono font-black text-[#1A3319] block mt-0.5">
                {userStats.totalOwned} piezas
              </span>
            </div>
            <div className="p-3 rounded-xl bg-sky-50 border border-sky-200">
              <span className="text-[10px] font-mono text-sky-700 uppercase block">En Camino (Ordered)</span>
              <span className="text-xl font-mono font-black text-sky-700 block mt-0.5">
                {userStats.totalOrdered} piezas
              </span>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-[10px] font-mono text-amber-700 uppercase block">Deseadas (Wished)</span>
              <span className="text-xl font-mono font-black text-amber-700 block mt-0.5">
                {userStats.totalWished} piezas
              </span>
            </div>
          </div>

          {/* Barra de progreso y desglose visual por tipo de categoría */}
          <div className="space-y-2 pt-1">
            <span className="text-[11px] font-mono text-slate-500 block">
              Desglose Visual por Categoría de Artículos
            </span>

            {/* Segmented multi-color progress bar */}
            <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
              <div
                style={{ width: `${categoryBreakdown.scales.pct}%` }}
                className="bg-[#406D50] h-full transition-all"
                title={`Scale Figures: ${categoryBreakdown.scales.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.nendos.pct}%` }}
                className="bg-emerald-500 h-full transition-all"
                title={`Nendoroids: ${categoryBreakdown.nendos.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.figmas.pct}%` }}
                className="bg-sky-500 h-full transition-all"
                title={`Figmas / Action: ${categoryBreakdown.figmas.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.prizes.pct}%` }}
                className="bg-purple-500 h-full transition-all"
                title={`Prizes: ${categoryBreakdown.prizes.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.goods.pct}%` }}
                className="bg-rose-500 h-full transition-all"
                title={`Goods: ${categoryBreakdown.goods.count}`}
              />
              <div
                style={{ width: `${categoryBreakdown.cds.pct}%` }}
                className="bg-indigo-500 h-full transition-all"
                title={`Media / CDs: ${categoryBreakdown.cds.count}`}
              />
            </div>

            {/* Pills descriptivos */}
            <div className="flex items-center gap-3 flex-wrap text-[11px] font-mono pt-1 text-slate-600">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#406D50]" />
                Scales: {categoryBreakdown.scales.count} ({categoryBreakdown.scales.pct}%)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Nendoroids: {categoryBreakdown.nendos.count}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                Figmas: {categoryBreakdown.figmas.count}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500" />
                Prizes: {categoryBreakdown.prizes.count}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                Goods: {categoryBreakdown.goods.count}
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                CD/Media: {categoryBreakdown.cds.count}
              </span>
            </div>
          </div>
        </div>

        {/* ================= 3. VITRINAS DE COLECCIÓN ================= */}

        {/* --- Griales y Figuras Maestras --- */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#73985B]" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                  Griales y Figuras Maestras
                </h3>
                <p className="text-[11px] text-slate-500">
                  Pedestal de honor para las 4 piezas más preciadas de la vitrina
                </p>
              </div>
            </div>

            {!isViewingOther && user && (
              <button
                onClick={onOpenEditProfile}
                className="text-xs font-medium text-[#73985B] hover:text-[#5F804A] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>Personalizar vitrina</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* 4 Ranuras cuadradas destacadas con pedestal y gradiente o Estado Bloqueado */}
          {mainShowcase && !mainShowcase.unlocked ? (
            isViewingOther || !user ? (
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center mx-auto text-[#D97706]">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">
                    Expositor No Desbloqueado
                  </h4>
                  <p className="text-[11px] text-slate-500 max-w-sm mx-auto mt-0.5">
                    El coleccionista aún no ha habilitado este expositor en su perfil.
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center mx-auto text-[#D97706]">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-800">
                    Expositor Bloqueado ({mainShowcase.pointCost || 100} PTS)
                  </h4>
                  <p className="text-[11px] text-slate-500 max-w-sm mx-auto mt-0.5">
                    Desbloquea este expositor para exhibir tus 4 piezas maestras en pedestal de honor en tu perfil.
                  </p>
                </div>

                <button
                  onClick={() => unlockShowcaseWithPoints(mainShowcase.id)}
                  disabled={(user?.points ?? 0) < (mainShowcase.pointCost || 100)}
                  className="px-4 py-2 rounded-lg bg-[#73985B] hover:bg-[#5F804A] text-white font-bold text-xs disabled:opacity-40 transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  <span>Desbloquear Expositor ({mainShowcase.pointCost || 100} PTS)</span>
                </button>
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5">
              {grailSlots.map(({ slotIdx, assigned, figure }) => {
                const customSlotTitle = assigned?.customTitle;

                if (figure) {
                  return (
                    <div
                      key={slotIdx}
                      onClick={() => onOpenFigure(figure.id)}
                      className="group relative aspect-square rounded-xl overflow-hidden bg-slate-50 border-2 border-slate-200 hover:border-[#73985B] transition-all cursor-pointer shadow-xs flex flex-col justify-end"
                    >
                      <img
                        src={figure.image}
                        alt={figure.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />

                      {/* Pedestal label con detalles técnicos */}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent p-2.5 text-center">
                        {customSlotTitle && (
                          <span className="text-[9px] font-mono uppercase text-emerald-300 font-bold tracking-wider block truncate">
                            ★ {customSlotTitle}
                          </span>
                        )}
                        <p className="text-xs font-bold text-white truncate">
                          {figure.character}
                        </p>
                        <p className="text-[9px] font-mono text-slate-300 truncate">
                          {figure.scale} • ¥{figure.priceJPY.toLocaleString()}
                        </p>
                      </div>

                      {/* Hover Overlay */}
                      <div className="absolute inset-0 bg-slate-950/85 opacity-0 group-hover:opacity-100 transition-opacity p-3 flex flex-col justify-between text-left">
                        <div>
                          <span className="text-[9px] uppercase font-mono px-1 rounded bg-[#EEF4EB] text-[#1A3319] border border-[#73985B]/20">
                            {figure.scale}
                          </span>
                          <p className="text-xs font-bold text-white line-clamp-2 mt-1 leading-snug">
                            {figure.name}
                          </p>
                          <p className="text-[10px] text-slate-300 mt-0.5 truncate font-mono">
                            {figure.manufacturer}
                          </p>
                        </div>
                        <span className="text-xs font-mono font-bold text-amber-300">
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
                      onClick={!isViewingOther ? onOpenEditProfile : undefined}
                      className={`group relative aspect-square rounded-xl overflow-hidden bg-slate-50 border-2 border-slate-200 hover:border-[#73985B] transition-all shadow-xs flex flex-col justify-end ${
                        !isViewingOther ? 'cursor-pointer' : ''
                      }`}
                    >
                      <img
                        src={assigned.customImage}
                        alt={assigned.customTitle || 'Exhibición Personal'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />

                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent p-2.5 text-center">
                        <p className="text-xs font-bold text-white truncate">
                          {assigned.customTitle || 'Coleccionable'}
                        </p>
                        <p className="text-[9px] font-mono text-slate-300 truncate">
                          {assigned.customSubtitle || 'Foto Personal'}
                        </p>
                      </div>
                    </div>
                  );
                }

                // Ranura vacía: si es ajeno, blindar totalmente y no mostrar botón "+"
                if (isViewingOther) {
                  return (
                    <div
                      key={slotIdx}
                      className="aspect-square rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-col items-center justify-center text-center opacity-50 select-none"
                    >
                      <Layers className="w-6 h-6 text-slate-400 mb-1" />
                      <span className="text-[11px] text-slate-400 font-mono">
                        Pedestal Vacío
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={slotIdx}
                    onClick={onOpenEditProfile}
                    className="group aspect-square rounded-xl border-2 border-dashed border-slate-300 hover:border-[#73985B] bg-slate-50 hover:bg-[#EEF4EB]/20 p-3 flex flex-col items-center justify-center cursor-pointer transition-all text-center"
                  >
                    <Plus className="w-6 h-6 text-slate-400 group-hover:text-[#73985B] transition-colors mb-1" />
                    <span className="text-[11px] text-slate-500 font-mono group-hover:text-slate-700">
                      Ranura {slotIdx + 1}
                    </span>
                    <span className="text-[9px] text-[#73985B] mt-0.5 font-mono font-medium">
                      + Asignar Grial
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* --- Galería de Fotografía --- */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <Camera className="w-4 h-4 text-[#73985B]" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                  Galería de Fotografía
                </h3>
                <p className="text-[11px] text-slate-500">
                  Tomas reales de vitrinas, estanterías e iluminación subidas por el usuario
                </p>
              </div>
            </div>

            <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/20 font-bold">
              {myPhotos.length} fotos compartidas
            </span>
          </div>

          {assignedPhotoShowcaseItems.length === 0 && myPhotos.length === 0 ? (
            <div className="py-10 text-center rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <Camera className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs font-medium text-slate-700">
                Aún no has compartido fotografías de tus vitrinas.
              </p>
              <p className="text-[11px] text-slate-500">
                Sube fotos en la sección de Pictures o personaliza tu vitrina para exhibir tus mejores tomas aquí.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {assignedPhotoShowcaseItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    if (item.figureId) {
                      onOpenFigure(item.figureId);
                    } else if (onOpenLightbox) {
                      onOpenLightbox(item.photoUrl, item.title, item.subtitle);
                    }
                  }}
                  className="group relative aspect-square rounded-xl overflow-hidden bg-slate-100 border-2 border-[#73985B]/30 hover:border-[#73985B] cursor-pointer transition-all shadow-xs"
                >
                  <img
                    src={item.photoUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2 text-left text-[10px] text-white">
                    <p className="font-bold truncate">{item.title}</p>
                    <p className="text-[9px] text-slate-300 truncate">{item.subtitle}</p>
                  </div>
                </div>
              ))}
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
                  className="group relative aspect-square rounded-xl overflow-hidden bg-slate-100 border border-slate-200 hover:border-[#73985B] cursor-pointer transition-all shadow-xs"
                >
                  <img
                    src={photo.photoUrl}
                    alt={photo.caption}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity p-2 flex flex-col justify-end text-left text-[10px] text-white">
                    <p className="font-bold text-white truncate">{photo.figureName}</p>
                    <p className="line-clamp-2 text-slate-300 text-[9px] mt-0.5">{photo.caption}</p>
                    <span className="text-emerald-300 font-mono mt-1 text-[9px] flex items-center gap-1">
                      ❤️ {photo.likes} me gusta
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* --- Grilla de Santo Grial / Grails (visible cuando está desbloqueada y tiene piezas o es el dueño) --- */}
        {favoritesShowcase && favoritesShowcase.unlocked && (
          <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <Award className="w-4 h-4 text-[#73985B]" />
                <div>
                  <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                    {favoritesShowcase.title}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {favoritesShowcase.description}
                  </p>
                </div>
              </div>
              {!isViewingOther && user && (
                <button
                  onClick={onOpenEditProfile}
                  className="text-xs font-medium text-[#73985B] hover:text-[#5F804A] flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <span>Configurar ranuras</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {favoritesSlots.map(({ slotIdx, assigned, figure }) => {
                if (figure) {
                  return (
                    <div
                      key={slotIdx}
                      onClick={() => onOpenFigure(figure.id)}
                      className="group relative aspect-square rounded-xl overflow-hidden bg-slate-50 border border-slate-200 hover:border-[#73985B] transition-all cursor-pointer shadow-xs"
                    >
                      <img
                        src={figure.image}
                        alt={figure.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-1.5 text-center">
                        <p className="text-[10px] font-bold text-white truncate">
                          {assigned?.customTitle || figure.character}
                        </p>
                      </div>
                    </div>
                  );
                }
                if (assigned?.itemType === 'custom' && assigned.customImage) {
                  return (
                    <div
                      key={slotIdx}
                      onClick={() =>
                        onOpenLightbox?.(
                          assigned.customImage!,
                          assigned.customTitle || 'Coleccionable',
                          assigned.customSubtitle
                        )
                      }
                      className="group relative aspect-square rounded-xl overflow-hidden bg-slate-50 border border-slate-200 hover:border-[#73985B] transition-all cursor-pointer shadow-xs"
                    >
                      <img
                        src={assigned.customImage}
                        alt={assigned.customTitle || 'Coleccionable'}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-1.5 text-center">
                        <p className="text-[10px] font-bold text-white truncate">
                          {assigned.customTitle || 'Coleccionable'}
                        </p>
                      </div>
                    </div>
                  );
                }
                if (isViewingOther) {
                  return (
                    <div
                      key={slotIdx}
                      className="aspect-square rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-[10px] font-mono text-slate-400 opacity-50"
                    >
                      Vacío
                    </div>
                  );
                }
                return (
                  <div
                    key={slotIdx}
                    onClick={onOpenEditProfile}
                    className="aspect-square rounded-xl border-2 border-dashed border-slate-300 hover:border-[#73985B] bg-slate-50 flex flex-col items-center justify-center cursor-pointer transition-colors text-slate-400 hover:text-[#73985B]"
                  >
                    <Plus className="w-4 h-4 mb-0.5" />
                    <span className="text-[10px] font-mono">Ranura {slotIdx + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* --- Lanzamientos Destacados y Favoritos --- */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <Calendar className="w-4 h-4 text-[#73985B]" />
              <div>
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight flex items-center gap-2">
                  <span>Lanzamientos Destacados y Favoritos</span>
                  {yearShowcase?.unlocked ? (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/20">
                      DESBLOQUEADO
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-amber-50 text-amber-700 border border-amber-200">
                      {yearShowcase?.pointCost || 650} PTS
                    </span>
                  )}
                </h3>
                <p className="text-[11px] text-slate-500">
                  Ranuras horizontales para figuras destacadas de la temporada
                </p>
              </div>
            </div>

            {!isViewingOther && yearShowcase?.unlocked && (
              <button
                onClick={onOpenEditProfile}
                className="text-xs font-medium text-[#406D50] hover:text-[#345941] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <span>Configurar ranuras</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Estado desbloqueado vs bloqueado */}
          {yearShowcase?.unlocked ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {yearSlots.map(({ slotIdx, assigned, figure }) => {
                if (figure) {
                  return (
                    <div
                      key={slotIdx}
                      onClick={() => onOpenFigure(figure.id)}
                      className="group p-2.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-[#406D50] hover:bg-[#EAF3ED]/20 transition-all cursor-pointer flex items-center gap-3"
                    >
                      <img
                        src={figure.image}
                        alt={figure.name}
                        className="w-12 h-12 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] font-mono text-[#406D50] font-bold block truncate">
                          {figure.releaseDate}
                        </span>
                        <p className="text-xs font-bold text-slate-900 truncate group-hover:text-[#406D50]">
                          {figure.character}
                        </p>
                        <p className="text-[10px] text-slate-500 truncate">
                          ¥{figure.priceJPY.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                }

                if (isViewingOther) {
                  return (
                    <div
                      key={slotIdx}
                      className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center text-center opacity-50 select-none"
                    >
                      <span className="text-xs font-mono text-slate-400">
                        Ranura {slotIdx + 1}
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={slotIdx}
                    onClick={onOpenEditProfile}
                    className="p-3 rounded-xl border border-dashed border-slate-300 hover:border-[#406D50] bg-slate-50 flex items-center justify-center text-center cursor-pointer transition-all"
                  >
                    <span className="text-xs font-mono text-slate-500 hover:text-[#406D50]">
                      + Ranura {slotIdx + 1}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : isViewingOther || !user ? (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-2">
              <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center mx-auto text-[#D97706]">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">
                  Expositor No Desbloqueado
                </h4>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto mt-0.5">
                  El coleccionista aún no ha habilitado este expositor en su perfil.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center mx-auto text-[#D97706]">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-800">
                  Expositor Bloqueado ({yearShowcase?.pointCost || 650} PTS)
                </h4>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto mt-0.5">
                  Desbloquea este expositor para exhibir tus 4 figuras favoritas de la temporada directamente en tu perfil.
                </p>
              </div>

              <button
                onClick={() => {
                  if (yearShowcase) {
                    unlockShowcaseWithPoints(yearShowcase.id);
                  }
                }}
                disabled={(user?.points ?? 0) < (yearShowcase?.pointCost || 650)}
                className="px-4 py-2 rounded-lg bg-[#73985B] hover:bg-[#5F804A] text-white font-bold text-xs disabled:opacity-40 transition-all shadow-xs cursor-pointer inline-flex items-center gap-1.5"
              >
                <Unlock className="w-3.5 h-3.5" />
                <span>Desbloquear Expositor ({yearShowcase?.pointCost || 650} PTS)</span>
              </button>
            </div>
          )}
        </div>

        {/* ================= 4. BLOQUE DE COLECCIÓN UNIFICADA ================= */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            {/* Pestañas Nativas de Colección */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs overflow-x-auto no-scrollbar max-w-full">
              <button
                onClick={() => setActiveTab('owned')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                  activeTab === 'owned'
                    ? 'bg-[#73985B] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>En Propiedad ({userStats.totalOwned})</span>
              </button>

              <button
                onClick={() => setActiveTab('ordered')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                  activeTab === 'ordered'
                    ? 'bg-sky-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>En Camino ({userStats.totalOrdered})</span>
              </button>

              <button
                onClick={() => setActiveTab('wished')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all flex items-center gap-1.5 whitespace-nowrap flex-shrink-0 ${
                  activeTab === 'wished'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span>Deseadas ({userStats.totalWished})</span>
              </button>
            </div>

            {/* Buscador local de ítems de la colección */}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar en mi colección..."
                value={collectionFilter}
                onChange={(e) => setCollectionFilter(e.target.value)}
                className="w-full sm:w-56 pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#406D50]"
              />
            </div>
          </div>

          {/* Cuadrícula Densa MFC */}
          {displayedFigures.length === 0 ? (
            <div className="py-14 text-center text-slate-400 text-xs space-y-1">
              <Layers className="w-7 h-7 text-slate-300 mx-auto mb-1" />
              <p>No se encontraron artículos en esta sección de tu colección.</p>
              <p className="text-[11px] text-slate-400">Explora la base de datos para añadir nuevas figuras.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-2.5">
              {displayedFigures.map(({ item, fig }) => {
                if (!fig) return null;

                return (
                  <div
                    key={item.id}
                    onClick={() => onOpenFigure(fig.id)}
                    className="group relative aspect-square rounded-lg overflow-hidden bg-slate-50 border border-slate-200 hover:border-[#406D50] cursor-pointer transition-all shadow-xs select-none"
                  >
                    <img
                      src={fig.image}
                      alt={fig.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />

                    {/* Dark hover overlay with key info */}
                    <div className="absolute inset-0 bg-slate-950/90 opacity-0 group-hover:opacity-100 transition-opacity p-1.5 flex flex-col justify-between text-left z-20">
                      <div>
                        <span className="text-[9px] font-mono text-[#EAF3ED] uppercase leading-none block">
                          {fig.scale}
                        </span>
                        <p className="text-[10px] font-bold text-white line-clamp-2 mt-0.5 leading-tight">
                          {fig.character}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono font-bold text-amber-300 block truncate">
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