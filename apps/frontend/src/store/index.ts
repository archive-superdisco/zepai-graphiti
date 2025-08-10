import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import type { EntityNode, EntityEdge, Episode, CommunityNode, GraphStats } from '../types';

interface GraphState {
  // Entities
  entities: EntityNode[];
  selectedEntity: EntityNode | null;
  
  // Edges
  edges: EntityEdge[];
  
  // Episodes
  episodes: Episode[];
  
  // Communities
  communities: CommunityNode[];
  
  // Stats
  stats: GraphStats | null;
  
  // UI State
  loading: boolean;
  error: string | null;
  selectedView: 'graph' | 'entities' | 'episodes' | 'search' | 'communities' | 'maintenance';
  
  // Actions
  setEntities: (entities: EntityNode[]) => void;
  setSelectedEntity: (entity: EntityNode | null) => void;
  setEdges: (edges: EntityEdge[]) => void;
  setEpisodes: (episodes: Episode[]) => void;
  setCommunities: (communities: CommunityNode[]) => void;
  setStats: (stats: GraphStats) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedView: (view: GraphState['selectedView']) => void;
  
  // Complex actions
  addEntity: (entity: EntityNode) => void;
  updateEntity: (uuid: string, updates: Partial<EntityNode>) => void;
  removeEntity: (uuid: string) => void;
  
  addEpisode: (episode: Episode) => void;
  removeEpisode: (uuid: string) => void;
}

export const useGraphStore = create<GraphState>()(
  devtools(
    (set) => ({
      // Initial state
      entities: [],
      selectedEntity: null,
      edges: [],
      episodes: [],
      communities: [],
      stats: null,
      loading: false,
      error: null,
      selectedView: 'graph',
      
      // Basic setters
      setEntities: (entities) => set({ entities }),
      setSelectedEntity: (selectedEntity) => set({ selectedEntity }),
      setEdges: (edges) => set({ edges }),
      setEpisodes: (episodes) => set({ episodes }),
      setCommunities: (communities) => set({ communities }),
      setStats: (stats) => set({ stats }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      setSelectedView: (selectedView) => set({ selectedView }),
      
      // Complex actions
      addEntity: (entity) =>
        set((state) => ({ entities: [...state.entities, entity] })),
      
      updateEntity: (uuid, updates) =>
        set((state) => ({
          entities: state.entities.map((e) =>
            e.uuid === uuid ? { ...e, ...updates } : e
          ),
        })),
      
      removeEntity: (uuid) =>
        set((state) => ({
          entities: state.entities.filter((e) => e.uuid !== uuid),
          selectedEntity:
            state.selectedEntity?.uuid === uuid ? null : state.selectedEntity,
        })),
      
      addEpisode: (episode) =>
        set((state) => ({ episodes: [...state.episodes, episode] })),
      
      removeEpisode: (uuid) =>
        set((state) => ({
          episodes: state.episodes.filter((e) => e.uuid !== uuid),
        })),
    }),
    {
      name: 'graph-store',
    }
  )
);