import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Project, Variable, Event, AnalysisResult } from '../types';
import { generateId } from '../utils/ids';
import { runFullAnalysis } from '../services/analyzer';
import { exportProjectJSON, importProjectFromFile } from '../services/persistence';

const defaultProject = (): Project => ({
  meta: {
    name: 'Untitled Project',
    version: '1.0.0',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  variables: [],
  events: [],
});

interface ProjectStoreState {
  project: Project;
  selectedEventId: string | null;
  analysisResults: AnalysisResult[];
  isDirty: boolean;
  isAnalyzing: boolean;
  isGenerating: boolean;

  newProject: () => void;
  loadProject: (project: Project) => void;
  exportProject: () => void;
  importProject: (file: File) => Promise<void>;

  addVariable: (variable: Omit<Variable, 'id'>) => void;
  updateVariable: (id: string, patch: Partial<Variable>) => void;
  deleteVariable: (id: string) => boolean;

  addEvent: (event: Omit<Event, 'id'>) => void;
  updateEvent: (id: string, patch: Partial<Event>) => void;
  deleteEvent: (id: string) => void;
  updateEventPosition: (id: string, position: { x: number; y: number }) => void;
  setSelectedEventId: (id: string | null) => void;

  runAnalysis: () => void;
  setAnalysisResults: (results: AnalysisResult[]) => void;
}

export const useProjectStore = create<ProjectStoreState>()(
  persist(
    (set, get) => ({
      project: defaultProject(),
      selectedEventId: null,
      analysisResults: [],
      isDirty: false,
      isAnalyzing: false,
      isGenerating: false,

      newProject: () =>
        set({
          project: defaultProject(),
          selectedEventId: null,
          analysisResults: [],
          isDirty: false,
        }),

      loadProject: (project) =>
        set({
          project,
          selectedEventId: null,
          analysisResults: [],
          isDirty: false,
        }),

      exportProject: () => {
        exportProjectJSON(get().project);
      },

      importProject: async (file) => {
        const result = await importProjectFromFile(file);
        if ('error' in result) {
          alert(`Import error: ${result.error}`);
          return;
        }
        get().loadProject(result);
      },

      addVariable: (variable) =>
        set((state) => ({
          project: {
            ...state.project,
            variables: [
              ...state.project.variables,
              { ...variable, id: generateId() },
            ],
            meta: { ...state.project.meta, updatedAt: new Date().toISOString() },
          },
          isDirty: true,
        })),

      updateVariable: (id, patch) =>
        set((state) => ({
          project: {
            ...state.project,
            variables: state.project.variables.map((v) =>
              v.id === id ? { ...v, ...patch } : v
            ),
            meta: { ...state.project.meta, updatedAt: new Date().toISOString() },
          },
          isDirty: true,
        })),

      deleteVariable: (id) => {
        const state = get();
        const variable = state.project.variables.find((v) => v.id === id);
        if (!variable) return false;
        const refCount = state.project.events.reduce((count, event) => {
          const inConditions = event.triggerConditions.filter(
            (c) => c.variable === variable.name
          ).length;
          const inEffects = event.effects.filter(
            (e) => e.variable === variable.name
          ).length;
          return count + inConditions + inEffects;
        }, 0);
        if (refCount > 0) return false;
        set((s) => ({
          project: {
            ...s.project,
            variables: s.project.variables.filter((v) => v.id !== id),
            meta: { ...s.project.meta, updatedAt: new Date().toISOString() },
          },
          isDirty: true,
        }));
        return true;
      },

      addEvent: (event) =>
        set((state) => ({
          project: {
            ...state.project,
            events: [
              ...state.project.events,
              { ...event, id: generateId() },
            ],
            meta: { ...state.project.meta, updatedAt: new Date().toISOString() },
          },
          isDirty: true,
        })),

      updateEvent: (id, patch) =>
        set((state) => ({
          project: {
            ...state.project,
            events: state.project.events.map((e) =>
              e.id === id ? { ...e, ...patch } : e
            ),
            meta: { ...state.project.meta, updatedAt: new Date().toISOString() },
          },
          isDirty: true,
        })),

      deleteEvent: (id) =>
        set((state) => ({
          project: {
            ...state.project,
            events: state.project.events
              .filter((e) => e.id !== id)
              .map((e) => ({
                ...e,
                followUpEvents: e.followUpEvents.filter((fid) => fid !== id),
              })),
            meta: { ...state.project.meta, updatedAt: new Date().toISOString() },
          },
          selectedEventId: state.selectedEventId === id ? null : state.selectedEventId,
          isDirty: true,
        })),

      updateEventPosition: (id, position) =>
        set((state) => ({
          project: {
            ...state.project,
            events: state.project.events.map((e) =>
              e.id === id ? { ...e, position } : e
            ),
          },
        })),

      setSelectedEventId: (id) => set({ selectedEventId: id }),

      runAnalysis: () => {
        const results = runFullAnalysis(get().project);
        set({ analysisResults: results });
      },

      setAnalysisResults: (results) => set({ analysisResults: results }),
    }),
    {
      name: 'eventforge-project',
      partialize: (state) => ({ project: state.project }),
    }
  )
);
