import AsyncStorage from '@react-native-async-storage/async-storage'; // ✅ SIN LÍMITE DE TAMAÑO
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

const API_BASE_URL = 'http://192.168.0.218:3000/api';

export interface Consultant {
    id: string;
    name: string;
    role: string;
    email: string;
    phone: string;
    skills: string[];
}

export interface Project {
    id: string;
    name: string;
    description: string;
    color: string;
    count?: number;
}

export interface Allocation {
    id: string;
    consultantId: string;
    projectId: string;
    startTime: string;
    endTime: string;
    consultant?: Consultant | null;
}

interface AppState {
    isAuthenticated: boolean;
    user: { id: string; name: string; email: string } | null;
    consultants: Consultant[];
    projects: Project[];
    allocations: Allocation[];
    consultantsPage: number;
    totalConsultants: number;
    hasMoreConsultants: boolean;
    projectsPage: number;
    totalProjects: number;
    hasMoreProjects: boolean;

    login: (email: string, password?: string) => Promise<{ success: boolean; error?: string }>;
    register: (data: any) => Promise<{ success: boolean; error?: string }>;
    logout: () => void;
    addAllocation: (allocation: Omit<Allocation, 'id'>) => Promise<{ success: boolean; error?: string }>;
    fetchConsultants: (page?: number, limit?: number) => Promise<{ success: boolean; error?: string }>;
    fetchProjects: (page?: number, limit?: number) => Promise<{ success: boolean; error?: string }>;
    addConsultant: (consultant: Omit<Consultant, 'id'>) => Promise<{ success: boolean; error?: string }>;
    addProject: (project: Omit<Project, 'id'>) => Promise<{ success: boolean; error?: string }>;
    deleteConsultant: (id: string) => Promise<{ success: boolean; error?: string }>;
    updateConsultant: (id: string, data: Partial<Consultant>) => Promise<{ success: boolean; error?: string }>;
    deleteProject: (id: string) => Promise<{ success: boolean; error?: string }>;
    updateProject: (id: string, data: Partial<Project>) => Promise<{ success: boolean; error?: string }>;
    fetchAllocations: (id: string) => Promise<{ success: boolean; error?: string }>;
    fetchAllAllocations: () => Promise<{ success: boolean; error?: string }>;
    clearStorage: () => void;
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            isAuthenticated: false,
            user: null,
            consultants: [],
            projects: [],
            allocations: [],
            consultantsPage: 1,
            totalConsultants: 0,
            hasMoreConsultants: true,
            projectsPage: 1,
            totalProjects: 0,
            hasMoreProjects: true,

