import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Figure,
  UserCollectionItem,
  CollectionStatus,
  MarketplaceListing,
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
import { useAuth } from './AuthContext';

interface CollectionContextType {
  figures: Figure[];
  collectionItems: UserCollectionItem[];
  listings: MarketplaceListing[];
  reviews: Review[];
  userPhotos: UserPhoto[];
  chats: ChatMessage[];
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
  // Figure management (Admin RF-15, RF-16)
  addFigure: (figure: Omit<Figure, 'id' | 'rating' | 'reviewsCount'>) => void;
  updateFigure: (id: string, updates: Partial<Figure>) => void;
  toggleHideFigure: (id: string) => void;
  // Marketplace actions
  createListing: (listing: Omit<MarketplaceListing, 'id' | 'createdAt' | 'sellerReputation'>) => void;
  updateListingStatus: (
    id: string,
    status: 'active' | 'pending_confirmation' | 'reserved' | 'sold',
    buyerId?: string,
    buyerName?: string
  ) => void;
  updateListingDetails: (id: string, priceJPY: number, description: string) => void;
  leaveReputation: (rating: Omit<ReputationRating, 'id' | 'date'>) => void;
  // Chat actions
  sendMessage: (listingId: string, listingTitle: string, receiverId: string, receiverName: string, text: string) => void;
  getMessagesForListing: (listingId: string) => ChatMessage[];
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
}

const CollectionContext = createContext<CollectionContextType | undefined>(undefined);

