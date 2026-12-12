export type FigureCategory = 'Scale' | 'Nendoroid' | 'Figma' | 'Prize' | 'Goods' | 'CD';

export type CollectionStatus = 'owned' | 'ordered' | 'wished';

export interface Figure {
  id: string;
  name: string;
  character: string;
  franchise: string;
  manufacturer: string;
  scale: string;
  category: FigureCategory;
  priceJPY: number;
  releaseDate: string; // YYYY-MM-DD
  year: number;
  month: number;
  day?: number;
  sculptor?: string;
  janBarcode?: string;
  dimensions?: string;
  material?: string;
  image: string;
  gallery: string[];
  rating: number;
  reviewsCount: number;
  hidden?: boolean;
  createdAt?: string;
}

export interface UserCollectionItem {
  id: string;
  userId: string;
  figureId: string;
  status: CollectionStatus;
  addedAt: string;
  customLists: string[];
  notes?: string;
  purchasePriceJPY?: number;
}

export type ItemCondition =
  | 'Nuevo (Sellado)'
  | 'Como Nuevo (Abierto para inspección)'
  | 'Usado (En vitrina)'
  | 'Dañado / Con detalles';

export type BoxCondition =
  | 'Impecable'
  | 'Buen estado'
  | 'Detalles de esquina'
  | 'Sin caja';

export type ListingStatus =
  | 'active'
  | 'pending_confirmation'
  | 'reserved'
  | 'sold'
  | 'paused'
  | 'cancelled';

export interface MarketplaceListing {
  id: string;
  figureId: string;
  figureName: string;
  character: string;
  franchise: string;
  manufacturer: string;
  scale: string;
  sellerId: string;
  sellerName: string;
  sellerAvatar: string;
  sellerReputation: {
    positive: number;
    neutral: number;
    negative: number;
    totalSales: number;
  };
  priceUSD: number;
  priceJPY: number;
  itemCondition: ItemCondition;
  boxCondition: BoxCondition;
  description: string;
  realPhotos: string[];
  status: ListingStatus;
  pendingBuyerId?: string;
  pendingBuyerName?: string;
  createdAt: string;
  location: string;
}

export interface Review {
  id: string;
  figureId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
  helpfulVotes: number;
  helpfulUserIds: string[];
}

export interface UserPhoto {
  id: string;
  figureId: string;
  figureName: string;
  userId: string;
  userName: string;
  userAvatar: string;
  photoUrl: string;
  caption: string;
  likes: number;
  likedUserIds?: string[];
  createdAt: string;
}

export interface ShowcaseSlot {
  slotIndex: number;
  itemType: 'figure' | 'photo' | 'custom';
  itemId?: string; // figureId or photoId
  customImage?: string; // Base64 data-URL
  customTitle?: string;
  customSubtitle?: string;
}

export type ShowcaseType =
  | 'featured_figures'
  | 'real_photos'
  | 'favorites_grid'
  | 'grails_showcase'
  | 'year_top';

export interface ShowcaseConfig {
  id: string;
  type: ShowcaseType;
  title: string;
  unlocked: boolean;
  pointCost: number;
  description: string;
  maxSlots: number;
  slots: ShowcaseSlot[];
}

export interface PointMovement {
  id: string;
  amount: number;
  reason: string;
  date: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  coverUrl: string;
  bio: string;
  role: 'user' | 'admin';
  points: number;
  loginStreak: number;
  lastLoginDate: string;
  isPublic: boolean;
  isPrivate?: boolean;
  status?: 'active' | 'suspended';
  pointHistory?: PointMovement[];
  customLists: string[];
  showcases: ShowcaseConfig[];
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  listingId: string;
  listingTitle: string;
  senderId: string;
  senderName: string;
  receiverId: string;
  receiverName: string;
  message: string;
  timestamp: string;
  read: boolean;
}

export interface ReputationRating {
  id: string;
  listingId: string;
  sellerId: string;
  buyerId: string;
  buyerName: string;
  ratingType: 'positive' | 'neutral' | 'negative';
  comment: string;
  date: string;
}

export interface WishlistAlert {
  id: string;
  userId?: string;
  figureId: string;
  figureName: string;
  listingId: string;
  priceJPY: number;
  sellerName: string;
  createdAt: string;
  read: boolean;
}

export type ViewType =
  | 'home'
  | 'databases-hub'
  | 'catalog'
  | 'calendar'
  | 'pictures'
  | 'marketplace'
  | 'inventory'
  | 'profile'
  | 'admin'
  | 'figure-detail';

export interface NavHistoryEntry {
  view: ViewType;
  figureId?: string | null;
  listingId?: string | null;
  databaseSection?: 'items' | 'figures' | 'goods' | 'media' | 'calendar' | 'activity';
  viewedUserId?: string | null;
  searchQuery?: string;
  label: string;
}
