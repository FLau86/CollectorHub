import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { Coins, X } from 'lucide-react';
import {
  UserProfile,
  ShowcaseConfig,
  PointMovement,
  UserCollectionItem,
  WishlistAlert,
  MarketplaceListing,
  UserPhoto,
  Review,
  ChatMessage,
} from '../types';
import { DEMO_COMMUNITY_USERS } from '../data/seedFigures';
import { auth, db } from '../lib/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc, deleteDoc } from 'firebase/firestore';

export interface PointToastData {
  id: string;
  amount: number;
  reason: string;
}

export const ACTIVE_SESSION_KEY = 'collectorhub_active_session_v1';
export const USERS_REGISTRY_KEY = 'collectorhub_users_registry_v1';
export const LOCAL_CREDENTIALS_KEY = 'collectorhub_local_credentials_v1';
export const DELETED_EMAILS_KEY = 'collectorhub_deleted_emails';
export const DELETED_UIDS_KEY = 'collectorhub_deleted_uids';

export const USER_PURGED_EVENT = 'collectorhub:purge-user';

export const OFFICIAL_ADMIN_UID = 'admin-collector-official';
export const OFFICIAL_ADMIN_EMAIL = 'collector@collectorhub.jp';

export function readDeletedEmails(): string[] {
  try {
    const raw = localStorage.getItem(DELETED_EMAILS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed
          .filter((item): item is string => typeof item === 'string')
          .map((e) => e.toLowerCase().trim())
          .filter((e) => Boolean(e) && e !== OFFICIAL_ADMIN_EMAIL)
      )
    );
  } catch {
    return [];
  }
}

export function writeDeletedEmails(emails: string[]): string[] {
  const normalized = Array.from(
    new Set(
      emails
        .map((e) => e.toLowerCase().trim())
        .filter((e) => Boolean(e) && e !== OFFICIAL_ADMIN_EMAIL)
    )
  );
  try {
    localStorage.setItem(DELETED_EMAILS_KEY, JSON.stringify(normalized));
  } catch (err) {
    console.warn('No se pudo actualizar collectorhub_deleted_emails:', err);
  }
  return normalized;
}

export function isEmailDeleted(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.toLowerCase().trim();
  if (!normalized || normalized === OFFICIAL_ADMIN_EMAIL) return false;
  return readDeletedEmails().includes(normalized);
}

export function addEmailToDeletedList(email: string): string[] {
  const normalized = email.toLowerCase().trim();
  if (!normalized || normalized === OFFICIAL_ADMIN_EMAIL) return readDeletedEmails();
  const current = readDeletedEmails();
  if (current.includes(normalized)) return current;
  return writeDeletedEmails([...current, normalized]);
}

export function removeEmailFromDeletedList(email: string): string[] {
  const normalized = email.toLowerCase().trim();
  if (!normalized) return readDeletedEmails();
  const current = readDeletedEmails();
  if (!current.includes(normalized)) return current;
  return writeDeletedEmails(current.filter((e) => e !== normalized));
}

