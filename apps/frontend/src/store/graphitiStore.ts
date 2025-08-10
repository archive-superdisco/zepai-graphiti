import { create } from 'zustand';
import { devtools, subscribeWithSelector } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { graphitiApi } from '../services/graphitiApi';
import type { 
  EntityNode, 
  EntityEdge, 
  Episode, 
  CommunityNode, 
  GraphStats,
  Project,
  EntityAlias
} from '../types';

interface TemporalFilter {
  startTime: Date;
  endTime: Date;
  enabled: boolean;
}

interface SearchState {
  query: string;
  results: {
    entities: EntityNode[];
    edges: EntityEdge[];
    episodes: Episode[];
  };
  isSearching: boolean;
  recentQueries: string[];
}

// Default entity aliases for quick memory addition
const DEFAULT_ALIASES: Record<string, EntityAlias> = {
  '@req': { alias: '@req', entityType: 'Requirement', prefix: 'REQ:', description: 'Project requirement' },
  '@pref': { alias: '@pref', entityType: 'Preference', prefix: 'PREF:', description: 'User preference' },
  '@proc': { alias: '@proc', entityType: 'Procedure', prefix: 'PROC:', description: 'Standard procedure' },
  '@person': { alias: '@person', entityType: 'Person', prefix: 'PERSON:', description: 'Person entity' },
  '@org': { alias: '@org', entityType: 'Organization', prefix: 'ORG:', description: 'Organization entity' },
  '@loc': { alias: '@loc', entityType: 'Location', prefix: 'LOC:', description: 'Location entity' },
  '@event': { alias: '@event', entityType: 'Event', prefix: 'EVENT:', description: 'Event entity' },
  '@product': { alias: '@product', entityType: 'Product', prefix: 'PROD:', description: 'Product entity' }
};

interface GraphitiState {
  // Data
  entities: EntityNode[];
  edges: EntityEdge[];
  episodes: Episode[];
  communities: CommunityNode[];
  stats: GraphStats | null;

  // Project management
  projects: Project[];
  currentProject: Project | null;
  viewMode: 'project' | 'global';
  entityTypes: string[];
  selectedEntityTypes: string[];
  aliases: Record<string, EntityAlias>;

  // Selection and interaction
  selectedEntity: EntityNode | null;
  selectedEdge: EntityEdge | null;
  selectedEpisode: Episode | null;
  selectedCommunity: CommunityNode | null;

  // Temporal filtering
  temporalFilter: TemporalFilter;
  currentTimeRange: [number, number];

  // Search
  search: SearchState;

  // UI state
  loading: boolean;
  error: string | null;
  isConnected: boolean;
  selectedView: 'graph' | 'entities' | 'episodes' | 'search' | 'communities' | 'maintenance';

  // Graph visualization
  graphLayout: 'temporal' | 'force' | 'hierarchical';
  showTimeline: boolean;
  showEpisodes: boolean;
  autoPlay: boolean;

  // Actions
  // Data loading
  loadGraphData: (groupId?: string) => Promise<void>;
  loadStats: (groupId?: string) => Promise<void>;
  refreshData: () => Promise<void>;
  
  // Project management actions
  loadProjects: () => Promise<void>;
  setCurrentProject: (project: Project | null) => void;
  setViewMode: (mode: 'project' | 'global') => void;
  loadEntityTypes: () => Promise<void>;
  setSelectedEntityTypes: (types: string[]) => void;
  addAlias: (alias: string, entityAlias: EntityAlias) => void;
  removeAlias: (alias: string) => void;

  // Search actions
  searchNodes: (query: string, entityType?: string, centerNodeUuid?: string) => Promise<void>;
  searchFacts: (query: string, centerNodeUuid?: string) => Promise<void>;
  searchTemporal: (query: string, options?: { startTime?: string; endTime?: string }) => Promise<void>;
  clearSearchResults: () => void;
  addToRecentQueries: (query: string) => void;

  // Episode management
  addEpisode: (episode: {
    name: string;
    content: string;
    source?: 'message' | 'json' | 'text';
    sourceDescription?: string;
  }) => Promise<string>;
  deleteEpisode: (uuid: string) => Promise<void>;
  loadEpisodes: (groupId?: string) => Promise<void>;

  // Entity management
  updateEntity: (uuid: string, updates: Partial<EntityNode>) => Promise<void>;
  deleteEntity: (uuid: string) => Promise<void>;

