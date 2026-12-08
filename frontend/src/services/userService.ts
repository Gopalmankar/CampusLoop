import { apiRequest } from './apiClient';
import type { User } from '../types';

export const userService = {
  async getUsers(): Promise<User[]> {
    return apiRequest<User[]>('/users');
  },

  async getCurrentUser(): Promise<User> {
    return apiRequest<User>('/users/current');
  },
};
