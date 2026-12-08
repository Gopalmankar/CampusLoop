import { apiRequest } from './apiClient';
import type { ExchangeRequest, RequestStatus } from '../types';

export const requestService = {
  async getRequests(): Promise<ExchangeRequest[]> {
    return apiRequest<ExchangeRequest[]>('/requests');
  },

  async createRequest(input: {
    listingId: string;
    requesterId: string;
    ownerId: string;
    message: string;
  }): Promise<ExchangeRequest> {
    return apiRequest<ExchangeRequest>('/requests', {
      method: 'POST',
      body: JSON.stringify({
        listingId: input.listingId,
        requesterId: input.requesterId,
        message: input.message,
      }),
    });
  },

  async updateRequestStatus(id: string, status: RequestStatus): Promise<void> {
    await apiRequest<ExchangeRequest>(
      `/requests/${encodeURIComponent(id)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    );
  },

  async cancelRequest(id: string): Promise<void> {
    await apiRequest<void>(`/requests/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
