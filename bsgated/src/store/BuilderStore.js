import { create } from 'zustand';
import { requestJson } from '../services/apiClient';
import { useAuthStore } from './AuthStore';

export const useBuilderStore = create((set, get) => ({
  dashboardStats: {
    totalProjects: 0,
    totalTowers: 0,
    totalUnits: 0,
    projects: []
  },
  projects: [],
  isLoading: false,
  error: null,

  fetchDashboardStats: async () => {
    set({ isLoading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const { response, data } = await requestJson('/builder/dashboard', { token });
      if (response && response.ok) {
        // Normalise: backend returns approvalStatus capitalised; keep consistent
        const projects = (data.projects || []).map(p => ({
          ...p,
          approvalStatus: p.approvalStatus || 'Pending',
        }));
        set({ dashboardStats: { ...data, projects }, projects, isLoading: false });
        return { success: true, data };
      } else {
        set({ error: data?.message || 'Failed to fetch stats', isLoading: false });
        return { success: false, message: data?.message };
      }
    } catch (err) {
      set({ error: 'Network error', isLoading: false });
      return { success: false, message: 'Network error' };
    }
  },

  /**
   * Fetches all projects for the logged-in builder from the backend.
   * Call this on every screen focus so the Builder always sees the latest
   * approvalStatus after a SuperAdmin decision.
   */
  fetchProjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const { response, data } = await requestJson('/builder/projects', { token });
      if (response && response.ok) {
        const normalised = (Array.isArray(data) ? data : []).map(p => ({
          ...p,
          approvalStatus: p.approvalStatus || 'Pending',
        }));
        set({ projects: normalised, isLoading: false });
        return { success: true, data: normalised };
      } else {
        set({ error: data?.message || 'Failed to fetch projects', isLoading: false });
        return { success: false, message: data?.message };
      }
    } catch (err) {
      set({ error: 'Network error', isLoading: false });
      return { success: false, message: 'Network error' };
    }
  },

  createProject: async (projectData) => {
    set({ isLoading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const { response, data } = await requestJson('/builder/projects', {
        method: 'POST',
        token,
        body: projectData,
      });
      if (response && response.ok) {
        set((state) => ({ projects: [...state.projects, data], isLoading: false }));
        get().fetchDashboardStats();
        return { success: true, data };
      } else {
        set({ error: data?.message || 'Failed to create project', isLoading: false });
        return { success: false, message: data?.message };
      }
    } catch (err) {
      set({ error: 'Network error', isLoading: false });
      return { success: false, message: 'Network error' };
    }
  },

  createTower: async (projectId, towerData) => {
    set({ isLoading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const { response, data } = await requestJson(`/builder/projects/${projectId}/towers`, {
        method: 'POST',
        token,
        body: towerData,
      });
      if (response && response.ok) {
        get().fetchDashboardStats(); // Refresh dashboard data
        return { success: true, data };
      } else {
        set({ error: data?.message || 'Failed to create tower', isLoading: false });
        return { success: false, message: data?.message };
      }
    } catch (err) {
      set({ error: 'Network error', isLoading: false });
      return { success: false, message: 'Network error' };
    }
  },

  createUnit: async (towerId, unitData) => {
    set({ isLoading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const { response, data } = await requestJson(`/builder/towers/${towerId}/units`, {
        method: 'POST',
        token,
        body: unitData,
      });
      if (response && response.ok) {
        get().fetchDashboardStats(); // Refresh dashboard data
        return { success: true, data };
      } else {
        set({ error: data?.message || 'Failed to create unit', isLoading: false });
        return { success: false, message: data?.message };
      }
    } catch (err) {
      set({ error: 'Network error', isLoading: false });
      return { success: false, message: 'Network error' };
    }
  },

  addUnitToProject: async (projectId, payload) => {
    set({ isLoading: true, error: null });
    try {
      // 1. Get the project from state
      const project = get().projects.find(p => p.id === projectId);
      if (!project) return { success: false, message: 'Project not found' };

      // 2. Check if tower exists by name (payload.tower)
      let tower = project.towers?.find(t => t.name === payload.tower);

      // 3. If no tower, create one
      if (!tower) {
        const tResp = await get().createTower(projectId, { name: payload.tower });
        if (!tResp.success) return tResp;
        tower = tResp.data;
      }

      // 4. Create unit
      return await get().createUnit(tower.id, payload);

    } catch (err) {
      return { success: false, message: 'Failed to add unit to project' };
    }
  },
}));

export default useBuilderStore;
