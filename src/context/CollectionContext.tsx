import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Figure,
  UserCollectionItem,
  CollectionStatus,
  MarketplaceListing,
  ListingStatus,
  Review,
  UserPhoto,
  ChatMessage,
  ReputationRating,
  WishlistAlert,
} from '../types';
import {
  INITIAL_FIGURES,
  INITIAL_LISTINGS,
  INITIAL_REVIEWS,
  INITIAL_USER_PHOTOS,
} from '../data/seedFigures';
import {
  useAuth,
  DEFAULT_GENERIC_AVATAR,
  USER_PURGED_EVENT,
  readDeletedUids,
} from './AuthContext';

interface CollectionContextType {
  figures: Figure[];
  collectionItems: UserCollectionItem[];
  listings: MarketplaceListing[];
  reviews: Review[];
  userPhotos: UserPhoto[];
  chats: ChatMessage[];
  closedChatThreads: string[];
  wishlistAlerts: WishlistAlert[];
  // Collection actions
  setFigureStatus: (figureId: string, status: CollectionStatus | null) => void;
  getFigureStatus: (figureId: string) => CollectionStatus | null;
  getCustomListsForFigure: (figureId: string) => string[];
  toggleCustomListForFigure: (figureId: string, listName: string) => void;
  removeFigureFromCollection: (figureId: string) => void;
  createCustomList: (listName: string) => void;
  // Stats
  collectionStats: {
    totalOwned: number;
    totalOrdered: number;
    totalWished: number;
    totalValueJPY: number;
    totalValueUSD: number;
  };
  // Figure management (Admin RF-15, RF-16, ABM)
  addFigure: (figure: Omit<Figure, 'id' | 'rating' | 'reviewsCount'>) => void;
  updateFigure: (id: string, updates: Partial<Figure>) => void;
  deleteFigure: (id: string) => void;
  toggleHideFigure: (id: string) => void;
  // Marketplace actions
  createListing: (listing: Omit<MarketplaceListing, 'id' | 'createdAt' | 'sellerReputation'>) => void;
  updateListingStatus: (
    id: string,
    status: ListingStatus,
    buyerId?: string,
    buyerName?: string
  ) => void;
  updateListingDetails: (id: string, priceJPY: number, description: string) => void;
  adminUpdateListing: (id: string, updates: Partial<MarketplaceListing>) => void;
  deleteListing: (id: string) => void;
  leaveReputation: (rating: Omit<ReputationRating, 'id' | 'date'>) => void;
  // Chat actions & Moderation
  sendMessage: (listingId: string, listingTitle: string, receiverId: string, receiverName: string, text: string) => void;
  getMessagesForListing: (listingId: string) => ChatMessage[];
  deleteChatMessage: (messageId: string) => void;
  toggleCloseChatThread: (listingId: string) => void;
  deleteChatThread: (listingId: string) => void;
  isChatThreadClosed: (listingId: string) => boolean;
  // Review actions
  addReview: (figureId: string, rating: number, comment: string) => void;
  deleteReview: (reviewId: string) => void;
  toggleHelpfulReview: (reviewId: string) => void;
  // Community Photos
  addUserPhoto: (figureId: string, figureName: string, photoUrl: string, caption: string) => void;
  deleteUserPhoto: (photoId: string) => void;
  toggleLikePhoto: (photoId: string) => void;
  // Notifications
  markAlertAsRead: (alertId: string) => void;
  clearAllAlerts: () => void;
  // Admin User Data Purge
  purgeUserData: (uid: string, email?: string) => void;
}

const CollectionContext = createContext<CollectionContextType | undefined>(undefined);

/**
 * Guarantees unique items by `id` (preserving first occurrence order)
 * to eliminate any duplicate keys from legacy localStorage caches or seed merges.
 */
function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const map = new Map<string, T>();
  for (const item of items) {
    if (item && typeof item.id === 'string' && !map.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values());
}

