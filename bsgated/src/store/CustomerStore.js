import { create } from 'zustand';
import { requestJson } from '../services/apiClient';
import { useAuthStore } from './AuthStore';

export const useCustomerStore = create((set, get) => ({
  projects: [],
  units: [],
  isLoading: false,
  error: null,

  fetchProjects: async () => {
    set({ isLoading: true, error: null });
    try {
      const token = useAuthStore.getState().token;
      const { response, data } = await requestJson('/customer/projects', { token });
      if (response && response.ok) {
        // Flatten units from projects for browsing
        const allUnits = (data || []).flatMap(project => 
          (project.towers || []).flatMap(tower => 
            (tower.units || []).map(unit => ({
              ...unit,
              projectId: project.id,
              projectName: project.projectName || project.name,
              projectLocation: project.location,
              projectCoverImage: project.coverImage,
              builderId: project.builderId,
              builderName: project.builderName,
              reraNumber: project.reraNumber,
              tower: tower.name,
            }))
          )
        );
        
        set({ projects: data, units: allUnits, isLoading: false });
        return { success: true, data: allUnits };
      } else {
        set({ error: data?.message || 'Failed to fetch projects', isLoading: false });
        return { success: false, message: data?.message };
      }
    } catch (err) {
      set({ error: 'Network error', isLoading: false });
      return { success: false, message: 'Network error' };
    }
  },
}));

export default useCustomerStore;
