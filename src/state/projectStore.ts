import { create } from 'zustand';
import {
  DEFAULT_ADDITIONAL_FACTOR,
  DEFAULT_EXPOSURE_COEFFICIENT,
  DEFAULT_GUARD_ROWS,
  DEFAULT_HOLDER_CAPACITY,
  DEFAULT_SHAPE_COEFFICIENT,
  DEFAULT_THERMAL_COEFFICIENT,
} from '../domain/constants';
import { Project, RoofSurface, SurfaceOverrides } from '../domain/types';
import { persistProjectsToCookie, loadProjectsFromCookie } from '../utils/cookies';
import { createId } from '../utils/ids';

type ManualKey = keyof RoofSurface['manual'];
type OverrideKey = keyof SurfaceOverrides;

interface ProjectStore {
  projects: Project[];
  selectedProjectId?: string;
  selectProject: (projectId: string) => void;
  createProject: (name: string) => void;
  deleteProject: (projectId: string) => void;
  importProjects: (projectsToImport: Project[]) => void;
  updateProjectLocation: (payload: Partial<Project['location']>) => void;
  setProjectAltitude: (altitude: number | null) => void;
  setProjectNotes: (notes: string) => void;
  addSurface: () => void;
  updateSurface: (surfaceId: string, payload: Partial<Omit<RoofSurface, 'manual' | 'overrides'>>) => void;
  updateSurfaceManual: (surfaceId: string, key: ManualKey, value: number | null) => void;
  setOverride: (surfaceId: string, key: OverrideKey, value: boolean) => void;
  removeSurface: (surfaceId: string) => void;
  duplicateSurface: (surfaceId: string) => void;
}

function createSurface(name: string, index: number): RoofSurface {
  return {
    id: createId('surface'),
    name: name || `Dachfläche ${index + 1}`,
    zone: '',
    altitude: null,
    referenceAltitude: null,
    northGermanPlain: false,
    slope: 35,
    guardDistance: 3.5,
    surfaceWidth: 8,
    surfaceLength: 5,
    shapeCoefficient: DEFAULT_SHAPE_COEFFICIENT,
    exposureCoefficient: DEFAULT_EXPOSURE_COEFFICIENT,
    thermalCoefficient: DEFAULT_THERMAL_COEFFICIENT,
    additionalFactor: DEFAULT_ADDITIONAL_FACTOR,
    guardRows: DEFAULT_GUARD_ROWS,
    holderCapacity: DEFAULT_HOLDER_CAPACITY,
    roofCapacity: null,
    notes: '',
    manual: {},
    overrides: {
      groundSnowLoad: false,
      roofSnowLoad: false,
      lineLoad: false,
      holderSpacing: false,
    },
  };
}

function updateTimestamp(project: Project): Project {
  return { ...project, updatedAt: new Date().toISOString() };
}

function persist(projects: Project[]) {
  persistProjectsToCookie(projects);
}

