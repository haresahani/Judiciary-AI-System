import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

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
        // Remove axios default header
        delete axios.defaults.headers.common['Authorization'];
        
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
            set({ 
              user: response.data.data.user, 
              isLoading: false 
            });
          }
        } catch (error) {
          console.error('Failed to get current user:', error);
          // If token is invalid, logout
          get().logout();
        }
      },

      // Clear error
      clearError: () => set({ error: null }),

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
