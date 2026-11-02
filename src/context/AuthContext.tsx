import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile, ShowcaseConfig } from '../types';
import { auth, db } from '../lib/firebase';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  user: UserProfile | null;
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfileData: (updates: Partial<UserProfile>) => Promise<void>;
  addPoints: (amount: number, reason?: string) => void;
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
      { slotIndex: 1, itemType: 'figure', itemId: 'fig-003' },
      { slotIndex: 2, itemType: 'figure', itemId: 'fig-006' },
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
  avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
  coverUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600&auto=format&fit=crop&q=80',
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
    const saved = localStorage.getItem('collectorhub_user') || localStorage.getItem('nipponvault_user');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return DEFAULT_DEMO_USER;
  });
  const [loading, setLoading] = useState(true);

  // Sync to local storage for quick persistence
  useEffect(() => {
    if (user) {
      localStorage.setItem('collectorhub_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('collectorhub_user');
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
              avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&auto=format&fit=crop&q=80',
              coverUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600&auto=format&fit=crop&q=80',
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
      // If Firebase Auth throws because of unconfigured auth providers or network, demo fallback
      console.warn('Firebase Auth error, logging into local account:', err);
      const customUser: UserProfile = {
        ...DEFAULT_DEMO_USER,
        email,
        displayName: email.split('@')[0],
      };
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
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        coverUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600&auto=format&fit=crop&q=80',
        bio: 'Nuevo coleccionista en CollectorHub.',
        role: 'user',
        points: 200,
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
      setUser(newProfile);
    } catch (err: any) {
      console.warn('Firebase register error, fallback to simulated account:', err);
      const fallbackProfile: UserProfile = {
        uid: `user-${Date.now()}`,
        email,
        displayName: username,
        avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&auto=format&fit=crop&q=80',
        coverUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1600&auto=format&fit=crop&q=80',
        bio: 'Nuevo coleccionista en CollectorHub.',
        role: 'user',
        points: 200,
        loginStreak: 1,
        lastLoginDate: new Date().toISOString().split('T')[0],
        isPublic: true,
        customLists: ['Favoritos'],
        showcases: DEFAULT_SHOWCASES,
        createdAt: new Date().toISOString().split('T')[0],
      };
      setUser(fallbackProfile);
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

  const addPoints = (amount: number) => {
    if (!user) return;
    const newPoints = Math.max(0, user.points + amount);
    updateProfileData({ points: newPoints });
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
        logout,
        resetPassword,
        updateProfileData,
        addPoints,
        unlockShowcaseWithPoints,
        updateShowcaseSlots,
        toggleAdminRole,
        loginAsDemoUser,
      }}
    >
      {children}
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
