import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';
import { setI18nLanguage, STORAGE_KEY } from '../i18n/index.js';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: false,
      error: null,

      // Login action
      login: async (credentials) => {
        set({ isLoading: true, error: null });
        try {
          const response = await axios.post('/api/auth/login', credentials);
          
          if (response.data.success) {
            const { user, token } = response.data.data;
            set({ 
              user, 
              token, 
              isLoading: false, 
              error: null 
            });
            
            // Set axios default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            setI18nLanguage(user.preferredLanguage || 'en-IN');

            return { success: true };
          }
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Login failed';
          set({ 
            isLoading: false, 
            error: errorMessage 
          });
          return { success: false, error: errorMessage };
        }
      },

      // Register action
      register: async (userData) => {
        set({ isLoading: true, error: null });
        try {
          const response = await axios.post('/api/auth/register', userData);
          
          if (response.data.success) {
            const { user, token } = response.data.data;
            set({ 
              user, 
              token, 
              isLoading: false, 
              error: null 
            });
            
            // Set axios default header
            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
            setI18nLanguage(user.preferredLanguage || 'en-IN');

            return { success: true };
          }
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Registration failed';
          set({ 
            isLoading: false, 
            error: errorMessage 
          });
          return { success: false, error: errorMessage };
        }
      },

      // Logout action
      logout: () => {
        delete axios.defaults.headers.common['Authorization'];

        try {
          const guest = localStorage.getItem(STORAGE_KEY);
          setI18nLanguage(guest && guest.length ? guest : 'en-IN');
        } catch {
          setI18nLanguage('en-IN');
        }

        set({
          user: null,
          token: null,
          error: null
        });
      },

      // Get current user
      getCurrentUser: async () => {
        const { token } = get();
        if (!token) return;

        set({ isLoading: true });
        try {
          const response = await axios.get('/api/auth/me');
          
          if (response.data.success) {
            const u = response.data.data.user;
            set({
              user: u,
              isLoading: false
            });
            setI18nLanguage(u.preferredLanguage || 'en-IN');
          }
        } catch (error) {
          console.error('Failed to get current user:', error);
          set({ isLoading: false });
          get().logout();
        }
      },

      // Clear error
      clearError: () => set({ error: null }),

      updatePreferredLanguage: async (preferredLanguage) => {
        set({ isLoading: true, error: null });
        try {
          const response = await axios.patch('/api/auth/language', { preferredLanguage });
          if (response.data.success) {
            const u = response.data.data.user;
            set({
              user: u,
              isLoading: false,
              error: null
            });
            setI18nLanguage(u.preferredLanguage || 'en-IN');
            return { success: true };
          }
        } catch (error) {
          const errorMessage = error.response?.data?.message || 'Could not update language';
          set({ isLoading: false, error: errorMessage });
          return { success: false, error: errorMessage };
        }
        set({ isLoading: false });
        return { success: false };
      },

      // Initialize auth
      initializeAuth: () => {
        const { token } = get();
        if (token) {
          axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
          get().getCurrentUser();
        }
      }
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ 
        user: state.user, 
        token: state.token 
      })
    }
  )
);

export { useAuthStore };