export function readDeletedUids(): string[] {
  try {
    const raw = localStorage.getItem(DELETED_UIDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return Array.from(
      new Set(
        parsed.filter(
          (id): id is string => typeof id === 'string' && Boolean(id) && id !== OFFICIAL_ADMIN_UID
        )
      )
    );
  } catch {
    return [];
  }
}

export function addUidToDeletedList(uid: string): void {
  if (!uid || uid === OFFICIAL_ADMIN_UID) return;
  const current = readDeletedUids();
  if (!current.includes(uid)) {
    try {
      localStorage.setItem(DELETED_UIDS_KEY, JSON.stringify([...current, uid]));
    } catch {
      // ignore storage quota errors
    }
  }
}

export function removeUidFromDeletedList(uid: string): void {
  if (!uid) return;
  const current = readDeletedUids();
  if (current.includes(uid)) {
    try {
      localStorage.setItem(
        DELETED_UIDS_KEY,
        JSON.stringify(current.filter((id) => id !== uid))
      );
    } catch {
      // ignore storage errors
    }
  }
}

/**
 * Purges all data associated with a user's uid and email from localStorage
 * and broadcasts a synchronous DOM event so CollectionContext updates live state immediately.
 */
export function purgeUserStorageAndBroadcast(uid: string, email?: string): void {
  const normalizedEmail = (email || '').toLowerCase().trim();

  // 1. Purge personal collection items
  try {
    const colRaw = localStorage.getItem('collectorhub_collection_v2');
    if (colRaw) {
      const colParsed: UserCollectionItem[] = JSON.parse(colRaw);
      if (Array.isArray(colParsed)) {
        const filtered = colParsed.filter((item) => item.userId !== uid);
        localStorage.setItem('collectorhub_collection_v2', JSON.stringify(filtered));
      }
    }
  } catch {
    // ignore malformed json
  }

  // 2. Purge personal wishlist alerts / notifications
  try {
    const alertsRaw = localStorage.getItem('collectorhub_wishlist_alerts_v3');
    if (alertsRaw) {
      const alertsParsed: WishlistAlert[] = JSON.parse(alertsRaw);
      if (Array.isArray(alertsParsed)) {
        const filtered = alertsParsed.filter((a) => a.userId !== uid);
        localStorage.setItem('collectorhub_wishlist_alerts_v3', JSON.stringify(filtered));
      }
    }
  } catch {
    // ignore
  }

  // 3. Purge user's marketplace listings & release pending reservations made by this user
  try {
    const listingsRaw = localStorage.getItem('collectorhub_listings_v2');
    if (listingsRaw) {
      const listingsParsed: MarketplaceListing[] = JSON.parse(listingsRaw);
      if (Array.isArray(listingsParsed)) {
        const cleaned = listingsParsed
          .filter((l) => l.sellerId !== uid)
          .map((l) => {
            if (l.pendingBuyerId === uid && l.status === 'pending_confirmation') {
              return {
                ...l,
                status: 'active' as const,
                pendingBuyerId: undefined,
                pendingBuyerName: undefined,
              };
            }
            return l;
          });
        localStorage.setItem('collectorhub_listings_v2', JSON.stringify(cleaned));
      }
    }
  } catch {
    // ignore
  }

  // 4. Purge user's community photos & likes
  try {
    const photosRaw = localStorage.getItem('collectorhub_user_photos_v2');
    if (photosRaw) {
      const photosParsed: UserPhoto[] = JSON.parse(photosRaw);
      if (Array.isArray(photosParsed)) {
        const cleaned = photosParsed
          .filter((p) => p.userId !== uid)
          .map((p) => {
            if (p.likedUserIds?.includes(uid)) {
              const nextLiked = p.likedUserIds.filter((id) => id !== uid);
              return {
                ...p,
                likes: Math.max(0, p.likes - 1),
                likedUserIds: nextLiked,
              };
            }
            return p;
          });
        localStorage.setItem('collectorhub_user_photos_v2', JSON.stringify(cleaned));
      }
    }
  } catch {
    // ignore
  }

  // 5. Purge user's reviews & helpful votes
  try {
    const reviewsRaw = localStorage.getItem('collectorhub_reviews_v2');
    if (reviewsRaw) {
      const reviewsParsed: Review[] = JSON.parse(reviewsRaw);
      if (Array.isArray(reviewsParsed)) {
        const cleaned = reviewsParsed
          .filter((r) => r.userId !== uid)
          .map((r) => {
            if (r.helpfulUserIds?.includes(uid)) {
              const nextHelpful = r.helpfulUserIds.filter((id) => id !== uid);
              return {
                ...r,
                helpfulVotes: nextHelpful.length,
                helpfulUserIds: nextHelpful,
              };
            }
            return r;
          });
        localStorage.setItem('collectorhub_reviews_v2', JSON.stringify(cleaned));
      }
    }
  } catch {
    // ignore
  }

  // 6. Purge user's chat messages
  try {
    const chatsRaw = localStorage.getItem('collectorhub_chats_v2');
    if (chatsRaw) {
      const chatsParsed: ChatMessage[] = JSON.parse(chatsRaw);
      if (Array.isArray(chatsParsed)) {
        const cleaned = chatsParsed.filter(
          (m) => m.senderId !== uid && m.receiverId !== uid
        );
        localStorage.setItem('collectorhub_chats_v2', JSON.stringify(cleaned));
      }
    }
  } catch {
    // ignore
  }

  // 7. Purge local fallback credentials for this email
  if (normalizedEmail) {
    try {
      const credsRaw = localStorage.getItem(LOCAL_CREDENTIALS_KEY);
      if (credsRaw) {
        const creds: Record<string, string> = JSON.parse(credsRaw);
        if (creds && typeof creds === 'object' && normalizedEmail in creds) {
          delete creds[normalizedEmail];
          localStorage.setItem(LOCAL_CREDENTIALS_KEY, JSON.stringify(creds));
        }
      }
    } catch {
      // ignore
    }
  }

  // 8. Clear active session if it belongs to the deleted user
  try {
    const sessionRaw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (sessionRaw) {
      const sessionUser: UserProfile = JSON.parse(sessionRaw);
      if (
        sessionUser?.uid === uid ||
        (normalizedEmail && sessionUser?.email?.toLowerCase().trim() === normalizedEmail)
      ) {
        localStorage.removeItem(ACTIVE_SESSION_KEY);
      }
    }
  } catch {
    // ignore
  }

  // 9. Purge any custom user-scoped keys containing uid or email
  try {
    const keysToDelete: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key) continue;
      if (
        key === USERS_REGISTRY_KEY ||
        key === DELETED_EMAILS_KEY ||
        key === DELETED_UIDS_KEY ||
        key === LOCAL_CREDENTIALS_KEY ||
        key === ACTIVE_SESSION_KEY
      ) {
        continue;
      }
      if (
        (uid && key.includes(uid)) ||
        (normalizedEmail && key.toLowerCase().includes(normalizedEmail))
      ) {
        keysToDelete.push(key);
      }
    }
    keysToDelete.forEach((k) => localStorage.removeItem(k));
  } catch {
    // ignore
  }

  // 10. Notify CollectionContext to update live in-memory React states
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent(USER_PURGED_EVENT, {
        detail: { uid, email: normalizedEmail },
      })
    );
  }
}

export function getAuthErrorMessage(code: string): string {
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
      return 'Correo electrónico o contraseña incorrectos.';
    case 'auth/user-not-found':
      return 'No existe ninguna cuenta registrada con este correo.';
    case 'auth/email-already-in-use':
      return 'Este correo electrónico ya está registrado.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos fallidos. Inténtalo más tarde.';
    case 'auth/popup-closed-by-user':
      return 'Se cerró la ventana de inicio de sesión de Google.';
    case 'auth/cancelled-popup-request':
      return 'Solicitud de autenticación cancelada.';
    case 'auth/network-request-failed':
      return 'Error de conexión de red.';
    default:
      return 'Error en la autenticación. Verifica tus credenciales e inténtalo nuevamente.';
  }
}

export const DEFAULT_GENERIC_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'%3E%3Crect width='100' height='100' rx='20' fill='%23FAF6F0'/%3E%3Ccircle cx='50' cy='38' r='18' fill='%23A8C39F'/%3E%3Cpath d='M22 84 C22 66 34 58 50 58 C66 58 78 66 78 84' fill='%2373985B'/%3E%3C/svg%3E";

export function determineUserRole(email: string | null | undefined): 'admin' | 'user' {
  if (!email) return 'user';
  return email.toLowerCase().trim() === OFFICIAL_ADMIN_EMAIL ? 'admin' : 'user';
}