export const CollectionProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, addPoints, updateProfileData } = useAuth();

  // 1. Figures
  const [figures, setFigures] = useState<Figure[]>(() => {
    const saved = localStorage.getItem('collectorhub_figures_v2');
    if (saved) {
      try {
        const parsed: Figure[] = JSON.parse(saved);
        const hasUnsplash = parsed.some(
          (f) =>
            (f.image && f.image.includes('unsplash.com')) ||
            (f.gallery && f.gallery.some((g) => g.includes('unsplash.com')))
        );
        if (!hasUnsplash) {
          const existingIds = new Set(parsed.map((f) => f.id));
          const missing = INITIAL_FIGURES.filter((f) => !existingIds.has(f.id));
          return missing.length > 0 ? [...parsed, ...missing] : parsed;
        }
      } catch (e) {
        // fallback
      }
    }
    // Clean old caches with unsplash URLs
    localStorage.removeItem('collectorhub_figures');
    localStorage.removeItem('nipponvault_figures');
    return INITIAL_FIGURES;
  });

  // 2. Collection Items (Owned, Ordered, Wished)
  const [collectionItems, setCollectionItems] = useState<UserCollectionItem[]>(() => {
    const saved = localStorage.getItem('collectorhub_collection_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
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
          const existingIds = new Set(parsed.map((l) => l.id));
          const missing = INITIAL_LISTINGS.filter((l) => !existingIds.has(l.id));
          return missing.length > 0 ? [...parsed, ...missing] : parsed;
        }
      } catch (e) {
        // fallback
      }
    }
    localStorage.removeItem('collectorhub_listings');
    localStorage.removeItem('nipponvault_listings');
    return INITIAL_LISTINGS;
  });

  // 4. Reviews
  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('collectorhub_reviews_v2');
    if (saved) {
      try {
        const parsed: Review[] = JSON.parse(saved);
        const hasUnsplash = parsed.some(
          (r) => r.userAvatar && r.userAvatar.includes('unsplash.com')
        );
        if (!hasUnsplash) {
          const existingIds = new Set(parsed.map((r) => r.id));
          const missing = INITIAL_REVIEWS.filter((r) => !existingIds.has(r.id));
          return missing.length > 0 ? [...parsed, ...missing] : parsed;
        }
      } catch (e) {
        // fallback
      }
    }
    localStorage.removeItem('collectorhub_reviews');
    localStorage.removeItem('nipponvault_reviews');
    return INITIAL_REVIEWS;
  });

  // 5. User Photos
  const [userPhotos, setUserPhotos] = useState<UserPhoto[]>(() => {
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
          const existingIds = new Set(parsed.map((p) => p.id));
          const missing = INITIAL_USER_PHOTOS.filter((p) => !existingIds.has(p.id));
          return missing.length > 0 ? [...parsed, ...missing] : parsed;
        }
      } catch (e) {
        // fallback
      }
    }
    localStorage.removeItem('collectorhub_user_photos');
    localStorage.removeItem('nipponvault_user_photos');
    return INITIAL_USER_PHOTOS;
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

  // 7. Wishlist Alerts (RF-30)
  const [wishlistAlerts, setWishlistAlerts] = useState<WishlistAlert[]>(() => {
    const saved = localStorage.getItem('collectorhub_wishlist_alerts_v2');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return [
      {
        id: 'w-alert-1',
        figureId: 'fig-002',
        figureName: 'Hitori Gotoh - 1/7 Scale Figure',
        listingId: 'list-002',
        priceJPY: 18500,
        sellerName: 'KuroganeCollector',
        createdAt: '2024-10-18',
        read: false,
      },
    ];
  });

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
    localStorage.setItem('collectorhub_wishlist_alerts_v2', JSON.stringify(wishlistAlerts));
  }, [wishlistAlerts]);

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
    const currentUserId = user?.uid || 'user-01';
    const item = collectionItems.find((ci) => ci.figureId === figureId && ci.userId === currentUserId);
    return item ? item.status : null;
  };

  const getCustomListsForFigure = (figureId: string): string[] => {
    const currentUserId = user?.uid || 'user-01';
    const item = collectionItems.find((ci) => ci.figureId === figureId && ci.userId === currentUserId);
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
    const currentUserId = user?.uid || 'user-01';
    setCollectionItems((prev) => prev.filter((i) => !(i.figureId === figureId && i.userId === currentUserId)));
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
    const currentUserId = user?.uid || 'user-01';
    const userItems = collectionItems.filter((i) => i.userId === currentUserId);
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
  }, [collectionItems, figures, user?.uid]);

  // Admin Figure Management (RF-15, RF-16)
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
    const isWished = collectionItems.some(
      (c) => c.figureId === listingData.figureId && c.status === 'wished'
    );
    if (isWished) {
      setWishlistAlerts((prev) => [
        {
          id: `alert-${Date.now()}`,
          figureId: listingData.figureId,
          figureName: listingData.figureName,
          listingId: newListingId,
          priceJPY: listingData.priceJPY,
          sellerName: listingData.sellerName,
          createdAt: new Date().toISOString().split('T')[0],
          read: false,
        },
        ...prev,
      ]);
    }
  };

  const updateListingStatus = (
    id: string,
    status: 'active' | 'pending_confirmation' | 'reserved' | 'sold',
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

  // Reviews (RF-33, RF-34, RF-35, RF-36)
  const addReview = (figureId: string, rating: number, comment: string) => {
    if (!user) return;
    const newRev: Review = {
      id: `rev-${Date.now()}`,
      figureId,
      userId: user.uid,
      userName: user.displayName,
      userAvatar: user.avatarUrl,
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
      userAvatar: user.avatarUrl,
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
    setWishlistAlerts((prev) =>
      prev.map((a) => (a.id === alertId ? { ...a, read: true } : a))
    );
  };

  const clearAllAlerts = () => {
    setWishlistAlerts([]);
  };

  return (
    <CollectionContext.Provider
      value={{
        figures,
        collectionItems,
        listings,
        reviews,
        userPhotos,
        chats,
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
        toggleHideFigure,
        createListing,
        updateListingStatus,
        updateListingDetails,
        leaveReputation,
        sendMessage,
        getMessagesForListing,
        addReview,
        deleteReview,
        toggleHelpfulReview,
        addUserPhoto,
        deleteUserPhoto,
        toggleLikePhoto,
        markAlertAsRead,
        clearAllAlerts,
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
