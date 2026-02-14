import { api } from './api';
import { LoginResponse, Session, User } from '../types';

export const authService = {
  login: async (email: string, password: string): Promise<LoginResponse> => {
    const { data } = await api.post<LoginResponse>('/v1/auth/login', { email, password });
    return data;
  },

  refresh: async (refreshToken: string): Promise<Session> => {
    const { data } = await api.post<{ session: Session }>('/v1/auth/refresh', { refreshToken });
    return data.session;
  },

  getMe: async (): Promise<User> => {
    const { data } = await api.get<User>('/v1/me');
    return data;
  },
};