export const NEW_USER_SHOWCASES: ShowcaseConfig[] = [
  {
    id: 'showcase-featured',
    type: 'featured_figures',
    title: 'Expositor Principal de Figuras',
    unlocked: false,
    pointCost: 100,
    description: 'Muestra tus piezas maestras en pedestal de honor.',
    maxSlots: 5,
    slots: [],
  },
  {
    id: 'showcase-photos',
    type: 'real_photos',
    title: 'Galería de Fotografía Real',
    unlocked: false,
    pointCost: 350,
    description: 'Expositor fotográfico dedicado a tus mejores tomas macro y vitrinas.',
    maxSlots: 4,
    slots: [],
  },
  {
    id: 'showcase-favorites',
    type: 'favorites_grid',
    title: 'Grilla de Santo Grial / Grails',
    unlocked: false,
    pointCost: 500,
    description: 'Expositor de alta densidad para tus adquisiciones más raras y exclusivas.',
    maxSlots: 6,
    slots: [],
  },
  {
    id: 'showcase-year',
    type: 'year_top',
    title: 'Lanzamientos Destacados del Año',
    unlocked: false,
    pointCost: 650,
    description: 'Exhibe tus figuras favoritas adquiridas durante la temporada actual.',
    maxSlots: 4,
    slots: [],
  },
];

export function cloneFreshShowcases(): ShowcaseConfig[] {
  return NEW_USER_SHOWCASES.map((s) => ({
    ...s,
    unlocked: false,
    slots: [],
  }));
}

const DEFAULT_ADMIN_SHOWCASES: ShowcaseConfig[] = [
  {
    id: 'showcase-featured',
    type: 'featured_figures',
    title: 'Expositor Principal de Figuras',
    unlocked: true,
    pointCost: 0,
    description: 'Muestra tus 5 piezas maestras más preciadas en pedestal de honor.',
    maxSlots: 5,
    slots: [],
  },
  {
    id: 'showcase-photos',
    type: 'real_photos',
    title: 'Galería de Fotografía Real',
    unlocked: true,
    pointCost: 350,
    description: 'Expositor fotográfico dedicado a tus mejores tomas macro y vitrinas.',
    maxSlots: 4,
    slots: [],
  },
  {
    id: 'showcase-favorites',
    type: 'favorites_grid',
    title: 'Grilla de Santo Grial / Grails',
    unlocked: true,
    pointCost: 500,
    description: 'Expositor de alta densidad para tus adquisiciones más raras y exclusivas.',
    maxSlots: 6,
    slots: [],
  },
  {
    id: 'showcase-year',
    type: 'year_top',
    title: 'Lanzamientos Destacados del Año',
    unlocked: true,
    pointCost: 650,
    description: 'Exhibe tus figuras favoritas adquiridas durante la temporada actual.',
    maxSlots: 4,
    slots: [],
  },
];

export const OFFICIAL_ADMIN_PROFILE: UserProfile = {
  uid: OFFICIAL_ADMIN_UID,
  email: OFFICIAL_ADMIN_EMAIL,
  displayName: 'Collector Admin',
  role: 'admin',
  points: 9999,
  avatarUrl: '',
  coverUrl: '',
  isPrivate: false,
  isPublic: true,
  bio: 'Cuenta administradora oficial de CollectorHub.',
  loginStreak: 1,
  lastLoginDate: new Date().toISOString().split('T')[0],
  status: 'active',
  pointHistory: [],
  customLists: ['Favoritos'],
  showcases: DEFAULT_ADMIN_SHOWCASES,
  createdAt: '2023-01-01',
};

function buildInitialUsersRegistry(): UserProfile[] {
  const deletedEmails = new Set(readDeletedEmails());
  const deletedUids = new Set(readDeletedUids());
  const communityList: UserProfile[] = Object.values(DEMO_COMMUNITY_USERS)
    .filter(
      (u) =>
        !deletedEmails.has(u.email.toLowerCase().trim()) && !deletedUids.has(u.uid)
    )
    .map((u) => ({
      ...u,
      status: u.status || 'active',
      isPrivate: !u.isPublic,
      pointHistory: u.pointHistory || [],
    }));
  return [OFFICIAL_ADMIN_PROFILE, ...communityList];
}

function withTimeout<T>(promise: Promise<T>, ms = 6000): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject({ code: 'auth/timeout', message: 'Tiempo de espera agotado en Firebase Auth.' });
    }, ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

interface AuthContextType {
  user: UserProfile | null;
  allUsers: UserProfile[];
  deletedEmails: string[];
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  isLoading: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, username: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  registerWithGoogle: () => Promise<void>;
  signInWithGoogle: (mode?: 'login' | 'register') => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfileData: (updates: Partial<UserProfile>) => Promise<void>;
  addPoints: (amount: number, reason?: string) => void;
  pointToast: PointToastData | null;
  clearPointToast: () => void;
  unlockShowcaseWithPoints: (showcaseId: string) => boolean;
  updateShowcaseSlots: (showcaseId: string, slots: ShowcaseConfig['slots']) => void;
  // Admin User Management
  adminUpdateUserPoints: (uid: string, amount: number, mode?: 'delta' | 'set') => void;
  adminUpdateUserRole: (uid: string, role: 'user' | 'admin') => void;
  adminToggleSuspendUser: (uid: string) => void;
  adminDeleteUser: (uid: string) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

  // Strict initial state: ALWAYS null on initialization (no mock/demo auto-login)
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [pointToast, setPointToast] = useState<PointToastData | null>(null);
  const [deletedEmails, setDeletedEmails] = useState<string[]>(() => readDeletedEmails());

  // Prevents onAuthStateChanged from interfering while an explicit login/register call is in flight
  const authActionInFlightRef = useRef<boolean>(false);

  // Managed users registry for Admin Panel
  const [allUsers, setAllUsers] = useState<UserProfile[]>(() => {
    const deletedEmailSet = new Set(readDeletedEmails());
    const deletedUidSet = new Set(readDeletedUids());
    const saved = localStorage.getItem(USERS_REGISTRY_KEY);
    if (saved) {
      try {
        const parsed: UserProfile[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const cleaned = parsed.filter(
            (u) =>
              u.uid === OFFICIAL_ADMIN_UID ||
              u.email.toLowerCase().trim() === OFFICIAL_ADMIN_EMAIL ||
              (!deletedEmailSet.has(u.email.toLowerCase().trim()) &&
                !deletedUidSet.has(u.uid))
          );
          const hasAdmin = cleaned.some(
            (u) => u.uid === OFFICIAL_ADMIN_UID || u.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL
          );
          return hasAdmin ? cleaned : [OFFICIAL_ADMIN_PROFILE, ...cleaned];
        }
      } catch {
        // fallback to seed
      }
    }
    return buildInitialUsersRegistry();
  });