export const useProjectStore = create<ProjectStore>((set, _get) => {
  const initialProjects = loadProjectsFromCookie();
  const selectedProjectId = initialProjects[0]?.id;

  return {
    projects: initialProjects,
    selectedProjectId,

    selectProject: (projectId: string) => {
      set({ selectedProjectId: projectId });
    },

    createProject: (name: string) => {
      const now = new Date().toISOString();
      const project: Project = {
        id: createId('project'),
        location: {
          projectName: name || 'Unbenanntes Projekt',
          address: '',
          postalCode: '',
          municipality: '',
          district: '',
          federalState: '',
          zoneSource: 'manual',
        },
        altitudeReference: '',
        altitude: null,
        createdAt: now,
        updatedAt: now,
        surfaces: [createSurface('Dachfläche 1', 0)],
        notes: '',
      };

      set((state) => {
        const projects = [...state.projects, project];
        persist(projects);
        return {
          projects,
          selectedProjectId: project.id,
        };
      });
    },

    deleteProject: (projectId: string) => {
      set((state) => {
        const projects = state.projects.filter((project) => project.id !== projectId);
        const selected =
          state.selectedProjectId === projectId ? projects[0]?.id : state.selectedProjectId;
        persist(projects);
        return {
          projects,
          selectedProjectId: selected,
        };
      });
    },

    importProjects: (projectsToImport: Project[]) => {
      set((state) => {
        // Füge importierte Projekte zu bestehenden hinzu (IDs werden beibehalten)
        const mergedProjects = [...state.projects, ...projectsToImport];
        persist(mergedProjects);
        return {
          projects: mergedProjects,
          // Wähle das erste importierte Projekt aus, falls vorhanden
          selectedProjectId: projectsToImport.length > 0 ? projectsToImport[0].id : state.selectedProjectId,
        };
      });
    },

    updateProjectLocation: (payload: Partial<Project['location']>) => {
      set((state) => {
        if (!state.selectedProjectId) {
          return state;
        }

        const projects = state.projects.map((project) => {
          if (project.id !== state.selectedProjectId) {
            return project;
          }

          const updated: Project = {
            ...project,
            location: { ...project.location, ...payload },
          };
          return updateTimestamp(updated);
        });

        persist(projects);
        return { projects };
      });
    },

    setProjectAltitude: (altitude: number | null) => {
      set((state) => {
        if (!state.selectedProjectId) {
          return state;
        }

        const projects = state.projects.map((project) => {
          if (project.id !== state.selectedProjectId) {
            return project;
          }

          const updated: Project = {
            ...project,
            altitude,
          };
          return updateTimestamp(updated);
        });

        persist(projects);
        return { projects };
      });
    },

    setProjectNotes: (notes: string) => {
      set((state) => {
        if (!state.selectedProjectId) {
          return state;
        }

        const projects = state.projects.map((project) => {
          if (project.id !== state.selectedProjectId) {
            return project;
          }

          const updated: Project = {
            ...project,
            notes,
          };
          return updateTimestamp(updated);
        });

        persist(projects);
        return { projects };
      });
    },

    addSurface: () => {
      set((state) => {
        if (!state.selectedProjectId) {
          return state;
        }

        const projects = state.projects.map((project) => {
          if (project.id !== state.selectedProjectId) {
            return project;
          }

          const surface = createSurface(
            `Dachfläche ${project.surfaces.length + 1}`,
            project.surfaces.length,
          );

          const updated: Project = {
            ...project,
            surfaces: [...project.surfaces, surface],
          };
          return updateTimestamp(updated);
        });

        persist(projects);
        return { projects };
      });
    },

    updateSurface: (surfaceId: string, payload: Partial<Omit<RoofSurface, 'manual' | 'overrides'>>) => {
      set((state) => {
        if (!state.selectedProjectId) {
          return state;
        }

        const projects = state.projects.map((project) => {
          if (project.id !== state.selectedProjectId) {
            return project;
          }

          const surfaces = project.surfaces.map((surface) => {
            if (surface.id !== surfaceId) {
              return surface;
            }

            return {
              ...surface,
              ...payload,
            };
          });

          const updated: Project = {
            ...project,
            surfaces,
          };
          return updateTimestamp(updated);
        });

        persist(projects);
        return { projects };
      });
    },

    updateSurfaceManual: (surfaceId: string, key: ManualKey, value: number | null) => {
      set((state) => {
        if (!state.selectedProjectId) {
          return state;
        }

        const projects = state.projects.map((project) => {
          if (project.id !== state.selectedProjectId) {
            return project;
          }

          const surfaces = project.surfaces.map((surface) => {
            if (surface.id !== surfaceId) {
              return surface;
            }

            return {
              ...surface,
              manual: {
                ...surface.manual,
                [key]: value ?? undefined,
              },
            };
          });

          const updated: Project = {
            ...project,
            surfaces,
          };
          return updateTimestamp(updated);
        });

        persist(projects);
        return { projects };
      });
    },

    setOverride: (surfaceId: string, key: OverrideKey, value: boolean) => {
      set((state) => {
        if (!state.selectedProjectId) {
          return state;
        }

        const projects = state.projects.map((project) => {
          if (project.id !== state.selectedProjectId) {
            return project;
          }

          const surfaces = project.surfaces.map((surface) => {
            if (surface.id !== surfaceId) {
              return surface;
            }

            return {
              ...surface,
              overrides: {
                ...surface.overrides,
                [key]: value,
              },
            };
          });

          const updated: Project = {
            ...project,
            surfaces,
          };
          return updateTimestamp(updated);
        });

        persist(projects);
        return { projects };
      });
    },

    removeSurface: (surfaceId: string) => {
      set((state) => {
        if (!state.selectedProjectId) {
          return state;
        }

        const projects = state.projects.map((project) => {
          if (project.id !== state.selectedProjectId) {
            return project;
          }

          if (project.surfaces.length <= 1) {
            return project;
          }

          const surfaces = project.surfaces.filter((surface) => surface.id !== surfaceId);
          const updated: Project = {
            ...project,
            surfaces,
          };
          return updateTimestamp(updated);
        });

        persist(projects);
        return { projects };
      });
    },

    duplicateSurface: (surfaceId: string) => {
      set((state) => {
        if (!state.selectedProjectId) {
          return state;
        }

        const projects = state.projects.map((project) => {
          if (project.id !== state.selectedProjectId) {
            return project;
          }

          const surface = project.surfaces.find((item) => item.id === surfaceId);
          if (!surface) {
            return project;
          }

          const clone: RoofSurface = {
            ...surface,
            id: createId('surface'),
            name: `${surface.name} (Kopie)`,
            manual: { ...surface.manual },
            overrides: { ...surface.overrides },
          };

          const surfaces = [...project.surfaces, clone];
          const updated: Project = {
            ...project,
            surfaces,
          };
          return updateTimestamp(updated);
        });

        persist(projects);
        return { projects };
      });
    },
  };
});

