export type CategoryIconName =
  | 'BookOpen'
  | 'Calculator'
  | 'Compass'
  | 'FlaskConical'
  | 'Wrench'
  | 'PenTool'
  | 'FileText'
  | 'Package';

export interface User {
  id: string;
  name: string;
  branch: string;
  year: string;
  collegeLabel: string;
  avatarColor: string;
  joinedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  iconName: CategoryIconName;
}

export type ListingCondition = 'New' | 'Like New' | 'Good' | 'Fair';

export type ListingType = 'free' | 'sale';

export type ListingStatus = 'available' | 'requested' | 'exchanged';

export interface Listing {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  condition: ListingCondition;
  listingType: ListingType;
  price: number;
  sellerId: string;
  branch: string;
  semesterRelevance: string;
  createdAt: string;
  status: ListingStatus;
  imageUrl?: string;
}

export type RequestStatus = 'pending' | 'accepted' | 'declined';

export interface ExchangeRequest {
  id: string;
  listingId: string;
  requesterId: string;
  ownerId: string;
  message: string;
  status: RequestStatus;
  createdAt: string;
}

export type SortOption = 'newest' | 'price-asc' | 'price-desc' | 'free-first';

export interface ListingFilterParams {
  query?: string;
  categoryId?: string;
  priceType?: 'all' | 'free' | 'sale';
  minPrice?: number;
  maxPrice?: number;
  condition?: ListingCondition | 'all';
  branch?: string;
  sort?: SortOption;
}

export interface CreateListingInput {
  title: string;
  description: string;
  categoryId: string;
  condition: ListingCondition;
  listingType: ListingType;
  price: number;
  branch: string;
  semesterRelevance: string;
  imageUrl?: string;
}

export interface SmartSearchFilters {
  categoryId: string | null;
  categoryName: string | null;
  priceType: 'all' | 'free' | 'sale';
  maxPrice: number | null;
  condition: ListingCondition | null;
  branch: string | null;
  keywords: string[];
}

export interface SmartSearchResponse {
  mode: 'gemini' | 'fallback';
  query: string;
  notice: string | null;
  parsedFilters: SmartSearchFilters;
  listings: Listing[];
}
