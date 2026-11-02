import React, { createContext, useContext, useState, useEffect } from 'react';
import { Coins, Sparkles, X } from 'lucide-react';
import { UserProfile, ShowcaseConfig } from '../types';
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
import { doc, getDoc, setDoc } from 'firebase/firestore';

export interface PointToastData {
  id: string;
  amount: number;
  reason: string;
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
      return 'Error en la autenticación. Inténtalo nuevamente.';
  }
}

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, username: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfileData: (updates: Partial<UserProfile>) => Promise<void>;
  addPoints: (amount: number, reason?: string) => void;
  pointToast: PointToastData | null;
  clearPointToast: () => void;
  unlockShowcaseWithPoints: (showcaseId: string) => boolean;
  updateShowcaseSlots: (showcaseId: string, slots: ShowcaseConfig['slots']) => void;
  toggleAdminRole: () => void;
  loginAsDemoUser: (asAdmin?: boolean) => void;
}

const DEFAULT_SHOWCASES: ShowcaseConfig[] = [
  {
    id: 'showcase-featured',
    type: 'featured_figures',
    title: 'Expositor Principal de Figuras',
    unlocked: true,
    pointCost: 0,
    description: 'Muestra tus 5 piezas maestras más preciadas en pedestal de honor.',
    maxSlots: 5,
    slots: [
      { slotIndex: 0, itemType: 'figure', itemId: 'fig-001' },
      { slotIndex: 1, itemType: 'figure', itemId: 'fig-002' },
      { slotIndex: 2, itemType: 'figure', itemId: 'fig-003' },
    ],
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

const DEFAULT_DEMO_USER: UserProfile = {
  uid: 'user-01',
  email: 'collector@collectorhub.jp',
  displayName: 'Kenshiro_Collector',
  avatarUrl: '/images/profilefigure.jpeg',
  coverUrl: '/images/community2.jpeg',
  bio: 'Coleccionista de figuras escala 1/7 y 1/4 desde 2018. Enfoque en Fate Series, Evangelion y creaciones de Alter y Max Factory. Vitrinas selladas en ambiente climatizado.',
  role: 'admin', // Demo default has admin access to explore RF-15, RF-16, RF-36
  points: 850,
  loginStreak: 5,
  lastLoginDate: new Date().toISOString().split('T')[0],
  isPublic: true,
  customLists: ['Favoritos de Fate', 'Joyas de Vitrina Principal', 'Futuras Ventas'],
  showcases: DEFAULT_SHOWCASES,
  createdAt: '2023-04-12',
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [user, setUser] = useState<UserProfile | null>(() => {
    const saved = localStorage.getItem('collectorhub_user_v2');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.avatarUrl && !parsed.avatarUrl.includes('unsplash.com')) {
          return parsed;
        }
      } catch (e) {
        // fallback
      }
    }
    localStorage.removeItem('collectorhub_user');
    localStorage.removeItem('nipponvault_user');
    return DEFAULT_DEMO_USER;
  });
  const [loading, setLoading] = useState(true);

  // Sync to local storage for quick persistence
  useEffect(() => {
    if (user) {
      localStorage.setItem('collectorhub_user_v2', JSON.stringify(user));
    } else {
      localStorage.removeItem('collectorhub_user_v2');
    }
  }, [user]);

  // Login Streak Check (RF-38)
  useEffect(() => {
    if (!user) return;
    const today = new Date().toISOString().split('T')[0];
    if (user.lastLoginDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
      const isConsecutive = user.lastLoginDate === yesterday;
      const newStreak = isConsecutive ? user.loginStreak + 1 : 1;
      const streakBonus = 50;

      setUser((prev) =>
        prev
          ? {
            ...prev,
            loginStreak: newStreak,
            lastLoginDate: today,
            points: prev.points + streakBonus,
          }
          : null
      );
    }
  }, []);

  // Firebase auth listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data() as UserProfile;
            setUser(data);
          } else {
            // New user profile
            const newProfile: UserProfile = {
              uid: fbUser.uid,
              email: fbUser.email || 'collector@collectorhub.jp',
              displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Coleccionista',
              avatarUrl: '/images/profilefoto2.jpeg',
              coverUrl: '/images/community2.jpeg',
              bio: 'Nuevo coleccionista en CollectorHub.',
              role: 'user',
              points: 200, // Welcome points
              loginStreak: 1,
              lastLoginDate: new Date().toISOString().split('T')[0],
              isPublic: true,
              customLists: ['Favoritos'],
              showcases: DEFAULT_SHOWCASES,
              createdAt: new Date().toISOString().split('T')[0],
            };
            try {
              await setDoc(doc(db, 'users', fbUser.uid), newProfile);
            } catch (err) {
              console.warn('Firestore write error, using local state:', err);
            }
            setUser(newProfile);
          }
        } catch (e) {
          console.warn('Firebase error fetching user document, fallback to local user', e);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, pass);
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found' ||
        code === 'auth/invalid-email' ||
        code === 'auth/too-many-requests'
      ) {
        throw new Error(getAuthErrorMessage(code));
      }
      console.warn('Firebase Auth error, fallback a estado local reactivo:', err);
      const customUser: UserProfile = {
        ...DEFAULT_DEMO_USER,
        email,
        displayName: email.split('@')[0],
      };
      localStorage.setItem('collectorhub_user_v2', JSON.stringify(customUser));
      setUser(customUser);
    }
  };

  const registerWithEmail = async (email: string, pass: string, username: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const newProfile: UserProfile = {
        uid: cred.user.uid,
        email,
        displayName: username || email.split('@')[0],
        avatarUrl: '/images/profilefigure.jpeg',
        coverUrl: '/images/community2.jpeg',
        bio: 'Nuevo coleccionista en CollectorHub.',
        role: 'user',
        points: 100, // Saldo inicial de bienvenida (+100 PTS)
        loginStreak: 1,
        lastLoginDate: new Date().toISOString().split('T')[0],
        isPublic: true,
        customLists: ['Favoritos'],
        showcases: DEFAULT_SHOWCASES,
        createdAt: new Date().toISOString().split('T')[0],
      };
      try {
        await setDoc(doc(db, 'users', cred.user.uid), newProfile);
      } catch (err) {
        console.warn('Firestore write error:', err);
      }
      localStorage.setItem('collectorhub_user_v2', JSON.stringify(newProfile));
      setUser(newProfile);
      addPoints(0, '¡Bienvenido a CollectorHub! +100 PTS de bienvenida acreditados');
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/email-already-in-use' ||
        code === 'auth/weak-password' ||
        code === 'auth/invalid-email'
      ) {
        throw new Error(getAuthErrorMessage(code));
      }
      console.warn('Firebase register error, fallback a estado local reactivo:', err);
      const fallbackProfile: UserProfile = {
        uid: `user-${Date.now()}`,
        email,
        displayName: username || email.split('@')[0],
        avatarUrl: '/images/profilefigure.jpeg',
        coverUrl: '/images/community2.jpeg',
        bio: 'Nuevo coleccionista en CollectorHub.',
        role: 'user',
        points: 100, // Saldo inicial de bienvenida (+100 PTS)
        loginStreak: 1,
        lastLoginDate: new Date().toISOString().split('T')[0],
        isPublic: true,
        customLists: ['Favoritos'],
        showcases: DEFAULT_SHOWCASES,
        createdAt: new Date().toISOString().split('T')[0],
      };
      localStorage.setItem('collectorhub_user_v2', JSON.stringify(fallbackProfile));
      setUser(fallbackProfile);
      addPoints(0, '¡Bienvenido a CollectorHub! +100 PTS de bienvenida acreditados');
    }
  };

  const signInWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
      const fbUser = cred.user;

      let profileData: UserProfile;
      try {
        const snap = await getDoc(doc(db, 'users', fbUser.uid));
        if (snap.exists()) {
          profileData = snap.data() as UserProfile;
        } else {
          profileData = {
            uid: fbUser.uid,
            email: fbUser.email || '',
            displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Coleccionista',
            avatarUrl: fbUser.photoURL || '/images/profilefigure.jpeg',
            coverUrl: '/images/community2.jpeg',
            bio: 'Coleccionista verificado en CollectorHub.',
            role: 'user',
            points: 100,
            loginStreak: 1,
            lastLoginDate: new Date().toISOString().split('T')[0],
            isPublic: true,
            customLists: ['Favoritos'],
            showcases: DEFAULT_SHOWCASES,
            createdAt: new Date().toISOString().split('T')[0],
          };
          try {
            await setDoc(doc(db, 'users', fbUser.uid), profileData);
          } catch (e) {
            console.warn('Firestore setDoc error:', e);
          }
        }
      } catch (e) {
        profileData = {
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: fbUser.displayName || 'Coleccionista',
          avatarUrl: fbUser.photoURL || '/images/profilefigure.jpeg',
          coverUrl: '/images/community2.jpeg',
          bio: 'Coleccionista verificado en CollectorHub.',
          role: 'user',
          points: 100,
          loginStreak: 1,
          lastLoginDate: new Date().toISOString().split('T')[0],
          isPublic: true,
          customLists: ['Favoritos'],
          showcases: DEFAULT_SHOWCASES,
          createdAt: new Date().toISOString().split('T')[0],
        };
      }

      localStorage.setItem('collectorhub_user_v2', JSON.stringify(profileData));
      setUser(profileData);
      addPoints(0, '¡Bienvenido con Google a CollectorHub! +100 PTS de bienvenida acreditados');
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        throw new Error('Se canceló la ventana de autenticación de Google.');
      }
      console.warn('Google Auth fallback a cuenta local:', err);
      const fallbackGoogleUser: UserProfile = {
        uid: `google-${Date.now()}`,
        email: 'collector.google@gmail.com',
        displayName: 'Google Collector',
        avatarUrl: '/images/profilefigure.jpeg',
        coverUrl: '/images/community2.jpeg',
        bio: 'Cuenta verificada con Google en CollectorHub.',
        role: 'user',
        points: 100,
        loginStreak: 1,
        lastLoginDate: new Date().toISOString().split('T')[0],
        isPublic: true,
        customLists: ['Favoritos'],
        showcases: DEFAULT_SHOWCASES,
        createdAt: new Date().toISOString().split('T')[0],
      };
      localStorage.setItem('collectorhub_user_v2', JSON.stringify(fallbackGoogleUser));
      setUser(fallbackGoogleUser);
      addPoints(0, '¡Bienvenido con Google a CollectorHub! +100 PTS de bienvenida acreditados');
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      // ignore
    }
    setUser(null);
  };

  const resetPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err) {
      console.warn('Password reset fallback:', err);
    }
  };

  const updateProfileData = async (updates: Partial<UserProfile>) => {
    if (!user) return;
    const updated = { ...user, ...updates };
    setUser(updated);
    if (firebaseUser) {
      try {
        await setDoc(doc(db, 'users', firebaseUser.uid), updated, { merge: true });
      } catch (e) {
        console.warn('Could not save profile to firestore:', e);
      }
    }
  };

  const [pointToast, setPointToast] = useState<PointToastData | null>(null);

  const clearPointToast = () => setPointToast(null);

  const addPoints = (amount: number, reason = '¡Recompensa de coleccionista!') => {
    if (!user) return;
    const newPoints = Math.max(0, user.points + amount);
    updateProfileData({ points: newPoints });

    if (amount > 0) {
      const toastData: PointToastData = {
        id: `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        amount,
        reason,
      };
      setPointToast(toastData);
      setTimeout(() => {
        setPointToast((curr) => (curr?.id === toastData.id ? null : curr));
      }, 4500);
    }
  };

  // RF-40: Unlock showcase using points inside profile edit modal
  const unlockShowcaseWithPoints = (showcaseId: string): boolean => {
    if (!user) return false;
    const showcase = user.showcases.find((s) => s.id === showcaseId);
    if (!showcase || showcase.unlocked) return false;

    if (user.points < showcase.pointCost) {
      return false; // Not enough points
    }

    const updatedPoints = user.points - showcase.pointCost;
    const updatedShowcases = user.showcases.map((s) =>
      s.id === showcaseId ? { ...s, unlocked: true } : s
    );

    updateProfileData({
      points: updatedPoints,
      showcases: updatedShowcases,
    });
    return true;
  };

  // RF-40: Update interactive slots for a showcase
  const updateShowcaseSlots = (showcaseId: string, slots: ShowcaseConfig['slots']) => {
    if (!user) return;
    const updatedShowcases = user.showcases.map((s) =>
      s.id === showcaseId ? { ...s, slots } : s
    );
    updateProfileData({ showcases: updatedShowcases });
  };

  // RF-8: Toggle admin role for testing admin privileges (RF-15, RF-16, RF-36)
  const toggleAdminRole = () => {
    if (!user) return;
    const nextRole = user.role === 'admin' ? 'user' : 'admin';
    updateProfileData({ role: nextRole });
  };

  const loginAsDemoUser = (asAdmin = true) => {
    setUser({
      ...DEFAULT_DEMO_USER,
      role: asAdmin ? 'admin' : 'user',
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        loading,
        loginWithEmail,
        registerWithEmail,
        signInWithGoogle,
        logout,
        resetPassword,
        updateProfileData,
        addPoints,
        pointToast,
        clearPointToast,
        unlockShowcaseWithPoints,
        updateShowcaseSlots,
        toggleAdminRole,
        loginAsDemoUser,
      }}
    >
      {children}

      {/* RF-39: Floating Toast for active points reward - Clean Japanese Matcha Style */}
      {pointToast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3.5 px-4 py-3 rounded-xl bg-white border border-[#406D50]/30 shadow-xl shadow-slate-300/40 backdrop-blur-md animate-bounce-short transition-all max-w-sm">
          <div className="w-10 h-10 rounded-lg bg-[#EAF3ED] border border-[#406D50]/20 flex items-center justify-center flex-shrink-0 text-[#2D5A3E]">
            <Coins className="w-5 h-5 text-[#D97706]" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-mono font-extrabold text-sm text-[#D97706] tracking-tight">
                +{pointToast.amount} PTS
              </span>
              <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-[#EAF3ED] text-[#2D5A3E] border border-[#406D50]/20 font-bold">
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