  // Persist users registry (protected against QuotaExceededError)
  useEffect(() => {
    try {
      localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(allUsers));
    } catch (e) {
      console.warn('No se pudo sincronizar el registro completo de usuarios en almacenamiento local:', e);
    }
  }, [allUsers]);

  // Clean legacy auto-login keys and restore ONLY an explicit valid user session
  useEffect(() => {
    localStorage.removeItem('collectorhub_user_v2');
    localStorage.removeItem('collectorhub_user');
    localStorage.removeItem('nipponvault_user');

    const savedSession = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (savedSession) {
      try {
        const parsed: UserProfile = JSON.parse(savedSession);
        if (parsed && parsed.uid && parsed.email) {
          const isDeleted = isEmailDeleted(parsed.email);
          const registryMatch = allUsers.find(
            (u) =>
              u.uid === parsed.uid ||
              u.email.toLowerCase().trim() === parsed.email.toLowerCase().trim()
          );
          const isSuspended =
            parsed.status === 'suspended' || registryMatch?.status === 'suspended';

          if (!isDeleted && !isSuspended) {
            setUser(registryMatch ? { ...parsed, ...registryMatch } : parsed);
          } else {
            localStorage.removeItem(ACTIVE_SESSION_KEY);
            signOut(auth).catch(() => {});
          }
        }
      } catch {
        localStorage.removeItem(ACTIVE_SESSION_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  // Upsert a user into the global users registry
  const upsertUserInRegistry = (profile: UserProfile) => {
    setAllUsers((prev) => {
      const idx = prev.findIndex(
        (u) =>
          u.uid === profile.uid ||
          u.email.toLowerCase().trim() === profile.email.toLowerCase().trim()
      );
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], ...profile };
        return copy;
      }
      return [profile, ...prev];
    });
  };

  // Replace a user profile completely in the global users registry (used on clean re-registration)
  const replaceUserInRegistry = (profile: UserProfile) => {
    setAllUsers((prev) => {
      const normEmail = profile.email.toLowerCase().trim();
      const filtered = prev.filter(
        (u) => u.uid !== profile.uid && u.email.toLowerCase().trim() !== normEmail
      );
      return [profile, ...filtered];
    });
  };

  // Persist active session strictly after explicit auth actions (with QuotaExceededError guard)
  const persistActiveSession = (profile: UserProfile, cleanReplace = false) => {
    try {
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(profile));
    } catch (err) {
      console.error('Error al guardar sesión en almacenamiento local:', err);
      throw new Error(
        'No se pudieron guardar los cambios porque la imagen excede el espacio disponible. Intenta con una imagen más liviana.'
      );
    }
    if (cleanReplace) {
      replaceUserInRegistry(profile);
    } else {
      upsertUserInRegistry(profile);
    }
    setUser(profile);
  };

  const triggerPointToast = (amount: number, reason: string) => {
    const toastData: PointToastData = {
      id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      amount,
      reason,
    };
    setPointToast(toastData);
    setTimeout(() => {
      setPointToast((curr) => (curr?.id === toastData.id ? null : curr));
    }, 4500);
  };

  // Firebase auth state listener (does NOT auto-login guest if no explicit session was saved)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (!fbUser || authActionInFlightRef.current) {
        return;
      }

      const hasExplicitSession = Boolean(localStorage.getItem(ACTIVE_SESSION_KEY));
      if (!hasExplicitSession) {
        return;
      }

      if (isEmailDeleted(fbUser.email)) {
        await signOut(auth).catch(() => {});
        localStorage.removeItem(ACTIVE_SESSION_KEY);
        setUser(null);
        return;
      }

      try {
        const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
        if (userDoc.exists()) {
          const data = userDoc.data() as UserProfile;
          if (data.status === 'suspended' || isEmailDeleted(data.email)) {
            await signOut(auth).catch(() => {});
            localStorage.removeItem(ACTIVE_SESSION_KEY);
            setUser(null);
            return;
          }
          const enforcedRole =
            determineUserRole(fbUser.email) === 'admin' ? 'admin' : data.role || 'user';
          const syncedProfile: UserProfile = {
            ...data,
            role: enforcedRole,
          };
          persistActiveSession(syncedProfile);
        }
      } catch (e) {
        console.warn('Firebase error syncing user document:', e);
      }
    });

    return () => unsubscribe();
  }, []);

  const buildFreshWelcomeProfile = (
    uid: string,
    email: string,
    displayName: string
  ): UserProfile => {
    const today = new Date().toISOString().split('T')[0];
    const trimmedEmail = email.trim();
    const welcomeMovement: PointMovement = {
      id: `pm-welcome-${Date.now()}`,
      amount: 100,
      reason: '+100 PTS - Bono de bienvenida',
      date: today,
    };
    return {
      uid,
      email: trimmedEmail,
      displayName: displayName.trim() || trimmedEmail.split('@')[0] || 'Coleccionista',
      avatarUrl: DEFAULT_GENERIC_AVATAR,
      coverUrl: '',
      bio: 'Nuevo coleccionista en CollectorHub.',
      role: determineUserRole(trimmedEmail),
      points: 100,
      loginStreak: 1,
      lastLoginDate: today,
      isPublic: true,
      isPrivate: false,
      status: 'active',
      pointHistory: [welcomeMovement],
      customLists: ['Favoritos'],
      showcases: cloneFreshShowcases(),
      createdAt: today,
    };
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setIsLoading(true);
    authActionInFlightRef.current = true;
    try {
      const trimmedEmail = email.trim();
      const normalizedEmail = trimmedEmail.toLowerCase();
      const isOfficialAdminCredentials =
        normalizedEmail === OFFICIAL_ADMIN_EMAIL && pass === 'Timaeus78';

      // 1. Block deleted accounts immediately
      if (!isOfficialAdminCredentials && isEmailDeleted(normalizedEmail)) {
        await signOut(auth).catch(() => {});
        localStorage.removeItem(ACTIVE_SESSION_KEY);
        throw new Error('Esta cuenta no existe.');
      }

      // 2. Check suspension in local registry
      const registeredUser = allUsers.find(
        (u) => u.email.toLowerCase().trim() === normalizedEmail
      );
      if (registeredUser && registeredUser.status === 'suspended' && !isOfficialAdminCredentials) {
        await signOut(auth).catch(() => {});
        localStorage.removeItem(ACTIVE_SESSION_KEY);
        throw new Error('Esta cuenta ha sido suspendida por un administrador.');
      }

      try {
        const cred = await withTimeout(signInWithEmailAndPassword(auth, trimmedEmail, pass), 6000);
        const fbUser = cred.user;

        if (isOfficialAdminCredentials) {
          const existingAdmin = allUsers.find((u) => u.uid === OFFICIAL_ADMIN_UID);
          const adminProfile: UserProfile = existingAdmin
            ? { ...OFFICIAL_ADMIN_PROFILE, ...existingAdmin, role: 'admin', status: 'active' }
            : OFFICIAL_ADMIN_PROFILE;
          persistActiveSession(adminProfile);
          return;
        }

        // Double-check deleted list against authenticated Firebase email
        if (isEmailDeleted(fbUser.email || normalizedEmail)) {
          await signOut(auth).catch(() => {});
          localStorage.removeItem(ACTIVE_SESSION_KEY);
          throw new Error('Esta cuenta no existe.');
        }

        let profile: UserProfile | null = null;
        try {
          const snap = await getDoc(doc(db, 'users', fbUser.uid));
          if (snap.exists()) {
            profile = snap.data() as UserProfile;
          }
        } catch {
          // ignore firestore read failure
        }

        // Merge local admin moderation status/role/points if tracked locally
        if (profile && registeredUser) {
          profile = {
            ...profile,
            status: registeredUser.status || profile.status,
            role:
              determineUserRole(fbUser.email) === 'admin'
                ? 'admin'
                : registeredUser.role || profile.role || 'user',
            points: registeredUser.points,
            pointHistory: registeredUser.pointHistory || profile.pointHistory || [],
          };
        } else if (!profile) {
          profile = registeredUser || {
            uid: fbUser.uid,
            email: fbUser.email || trimmedEmail,
            displayName: fbUser.displayName || trimmedEmail.split('@')[0] || 'Coleccionista',
            avatarUrl: DEFAULT_GENERIC_AVATAR,
            coverUrl: '',
            bio: 'Coleccionista en CollectorHub.',
            role: determineUserRole(fbUser.email),
            points: 100,
            loginStreak: 1,
            lastLoginDate: new Date().toISOString().split('T')[0],
            isPublic: true,
            isPrivate: false,
            status: 'active',
            pointHistory: [],
            customLists: ['Favoritos'],
            showcases: cloneFreshShowcases(),
            createdAt: new Date().toISOString().split('T')[0],
          };
        }

        if (profile.status === 'suspended' || registeredUser?.status === 'suspended') {
          await signOut(auth).catch(() => {});
          localStorage.removeItem(ACTIVE_SESSION_KEY);
          throw new Error('Esta cuenta ha sido suspendida por un administrador.');
        }

        persistActiveSession(profile);
      } catch (err: any) {
        if (
          err?.message === 'Esta cuenta no existe.' ||
          err?.message === 'Esta cuenta ha sido suspendida por un administrador.'
        ) {
          throw err;
        }

        // Guaranteed access for Official Admin account upon ANY Firebase rejection or timeout
        if (isOfficialAdminCredentials) {
          const existingAdmin = allUsers.find((u) => u.uid === OFFICIAL_ADMIN_UID);
          const adminProfile: UserProfile = existingAdmin
            ? {
                ...OFFICIAL_ADMIN_PROFILE,
                ...existingAdmin,
                uid: OFFICIAL_ADMIN_UID,
                email: OFFICIAL_ADMIN_EMAIL,
                displayName: existingAdmin.displayName || 'Collector Admin',
                role: 'admin',
                isPrivate: false,
                isPublic: true,
                status: 'active',
              }
            : OFFICIAL_ADMIN_PROFILE;
          persistActiveSession(adminProfile);
          return;
        }

        // Check locally registered accounts (when Firebase Auth wasn't reachable at registration time)
        if (!isEmailDeleted(normalizedEmail)) {
          try {
            const savedCredsRaw = localStorage.getItem(LOCAL_CREDENTIALS_KEY);
            if (savedCredsRaw) {
              const savedCreds: Record<string, string> = JSON.parse(savedCredsRaw);
              if (
                savedCreds[normalizedEmail] &&
                savedCreds[normalizedEmail] === pass &&
                registeredUser
              ) {
                if (registeredUser.status === 'suspended') {
                  await signOut(auth).catch(() => {});
                  localStorage.removeItem(ACTIVE_SESSION_KEY);
                  throw new Error('Esta cuenta ha sido suspendida por un administrador.');
                }
                persistActiveSession(registeredUser);
                return;
              }
            }
          } catch (localErr: any) {
            if (localErr?.message === 'Esta cuenta ha sido suspendida por un administrador.') {
              throw localErr;
            }
          }
        }

        const code = err?.code || '';
        if (code) {
          throw new Error(getAuthErrorMessage(code));
        }
        throw new Error(err?.message || 'Correo electrónico o contraseña incorrectos.');
      }
    } finally {
      authActionInFlightRef.current = false;
      setIsLoading(false);
    }
  };

  const registerWithEmail = async (email: string, pass: string, username: string) => {
    setIsLoading(true);
    authActionInFlightRef.current = true;
    try {
      const trimmedEmail = email.trim();
      const normalizedEmail = trimmedEmail.toLowerCase();

      if (!trimmedEmail || !trimmedEmail.includes('@')) {
        throw new Error('El formato del correo electrónico no es válido.');
      }
      if (pass.length < 6) {
        throw new Error('La contraseña debe tener al menos 6 caracteres.');
      }

      const wasDeleted = isEmailDeleted(normalizedEmail);

      // Block suspended accounts from bypassing suspension via register
      if (!wasDeleted) {
        const existingLocal = allUsers.find(
          (u) => u.email.toLowerCase().trim() === normalizedEmail
        );
        if (existingLocal?.status === 'suspended') {
          await signOut(auth).catch(() => {});
          throw new Error('Esta cuenta ha sido suspendida por un administrador.');
        }
      }

      try {
        const cred = await withTimeout(
          createUserWithEmailAndPassword(auth, trimmedEmail, pass),
          6000
        );

        // Clean any leftover data if email had previously been deleted
        if (wasDeleted) {
          purgeUserStorageAndBroadcast(cred.user.uid, normalizedEmail);
          const updatedDeleted = removeEmailFromDeletedList(normalizedEmail);
          setDeletedEmails(updatedDeleted);
          removeUidFromDeletedList(cred.user.uid);
        }

        const newProfile: UserProfile = {
          ...buildFreshWelcomeProfile(cred.user.uid, trimmedEmail, username),
          role: 'user',
        };

        try {
          await withTimeout(setDoc(doc(db, 'users', cred.user.uid), newProfile), 4000);
        } catch (fsErr) {
          console.warn('Firestore write error during register:', fsErr);
        }

        persistActiveSession(newProfile, true);
        triggerPointToast(100, 'Bono de bienvenida');
      } catch (err: any) {
        const code = err?.code || '';

        // Clean re-registration flow when account was previously deleted by Admin
        // and still exists in Firebase Auth (`auth/email-already-in-use`)
        if (code === 'auth/email-already-in-use' && wasDeleted) {
          let verifiedUid: string;
          try {
            const verifyCred = await withTimeout(
              signInWithEmailAndPassword(auth, trimmedEmail, pass),
              6000
            );
            verifiedUid = verifyCred.user.uid;
          } catch {
            await signOut(auth).catch(() => {});
            localStorage.removeItem(ACTIVE_SESSION_KEY);
            throw new Error(
              'Este correo ya estuvo registrado; ingresa tu contraseña anterior para reactivar una cuenta nueva o usa otro correo.'
            );
          }

          // Verified identity -> wipe any residual records for this uid/email and remove from deleted list
          purgeUserStorageAndBroadcast(verifiedUid, normalizedEmail);
          const updatedDeleted = removeEmailFromDeletedList(normalizedEmail);
          setDeletedEmails(updatedDeleted);
          removeUidFromDeletedList(verifiedUid);

          const freshProfile: UserProfile = {
            ...buildFreshWelcomeProfile(verifiedUid, trimmedEmail, username),
            role: 'user',
          };

          try {
            // Full overwrite (no merge) so zero trace of previous Firestore document remains
            await withTimeout(setDoc(doc(db, 'users', verifiedUid), freshProfile), 4000);
          } catch (fsErr) {
            console.warn('Firestore overwrite error during re-register:', fsErr);
          }

          persistActiveSession(freshProfile, true);
          triggerPointToast(100, 'Bono de bienvenida');
          return;
        }

        if (
          code === 'auth/email-already-in-use' ||
          code === 'auth/weak-password' ||
          code === 'auth/invalid-email'
        ) {
          throw new Error(getAuthErrorMessage(code));
        }

        // Fallback reactive local registration if Firebase is unavailable
        if (!wasDeleted) {
          const alreadyExistsLocally = allUsers.some(
            (u) => u.email.toLowerCase().trim() === normalizedEmail
          );
          if (alreadyExistsLocally) {
            throw new Error('Este correo electrónico ya está registrado.');
          }
        }

        const newLocalUid = `user-${Date.now()}`;
        if (wasDeleted) {
          purgeUserStorageAndBroadcast(newLocalUid, normalizedEmail);
          const updatedDeleted = removeEmailFromDeletedList(normalizedEmail);
          setDeletedEmails(updatedDeleted);
        }

        const fallbackProfile: UserProfile = {
          ...buildFreshWelcomeProfile(newLocalUid, trimmedEmail, username),
          role: 'user',
        };

        try {
          const savedCredsRaw = localStorage.getItem(LOCAL_CREDENTIALS_KEY);
          const savedCreds: Record<string, string> = savedCredsRaw ? JSON.parse(savedCredsRaw) : {};
          savedCreds[normalizedEmail] = pass;
          localStorage.setItem(LOCAL_CREDENTIALS_KEY, JSON.stringify(savedCreds));
        } catch {
          // ignore storage issue
        }

        persistActiveSession(fallbackProfile, true);
        triggerPointToast(100, 'Bono de bienvenida');
      }
    } finally {
      authActionInFlightRef.current = false;
      setIsLoading(false);
    }
  };

  const handleGoogleAuth = async (mode: 'login' | 'register') => {
    setIsLoading(true);
    authActionInFlightRef.current = true;
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const fbUser = cred.user;
      const googleEmail = (fbUser.email || '').trim();
      const normalizedEmail = googleEmail.toLowerCase();
      const enforcedRole = determineUserRole(googleEmail);
      const wasDeleted = isEmailDeleted(normalizedEmail);

      // MODE: LOGIN -> Strictly block if email is in collectorhub_deleted_emails
      if (mode === 'login' && wasDeleted) {
        await signOut(auth).catch(() => {});
        localStorage.removeItem(ACTIVE_SESSION_KEY);
        throw new Error('Esta cuenta no existe.');
      }

      // MODE: REGISTER & Email was deleted -> Clean re-registration from zero!
      if (mode === 'register' && wasDeleted) {
        purgeUserStorageAndBroadcast(fbUser.uid, normalizedEmail);
        const updatedDeleted = removeEmailFromDeletedList(normalizedEmail);
        setDeletedEmails(updatedDeleted);
        removeUidFromDeletedList(fbUser.uid);

        const freshProfile: UserProfile = {
          ...buildFreshWelcomeProfile(
            fbUser.uid,
            googleEmail,
            fbUser.displayName || googleEmail.split('@')[0] || 'Coleccionista'
          ),
          role: 'user',
        };

        try {
          await withTimeout(setDoc(doc(db, 'users', fbUser.uid), freshProfile), 4000);
        } catch (e) {
          console.warn('Firestore overwrite error during Google re-register:', e);
        }

        persistActiveSession(freshProfile, true);
        triggerPointToast(100, 'Bono de bienvenida');
        return;
      }

      // Check suspension in local registry first
      const registeredUser = allUsers.find(
        (u) => u.uid === fbUser.uid || u.email.toLowerCase().trim() === normalizedEmail
      );
      if (registeredUser?.status === 'suspended') {
        await signOut(auth).catch(() => {});
        localStorage.removeItem(ACTIVE_SESSION_KEY);
        throw new Error('Esta cuenta ha sido suspendida por un administrador.');
      }

      let profileData: UserProfile;
      try {
        const snap = await getDoc(doc(db, 'users', fbUser.uid));
        if (snap.exists()) {
          const existing = snap.data() as UserProfile;
          if (existing.status === 'suspended') {
            await signOut(auth).catch(() => {});
            localStorage.removeItem(ACTIVE_SESSION_KEY);
            throw new Error('Esta cuenta ha sido suspendida por un administrador.');
          }
          profileData = {
            ...existing,
            ...(registeredUser
              ? {
                  status: registeredUser.status || existing.status,
                  points: registeredUser.points,
                  pointHistory: registeredUser.pointHistory || existing.pointHistory || [],
                }
              : {}),
            role:
              enforcedRole === 'admin'
                ? 'admin'
                : registeredUser?.role || existing.role || 'user',
          };
        } else if (registeredUser) {
          profileData = {
            ...registeredUser,
            role: enforcedRole === 'admin' ? 'admin' : registeredUser.role || 'user',
          };
        } else {
          profileData = {
            ...buildFreshWelcomeProfile(
              fbUser.uid,
              googleEmail,
              fbUser.displayName || googleEmail.split('@')[0] || 'Coleccionista'
            ),
            avatarUrl: fbUser.photoURL || DEFAULT_GENERIC_AVATAR,
            role: enforcedRole,
          };
          try {
            await withTimeout(setDoc(doc(db, 'users', fbUser.uid), profileData), 4000);
          } catch (e) {
            console.warn('Firestore setDoc error:', e);
          }
          triggerPointToast(100, 'Bono de bienvenida');
        }
      } catch (e: any) {
        if (
          e?.message === 'Esta cuenta no existe.' ||
          e?.message === 'Esta cuenta ha sido suspendida por un administrador.'
        ) {
          throw e;
        }
        profileData =
          registeredUser || {
            ...buildFreshWelcomeProfile(
              fbUser.uid,
              googleEmail,
              fbUser.displayName || 'Coleccionista'
            ),
            avatarUrl: fbUser.photoURL || DEFAULT_GENERIC_AVATAR,
            role: enforcedRole,
          };
      }

      persistActiveSession(profileData);
    } catch (err: any) {
      if (
        err?.message === 'Esta cuenta no existe.' ||
        err?.message === 'Esta cuenta ha sido suspendida por un administrador.'
      ) {
        throw err;
      }
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        throw new Error('Se canceló la ventana de autenticación de Google.');
      }
      throw new Error(getAuthErrorMessage(code));
    } finally {
      authActionInFlightRef.current = false;
      setIsLoading(false);
    }
  };

  const loginWithGoogle = async () => handleGoogleAuth('login');
  const registerWithGoogle = async () => handleGoogleAuth('register');
  const signInWithGoogle = async (mode: 'login' | 'register' = 'login') =>
    handleGoogleAuth(mode);

  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // ignore firebase signout error
    }
    localStorage.removeItem(ACTIVE_SESSION_KEY);
    localStorage.removeItem('collectorhub_user_v2');
    localStorage.removeItem('collectorhub_user');
    localStorage.removeItem('nipponvault_user');
    setUser(null);
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      console.warn('Password reset fallback:', err);
    }
  };

  const updateProfileData = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const syncedUpdates: Partial<UserProfile> = { ...updates };
    if (typeof updates.isPublic === 'boolean') {
      syncedUpdates.isPrivate = !updates.isPublic;
    } else if (typeof updates.isPrivate === 'boolean') {
      syncedUpdates.isPublic = !updates.isPrivate;
    }
    const updated = { ...user, ...syncedUpdates };
    persistActiveSession(updated);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid), updated, { merge: true });
      } catch (e) {
        console.warn('Could not save profile to firestore:', e);
      }
    }
  };

  const clearPointToast = () => setPointToast(null);

  const addPoints = (amount: number, reason = '¡Recompensa de coleccionista!') => {
    if (!user) return;
    const newPoints = Math.max(0, user.points + amount);
    const movement: PointMovement = {
      id: `pm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      amount,
      reason,
      date: new Date().toISOString().split('T')[0],
    };
    const nextHistory = [movement, ...(user.pointHistory || [])].slice(0, 50);
    updateProfileData({ points: newPoints, pointHistory: nextHistory });

    if (amount > 0) {
      triggerPointToast(amount, reason);
    }
  };

  const unlockShowcaseWithPoints = (showcaseId: string): boolean => {
    if (!user) return false;
    const showcase = user.showcases.find((s) => s.id === showcaseId);
    if (!showcase || showcase.unlocked) return false;

    if (user.points < showcase.pointCost) {
      return false;
    }

    const updatedPoints = user.points - showcase.pointCost;
    const updatedShowcases = user.showcases.map((s) =>
      s.id === showcaseId ? { ...s, unlocked: true } : s
    );
    const movement: PointMovement = {
      id: `pm-unlock-${Date.now()}`,
      amount: -showcase.pointCost,
      reason: `Canje de vitrina: ${showcase.title}`,
      date: new Date().toISOString().split('T')[0],
    };

    updateProfileData({
      points: updatedPoints,
      showcases: updatedShowcases,
      pointHistory: [movement, ...(user.pointHistory || [])].slice(0, 50),
    });
    return true;
  };

  const updateShowcaseSlots = (showcaseId: string, slots: ShowcaseConfig['slots']) => {
    if (!user) return;
    const updatedShowcases = user.showcases.map((s) =>
      s.id === showcaseId ? { ...s, slots } : s
    );
    updateProfileData({ showcases: updatedShowcases });
  };

  // ================= ADMIN USER MANAGEMENT =================

  const adminUpdateUserPoints = (uid: string, amount: number, mode: 'delta' | 'set' = 'delta') => {
    if (!user || user.role !== 'admin') return;
    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.uid !== uid) return u;
        const nextPoints =
          mode === 'set' ? Math.max(0, amount) : Math.max(0, u.points + amount);
        const diff = nextPoints - u.points;
        const movement: PointMovement = {
          id: `pm-admin-${Date.now()}`,
          amount: diff,
          reason: `Ajuste administrativo (${diff >= 0 ? '+' : ''}${diff} PTS)`,
          date: new Date().toISOString().split('T')[0],
        };
        const updatedUser: UserProfile = {
          ...u,
          points: nextPoints,
          pointHistory: [movement, ...(u.pointHistory || [])].slice(0, 50),
        };
        if (user.uid === uid) {
          localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(updatedUser));
          setUser(updatedUser);
        }
        setDoc(doc(db, 'users', uid), { points: nextPoints, pointHistory: updatedUser.pointHistory }, { merge: true }).catch(() => {});
        return updatedUser;
      })
    );
  };

  const adminUpdateUserRole = (uid: string, role: 'user' | 'admin') => {
    if (!user || user.role !== 'admin') return;
    if (uid === OFFICIAL_ADMIN_UID && role !== 'admin') return;

    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.uid !== uid) return u;
        if (u.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL && role !== 'admin') return u;
        const updatedUser: UserProfile = { ...u, role };
        if (user.uid === uid) {
          localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(updatedUser));
          setUser(updatedUser);
        }
        setDoc(doc(db, 'users', uid), { role }, { merge: true }).catch(() => {});
        return updatedUser;
      })
    );
  };

  const adminToggleSuspendUser = (uid: string) => {
    if (!user || user.role !== 'admin') return;
    if (uid === OFFICIAL_ADMIN_UID || uid === user.uid) return;

    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.uid !== uid) return u;
        if (u.email.toLowerCase() === OFFICIAL_ADMIN_EMAIL) return u;
        const nextStatus = u.status === 'suspended' ? 'active' : 'suspended';
        setDoc(doc(db, 'users', uid), { status: nextStatus }, { merge: true }).catch(() => {});
        return { ...u, status: nextStatus };
      })
    );
  };

  const adminDeleteUser = (uid: string): boolean => {
    if (!user || user.role !== 'admin') return false;
    const target = allUsers.find((u) => u.uid === uid);
    if (!target) return false;

    const normalizedTargetEmail = target.email.toLowerCase().trim();

    // Strictly block self-deletion or official admin deletion
    if (
      target.uid === OFFICIAL_ADMIN_UID ||
      normalizedTargetEmail === OFFICIAL_ADMIN_EMAIL ||
      target.uid === user.uid
    ) {
      return false;
    }

    // 1. Record deleted email (normalized lowercase) & deleted uid in localStorage
    const nextDeletedEmails = addEmailToDeletedList(normalizedTargetEmail);
    setDeletedEmails(nextDeletedEmails);
    addUidToDeletedList(target.uid);

    // 2. Remove user profile (including showcases, slots, pointHistory, customLists) from active registry
    setAllUsers((prev) => {
      const next = prev.filter(
        (u) =>
          u.uid !== target.uid &&
          u.email.toLowerCase().trim() !== normalizedTargetEmail
      );
      try {
        localStorage.setItem(USERS_REGISTRY_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });

    // 3. Purge all associated data in localStorage & broadcast live update to CollectionContext
    purgeUserStorageAndBroadcast(target.uid, normalizedTargetEmail);

    // 4. Best-effort Firestore document cleanup
    deleteDoc(doc(db, 'users', target.uid)).catch(() => {});

    return true;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        allUsers,
        deletedEmails,
        firebaseUser,
        loading: isLoading,
        isLoading,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        registerWithGoogle,
        signInWithGoogle,
        logout,
        resetPassword,
        updateProfileData,
        addPoints,
        pointToast,
        clearPointToast,
        unlockShowcaseWithPoints,
        updateShowcaseSlots,
        adminUpdateUserPoints,
        adminUpdateUserRole,
        adminToggleSuspendUser,
        adminDeleteUser,
      }}
    >
      {children}

      {/* Floating Toast for active points reward */}
      {pointToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3.5 px-4 py-3 rounded-xl bg-white border border-[#73985B]/40 shadow-xl shadow-slate-300/40 backdrop-blur-md animate-bounce-short transition-all max-w-sm">
          <div className="w-10 h-10 rounded-lg bg-[#EEF4EB] border border-[#73985B]/20 flex items-center justify-center flex-shrink-0 text-[#1A3319]">
            <Coins className="w-5 h-5 text-[#D97706]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-extrabold text-sm text-[#D97706] tracking-tight">
                +{pointToast.amount} PTS
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#EEF4EB] text-[#1A3319] border border-[#73985B]/20 font-bold">
                Recompensa
              </span>
            </div>
            <p className="text-xs text-slate-700 font-medium truncate mt-0.5">
              {pointToast.reason}
            </p>
          </div>
          <button
            onClick={clearPointToast}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-md text-xs cursor-pointer"
            title="Cerrar notificación"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