  // Selection actions
  setSelectedEntity: (entity: EntityNode | null) => void;
  setSelectedEdge: (edge: EntityEdge | null) => void;
  setSelectedEpisode: (episode: Episode | null) => void;
  setSelectedCommunity: (community: CommunityNode | null) => void;

  // Temporal actions
  setTemporalFilter: (filter: Partial<TemporalFilter>) => void;
  setCurrentTimeRange: (range: [number, number]) => void;

  // UI actions
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setSelectedView: (view: GraphitiState['selectedView']) => void;
  setGraphLayout: (layout: GraphitiState['graphLayout']) => void;
  toggleTimeline: () => void;
  toggleEpisodes: () => void;
  toggleAutoPlay: () => void;

  // Real-time updates
  handleRealtimeUpdate: (data: any) => void;
}

export const useGraphitiStore = create<GraphitiState>()(
  devtools(
    subscribeWithSelector(
      immer((set, get) => ({
        // Initial state
        entities: [],
        edges: [],
        episodes: [],
        communities: [],
        stats: null,
        projects: [],
        currentProject: null,
        viewMode: 'global',
        entityTypes: ['Person', 'Organization', 'Location', 'Product', 'Event', 'Requirement', 'Preference', 'Procedure'],
        selectedEntityTypes: [],
        aliases: DEFAULT_ALIASES,
        selectedEntity: null,
        selectedEdge: null,
        selectedEpisode: null,
        selectedCommunity: null,
        temporalFilter: {
          startTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
          endTime: new Date(),
          enabled: false,
        },
        currentTimeRange: [Date.now() - 24 * 60 * 60 * 1000, Date.now()],
        search: {
          query: '',
          results: {
            entities: [],
            edges: [],
            episodes: [],
          },
          isSearching: false,
          recentQueries: [],
        },
        loading: false,
        error: null,
        isConnected: false,
        selectedView: 'graph',
        graphLayout: 'temporal',
        showTimeline: true,
        showEpisodes: true,
        autoPlay: false,

        // Actions
        loadGraphData: async (groupId = 'default') => {
          set((state) => {
            state.loading = true;
            state.error = null;
          });

          try {
            const data = await graphitiApi.getGraphVisualizationData({ group_id: groupId });
            set((state) => {
              state.entities = data.entities;
              state.edges = data.edges;
              state.communities = data.communities;
              state.loading = false;
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to load graph data';
              state.loading = false;
            });
          }
        },

        loadStats: async (groupId = 'default') => {
          try {
            const stats = await graphitiApi.getGraphStats(groupId);
            set((state) => {
              state.stats = stats;
            });
          } catch (error) {
            console.error('Failed to load stats:', error);
          }
        },

        refreshData: async () => {
          await Promise.all([
            get().loadGraphData(),
            get().loadStats(),
            get().loadEpisodes(),
          ]);
        },

        // Project management actions
        loadProjects: async () => {
          try {
            const projects = await graphitiApi.getProjects();
            set((state) => {
              state.projects = projects;
            });
          } catch (error) {
            console.error('Failed to load projects:', error);
            // Fallback to mock projects for now
            set((state) => {
              state.projects = [
                { id: 'default', name: 'Default Project', description: 'Default project for all entities', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
                { id: 'project-1', name: 'Project Alpha', description: 'Main development project', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
                { id: 'project-2', name: 'Project Beta', description: 'Research project', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
              ];
            });
          }
        },

        setCurrentProject: (project) => {
          set((state) => {
            state.currentProject = project;
            // Reload data for the new project context
            if (project) {
              get().loadGraphData(project.id);
            }
          });
        },

        setViewMode: (mode) => {
          set((state) => {
            state.viewMode = mode;
            // Clear project selection when switching to global
            if (mode === 'global') {
              state.currentProject = null;
            }
          });
        },

        loadEntityTypes: async () => {
          try {
            const types = await graphitiApi.getEntityTypes();
            set((state) => {
              state.entityTypes = types;
            });
          } catch (error) {
            console.error('Failed to load entity types:', error);
          }
        },

        setSelectedEntityTypes: (types) => {
          set((state) => {
            state.selectedEntityTypes = types;
          });
        },

        addAlias: (alias, entityAlias) => {
          set((state) => {
            state.aliases[alias] = entityAlias;
          });
        },

        removeAlias: (alias) => {
          set((state) => {
            delete state.aliases[alias];
          });
        },

        searchNodes: async (query: string, entityType?: string, centerNodeUuid?: string) => {
          set((state) => {
            state.search.isSearching = true;
            state.search.query = query;
          });

          try {
            const response = await graphitiApi.searchNodes({
              query,
              entity_type: entityType,
              center_node_uuid: centerNodeUuid,
              num_results: 20,
            });

            set((state) => {
              state.search.results.entities = response.nodes;
              state.search.isSearching = false;
            });

            get().addToRecentQueries(query);
          } catch (error) {
            set((state) => {
              state.search.isSearching = false;
              state.error = error instanceof Error ? error.message : 'Search failed';
            });
          }
        },

        searchFacts: async (query: string, centerNodeUuid?: string) => {
          set((state) => {
            state.search.isSearching = true;
          });

          try {
            const response = await graphitiApi.searchFacts({
              query,
              center_node_uuid: centerNodeUuid,
              num_results: 20,
            });

            set((state) => {
              state.search.results.edges = response.edges;
              state.search.isSearching = false;
            });
          } catch (error) {
            set((state) => {
              state.search.isSearching = false;
              state.error = error instanceof Error ? error.message : 'Search failed';
            });
          }
        },

        searchTemporal: async (query: string, options = {}) => {
          set((state) => {
            state.search.isSearching = true;
          });

          try {
            const response = await graphitiApi.searchTemporal({
              query,
              num_results: 50,
              ...options,
            });

            set((state) => {
              state.search.results.entities = response.entities;
              state.search.results.edges = response.edges;
              state.search.results.episodes = response.episodes;
              state.search.isSearching = false;
            });
          } catch (error) {
            set((state) => {
              state.search.isSearching = false;
              state.error = error instanceof Error ? error.message : 'Temporal search failed';
            });
          }
        },

        clearSearchResults: () => {
          set((state) => {
            state.search.results = {
              entities: [],
              edges: [],
              episodes: [],
            };
            state.search.query = '';
          });
        },

        addToRecentQueries: (query: string) => {
          set((state) => {
            const queries = state.search.recentQueries;
            if (!queries.includes(query)) {
              state.search.recentQueries = [query, ...queries.slice(0, 9)]; // Keep last 10
            }
          });
        },

        addEpisode: async (episode) => {
          try {
            const result = await graphitiApi.addEpisode({
              name: episode.name,
              episode_body: episode.content,
              source: episode.source || 'text',
              source_description: episode.sourceDescription,
            });

            // Refresh episodes after adding
            await get().loadEpisodes();
            
            return result.uuid;
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to add episode';
            });
            throw error;
          }
        },

        deleteEpisode: async (uuid: string) => {
          try {
            await graphitiApi.deleteEpisode(uuid);
            set((state) => {
              state.episodes = state.episodes.filter(ep => ep.uuid !== uuid);
              if (state.selectedEpisode?.uuid === uuid) {
                state.selectedEpisode = null;
              }
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to delete episode';
            });
          }
        },

        loadEpisodes: async (groupId = 'default') => {
          try {
            const episodes = await graphitiApi.getEpisodes(groupId, 100);
            set((state) => {
              state.episodes = episodes;
            });
          } catch (error) {
            console.error('Failed to load episodes:', error);
          }
        },

        updateEntity: async (uuid: string, updates: Partial<EntityNode>) => {
          try {
            const updatedEntity = await graphitiApi.updateEntity(uuid, updates);
            set((state) => {
              const index = state.entities.findIndex(e => e.uuid === uuid);
              if (index !== -1) {
                state.entities[index] = updatedEntity;
              }
              if (state.selectedEntity?.uuid === uuid) {
                state.selectedEntity = updatedEntity;
              }
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to update entity';
            });
          }
        },

        deleteEntity: async (uuid: string) => {
          try {
            await graphitiApi.deleteEntity(uuid);
            set((state) => {
              state.entities = state.entities.filter(e => e.uuid !== uuid);
              state.edges = state.edges.filter(e => 
                e.source_uuid !== uuid && e.target_uuid !== uuid
              );
              if (state.selectedEntity?.uuid === uuid) {
                state.selectedEntity = null;
              }
            });
          } catch (error) {
            set((state) => {
              state.error = error instanceof Error ? error.message : 'Failed to delete entity';
            });
          }
        },

        // Selection actions
        setSelectedEntity: (entity) => {
          set((state) => {
            state.selectedEntity = entity;
          });
        },

        setSelectedEdge: (edge) => {
          set((state) => {
            state.selectedEdge = edge;
          });
        },

        setSelectedEpisode: (episode) => {
          set((state) => {
            state.selectedEpisode = episode;
          });
        },

        setSelectedCommunity: (community) => {
          set((state) => {
            state.selectedCommunity = community;
          });
        },

        // Temporal actions
        setTemporalFilter: (filter) => {
          set((state) => {
            state.temporalFilter = { ...state.temporalFilter, ...filter };
          });
        },

        setCurrentTimeRange: (range) => {
          set((state) => {
            state.currentTimeRange = range;
          });
        },

        // UI actions
        setLoading: (loading) => {
          set((state) => {
            state.loading = loading;
          });
        },

        setError: (error) => {
          set((state) => {
            state.error = error;
          });
        },

        setSelectedView: (view) => {
          set((state) => {
            state.selectedView = view;
          });
        },

        setGraphLayout: (layout) => {
          set((state) => {
            state.graphLayout = layout;
          });
        },

        toggleTimeline: () => {
          set((state) => {
            state.showTimeline = !state.showTimeline;
          });
        },

        toggleEpisodes: () => {
          set((state) => {
            state.showEpisodes = !state.showEpisodes;
          });
        },

        toggleAutoPlay: () => {
          set((state) => {
            state.autoPlay = !state.autoPlay;
          });
        },

        // Real-time updates handler
        handleRealtimeUpdate: (data) => {
          set((state) => {
            switch (data.type) {
              case 'episode_added':
                if (data.episode && !state.episodes.find(ep => ep.uuid === data.uuid)) {
                  state.episodes.unshift({
                    uuid: data.uuid,
                    name: data.episode.name,
                    content: data.episode.episode_body,
                    created_at: data.episode.reference_time || new Date().toISOString(),
                    source: data.episode.source || 'text',
                    source_description: data.episode.source_description,
                    group_id: data.episode.group_id || 'default',
                  });
                }
                break;

              case 'entity_updated':
                if (data.entity) {
                  const index = state.entities.findIndex(e => e.uuid === data.entity.uuid);
                  if (index !== -1) {
                    state.entities[index] = data.entity;
                  }
                  if (state.selectedEntity?.uuid === data.entity.uuid) {
                    state.selectedEntity = data.entity;
                  }
                }
                break;

              case 'entity_deleted':
                if (data.uuid) {
                  state.entities = state.entities.filter(e => e.uuid !== data.uuid);
                  state.edges = state.edges.filter(e => 
                    e.source_uuid !== data.uuid && e.target_uuid !== data.uuid
                  );
                  if (state.selectedEntity?.uuid === data.uuid) {
                    state.selectedEntity = null;
                  }
                }
                break;

              case 'connected':
                state.isConnected = true;
                break;

              case 'disconnected':
                state.isConnected = false;
                break;

              case 'error':
                state.error = 'Connection error occurred';
                state.isConnected = false;
                break;
            }
          });
        },
      }))
    ),
    {
      name: 'graphiti-store',
    }
  )
);

// Set up real-time event listeners
graphitiApi.on('connected', () => {
  useGraphitiStore.getState().handleRealtimeUpdate({ type: 'connected' });
});

graphitiApi.on('disconnected', () => {
  useGraphitiStore.getState().handleRealtimeUpdate({ type: 'disconnected' });
});

graphitiApi.on('error', (error: any) => {
  useGraphitiStore.getState().handleRealtimeUpdate({ type: 'error', error });
});

graphitiApi.on('episode_added', (data: any) => {
  useGraphitiStore.getState().handleRealtimeUpdate({ type: 'episode_added', ...data });
});

graphitiApi.on('entity_updated', (data: any) => {
  useGraphitiStore.getState().handleRealtimeUpdate({ type: 'entity_updated', entity: data });
});

graphitiApi.on('entity_deleted', (data: any) => {
  useGraphitiStore.getState().handleRealtimeUpdate({ type: 'entity_deleted', ...data });
});

export default useGraphitiStore;