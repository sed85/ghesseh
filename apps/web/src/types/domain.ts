export type Role = 'guest' | 'user' | 'support' | 'owner';

export type ProductType = 'audio_pack' | 'single_audio' | 'course' | 'book' | 'bundle';

export type ProductCategory = 'stories' | 'bundle' | 'courses';

export interface CategoryInfo {
  id: ProductCategory;
  title: string;
  subtitle: string;
  badge: string;
}

export type ProductStatus = 'draft' | 'published' | 'archived';

export type OrderStatus =
  | 'pending_payment'
  | 'pending_review'
  | 'approved'
  | 'rejected'
  | 'expired'
  | 'refunded';

export type OrderSource = 'app' | 'messenger';

export interface Episode {
  id: string;
  productId: string;
  title: string;
  sortOrder: number;
  durationSec: number;
  isPreview: boolean;
  summary: string;
  narrator: string;
  melodySeed: number;
  audioUrl?: string;
  mediaNote?: string;
}

export interface Product {
  id: string;
  slug: string;
  type: ProductType;
  category: ProductCategory;
  topic: string;
  title: string;
  subtitle: string;
  summary: string;
  description: string;
  coverUrl: string;
  teaserVideoUrl?: string;
  galleryUrls: string[];
  ageFrom: number;
  ageTo: number;
  priceRial: number;
  compareAtPriceRial?: number;
  isFree: boolean;
  status: ProductStatus;
  sortOrder: number;
  tags: string[];
  kidsCardColor: 'turquoise' | 'peach' | 'lemon';
  comingSoon?: boolean;
  bundleIncludesIds?: string[];
  episodes: Episode[];
}

export interface ChildProfile {
  id: string;
  name: string;
  birthYear: number;
  age: number;
  avatarEmoji: string;
  favoriteColor: string;
}

export interface UserSession {
  id: string;
  deviceLabel: string;
  browser: string;
  ip: string;
  lastSeenAt: string;
  isCurrent: boolean;
}

export interface UserProfile {
  id: string;
  mobile: string;
  name: string;
  role: Role;
  maxDevices: number;
  childProfiles: ChildProfile[];
}

export interface OrderEvent {
  id: string;
  actorName: string;
  actorRole: Role;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string;
  createdAt: string;
}

export interface PaymentReceipt {
  id: string;
  imageUrl: string;
  fileName: string;
  imageHash: string;
  isDuplicateHash?: boolean;
  cardLast4?: string;
  paidAtLabel?: string;
  bankRef?: string;
  reviewNote?: string;
  submittedAt: string;
}

export interface Order {
  id: string;
  code: string;
  userId: string;
  userName: string;
  userMobile: string;
  productId: string;
  productTitle: string;
  productCover: string;
  subtotalRial: number;
  discountAmountRial: number;
  totalRial: number;
  discountCode?: string;
  status: OrderStatus;
  source: OrderSource;
  expiresAt: string;
  createdAt: string;
  receipt?: PaymentReceipt;
  events: OrderEvent[];
}

export interface DiscountCode {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number; // percent (0-100) or Rial if fixed
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  productId?: string;
  active: boolean;
}

export interface AuditLogEntry {
  id: string;
  actorName: string;
  actorRole: Role;
  action: string;
  targetType: string;
  targetLabel: string;
  details: string;
  createdAt: string;
}

export interface BankSettings {
  cardNumber: string;
  iban: string;
  accountHolder: string;
  bankName: string;
  maxDevicesDefault: number;
  orderExpiryHours: number;
  eitaaUrl: string;
  telegramUrl: string;
  baleAlertEnabled: boolean;
}

export interface ListeningProgressItem {
  episodeId: string;
  productId: string;
  positionSec: number;
  listenedSec: number;
  completed: boolean;
  updatedAt: string;
}
