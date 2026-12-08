import { ApiError, apiRequest } from './apiClient';
import type {
  Category,
  CreateListingInput,
  Listing,
  ListingFilterParams,
  ListingStatus,
  SmartSearchResponse,
} from '../types';

export const listingService = {
  async getCategories(): Promise<Category[]> {
    return apiRequest<Category[]>('/categories');
  },

  async getListings(filters?: ListingFilterParams): Promise<Listing[]> {
    const params = new URLSearchParams();

    if (filters?.query?.trim()) {
      params.set('q', filters.query.trim());
    }
    if (filters?.categoryId && filters.categoryId !== 'all') {
      params.set('category', filters.categoryId);
    }
    if (filters?.priceType && filters.priceType !== 'all') {
      params.set('type', filters.priceType);
    }
    if (typeof filters?.minPrice === 'number') {
      params.set('minPrice', String(filters.minPrice));
    }
    if (typeof filters?.maxPrice === 'number') {
      params.set('maxPrice', String(filters.maxPrice));
    }
    if (filters?.condition && filters.condition !== 'all') {
      params.set('condition', filters.condition);
    }
    if (filters?.branch && filters.branch !== 'all') {
      params.set('branch', filters.branch);
    }
    if (filters?.sort) {
      params.set('sort', filters.sort);
    }

    const qs = params.toString();
    return apiRequest<Listing[]>(qs ? `/listings?${qs}` : '/listings');
  },

  async getListingById(id: string): Promise<Listing | null> {
    try {
      return await apiRequest<Listing>(`/listings/${encodeURIComponent(id)}`);
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) {
        return null;
      }
      throw error;
    }
  },

  async createListing(
    input: CreateListingInput,
    sellerId: string
  ): Promise<Listing> {
    return apiRequest<Listing>('/listings', {
      method: 'POST',
      body: JSON.stringify({ ...input, sellerId }),
    });
  },

  async updateListingStatus(id: string, status: ListingStatus): Promise<void> {
    await apiRequest<Listing>(`/listings/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  },

  async deleteListing(id: string): Promise<void> {
    await apiRequest<void>(`/listings/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  async smartSearch(query: string): Promise<SmartSearchResponse> {
    return apiRequest<SmartSearchResponse>('/search/smart', {
      method: 'POST',
      body: JSON.stringify({ query }),
    });
  },
};
