import { create } from 'zustand';
import axios from 'axios';

const useCaseStore = create((set, get) => ({
  cases: [],
  currentCase: null,
  isLoading: false,
  error: null,
  pagination: {
    current: 1,
    pages: 1,
    total: 0
  },

  // Fetch all cases for user
  fetchCases: async (page = 1, status = '') => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (page > 1) params.append('page', page);
      if (status) params.append('status', status);

      const response = await axios.get(`/api/cases?${params}`);
      
      if (response.data.success) {
        set({ 
          cases: response.data.data.cases,
          pagination: response.data.data.pagination,
          isLoading: false 
        });
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch cases';
      set({ 
        isLoading: false, 
        error: errorMessage 
      });
    }
  },

  // Fetch single case
  fetchCase: async (caseId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.get(`/api/cases/${caseId}`);
      
      if (response.data.success) {
        set({ 
          currentCase: response.data.data.case,
          isLoading: false 
        });
        return response.data.data.case;
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch case';
      set({ 
        isLoading: false, 
        error: errorMessage 
      });
      return null;
    }
  },

  // Create new case (multipart: nested parties as JSON strings for multer + JSON.parse on server)
  createCase: async (caseData) => {
    set({ isLoading: true, error: null });
    try {
      const formData = new FormData();
      const { complainant, respondent, disputeType, description, evidenceFiles = [] } = caseData;

      formData.append('complainant', JSON.stringify(complainant));
      formData.append('respondent', JSON.stringify(respondent));
      formData.append('disputeType', String(disputeType).trim().toUpperCase());
      formData.append('description', description);

      evidenceFiles.forEach((file) => {
        formData.append('evidenceFiles', file);
      });

      // Do not set Content-Type: browser/axios must add multipart boundary automatically
      const response = await axios.post('/api/cases', formData);
      
      if (response.data.success) {
        const newCase = response.data.data.case;
        set(state => ({ 
          cases: [newCase, ...state.cases],
          currentCase: newCase,
          isLoading: false 
        }));
        return { success: true, case: newCase };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to create case';
      set({ 
        isLoading: false, 
        error: errorMessage 
      });
      return { success: false, error: errorMessage };
    }
  },

  // Submit response to case
  submitResponse: async (caseId, responseData) => {
    set({ isLoading: true, error: null });
    try {
      const formData = new FormData();
      
      Object.keys(responseData).forEach(key => {
        if (key === 'evidenceFiles') {
          responseData[key].forEach(file => {
            formData.append('evidenceFiles', file);
          });
        } else {
          formData.append(key, responseData[key]);
        }
      });

      const response = await axios.post(`/api/cases/${caseId}/respond`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      
      if (response.data.success) {
        const updatedCase = response.data.data.case;
        set(state => ({
          currentCase: updatedCase,
          cases: state.cases.map(c => c._id === caseId ? updatedCase : c),
          isLoading: false
        }));
        return { success: true, case: updatedCase };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to submit response';
      set({ 
        isLoading: false, 
        error: errorMessage 
      });
      return { success: false, error: errorMessage };
    }
  },

  // Accept AI resolution
  acceptResolution: async (caseId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`/api/cases/${caseId}/accept`);
      
      if (response.data.success) {
        const updatedCase = response.data.data.case;
        set(state => ({
          currentCase: updatedCase,
          cases: state.cases.map(c => c._id === caseId ? updatedCase : c),
          isLoading: false
        }));
        return { success: true, case: updatedCase };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to accept resolution';
      set({ 
        isLoading: false, 
        error: errorMessage 
      });
      return { success: false, error: errorMessage };
    }
  },

  // Escalate case
  escalateCase: async (caseId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await axios.post(`/api/cases/${caseId}/escalate`);
      
      if (response.data.success) {
        const updatedCase = response.data.data.case;
        set(state => ({
          currentCase: updatedCase,
          cases: state.cases.map(c => c._id === caseId ? updatedCase : c),
          isLoading: false
        }));
        return { success: true, case: updatedCase };
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to escalate case';
      set({ 
        isLoading: false, 
        error: errorMessage 
      });
      return { success: false, error: errorMessage };
    }
  },

  // Admin: Fetch all cases
  fetchAllCases: async (page = 1, status = '') => {
    set({ isLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (page > 1) params.append('page', page);
      if (status) params.append('status', status);

      const response = await axios.get(`/api/cases/admin/all?${params}`);
      
      if (response.data.success) {
        set({ 
          cases: response.data.data.cases,
          pagination: response.data.data.pagination,
          isLoading: false 
        });
      }
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Failed to fetch cases';
      set({ 
        isLoading: false, 
        error: errorMessage 
      });
    }
  },

  // Clear current case
  clearCurrentCase: () => set({ currentCase: null }),

  // Clear error
  clearError: () => set({ error: null })
}));

export { useCaseStore };
