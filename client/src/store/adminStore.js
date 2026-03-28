import { create } from 'zustand';
import axios from 'axios';

const useAdminStore = create((set, get) => ({
  cases: [],
  selectedCase: null,
  selectedCaseId: null,
  admins: [],
  filters: { status: '', priority: '', search: '' },
  pagination: { current: 1, pages: 1, total: 0 },
  pageSize: 10,
  isLoading: false,
  isDetailLoading: false,
  isActionLoading: false,
  error: null,
  actionMessage: null,
  stats: null,
  reportsDecisions: [],
  reportsLoading: false,
  selectedIdList: [],

  clearError: () => set({ error: null }),
  clearActionMessage: () => set({ actionMessage: null }),

  setFilters: (partial) =>
    set((s) => ({
      filters: { ...s.filters, ...partial },
      pagination: { ...s.pagination, current: 1 }
    })),

  setPage: (current) =>
    set((s) => ({
      pagination: { ...s.pagination, current: Math.max(1, current) }
    })),

  fetchCases: async (opts = {}) => {
    const silent = opts.silent === true;
    if (!silent) set({ isLoading: true, error: null });
    try {
      const { filters, pagination, pageSize } = get();
      const params = new URLSearchParams();
      params.set('page', String(pagination.current));
      params.set('limit', String(pageSize));
      if (filters.status) params.set('status', filters.status);
      if (filters.priority) params.set('priority', filters.priority);
      if (filters.search && filters.search.trim()) params.set('search', filters.search.trim());

      const res = await axios.get(`/api/admin/cases?${params}`);
      if (res.data.success) {
        set({
          cases: res.data.data.cases,
          pagination: res.data.data.pagination,
          isLoading: false
        });
      }
    } catch (e) {
      set({
        error: e.response?.data?.message || 'Failed to load cases',
        isLoading: false
      });
    }
  },

  fetchCaseDetail: async (id) => {
    if (!id) return;
    set({ isDetailLoading: true, selectedCaseId: id, error: null });
    try {
      const res = await axios.get(`/api/admin/cases/${id}`);
      if (res.data.success) {
        set({ selectedCase: res.data.data.case, isDetailLoading: false });
      }
    } catch (e) {
      set({
        error: e.response?.data?.message || 'Failed to load case',
        isDetailLoading: false
      });
    }
  },

  refreshSelectedCase: async () => {
    const id = get().selectedCaseId;
    if (!id) return;
    try {
      const res = await axios.get(`/api/admin/cases/${id}`);
      if (res.data.success) set({ selectedCase: res.data.data.case });
    } catch {
      /* ignore poll errors */
    }
  },

  selectCaseRow: (id) => {
    set({ selectedCaseId: id });
    get().fetchCaseDetail(id);
  },

  toggleSelect: (id) => {
    const list = [...get().selectedIdList];
    const i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1);
    else list.push(id);
    set({ selectedIdList: list });
  },

  toggleSelectAllOnPage: (pageIds) => {
    const cur = get().selectedIdList;
    const allOn = pageIds.length > 0 && pageIds.every((id) => cur.includes(id));
    set({ selectedIdList: allOn ? cur.filter((id) => !pageIds.includes(id)) : [...new Set([...cur, ...pageIds])] });
  },

  clearSelection: () => set({ selectedIdList: [] }),

  fetchAdmins: async () => {
    try {
      const res = await axios.get('/api/admin/admins');
      if (res.data.success) set({ admins: res.data.data.admins || [] });
    } catch {
      set({ admins: [] });
    }
  },

  submitReview: async (caseId, body) => {
    set({ isActionLoading: true, error: null, actionMessage: null });
    try {
      const res = await axios.post(`/api/admin/review/${caseId}`, body);
      if (res.data.success) {
        set({ selectedCase: res.data.data.case, isActionLoading: false, actionMessage: res.data.message });
        await get().fetchCases({ silent: true });
        return { success: true };
      }
    } catch (e) {
      const msg = e.response?.data?.message || 'Review failed';
      set({ isActionLoading: false, error: msg });
      return { success: false, error: msg };
    }
    set({ isActionLoading: false });
    return { success: false };
  },

  setPriority: async (caseId, priority) => {
    set({ isActionLoading: true, error: null });
    try {
      await axios.patch(`/api/admin/cases/${caseId}/priority`, { priority });
      set({ isActionLoading: false, actionMessage: 'Priority updated' });
      await get().fetchCases({ silent: true });
      if (get().selectedCaseId === caseId) await get().fetchCaseDetail(caseId);
    } catch (e) {
      set({
        isActionLoading: false,
        error: e.response?.data?.message || 'Failed to update priority'
      });
    }
  },

  assignCase: async (caseId, assignedTo) => {
    set({ isActionLoading: true, error: null });
    try {
      await axios.patch(`/api/admin/cases/${caseId}/assign`, {
        assignedTo: assignedTo || null
      });
      set({ isActionLoading: false, actionMessage: 'Assignment updated' });
      await get().fetchCases({ silent: true });
      if (get().selectedCaseId === caseId) await get().fetchCaseDetail(caseId);
    } catch (e) {
      set({
        isActionLoading: false,
        error: e.response?.data?.message || 'Assignment failed'
      });
    }
  },

  bulkAction: async ({ action, priority, remarks }) => {
    const ids = get().selectedIdList;
    if (!ids.length) {
      set({ error: 'Select at least one case' });
      return { success: false };
    }
    set({ isActionLoading: true, error: null });
    try {
      const res = await axios.post('/api/admin/bulk-action', {
        caseIds: ids,
        action,
        priority,
        remarks
      });
      if (res.data.success) {
        set({
          isActionLoading: false,
          actionMessage: res.data.message,
          selectedIdList: []
        });
        await get().fetchCases({ silent: true });
        if (get().selectedCaseId && ids.includes(get().selectedCaseId)) {
          await get().fetchCaseDetail(get().selectedCaseId);
        }
        return { success: true };
      }
    } catch (e) {
      const msg = e.response?.data?.message || 'Bulk action failed';
      set({ isActionLoading: false, error: msg });
      return { success: false, error: msg };
    }
    set({ isActionLoading: false });
    return { success: false };
  },

  fetchStats: async () => {
    try {
      const res = await axios.get('/api/admin/stats');
      if (res.data.success) set({ stats: res.data.data });
    } catch (e) {
      set({ error: e.response?.data?.message || 'Failed to load statistics' });
    }
  },

  fetchReports: async (startDate, endDate) => {
    set({ reportsLoading: true, error: null });
    try {
      const params = new URLSearchParams();
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      const res = await axios.get(`/api/admin/reports?${params}`);
      if (res.data.success) {
        set({ reportsDecisions: res.data.data.decisions || [], reportsLoading: false });
      } else {
        set({ reportsLoading: false });
      }
    } catch (e) {
      set({
        reportsLoading: false,
        error: e.response?.data?.message || 'Failed to load reports'
      });
    }
  }
}));

export { useAdminStore };