            login: async (email, password) => {
                get().logout();

                try {
                    const response = await fetch(`${API_BASE_URL}/auth/login`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ email, password }),
                    });

                    const data = await response.json();

                    if (response.ok) {
                        const user = data.user || data;
                        set({
                            isAuthenticated: true,
                            user: {
                                id: user.id || user._id || '1',
                                name: user.name || user.username || 'Usuario',
                                email: user.email || email
                            }
                        });

                        await get().fetchConsultants();
                        await get().fetchProjects();
                        await get().fetchAllAllocations();

                        return { success: true };
                    } else {
                        return { success: false, error: data.message || 'Login fallido' };
                    }
                } catch (error) {
                    return { success: false, error: 'No se pudo conectar con el servidor.' };
                }
            },

            register: async (registerData) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/auth/register`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(registerData),
                    });
                    const data = await response.json();

                    return response.ok
                        ? { success: true }
                        : { success: false, error: data.message || 'Registro fallido' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            logout: () => set({
                isAuthenticated: false,
                user: null,
                consultants: [],
                projects: [],
                allocations: []
            }),

            fetchConsultants: async (page = 1, limit = 10) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/consultants?page=${page}&limit=${limit}`);
                    const data = await response.json();
                    if (response.ok) {
                        const rawItems = Array.isArray(data) ? data : (data.data || data.items || data.results || []);
                        const meta = data.meta || {};
                        const normalizedItems = rawItems.map((item: any) => ({
                            ...item,
                            id: item.id || item._id || Math.random().toString()
                        }));

                        set((state) => ({
                            consultants: page === 1 ? normalizedItems : [...state.consultants, ...normalizedItems],
                            consultantsPage: page,
                            totalConsultants: meta.total,
                            hasMoreConsultants: (meta.page || 0) < (meta.lastPage || 0)
                        }));
                        return { success: true };
                    }
                    return { success: false, error: data.message || 'Error al cargar consultores' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            fetchProjects: async (page = 1, limit = 10) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/projects?page=${page}&limit=${limit}`);
                    const data = await response.json();

                    if (response.ok) {
                        const rawItems = Array.isArray(data) ? data : (data.data || data.items || data.results || []);
                        const meta = data.meta || {};
                        const normalizedItems = rawItems.map((item: any) => ({
                            ...item,
                            id: item.id || item._id || Math.random().toString()
                        }));

                        set((state) => ({
                            projects: page === 1 ? normalizedItems : [...state.projects, ...normalizedItems],
                            projectsPage: page,
                            totalProjects: meta.total,
                            hasMoreProjects: (meta.page || 0) < (meta.lastPage || 0)
                        }));
                        return { success: true };
                    }
                    return { success: false, error: data.message || 'Error al cargar proyectos' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            addAllocation: async (newAllocation) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/projects/assignments`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(newAllocation),
                    });
                    const data = await response.json();

                    if (response.ok) {
                        set((state) => ({
                            allocations: [...state.allocations, { ...data, id: data.id || data._id || Math.random().toString() }]
                        }));
                        return { success: true };
                    }
                    return { success: false, error: data.message || 'Error al asignar' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            addConsultant: async (consultant) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/consultants`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(consultant),
                    });
                    const data = await response.json();
                    if (response.ok) {
                        set((state) => ({
                            consultants: [{ ...data, id: data.id || data._id }, ...state.consultants]
                        }));
                        return { success: true };
                    }
                    return { success: false, error: data.message || 'Error al agregar consultor' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            addProject: async (project) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/projects`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(project),
                    });
                    const data = await response.json();
                    if (response.ok) {
                        set((state) => ({
                            projects: [{ ...data, id: data.id || data._id }, ...state.projects]
                        }));
                        return { success: true };
                    }
                    return { success: false, error: data.message || 'Error al agregar proyecto' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            deleteConsultant: async (id: string) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/consultants/${id}`, { method: 'DELETE' });
                    if (response.ok) {
                        set((state) => ({
                            consultants: state.consultants.filter(c => c.id !== id)
                        }));
                        return { success: true };
                    }
                    const data = await response.json();
                    return { success: false, error: data.message || 'Error al eliminar' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            updateConsultant: async (id: string, data: Partial<Consultant>) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/consultants/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data),
                    });
                    const updatedData = await response.json();
                    if (response.ok) {
                        set((state) => ({
                            consultants: state.consultants.map(c =>
                                c.id === id ? { ...c, ...updatedData } : c
                            )
                        }));
                        return { success: true };
                    }
                    return { success: false, error: updatedData.message || 'Error al actualizar' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            deleteProject: async (id: string) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/projects/${id}`, { method: 'DELETE' });
                    if (response.ok) {
                        set((state) => ({
                            projects: state.projects.filter(p => p.id !== id)
                        }));
                        return { success: true };
                    }
                    const data = await response.json();
                    return { success: false, error: data.message || 'Error al eliminar' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            updateProject: async (id: string, data: Partial<Project>) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/projects/${id}`, {
                        method: 'PUT',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(data),
                    });
                    const updatedData = await response.json();
                    if (response.ok) {
                        set((state) => ({
                            projects: state.projects.map(p =>
                                p.id === id ? { ...p, ...updatedData } : p
                            )
                        }));
                        return { success: true };
                    }
                    return { success: false, error: updatedData.message || 'Error al actualizar' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            fetchAllocations: async (id: string) => {
                try {
                    const response = await fetch(`${API_BASE_URL}/projects/${id}/assignments`);
                    const data = await response.json();
                    if (response.ok) {
                        set((state) => ({
                            allocations: [
                                ...state.allocations.filter(a => a.projectId !== id),
                                ...data
                            ]
                        }));
                        return { success: true };
                    }
                    return { success: false, error: data.message || 'Error al obtener asignaciones' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            fetchAllAllocations: async () => {
                try {
                    const response = await fetch(`${API_BASE_URL}/projects/assignments`);
                    const data = await response.json();
                    if (response.ok) {
                        set({ allocations: data });
                        return { success: true };
                    }
                    return { success: false, error: data.message || 'Error al sincronizar asignaciones' };
                } catch (error) {
                    return { success: false, error: 'Error de conexión' };
                }
            },

            clearStorage: () => {
                useAppStore.persist.clearStorage();
            }
        }),
        {
            name: 'app-storage',
            storage: createJSONStorage(() => AsyncStorage),
            partialize: (state) => ({
                user: state.user,
                isAuthenticated: state.isAuthenticated,
                consultants: state.consultants,
                projects: state.projects,
                allocations: state.allocations,
                consultantsPage: state.consultantsPage,
                totalConsultants: state.totalConsultants,
                hasMoreConsultants: state.hasMoreConsultants,
                projectsPage: state.projectsPage,
                totalProjects: state.totalProjects,
                hasMoreProjects: state.hasMoreProjects,
            }),
        }
    )
);