export const CollectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, addPoints, updateProfileData } = useAuth();

  // 1. Figures (deduplicated via Map by item.id)
  const [figures, setFigures] = useState<Figure[]>(() => {
    const cleanSeedFigures = dedupeById(INITIAL_FIGURES);
    const saved = localStorage.getItem('collectorhub_figures_v2');
    if (saved) {
      try {
        const parsed: Figure[] = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const hasUnsplash = parsed.some(
            (f) =>
              (f.image && f.image.includes('unsplash.com')) ||
              (f.gallery && f.gallery.some((g) => g.includes('unsplash.com')))
          );
          if (!hasUnsplash) {
            const uniqueParsed = dedupeById(parsed);
            const existingIds = new Set(uniqueParsed.map((f) => f.id));
            const missing = cleanSeedFigures.filter((f) => !existingIds.has(f.id));
            return dedupeById(missing.length > 0 ? [...uniqueParsed, ...missing] : uniqueParsed);
          }
        }
      } catch (e) {
        // fallback
      }
    }
    // Clean old caches with unsplash URLs
    localStorage.removeItem('collectorhub_figures');
    localStorage.removeItem('nipponvault_figures');
    return cleanSeedFigures;
  });

  // 2. Collection Items (Owned, Ordered, Wished)
  const [collectionItems, setCollectionItems] = useState<UserCollectionItem[]>(() => {
    const deletedUidSet = new Set(readDeletedUids());
    const saved = localStorage.getItem('collectorhub_collection_v2');
    if (saved) {
      try {
        const parsed: UserCollectionItem[] = JSON.parse(saved);
        return Array.isArray(parsed)
          ? dedupeById(parsed.filter((item) => !deletedUidSet.has(item.userId)))
          : [];
      } catch (e) {
        // fallback
      }
    }
    // Default initial collection for user
    return [
      {
        id: 'c-1',
        userId: 'user-01',
        figureId: 'fig-001',
        status: 'owned',
        addedAt: '2024-06-20',
        customLists: ['Favoritos de Fate', 'Joyas de Vitrina Principal'],
        purchasePriceJPY: 32000,
      },
      {
        id: 'c-2',
        userId: 'user-01',
        figureId: 'fig-003',
        status: 'owned',
        addedAt: '2025-01-25',
        customLists: ['Joyas de Vitrina Principal'],
        purchasePriceJPY: 24800,
      },
      {
        id: 'c-3',
        userId: 'user-01',
        figureId: 'fig-004',
        status: 'ordered',
        addedAt: '2025-02-10',
        customLists: [],
        purchasePriceJPY: 42350,
      },
      {
        id: 'c-4',
        userId: 'user-01',
        figureId: 'fig-002',
        status: 'wished',
        addedAt: '2024-09-01',
        customLists: [],
      },
      {
        id: 'c-5',
        userId: 'user-01',
        figureId: 'fig-010',
        status: 'wished',
        addedAt: '2024-10-12',
        customLists: [],
      },
    ];
  });

  // 3. Marketplace Listings
  const [listings, setListings] = useState<MarketplaceListing[]>(() => {
    const deletedUidSet = new Set(readDeletedUids());
    const saved = localStorage.getItem('collectorhub_listings_v2');
    if (saved) {
      try {
        const parsed: MarketplaceListing[] = JSON.parse(saved);
        const hasUnsplash = parsed.some(
          (l) =>
            (l.sellerAvatar && l.sellerAvatar.includes('unsplash.com')) ||
            (l.realPhotos && l.realPhotos.some((p) => p.includes('unsplash.com')))
        );
        if (!hasUnsplash) {
          const cleaned = dedupeById(parsed.filter((l) => !deletedUidSet.has(l.sellerId)));
          const existingIds = new Set(cleaned.map((l) => l.id));
          const missing = dedupeById(INITIAL_LISTINGS).filter(
            (l) => !existingIds.has(l.id) && !deletedUidSet.has(l.sellerId)
          );
          return dedupeById(missing.length > 0 ? [...cleaned, ...missing] : cleaned);
        }
      } catch (e) {
        // fallback
      }
    }
    localStorage.removeItem('collectorhub_listings');
    localStorage.removeItem('nipponvault_listings');
    return dedupeById(INITIAL_LISTINGS.filter((l) => !deletedUidSet.has(l.sellerId)));
  });

  // 4. Reviews
  const [reviews, setReviews] = useState<Review[]>(() => {
    const deletedUidSet = new Set(readDeletedUids());
    const saved = localStorage.getItem('collectorhub_reviews_v2');
    if (saved) {
      try {
        const parsed: Review[] = JSON.parse(saved);
        const hasUnsplash = parsed.some(
          (r) => r.userAvatar && r.userAvatar.includes('unsplash.com')
        );
        if (!hasUnsplash) {
          const cleaned = dedupeById(parsed.filter((r) => !deletedUidSet.has(r.userId)));
          const existingIds = new Set(cleaned.map((r) => r.id));
          const missing = dedupeById(INITIAL_REVIEWS).filter(
            (r) => !existingIds.has(r.id) && !deletedUidSet.has(r.userId)
          );
          return dedupeById(missing.length > 0 ? [...cleaned, ...missing] : cleaned);
        }
      } catch (e) {
        // fallback
      }
    }
    localStorage.removeItem('collectorhub_reviews');
    localStorage.removeItem('nipponvault_reviews');
    return dedupeById(INITIAL_REVIEWS.filter((r) => !deletedUidSet.has(r.userId)));
  });

  // 5. User Photos
  const [userPhotos, setUserPhotos] = useState<UserPhoto[]>(() => {
    const deletedUidSet = new Set(readDeletedUids());
    const saved = localStorage.getItem('collectorhub_user_photos_v2');
    if (saved) {
      try {
        const parsed: UserPhoto[] = JSON.parse(saved);
        const hasUnsplash = parsed.some(
          (p) =>
            (p.userAvatar && p.userAvatar.includes('unsplash.com')) ||
            (p.photoUrl && p.photoUrl.includes('unsplash.com'))
        );
        if (!hasUnsplash) {
          const cleaned = dedupeById(parsed.filter((p) => !deletedUidSet.has(p.userId)));
          const existingIds = new Set(cleaned.map((p) => p.id));
          const missing = dedupeById(INITIAL_USER_PHOTOS).filter(
            (p) => !existingIds.has(p.id) && !deletedUidSet.has(p.userId)
          );
          return dedupeById(missing.length > 0 ? [...cleaned, ...missing] : cleaned);
        }
      } catch (e) {
        // fallback
      }
    }
    localStorage.removeItem('collectorhub_user_photos');
    localStorage.removeItem('nipponvault_user_photos');
    return dedupeById(INITIAL_USER_PHOTOS.filter((p) => !deletedUidSet.has(p.userId)));
  });

  // 6. Chats
  const [chats, setChats] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('collectorhub_chats_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return [
      {
        id: 'chat-01',
        listingId: 'list-001',
        listingTitle: 'King Hassan (First Hassan) - 1/7 Scale Figure',
        senderId: 'user-02',
        senderName: 'AkihabaraHunter',
        receiverId: 'user-01',
        receiverName: 'Kenshiro_Collector',
        message: '¡Hola! La figura está reservada con embalaje reforzado. ¿Te gustaría envío express por DHL o regular EMS?',
        timestamp: '2024-10-25 14:30',
        read: true,
      },
    ];
  });

  // 6.5 Closed Chat Threads (Admin Moderation)
  const [closedChatThreads, setClosedChatThreads] = useState<string[]>(() => {
    const saved = localStorage.getItem('collectorhub_closed_chats_v1');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return [];
  });

  // 7. Wishlist Alerts (RF-30) — Strictly empty [] by default (no hardcoded alerts)
  const [allWishlistAlerts, setAllWishlistAlerts] = useState<WishlistAlert[]>(() => {
    localStorage.removeItem('collectorhub_wishlist_alerts_v2');
    const saved = localStorage.getItem('collectorhub_wishlist_alerts_v3');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return [];
  });

  // Scope alerts strictly to active logged-in user (new users / guests always see [])
  const wishlistAlerts = React.useMemo(() => {
    if (!user) return [];
    return allWishlistAlerts.filter((a) => a.userId === user.uid);
  }, [allWishlistAlerts, user]);

  // Sync state changes to localStorage
  useEffect(() => {
    localStorage.setItem('collectorhub_figures_v2', JSON.stringify(figures));
  }, [figures]);

  useEffect(() => {
    localStorage.setItem('collectorhub_collection_v2', JSON.stringify(collectionItems));
  }, [collectionItems]);

  useEffect(() => {
    localStorage.setItem('collectorhub_listings_v2', JSON.stringify(listings));
  }, [listings]);

  useEffect(() => {
    localStorage.setItem('collectorhub_reviews_v2', JSON.stringify(reviews));
  }, [reviews]);

  useEffect(() => {
    localStorage.setItem('collectorhub_user_photos_v2', JSON.stringify(userPhotos));
  }, [userPhotos]);

  useEffect(() => {
    localStorage.setItem('collectorhub_chats_v2', JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem('collectorhub_closed_chats_v1', JSON.stringify(closedChatThreads));
  }, [closedChatThreads]);

  useEffect(() => {
    localStorage.setItem('collectorhub_wishlist_alerts_v3', JSON.stringify(allWishlistAlerts));
  }, [allWishlistAlerts]);

  // Set collection status (RF-18, RF-19, RF-20, RF-21)
  const setFigureStatus = (figureId: string, status: CollectionStatus | null) => {
    if (!user) return;

    if (!status) {
      // Remove
      setCollectionItems((prev) => prev.filter((item) => !(item.figureId === figureId && item.userId === user.uid)));
      return;
    }

    setCollectionItems((prev) => {
      const existing = prev.find((item) => item.figureId === figureId && item.userId === user.uid);
      if (existing) {
        // Transition status (e.g. from Ordered to Owned with 1 click RF-21)
        return prev.map((item) =>
          item.figureId === figureId && item.userId === user.uid ? { ...item, status } : item
        );
      } else {
        // Add new
        addPoints(25, 'Añadir figura a la colección');
        return [
          ...prev,
          {
            id: `col-${Date.now()}`,
            userId: user.uid,
            figureId,
            status,
            addedAt: new Date().toISOString().split('T')[0],
            customLists: [],
          },
        ];
      }
    });
  };

  const getFigureStatus = (figureId: string): CollectionStatus | null => {
    if (!user) return null;
    const item = collectionItems.find((ci) => ci.figureId === figureId && ci.userId === user.uid);
    return item ? item.status : null;
  };

  const getCustomListsForFigure = (figureId: string): string[] => {
    if (!user) return [];
    const item = collectionItems.find((ci) => ci.figureId === figureId && ci.userId === user.uid);
    return item ? item.customLists : [];
  };

  const toggleCustomListForFigure = (figureId: string, listName: string) => {
    if (!user) return;
    setCollectionItems((prev) => {
      const existing = prev.find((item) => item.figureId === figureId && item.userId === user.uid);
      if (existing) {
        const exists = existing.customLists.includes(listName);
        return prev.map((item) =>
          item.figureId === figureId && item.userId === user.uid
            ? {
                ...item,
                customLists: exists
                  ? item.customLists.filter((l) => l !== listName)
                  : [...item.customLists, listName],
              }
            : item
        );
      } else {
        // Automatically add figure to collection as 'owned' if assigning a list
        return [
          ...prev,
          {
            id: `col-${Date.now()}`,
            userId: user.uid,
            figureId,
            status: 'owned',
            addedAt: new Date().toISOString().split('T')[0],
            customLists: [listName],
          },
        ];
      }
    });
  };

  const removeFigureFromCollection = (figureId: string) => {
    if (!user) return;
    setCollectionItems((prev) => prev.filter((i) => !(i.figureId === figureId && i.userId === user.uid)));
  };

  const createCustomList = (listName: string) => {
    const trimmed = listName.trim();
    if (!trimmed || !user) return;
    const currentLists = user.customLists || [];
    if (!currentLists.includes(trimmed)) {
      updateProfileData({ customLists: [...currentLists, trimmed] });
    }
  };

  // RF-25: Statistics Calculation (Filtrado estricto por usuario actual)
  const collectionStats = React.useMemo(() => {
    if (!user) {
      return {
        totalOwned: 0,
        totalOrdered: 0,
        totalWished: 0,
        totalValueJPY: 0,
        totalValueUSD: 0,
      };
    }
    const userItems = collectionItems.filter((i) => i.userId === user.uid);
    const ownedItems = userItems.filter((i) => i.status === 'owned');
    const orderedItems = userItems.filter((i) => i.status === 'ordered');
    const wishedItems = userItems.filter((i) => i.status === 'wished');

    const totalJPY = ownedItems.reduce((acc, curr) => {
      if (curr.purchasePriceJPY) return acc + curr.purchasePriceJPY;
      const figure = figures.find((f) => f.id === curr.figureId);
      return acc + (figure?.priceJPY || 0);
    }, 0);

    const totalUSD = Math.round(totalJPY / 150);

    return {
      totalOwned: ownedItems.length,
      totalOrdered: orderedItems.length,
      totalWished: wishedItems.length,
      totalValueJPY: totalJPY,
      totalValueUSD: totalUSD,
    };
  }, [collectionItems, figures, user]);

  // Admin Figure Management (RF-15, RF-16, ABM)
  const addFigure = (newFigureData: Omit<Figure, 'id' | 'rating' | 'reviewsCount'>) => {
    const newFig: Figure = {
      ...newFigureData,
      id: `fig-${Date.now()}`,
      rating: 5.0,
      reviewsCount: 0,
      createdAt: new Date().toISOString(),
    };
    setFigures((prev) => [newFig, ...prev]);
  };

  const updateFigure = (id: string, updates: Partial<Figure>) => {
    setFigures((prev) =>
      prev.map((fig) => (fig.id === id ? { ...fig, ...updates } : fig))
    );
  };

  const deleteFigure = (id: string) => {
    setFigures((prev) => prev.filter((fig) => fig.id !== id));
    setCollectionItems((prev) => prev.filter((ci) => ci.figureId !== id));
  };

  const toggleHideFigure = (id: string) => {
    setFigures((prev) =>
      prev.map((fig) => (fig.id === id ? { ...fig, hidden: !fig.hidden } : fig))
    );
  };

  // Marketplace C2C (RF-26, RF-27, RF-28, RF-29, RF-30)
  const createListing = (
    listingData: Omit<MarketplaceListing, 'id' | 'createdAt' | 'sellerReputation'>
  ) => {
    const newListingId = `list-${Date.now()}`;
    const newListing: MarketplaceListing = {
      ...listingData,
      id: newListingId,
      createdAt: new Date().toISOString().split('T')[0],
      sellerReputation: {
        positive: 15,
        neutral: 0,
        negative: 0,
        totalSales: 15,
      },
    };
    setListings((prev) => [newListing, ...prev]);
    addPoints(50, 'Publicar anuncio en Marketplace');

    // RF-30: Check if this figure is in the user's Wishlist!
    const wishedUsers = collectionItems.filter(
      (c) => c.figureId === listingData.figureId && c.status === 'wished'
    );
    if (wishedUsers.length > 0) {
      const newAlerts: WishlistAlert[] = wishedUsers.map((wu) => ({
        id: `alert-${Date.now()}-${wu.userId}`,
        userId: wu.userId,
        figureId: listingData.figureId,
        figureName: listingData.figureName,
        listingId: newListingId,
        priceJPY: listingData.priceJPY,
        sellerName: listingData.sellerName,
        createdAt: new Date().toISOString().split('T')[0],
        read: false,
      }));
      setAllWishlistAlerts((prev) => [...newAlerts, ...prev]);
    }
  };

  const updateListingStatus = (
    id: string,
    status: ListingStatus,
    buyerId?: string,
    buyerName?: string
  ) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              status,
              ...(buyerId ? { pendingBuyerId: buyerId } : {}),
              ...(buyerName ? { pendingBuyerName: buyerName } : {}),
            }
          : item
      )
    );
    if (status === 'sold') {
      addPoints(150, '¡Venta concretada en Marketplace!');
    }
  };

  const updateListingDetails = (id: string, priceJPY: number, description: string) => {
    setListings((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              priceJPY,
              priceUSD: Math.round(priceJPY / 150),
              description,
            }
          : item
      )
    );
  };

  const adminUpdateListing = (id: string, updates: Partial<MarketplaceListing>) => {
    setListings((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const nextPriceJPY = updates.priceJPY ?? item.priceJPY;
        return {
          ...item,
          ...updates,
          priceJPY: nextPriceJPY,
          priceUSD: updates.priceUSD ?? Math.round(nextPriceJPY / 150),
        };
      })
    );
  };

  const deleteListing = (id: string) => {
    setListings((prev) => prev.filter((item) => item.id !== id));
  };

  const leaveReputation = (rating: Omit<ReputationRating, 'id' | 'date'>) => {
    // Increase reputation for seller
    setListings((prev) =>
      prev.map((item) => {
        if (item.sellerId === rating.sellerId) {
          const rep = { ...item.sellerReputation };
          if (rating.ratingType === 'positive') rep.positive += 1;
          if (rating.ratingType === 'neutral') rep.neutral += 1;
          if (rating.ratingType === 'negative') rep.negative += 1;
          rep.totalSales += 1;
          return { ...item, sellerReputation: rep };
        }
        return item;
      })
    );
  };

  // RF-31: Chat / Direct messaging
  const sendMessage = (
    listingId: string,
    listingTitle: string,
    receiverId: string,
    receiverName: string,
    text: string
  ) => {
    if (!user) return;
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      listingId,
      listingTitle,
      senderId: user.uid,
      senderName: user.displayName,
      receiverId,
      receiverName,
      message: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: true,
    };
    setChats((prev) => [...prev, newMsg]);
  };

  const getMessagesForListing = (listingId: string) => {
    return chats.filter((c) => c.listingId === listingId);
  };

  const deleteChatMessage = (messageId: string) => {
    setChats((prev) => prev.filter((m) => m.id !== messageId));
  };

  const toggleCloseChatThread = (listingId: string) => {
    setClosedChatThreads((prev) =>
      prev.includes(listingId)
        ? prev.filter((id) => id !== listingId)
        : [...prev, listingId]
    );
  };

  const deleteChatThread = (listingId: string) => {
    setChats((prev) => prev.filter((m) => m.listingId !== listingId));
    setClosedChatThreads((prev) => prev.filter((id) => id !== listingId));
  };

  const isChatThreadClosed = (listingId: string) => {
    return closedChatThreads.includes(listingId);
  };

  // Reviews (RF-33, RF-34, RF-35, RF-36)
  const addReview = (figureId: string, rating: number, comment: string) => {
    if (!user) return;
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      figureId,
      userId: user.uid,
      userName: user.displayName,
      userAvatar: user.avatarUrl || DEFAULT_GENERIC_AVATAR,
      rating,
      comment,
      createdAt: new Date().toISOString().split('T')[0],
      helpfulVotes: 0,
      helpfulUserIds: [],
    };
    setReviews((prev) => [newRev, ...prev]);
    addPoints(100, '¡Reseña técnica publicada con éxito!');

    // Recalculate figure rating
    setFigures((prev) =>
      prev.map((fig) => {
        if (fig.id !== figureId) return fig;
        const figReviews = [...reviews.filter((r) => r.figureId === figureId), newRev];
        const avg =
          figReviews.reduce((sum, r) => sum + r.rating, 0) / (figReviews.length || 1);
        return {
          ...fig,
          rating: Number(avg.toFixed(1)),
          reviewsCount: figReviews.length,
        };
      })
    );
  };

  const deleteReview = (reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  };

  const toggleHelpfulReview = (reviewId: string) => {
    if (!user) return;
    setReviews((prev) =>
      prev.map((r) => {
        if (r.id !== reviewId) return r;
        const alreadyHelpful = r.helpfulUserIds.includes(user.uid);
        const updatedIds = alreadyHelpful
          ? r.helpfulUserIds.filter((id) => id !== user.uid)
          : [...r.helpfulUserIds, user.uid];
        return {
          ...r,
          helpfulVotes: updatedIds.length,
          helpfulUserIds: updatedIds,
        };
      })
    );
  };

  // Community Photos (RF-37)
  const addUserPhoto = (
    figureId: string,
    figureName: string,
    photoUrl: string,
    caption: string
  ) => {
    if (!user) return;
    const newPhoto: UserPhoto = {
      id: `uphoto-${Date.now()}`,
      figureId,
      figureName,
      userId: user.uid,
      userName: user.displayName,
      userAvatar: user.avatarUrl || DEFAULT_GENERIC_AVATAR,
      photoUrl,
      caption,
      likes: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setUserPhotos((prev) => [newPhoto, ...prev]);
    addPoints(100, '¡Foto publicada con éxito!');
  };

  const deleteUserPhoto = (photoId: string) => {
    setUserPhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  const toggleLikePhoto = (photoId: string) => {
    if (!user) return;
    setUserPhotos((prev) =>
      prev.map((p) => {
        if (p.id !== photoId) return p;
        const liked = p.likedUserIds?.includes(user.uid);
        const nextLikes = liked ? p.likes - 1 : p.likes + 1;
        const nextLikedUsers = liked
          ? p.likedUserIds?.filter((uid) => uid !== user.uid)
          : [...(p.likedUserIds || []), user.uid];
        return {
          ...p,
          likes: Math.max(0, nextLikes),
          likedUserIds: nextLikedUsers,
        };
      })
    );
  };

  const markAlertAsRead = (alertId: string) => {
    setAllWishlistAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, read: true } : a))
    );
  };

  const clearAllAlerts = () => {
    if (!user) return;
    setAllWishlistAlerts((prev) => prev.filter((a) => a.userId !== user.uid));
  };

  // Purge all live React states associated with a deleted or re-registered user
  const purgeUserData = React.useCallback((uid: string, _email?: string) => {
    if (!uid) return;
    setCollectionItems((prev) => prev.filter((item) => item.userId !== uid));
    setAllWishlistAlerts((prev) => prev.filter((alert) => alert.userId !== uid));
    setListings((prev) =>
      prev
        .filter((l) => l.sellerId !== uid)
        .map((l) =>
          l.pendingBuyerId === uid && l.status === 'pending_confirmation'
            ? {
                ...l,
                status: 'active',
                pendingBuyerId: undefined,
                pendingBuyerName: undefined,
              }
            : l
        )
    );
    setUserPhotos((prev) =>
      prev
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
        })
    );
    setReviews((prev) =>
      prev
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
        })
    );
    setChats((prev) =>
      prev.filter((m) => m.senderId !== uid && m.receiverId !== uid)
    );
  }, []);

  useEffect(() => {
    const handlePurgeEvent = (event: Event) => {
      const customEvt = event as CustomEvent<{ uid?: string; email?: string }>;
      if (customEvt.detail?.uid) {
        purgeUserData(customEvt.detail.uid, customEvt.detail.email);
      }
    };
    window.addEventListener(USER_PURGED_EVENT, handlePurgeEvent);
    return () => window.removeEventListener(USER_PURGED_EVENT, handlePurgeEvent);
  }, [purgeUserData]);

  return (
    <CollectionContext.Provider
      value={{
        figures,
        collectionItems,
        listings,
        reviews,
        userPhotos,
        chats,
        closedChatThreads,
        wishlistAlerts,
        setFigureStatus,
        getFigureStatus,
        getCustomListsForFigure,
        toggleCustomListForFigure,
        removeFigureFromCollection,
        createCustomList,
        collectionStats,
        addFigure,
        updateFigure,
        deleteFigure,
        toggleHideFigure,
        createListing,
        updateListingStatus,
        updateListingDetails,
        adminUpdateListing,
        deleteListing,
        leaveReputation,
        sendMessage,
        getMessagesForListing,
        deleteChatMessage,
        toggleCloseChatThread,
        deleteChatThread,
        isChatThreadClosed,
        addReview,
        deleteReview,
        toggleHelpfulReview,
        addUserPhoto,
        deleteUserPhoto,
        toggleLikePhoto,
        markAlertAsRead,
        clearAllAlerts,
        purgeUserData,
      }}
    >
      {children}
    </CollectionContext.Provider>
  );
};

export const useCollection = () => {
  const context = useContext(CollectionContext);
  if (!context) {
    throw new Error('useCollection must be used within a CollectionProvider');
  }
  return context;
};
