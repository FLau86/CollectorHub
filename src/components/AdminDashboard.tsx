import React, { useState, useMemo } from 'react';
import {
  Shield,
  Package,
  Users,
  ShoppingBag,
  MessageSquare,
  Plus,
  Pencil,
  Trash2,
  Search,
  CheckCircle2,
  AlertTriangle,
  X,
  Upload,
  Ban,
  Coins,
  Pause,
  Play,
  XCircle,
  Lock,
  Unlock,
  ArrowLeft,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import {
  useAuth,
  DEFAULT_GENERIC_AVATAR,
  OFFICIAL_ADMIN_UID,
  OFFICIAL_ADMIN_EMAIL,
} from '../context/AuthContext';
import { useCollection } from '../context/CollectionContext';
import {
  Figure,
  FigureCategory,
  MarketplaceListing,
  ListingStatus,
  UserProfile,
} from '../types';

type AdminSection = 'catalog' | 'users' | 'marketplace' | 'chats';

interface AdminDashboardProps {
  onBackToHome: () => void;
}

interface FigureFormState {
  name: string;
  character: string;
  franchise: string;
  manufacturer: string;
  scale: string;
  category: FigureCategory;
  priceJPY: string;
  releaseDate: string;
  image: string;
  sculptor: string;
  dimensions: string;
}

const EMPTY_FIGURE_FORM: FigureFormState = {
  name: '',
  character: '',
  franchise: '',
  manufacturer: '',
  scale: '1/7',
  category: 'Scale',
  priceJPY: '22000',
  releaseDate: new Date().toISOString().split('T')[0],
  image: '',
  sculptor: '',
  dimensions: 'H=240mm',
};

const LISTING_STATUS_META: Record<
  ListingStatus,
  { label: string; badgeClass: string }
> = {
  active: {
    label: 'Activo',
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  pending_confirmation: {
    label: 'Pendiente',
    badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  reserved: {
    label: 'Reservado',
    badgeClass: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  sold: {
    label: 'Vendido',
    badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
  },
  paused: {
    label: 'Pausado',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-300',
  },
  cancelled: {
    label: 'Cancelado',
    badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
  },
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToHome }) => {
  const {
    user,
    allUsers,
    adminUpdateUserPoints,
    adminUpdateUserRole,
    adminToggleSuspendUser,
    adminDeleteUser,
  } = useAuth();

  const {
    figures,
    addFigure,
    updateFigure,
    deleteFigure,
    listings,
    adminUpdateListing,
    updateListingStatus,
    deleteListing,
    chats,
    deleteChatMessage,
    toggleCloseChatThread,
    deleteChatThread,
    isChatThreadClosed,
    purgeUserData,
  } = useCollection();

  const [activeSection, setActiveSection] = useState<AdminSection>('catalog');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Confirm delete dialog state
  const [confirmModal, setConfirmModal] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  } | null>(null);

  // --- SECTION 1: CATALOG STATE ---
  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogCategoryFilter, setCatalogCategoryFilter] = useState<string>('all');
  const [showFigureModal, setShowFigureModal] = useState(false);
  const [editingFigureId, setEditingFigureId] = useState<string | null>(null);
  const [figureForm, setFigureForm] = useState<FigureFormState>(EMPTY_FIGURE_FORM);

  // --- SECTION 2: USERS STATE ---
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'admin' | 'user'>('all');
  const [pointsEditorUser, setPointsEditorUser] = useState<UserProfile | null>(null);
  const [pointsDeltaInput, setPointsDeltaInput] = useState<string>('100');

  // --- SECTION 3: MARKETPLACE STATE ---
  const [marketSearch, setMarketSearch] = useState('');
  const [marketStatusFilter, setMarketStatusFilter] = useState<'all' | ListingStatus>('all');
  const [editingListing, setEditingListing] = useState<MarketplaceListing | null>(null);
  const [editListingPrice, setEditListingPrice] = useState<string>('');
  const [editListingStatus, setEditListingStatus] = useState<ListingStatus>('active');
  const [editListingDesc, setEditListingDesc] = useState<string>('');

  // --- SECTION 4: CHATS STATE ---
  const [chatSearch, setChatSearch] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>(null);

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setFeedback({ text, type });
    setTimeout(() => {
      setFeedback((curr) => (curr?.text === text ? null : curr));
    }, 3500);
  };

  // Filtered Figures (deduplicated by id)
  const filteredFigures = useMemo(() => {
    const uniqueMap = new Map<string, Figure>();
    figures.forEach((f) => {
      if (f && f.id && !uniqueMap.has(f.id)) {
        uniqueMap.set(f.id, f);
      }
    });
    const uniqueFigures = Array.from(uniqueMap.values());

    const q = catalogSearch.trim().toLowerCase();
    return uniqueFigures.filter((f) => {
      const matchesCat = catalogCategoryFilter === 'all' || f.category === catalogCategoryFilter;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        f.name.toLowerCase().includes(q) ||
        f.character.toLowerCase().includes(q) ||
        f.franchise.toLowerCase().includes(q) ||
        f.manufacturer.toLowerCase().includes(q) ||
        f.category.toLowerCase().includes(q)
      );
    });
  }, [figures, catalogSearch, catalogCategoryFilter]);

  // Filtered Users (deduplicated by uid)
  const filteredUsers = useMemo(() => {
    const uniqueMap = new Map<string, UserProfile>();
    allUsers.forEach((u) => {
      if (u && u.uid && !uniqueMap.has(u.uid)) {
        uniqueMap.set(u.uid, u);
      }
    });
    const uniqueUsers = Array.from(uniqueMap.values());

    const q = userSearch.trim().toLowerCase();
    return uniqueUsers.filter((u) => {
      const matchesRole = userRoleFilter === 'all' || u.role === userRoleFilter;
      if (!matchesRole) return false;
      if (!q) return true;
      return (
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.uid.toLowerCase().includes(q)
      );
    });
  }, [allUsers, userSearch, userRoleFilter]);

  // Filtered Marketplace Listings (deduplicated by id)
  const filteredListings = useMemo(() => {
    const uniqueMap = new Map<string, MarketplaceListing>();
    listings.forEach((l) => {
      if (l && l.id && !uniqueMap.has(l.id)) {
        uniqueMap.set(l.id, l);
      }
    });
    const uniqueListings = Array.from(uniqueMap.values());

    const q = marketSearch.trim().toLowerCase();
    return uniqueListings.filter((l) => {
      const matchesStatus = marketStatusFilter === 'all' || l.status === marketStatusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return (
        l.figureName.toLowerCase().includes(q) ||
        l.franchise.toLowerCase().includes(q) ||
        l.sellerName.toLowerCase().includes(q) ||
        l.character.toLowerCase().includes(q)
      );
    });
  }, [listings, marketSearch, marketStatusFilter]);

  // Grouped Chat Threads
  const chatThreads = useMemo(() => {
    const map = new Map<
      string,
      {
        listingId: string;
        listingTitle: string;
        participants: Set<string>;
        messages: typeof chats;
        lastTimestamp: string;
      }
    >();

    chats.forEach((msg) => {
      const existing = map.get(msg.listingId);
      if (existing) {
        existing.messages.push(msg);
        existing.participants.add(msg.senderName);
        existing.participants.add(msg.receiverName);
        existing.lastTimestamp = msg.timestamp;
      } else {
        map.set(msg.listingId, {
          listingId: msg.listingId,
          listingTitle: msg.listingTitle,
          participants: new Set([msg.senderName, msg.receiverName]),
          messages: [msg],
          lastTimestamp: msg.timestamp,
        });
      }
    });

    const list = Array.from(map.values());
    const q = chatSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (t) =>
        t.listingTitle.toLowerCase().includes(q) ||
        Array.from(t.participants).some((p) => p.toLowerCase().includes(q)) ||
        t.messages.some((m) => m.message.toLowerCase().includes(q))
    );
  }, [chats, chatSearch]);

  const activeThread = useMemo(() => {
    if (chatThreads.length === 0) return null;
    if (selectedThreadId) {
      const found = chatThreads.find((t) => t.listingId === selectedThreadId);
      if (found) return found;
    }
    return chatThreads[0];
  }, [chatThreads, selectedThreadId]);

  // STRICT ADMIN GUARD (Null-safe: returns null immediately if user logged out)
  if (!user) {
    return null;
  }

  if (user.role !== 'admin') {
    return (
      <div className="max-w-xl mx-auto my-16 bg-white border border-rose-200 rounded-2xl p-8 text-center shadow-sm space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto text-rose-600">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h2 className="text-lg font-extrabold text-slate-900">Acceso Restringido</h2>
        <p className="text-xs text-slate-600 leading-relaxed">
          Esta sección es exclusiva para administradores autorizados de CollectorHub.
          Inicia sesión con una cuenta de administrador para continuar.
        </p>
        <button
          onClick={onBackToHome}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#73985B] hover:bg-[#5F804A] text-white text-xs font-bold transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al Inicio
        </button>
      </div>
    );
  }

  // --- CATALOG HANDLERS ---
  const openCreateFigureModal = () => {
    setEditingFigureId(null);
    setFigureForm(EMPTY_FIGURE_FORM);
    setShowFigureModal(true);
  };

  const openEditFigureModal = (fig: Figure) => {
    setEditingFigureId(fig.id);
    setFigureForm({
      name: fig.name,
      character: fig.character,
      franchise: fig.franchise,
      manufacturer: fig.manufacturer,
      scale: fig.scale || '1/7',
      category: fig.category,
      priceJPY: String(fig.priceJPY),
      releaseDate: fig.releaseDate || '2025-01-01',
      image: fig.image || '',
      sculptor: fig.sculptor || '',
      dimensions: fig.dimensions || 'H=240mm',
    });
    setShowFigureModal(true);
  };

  const handleFigureImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      if (typeof ev.target?.result === 'string') {
        setFigureForm((prev) => ({ ...prev, image: ev.target!.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveFigure = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedPrice = Math.max(0, Number(figureForm.priceJPY) || 0);
    const dateParts = figureForm.releaseDate.split('-');
    const year = Number(dateParts[0]) || new Date().getFullYear();
    const month = Number(dateParts[1]) || 1;
    const day = Number(dateParts[2]) || 1;
    const finalImage = figureForm.image.trim() || '/images/profilefigure.jpeg';

    if (editingFigureId) {
      updateFigure(editingFigureId, {
        name: figureForm.name.trim(),
        character: figureForm.character.trim() || figureForm.name.trim(),
        franchise: figureForm.franchise.trim(),
        manufacturer: figureForm.manufacturer.trim(),
        scale: figureForm.scale.trim() || 'Non-Scale',
        category: figureForm.category,
        priceJPY: parsedPrice,
        releaseDate: figureForm.releaseDate,
        year,
        month,
        day,
        image: finalImage,
        gallery: [finalImage],
        sculptor: figureForm.sculptor.trim() || undefined,
        dimensions: figureForm.dimensions.trim() || undefined,
      });
      notify(`Figura "${figureForm.name.trim()}" actualizada en el catálogo.`);
    } else {
      addFigure({
        name: figureForm.name.trim(),
        character: figureForm.character.trim() || figureForm.name.trim(),
        franchise: figureForm.franchise.trim(),
        manufacturer: figureForm.manufacturer.trim(),
        scale: figureForm.scale.trim() || 'Non-Scale',
        category: figureForm.category,
        priceJPY: parsedPrice,
        releaseDate: figureForm.releaseDate,
        year,
        month,
        day,
        image: finalImage,
        gallery: [finalImage],
        sculptor: figureForm.sculptor.trim() || undefined,
        dimensions: figureForm.dimensions.trim() || undefined,
        material: 'PVC, ABS',
      });
      notify(`Nueva figura "${figureForm.name.trim()}" añadida al catálogo.`);
    }

    setShowFigureModal(false);
    setEditingFigureId(null);
    setFigureForm(EMPTY_FIGURE_FORM);
  };

  // --- MARKETPLACE EDIT HANDLERS ---
  const openEditListingModal = (listing: MarketplaceListing) => {
    setEditingListing(listing);
    setEditListingPrice(String(listing.priceJPY));
    setEditListingStatus(listing.status);
    setEditListingDesc(listing.description);
  };

  const handleSaveListingEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListing) return;
    const priceNum = Math.max(0, Number(editListingPrice) || 0);
    adminUpdateListing(editingListing.id, {
      priceJPY: priceNum,
      priceUSD: Math.round(priceNum / 150),
      status: editListingStatus,
      description: editListingDesc.trim(),
    });
    notify(`Publicación "${editingListing.figureName}" actualizada.`);
    setEditingListing(null);
  };

  // --- USER PROTECTION CHECK ---
  const isProtectedAdmin = (u: UserProfile) =>
    u.uid === OFFICIAL_ADMIN_UID ||
    u.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL ||
    u.uid === user.uid;

  return (
    <div className="space-y-5 sm:space-y-6 w-full min-w-0">
      {/* Header Banner */}
      <div className="bg-white border border-[#E5DFD5] rounded-2xl p-5 sm:p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#73985B] text-white flex items-center justify-center shadow-sm flex-shrink-0">
            <Shield className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                Panel de Administración
              </h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#EEF4EB] text-[#1A3319] border border-[#73985B]/30 uppercase">
                Administración Oficial
              </span>
            </div>
            <p className="text-xs text-slate-500 font-mono mt-0.5 break-words">
              Centro de control de catálogo, usuarios, publicaciones y moderación • {user?.email}
            </p>
          </div>
        </div>

        <button
          onClick={onBackToHome}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium transition-colors cursor-pointer self-start md:self-auto"
        >
          <ArrowLeft className="w-4 h-4 text-[#73985B]" />
          <span>Volver al Portal</span>
        </button>
      </div>

      {/* Feedback Toast Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium flex items-center justify-between gap-2 shadow-xs ${
            feedback.type === 'success'
              ? 'bg-[#EEF4EB] border-[#73985B]/30 text-[#1A3319]'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#73985B] flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Navigation Tabs for the 4 Sections */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <button
          onClick={() => setActiveSection('catalog')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
            activeSection === 'catalog'
              ? 'bg-[#73985B] text-white border-[#5F804A] shadow-sm'
              : 'bg-white text-slate-700 border-[#E5DFD5] hover:border-[#73985B]/50'
          }`}
        >
          <div>
            <span className="text-xs font-bold block">Catálogo de Figuras</span>
            <span
              className={`text-[11px] font-mono ${
                activeSection === 'catalog' ? 'text-white/80' : 'text-slate-400'
              }`}
            >
              {figures.length} registradas
            </span>
          </div>
          <Package className="w-5 h-5 opacity-85" />
        </button>

        <button
          onClick={() => setActiveSection('users')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
            activeSection === 'users'
              ? 'bg-[#73985B] text-white border-[#5F804A] shadow-sm'
              : 'bg-white text-slate-700 border-[#E5DFD5] hover:border-[#73985B]/50'
          }`}
        >
          <div>
            <span className="text-xs font-bold block">Usuarios</span>
            <span
              className={`text-[11px] font-mono ${
                activeSection === 'users' ? 'text-white/80' : 'text-slate-400'
              }`}
            >
              {allUsers.length} cuentas
            </span>
          </div>
          <Users className="w-5 h-5 opacity-85" />
        </button>

        <button
          onClick={() => setActiveSection('marketplace')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
            activeSection === 'marketplace'
              ? 'bg-[#73985B] text-white border-[#5F804A] shadow-sm'
              : 'bg-white text-slate-700 border-[#E5DFD5] hover:border-[#73985B]/50'
          }`}
        >
          <div>
            <span className="text-xs font-bold block">Marketplace</span>
            <span
              className={`text-[11px] font-mono ${
                activeSection === 'marketplace' ? 'text-white/80' : 'text-slate-400'
              }`}
            >
              {listings.length} anuncios
            </span>
          </div>
          <ShoppingBag className="w-5 h-5 opacity-85" />
        </button>

        <button
          onClick={() => setActiveSection('chats')}
          className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
            activeSection === 'chats'
              ? 'bg-[#73985B] text-white border-[#5F804A] shadow-sm'
              : 'bg-white text-slate-700 border-[#E5DFD5] hover:border-[#73985B]/50'
          }`}
        >
          <div>
            <span className="text-xs font-bold block">Chats y Moderación</span>
            <span
              className={`text-[11px] font-mono ${
                activeSection === 'chats' ? 'text-white/80' : 'text-slate-400'
              }`}
            >
              {chatThreads.length} hilos • {chats.length} msgs
            </span>
          </div>
          <MessageSquare className="w-5 h-5 opacity-85" />
        </button>
      </div>

      {/* ================= SECTION 1: CATÁLOGO DE FIGURAS (ABM) ================= */}
      {activeSection === 'catalog' && (
        <div className="bg-white border border-[#E5DFD5] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Catálogo de Figuras</h2>
              <p className="text-xs text-slate-500">
                Crea, modifica o elimina figuras de la base de datos enciclopédica en tiempo real.
              </p>
            </div>
            <button
              onClick={openCreateFigureModal}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#73985B] hover:bg-[#5F804A] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Alta de Figura</span>
            </button>
          </div>

          {/* Search & Category Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Buscar por nombre, personaje, franquicia o fabricante..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-[#73985B]"
              />
            </div>
            <select
              value={catalogCategoryFilter}
              onChange={(e) => setCatalogCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#73985B]"
            >
              <option value="all">Todas las categorías</option>
              <option value="Scale">Scale</option>
              <option value="Nendoroid">Nendoroid</option>
              <option value="Figma">Figma</option>
              <option value="Prize">Prize</option>
              <option value="Goods">Goods</option>
              <option value="CD">CD</option>
            </select>
          </div>

          {/* Catalog Table */}
          <div className="w-full max-w-full overflow-x-auto overscroll-x-contain border border-slate-200 rounded-xl">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Figura</th>
                  <th className="py-3 px-3">Serie / Fabricante</th>
                  <th className="py-3 px-3">Categoría</th>
                  <th className="py-3 px-3">Precio JPY</th>
                  <th className="py-3 px-3">Salida</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredFigures.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-slate-400">
                      No se encontraron figuras con los criterios de búsqueda.
                    </td>
                  </tr>
                ) : (
                  filteredFigures.map((fig, index) => (
                    <tr key={`${fig.id}-${index}`} className="hover:bg-[#FAF6F0]/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[220px]">
                          <img
                            src={fig.image || '/images/profilefigure.jpeg'}
                            alt={fig.name}
                            className="w-11 h-11 rounded-lg object-cover border border-slate-200 flex-shrink-0 bg-slate-100"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate max-w-[230px]">
                              {fig.name}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate max-w-[230px]">
                              {fig.character} • {fig.scale}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-medium text-slate-800 truncate max-w-[180px]">
                          {fig.franchise}
                        </p>
                        <p className="text-[11px] text-slate-500 truncate max-w-[180px]">
                          {fig.manufacturer}
                        </p>
                      </td>
                      <td className="py-3 px-3">
                        <span className="px-2 py-0.5 rounded-md bg-[#EEF4EB] text-[#1A3319] border border-[#73985B]/30 font-mono font-semibold text-[10px]">
                          {fig.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-[#D97706]">
                        ¥{fig.priceJPY.toLocaleString()}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-600">{fig.releaseDate}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditFigureModal(fig)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-[#EEF4EB] text-slate-700 hover:text-[#1A3319] font-medium transition-colors cursor-pointer"
                            title="Editar figura"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span>Editar</span>
                          </button>
                          <button
                            onClick={() =>
                              setConfirmModal({
                                title: 'Eliminar figura del catálogo',
                                description: `¿Estás seguro de que deseas eliminar permanentemente "${fig.name}"? Esta acción actualizará el catálogo y no se puede deshacer.`,
                                onConfirm: () => {
                                  deleteFigure(fig.id);
                                  notify(`Figura "${fig.name}" eliminada del catálogo.`);
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-medium transition-colors cursor-pointer"
                            title="Eliminar figura"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Eliminar</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= SECTION 2: USUARIOS (GESTIÓN Y MODERACIÓN) ================= */}
      {activeSection === 'users' && (
        <div className="bg-white border border-[#E5DFD5] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Gestión y Moderación de Usuarios</h2>
              <p className="text-xs text-slate-500">
                Administra roles, saldos de puntos, suspensiones y bajas de cuentas comunitarias.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              Total registrados: <strong>{allUsers.length}</strong>
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Buscar usuario por nombre o correo..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-[#73985B]"
              />
            </div>
            <select
              value={userRoleFilter}
              onChange={(e) => setUserRoleFilter(e.target.value as 'all' | 'admin' | 'user')}
              className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 focus:outline-none focus:border-[#73985B]"
            >
              <option value="all">Todos los roles</option>
              <option value="admin">Solo Admin</option>
              <option value="user">Solo Usuarios</option>
            </select>
          </div>

          <div className="w-full max-w-full overflow-x-auto overscroll-x-contain border border-slate-200 rounded-xl">
            <table className="w-full min-w-[640px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Usuario</th>
                  <th className="py-3 px-3">Rol</th>
                  <th className="py-3 px-3">Puntos</th>
                  <th className="py-3 px-3">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u, index) => {
                  const protectedAccount = isProtectedAdmin(u);
                  const isSuspended = u.status === 'suspended';

                  return (
                    <tr key={`${u.uid}-${index}`} className="hover:bg-[#FAF6F0]/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <img
                            src={u.avatarUrl || DEFAULT_GENERIC_AVATAR}
                            alt={u.displayName}
                            className="w-9 h-9 rounded-lg object-cover border border-slate-200 bg-slate-50 flex-shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span className="truncate">{u.displayName}</span>
                              {u.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL && (
                                <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                                  OFICIAL
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-slate-500 truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <select
                          value={u.role}
                          disabled={protectedAccount}
                          onChange={(e) => {
                            const nextRole = e.target.value as 'user' | 'admin';
                            adminUpdateUserRole(u.uid, nextRole);
                            notify(`Rol de ${u.displayName} actualizado a "${nextRole}".`);
                          }}
                          className="px-2 py-1 rounded-lg border border-slate-200 bg-white text-xs font-mono font-semibold text-slate-700 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <option value="user">user</option>
                          <option value="admin">admin</option>
                        </select>
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-[#D97706] min-w-[70px]">
                            {u.points.toLocaleString()} PTS
                          </span>
                          <button
                            onClick={() => {
                              adminUpdateUserPoints(u.uid, 100, 'delta');
                              notify(`+100 PTS sumados a ${u.displayName}.`);
                            }}
                            className="px-1.5 py-0.5 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-mono text-[10px] font-bold border border-emerald-200 cursor-pointer"
                            title="Sumar 100 puntos"
                          >
                            +100
                          </button>
                          <button
                            onClick={() => {
                              adminUpdateUserPoints(u.uid, -100, 'delta');
                              notify(`-100 PTS descontados a ${u.displayName}.`);
                            }}
                            className="px-1.5 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-700 font-mono text-[10px] font-bold border border-amber-200 cursor-pointer"
                            title="Restar 100 puntos"
                          >
                            -100
                          </button>
                          <button
                            onClick={() => {
                              setPointsEditorUser(u);
                              setPointsDeltaInput('100');
                            }}
                            className="p-1 rounded bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
                            title="Editar puntos personalizados"
                          >
                            <Coins className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                            isSuspended
                              ? 'bg-rose-50 text-rose-700 border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {isSuspended ? 'Suspendido' : 'Activo'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            disabled={protectedAccount}
                            onClick={() => {
                              adminToggleSuspendUser(u.uid);
                              notify(
                                isSuspended
                                  ? `Cuenta de ${u.displayName} reactivada.`
                                  : `Cuenta de ${u.displayName} suspendida.`
                              );
                            }}
                            className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer ${
                              isSuspended
                                ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                : 'bg-amber-50 hover:bg-amber-100 text-amber-700'
                            }`}
                            title={
                              protectedAccount
                                ? 'El administrador oficial no puede ser suspendido'
                                : isSuspended
                                ? 'Reactivar cuenta'
                                : 'Suspender cuenta'
                            }
                          >
                            {isSuspended ? (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                <span>Reactivar</span>
                              </>
                            ) : (
                              <>
                                <Ban className="w-3.5 h-3.5" />
                                <span>Suspender</span>
                              </>
                            )}
                          </button>

                          <button
                            disabled={protectedAccount}
                            onClick={() =>
                              setConfirmModal({
                                title: 'Eliminar cuenta de usuario',
                                description: `¿Confirmas la eliminación definitiva del usuario "${u.displayName}" (${u.email})? Se borrarán todos sus datos asociados (colección, vitrinas, historial de puntos, notificaciones y publicaciones).`,
                                onConfirm: () => {
                                  const ok = adminDeleteUser(u.uid);
                                  if (ok) {
                                    purgeUserData(u.uid, u.email);
                                    notify(
                                      `Usuario "${u.displayName}" y todos sus datos asociados fueron eliminados.`
                                    );
                                  } else {
                                    notify(
                                      'No está permitido eliminar al administrador oficial.',
                                      'error'
                                    );
                                  }
                                },
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                            title={
                              protectedAccount
                                ? 'Auto-eliminación bloqueada para el administrador oficial'
                                : 'Eliminar usuario'
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Eliminar</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= SECTION 3: MARKETPLACE / PUBLICACIONES (ABM) ================= */}
      {activeSection === 'marketplace' && (
        <div className="bg-white border border-[#E5DFD5] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Marketplace y Control de Ventas
              </h2>
              <p className="text-xs text-slate-500">
                Edita precios o estados, pausa/reactiva anuncios, fuerza cierre, cancela ventas o elimina publicaciones.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
              Mostrando {filteredListings.length} de {listings.length}
            </span>
          </div>

          {/* Search & Status Filters */}
          <div className="flex flex-col md:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={marketSearch}
                onChange={(e) => setMarketSearch(e.target.value)}
                placeholder="Buscar publicación por figura, serie o vendedor..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-[#73985B]"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 text-xs max-w-full">
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'active', label: 'Activos' },
                  { id: 'pending_confirmation', label: 'Pendientes' },
                  { id: 'reserved', label: 'Reservados' },
                  { id: 'sold', label: 'Vendidos' },
                  { id: 'paused', label: 'Pausados' },
                  { id: 'cancelled', label: 'Cancelados' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setMarketStatusFilter(tab.id)}
                  className={`px-2.5 py-1.5 rounded-lg font-medium border transition-colors cursor-pointer whitespace-nowrap flex-shrink-0 ${
                    marketStatusFilter === tab.id
                      ? 'bg-[#73985B] text-white border-[#5F804A]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="w-full max-w-full overflow-x-auto overscroll-x-contain border border-slate-200 rounded-xl">
            <table className="w-full min-w-[660px] text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-mono text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Publicación</th>
                  <th className="py-3 px-3">Vendedor</th>
                  <th className="py-3 px-3">Precio</th>
                  <th className="py-3 px-3">Estado</th>
                  <th className="py-3 px-4 text-right">Acciones de Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredListings.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400">
                      No hay publicaciones que coincidan con el filtro seleccionado.
                    </td>
                  </tr>
                ) : (
                  filteredListings.map((listing, index) => {
                    const meta = LISTING_STATUS_META[listing.status] || LISTING_STATUS_META.active;
                    const isPaused = listing.status === 'paused';

                    return (
                      <tr key={`${listing.id}-${index}`} className="hover:bg-[#FAF6F0]/60 transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3 min-w-[210px]">
                            <img
                              src={listing.realPhotos[0] || '/images/profilefigure.jpeg'}
                              alt={listing.figureName}
                              className="w-11 h-11 rounded-lg object-cover border border-slate-200 flex-shrink-0"
                            />
                            <div className="min-w-0">
                              <p className="font-bold text-slate-900 truncate max-w-[220px]">
                                {listing.figureName}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate max-w-[220px]">
                                {listing.franchise} • {listing.scale}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-medium text-slate-800">{listing.sellerName}</p>
                          <p className="text-[10px] font-mono text-slate-400">{listing.createdAt}</p>
                        </td>
                        <td className="py-3 px-3 font-mono">
                          <span className="font-bold text-[#D97706] block">
                            ¥{listing.priceJPY.toLocaleString()}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            ~${listing.priceUSD} USD
                          </span>
                        </td>
                        <td className="py-3 px-3">
                          <span
                            className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${meta.badgeClass}`}
                          >
                            {meta.label}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1 flex-wrap justify-end">
                            <button
                              onClick={() => openEditListingModal(listing)}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-[#EEF4EB] text-slate-700 hover:text-[#1A3319] cursor-pointer"
                              title="Editar precio o estado"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                const nextStatus: ListingStatus = isPaused ? 'active' : 'paused';
                                updateListingStatus(listing.id, nextStatus);
                                notify(
                                  isPaused
                                    ? `Anuncio "${listing.figureName}" reactivado.`
                                    : `Anuncio "${listing.figureName}" pausado.`
                                );
                              }}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-amber-50 text-slate-700 hover:text-amber-700 cursor-pointer"
                              title={isPaused ? 'Reactivar anuncio' : 'Pausar anuncio'}
                            >
                              {isPaused ? (
                                <Play className="w-3.5 h-3.5" />
                              ) : (
                                <Pause className="w-3.5 h-3.5" />
                              )}
                            </button>

                            {listing.status !== 'sold' && (
                              <button
                                onClick={() => {
                                  updateListingStatus(listing.id, 'sold');
                                  notify(`Venta forzada a "Vendido" para "${listing.figureName}".`);
                                }}
                                className="p-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-700 cursor-pointer"
                                title="Forzar cierre de venta (Marcar como Vendido)"
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {listing.status !== 'cancelled' && (
                              <button
                                onClick={() => {
                                  updateListingStatus(listing.id, 'cancelled');
                                  notify(`Venta cancelada para "${listing.figureName}".`);
                                }}
                                className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer"
                                title="Cancelar venta"
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              onClick={() =>
                                setConfirmModal({
                                  title: 'Eliminar publicación de Marketplace',
                                  description: `¿Deseas eliminar permanentemente el anuncio "${listing.figureName}" de ${listing.sellerName}?`,
                                  onConfirm: () => {
                                    deleteListing(listing.id);
                                    notify(`Publicación "${listing.figureName}" eliminada.`);
                                  },
                                })
                              }
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                              title="Eliminar publicación"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= SECTION 4: CHATS Y MODERACIÓN ================= */}
      {activeSection === 'chats' && (
        <div className="bg-white border border-[#E5DFD5] rounded-2xl p-5 sm:p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Chats y Moderación C2C</h2>
              <p className="text-xs text-slate-500">
                Supervisa conversaciones entre compradores y vendedores, elimina mensajes inapropiados o cierra hilos.
              </p>
            </div>
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={chatSearch}
                onChange={(e) => setChatSearch(e.target.value)}
                placeholder="Buscar conversación o mensaje..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:bg-white focus:outline-none focus:border-[#73985B]"
              />
            </div>
          </div>

          {chatThreads.length === 0 ? (
            <div className="py-12 text-center text-slate-400 text-xs space-y-2 border border-dashed border-slate-200 rounded-xl">
              <MessageSquare className="w-8 h-8 mx-auto text-slate-300" />
              <p>No hay conversaciones registradas en este momento.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 min-h-[380px]">
              {/* Thread List */}
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 bg-slate-50/50">
                {chatThreads.map((thread) => {
                  const closed = isChatThreadClosed(thread.listingId);
                  const isSelected = activeThread?.listingId === thread.listingId;
                  return (
                    <button
                      key={thread.listingId}
                      onClick={() => setSelectedThreadId(thread.listingId)}
                      className={`w-full text-left p-3.5 transition-colors cursor-pointer space-y-1 ${
                        isSelected ? 'bg-[#EEF4EB] border-l-4 border-l-[#73985B]' : 'hover:bg-white'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {thread.listingTitle}
                        </span>
                        {closed && (
                          <span className="px-1.5 py-0.5 rounded bg-rose-50 text-rose-600 border border-rose-200 text-[9px] font-mono font-bold flex-shrink-0">
                            CERRADO
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate">
                        {Array.from(thread.participants).join(' ↔ ')}
                      </p>
                      <div className="flex items-center justify-between text-[10px] font-mono text-slate-400">
                        <span>{thread.messages.length} mensajes</span>
                        <span>{thread.lastTimestamp}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Thread Messages */}
              {activeThread && (
                <div className="lg:col-span-2 border border-slate-200 rounded-xl flex flex-col overflow-hidden bg-white">
                  <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-xs font-bold text-slate-900 truncate">
                        {activeThread.listingTitle}
                      </h3>
                      <p className="text-[11px] text-slate-500 truncate">
                        Participantes: {Array.from(activeThread.participants).join(', ')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap flex-shrink-0">
                      <button
                        onClick={() => {
                          const wasClosed = isChatThreadClosed(activeThread.listingId);
                          toggleCloseChatThread(activeThread.listingId);
                          notify(
                            wasClosed
                              ? 'Hilo reabierto correctamente.'
                              : 'Hilo cerrado por moderación.'
                          );
                        }}
                        className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                          isChatThreadClosed(activeThread.listingId)
                            ? 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 hover:bg-amber-100 text-amber-700 border-amber-200'
                        }`}
                      >
                        {isChatThreadClosed(activeThread.listingId) ? (
                          <>
                            <Unlock className="w-3.5 h-3.5" />
                            <span>Reabrir Hilo</span>
                          </>
                        ) : (
                          <>
                            <Lock className="w-3.5 h-3.5" />
                            <span>Cerrar Hilo</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() =>
                          setConfirmModal({
                            title: 'Eliminar hilo completo',
                            description: `¿Deseas eliminar todos los mensajes de la conversación "${activeThread.listingTitle}"?`,
                            onConfirm: () => {
                              deleteChatThread(activeThread.listingId);
                              setSelectedThreadId(null);
                              notify('Hilo de conversación eliminado.');
                            },
                          })
                        }
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Eliminar Hilo</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-4 space-y-3 max-h-[420px] overflow-y-auto bg-[#FAF6F0]/40 flex-1">
                    {activeThread.messages.map((msg, index) => (
                      <div
                        key={`${msg.id}-${index}`}
                        className="p-3 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-3 shadow-2xs"
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap text-[11px]">
                            <span className="font-bold text-slate-900">{msg.senderName}</span>
                            <span className="text-slate-400">→</span>
                            <span className="font-medium text-slate-600">{msg.receiverName}</span>
                            <span className="font-mono text-[10px] text-slate-400">
                              {msg.timestamp}
                            </span>
                          </div>
                          <p className="text-xs text-slate-700 leading-relaxed break-words">
                            {msg.message}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            deleteChatMessage(msg.id);
                            notify('Mensaje eliminado por moderación.');
                          }}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 flex-shrink-0 cursor-pointer"
                          title="Eliminar mensaje inapropiado"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ================= MODAL: ALTA / EDICIÓN DE FIGURA ================= */}
      {showFigureModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-[#E5DFD5] rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-4 sm:p-6 shadow-2xl space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-slate-900">
                {editingFigureId ? 'Modificar Figura del Catálogo' : 'Alta de Nueva Figura'}
              </h3>
              <button
                onClick={() => setShowFigureModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFigure} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="sm:col-span-2">
                  <label className="block text-slate-700 font-semibold mb-1">
                    Nombre Completo de la Figura *
                  </label>
                  <input
                    type="text"
                    required
                    value={figureForm.name}
                    onChange={(e) => setFigureForm({ ...figureForm, name: e.target.value })}
                    placeholder="ej: Saber / Altria Pendragon 1/7 Scale"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Personaje</label>
                  <input
                    type="text"
                    value={figureForm.character}
                    onChange={(e) => setFigureForm({ ...figureForm, character: e.target.value })}
                    placeholder="ej: Altria Pendragon"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Serie / Franquicia *
                  </label>
                  <input
                    type="text"
                    required
                    value={figureForm.franchise}
                    onChange={(e) => setFigureForm({ ...figureForm, franchise: e.target.value })}
                    placeholder="ej: Fate/Grand Order"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Fabricante *</label>
                  <input
                    type="text"
                    required
                    value={figureForm.manufacturer}
                    onChange={(e) =>
                      setFigureForm({ ...figureForm, manufacturer: e.target.value })
                    }
                    placeholder="ej: Good Smile Company"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Categoría *</label>
                  <select
                    value={figureForm.category}
                    onChange={(e) =>
                      setFigureForm({
                        ...figureForm,
                        category: e.target.value as FigureCategory,
                      })
                    }
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                  >
                    <option value="Scale">Scale</option>
                    <option value="Nendoroid">Nendoroid</option>
                    <option value="Figma">Figma</option>
                    <option value="Prize">Prize</option>
                    <option value="Goods">Goods</option>
                    <option value="CD">CD</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Escala</label>
                  <input
                    type="text"
                    value={figureForm.scale}
                    onChange={(e) => setFigureForm({ ...figureForm, scale: e.target.value })}
                    placeholder="ej: 1/7, Non-Scale"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Precio (JPY) *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={figureForm.priceJPY}
                    onChange={(e) => setFigureForm({ ...figureForm, priceJPY: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">
                    Fecha de Salida *
                  </label>
                  <input
                    type="date"
                    required
                    value={figureForm.releaseDate}
                    onChange={(e) => setFigureForm({ ...figureForm, releaseDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Dimensiones</label>
                  <input
                    type="text"
                    value={figureForm.dimensions}
                    onChange={(e) => setFigureForm({ ...figureForm, dimensions: e.target.value })}
                    placeholder="ej: H=240mm"
                    className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                  />
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-slate-700 font-semibold">
                    Imagen del Artículo
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={figureForm.image}
                      onChange={(e) => setFigureForm({ ...figureForm, image: e.target.value })}
                      placeholder="/images/ejemplo.jpg o https://..."
                      className="flex-1 p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:bg-white focus:outline-none focus:border-[#73985B]"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[#EEF4EB] hover:bg-[#73985B] text-[#1A3319] hover:text-white border border-[#73985B]/30 font-semibold transition-colors cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>Subir imagen</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFigureImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                  {figureForm.image && (
                    <div className="flex items-center gap-3 p-2 rounded-xl bg-slate-50 border border-slate-200">
                      <img
                        src={figureForm.image}
                        alt="Preview"
                        className="w-14 h-14 rounded-lg object-cover border border-slate-200"
                      />
                      <span className="text-[11px] text-slate-500 font-mono truncate flex-1">
                        Vista previa lista para guardar
                      </span>
                      <button
                        type="button"
                        onClick={() => setFigureForm({ ...figureForm, image: '' })}
                        className="text-rose-500 hover:text-rose-700 text-[11px] font-semibold cursor-pointer"
                      >
                        Quitar
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowFigureModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#73985B] hover:bg-[#5F804A] text-white font-bold shadow-xs cursor-pointer"
                >
                  {editingFigureId ? 'Guardar Cambios' : 'Crear Figura'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDITAR PUNTOS DE USUARIO ================= */}
      {pointsEditorUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-[#E5DFD5] rounded-2xl max-w-sm w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900">
                Ajustar Puntos — {pointsEditorUser.displayName}
              </h3>
              <button
                onClick={() => setPointsEditorUser(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600">
                Saldo actual:{' '}
                <strong className="font-mono text-[#D97706]">
                  {pointsEditorUser.points.toLocaleString()} PTS
                </strong>
              </p>
              <div>
                <label className="block text-slate-700 font-semibold mb-1">
                  Cantidad de puntos (PTS)
                </label>
                <input
                  type="number"
                  min={0}
                  value={pointsDeltaInput}
                  onChange={(e) => setPointsDeltaInput(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono focus:outline-none focus:border-[#73985B]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const val = Math.abs(Number(pointsDeltaInput) || 0);
                    adminUpdateUserPoints(pointsEditorUser.uid, val, 'delta');
                    notify(`+${val} PTS acreditados a ${pointsEditorUser.displayName}.`);
                    setPointsEditorUser(null);
                  }}
                  className="py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                >
                  + Sumar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const val = Math.abs(Number(pointsDeltaInput) || 0);
                    adminUpdateUserPoints(pointsEditorUser.uid, -val, 'delta');
                    notify(`-${val} PTS restados a ${pointsEditorUser.displayName}.`);
                    setPointsEditorUser(null);
                  }}
                  className="py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold cursor-pointer"
                >
                  - Restar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const val = Math.max(0, Number(pointsDeltaInput) || 0);
                    adminUpdateUserPoints(pointsEditorUser.uid, val, 'set');
                    notify(`Saldo de ${pointsEditorUser.displayName} fijado en ${val} PTS.`);
                    setPointsEditorUser(null);
                  }}
                  className="py-2 rounded-xl bg-[#73985B] hover:bg-[#5F804A] text-white font-bold cursor-pointer"
                >
                  Fijar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL: EDITAR PUBLICACIÓN MARKETPLACE ================= */}
      {editingListing && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="bg-white border border-[#E5DFD5] rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4 my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 truncate pr-2">
                Editar Anuncio — {editingListing.figureName}
              </h3>
              <button
                onClick={() => setEditingListing(null)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveListingEdit} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Precio (JPY)</label>
                <input
                  type="number"
                  min={0}
                  required
                  value={editListingPrice}
                  onChange={(e) => setEditListingPrice(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 font-mono focus:outline-none focus:border-[#73985B]"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Estado del Anuncio</label>
                <select
                  value={editListingStatus}
                  onChange={(e) => setEditListingStatus(e.target.value as ListingStatus)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-[#73985B]"
                >
                  <option value="active">Activo (En venta)</option>
                  <option value="pending_confirmation">Pendiente de confirmación</option>
                  <option value="reserved">Reservado</option>
                  <option value="sold">Vendido</option>
                  <option value="paused">Pausado</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1">Descripción</label>
                <textarea
                  rows={3}
                  value={editListingDesc}
                  onChange={(e) => setEditListingDesc(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-[#73985B]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingListing(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#73985B] hover:bg-[#5F804A] text-white font-bold cursor-pointer"
                >
                  Guardar Cambios
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL: CONFIRMACIÓN DE BAJA ================= */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-rose-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">{confirmModal.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {confirmModal.description}
                </p>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 text-xs">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium cursor-pointer"
              >
                Cancelar
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer inline-flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Confirmar Eliminación</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
