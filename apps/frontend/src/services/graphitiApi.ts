import type { EntityNode, EntityEdge, Episode, GraphStats, CommunityNode, Project } from '../types';

export interface SearchNodesRequest {
  query: string;
  entity_type?: string;
  center_node_uuid?: string;
  num_results?: number;
}

export interface SearchNodesResponse {
  nodes: EntityNode[];
  total: number;
}

export interface SearchFactsRequest {
  query: string;
  center_node_uuid?: string;
  num_results?: number;
}

export interface SearchFactsResponse {
  edges: EntityEdge[];
  total: number;
}

export interface AddEpisodeRequest {
  name: string;
  episode_body: string;
  source: 'message' | 'json' | 'text';
  source_description?: string;
  reference_time?: string;
  group_id?: string;
}

export interface GraphStatusResponse {
  status: string;
  neo4j_connected: boolean;
  total_nodes: number;
  total_edges: number;
  groups: string[];
  last_updated: string;
}

class GraphitiApiService {
  private baseUrl: string;
  private ws: WebSocket | null = null;
  private eventListeners: Map<string, Function[]> = new Map();

  constructor(baseUrl: string = 'http://localhost:8000') {
    this.baseUrl = baseUrl;
  }

  // WebSocket connection for real-time updates
  connectWebSocket() {
    const wsUrl = this.baseUrl.replace('http', 'ws') + '/ws';
    this.ws = new WebSocket(wsUrl);

    this.ws.onopen = () => {
      console.log('Connected to Graphiti WebSocket');
      this.emit('connected', null);
    };

    this.ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        this.emit('message', data);
        
        // Emit specific event types
        if (data.type) {
          this.emit(data.type, data);
        }
      } catch (error) {
        console.error('Error parsing WebSocket message:', error);
      }
    };

    this.ws.onclose = () => {
      console.log('Disconnected from Graphiti WebSocket');
      this.emit('disconnected', null);
      
      // Attempt to reconnect after 5 seconds
      setTimeout(() => {
        if (!this.ws || this.ws.readyState === WebSocket.CLOSED) {
          this.connectWebSocket();
        }
      }, 5000);
    };

    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      this.emit('error', error);
    };
  }

  // Event listener management
  on(event: string, callback: Function) {
    if (!this.eventListeners.has(event)) {
      this.eventListeners.set(event, []);
    }
    this.eventListeners.get(event)!.push(callback);
  }

  off(event: string, callback: Function) {
    const listeners = this.eventListeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    }
  }

  private emit(event: string, data: any) {
    const listeners = this.eventListeners.get(event) || [];
    listeners.forEach(callback => {
      try {
        callback(data);
      } catch (error) {
        console.error(`Error in event listener for ${event}:`, error);
      }
    });
  }

  // HTTP request helper
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP ${response.status}: ${errorText}`);
    }

    return response.json();
  }

  // Search operations
  async searchNodes(params: SearchNodesRequest): Promise<SearchNodesResponse> {
    return this.request('/search/nodes', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  async searchFacts(params: SearchFactsRequest): Promise<SearchFactsResponse> {
    return this.request('/search/facts', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  // Episode operations
  async addEpisode(episode: AddEpisodeRequest): Promise<{ uuid: string }> {
    const result = await this.request<{ uuid: string }>('/episodes', {
      method: 'POST',
      body: JSON.stringify({
        ...episode,
        reference_time: episode.reference_time || new Date().toISOString(),
        group_id: episode.group_id || 'default',
      }),
    });

    // Emit real-time update
    this.emit('episode_added', { episode, uuid: result.uuid });
    
    return result;
  }

  async getEpisodes(groupId: string = 'default', limit: number = 50): Promise<Episode[]> {
    return this.request(`/episodes?group_id=${groupId}&limit=${limit}`);
  }

  async deleteEpisode(uuid: string): Promise<void> {
    await this.request(`/episodes/${uuid}`, {
      method: 'DELETE',
    });
    
    this.emit('episode_deleted', { uuid });
  }

  // Entity operations
  async getEntity(uuid: string): Promise<EntityNode> {
    return this.request(`/entities/${uuid}`);
  }

  async updateEntity(uuid: string, updates: Partial<EntityNode>): Promise<EntityNode> {
    const result = await this.request<EntityNode>(`/entities/${uuid}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });

    this.emit('entity_updated', result);
    return result;
  }

  async deleteEntity(uuid: string): Promise<void> {
    await this.request(`/entities/${uuid}`, {
      method: 'DELETE',
    });
    
    this.emit('entity_deleted', { uuid });
  }

  // Edge operations
  async getEdge(uuid: string): Promise<EntityEdge> {
    return this.request(`/edges/${uuid}`);
  }

  async deleteEdge(uuid: string): Promise<void> {
    await this.request(`/edges/${uuid}`, {
      method: 'DELETE',
    });
    
    this.emit('edge_deleted', { uuid });
  }

  // Graph operations
  async getGraphStats(groupId: string = 'default'): Promise<GraphStats> {
    return this.request(`/stats?group_id=${groupId}`);
  }

  async getStatus(): Promise<GraphStatusResponse> {
    return this.request('/status');
  }

  async clearGraph(groupId: string = 'default'): Promise<void> {
    await this.request('/clear', {
      method: 'POST',
      body: JSON.stringify({ group_id: groupId }),
    });
    
    this.emit('graph_cleared', { groupId });
  }

  // Community operations
  async getCommunities(groupId: string = 'default'): Promise<CommunityNode[]> {
    return this.request(`/communities?group_id=${groupId}`);
  }

  // Project operations
  async getProjects(): Promise<Project[]> {
    // Mock implementation for now - will connect to real API later
    return Promise.resolve([
      { id: 'default', name: 'Default Project', description: 'Default project for all entities', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: 'project-1', name: 'Project Alpha', description: 'Main development project', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
      { id: 'project-2', name: 'Project Beta', description: 'Research project', created_at: new Date().toISOString(), updated_at: new Date().toISOString() },
    ]);
  }

  async getEntityTypes(): Promise<string[]> {
    // Mock implementation - will connect to real API later
    return Promise.resolve(['Person', 'Organization', 'Location', 'Product', 'Event', 'Requirement', 'Preference', 'Procedure']);
  }

  // Bulk operations
  async addEpisodeBulk(episodes: AddEpisodeRequest[]): Promise<{ uuids: string[] }> {
    const result = await this.request<{ uuids: string[] }>('/episodes/bulk', {
      method: 'POST',
      body: JSON.stringify({ episodes }),
    });

    this.emit('episodes_added_bulk', { episodes, uuids: result.uuids });
    return result;
  }

  // Advanced search with temporal filtering
  async searchTemporal(params: {
    query: string;
    start_time?: string;
    end_time?: string;
    entity_types?: string[];
    group_id?: string;
    num_results?: number;
  }): Promise<{
    entities: EntityNode[];
    edges: EntityEdge[];
    episodes: Episode[];
    timeline: Array<{
      timestamp: string;
      events: string[];
    }>;
  }> {
    return this.request('/search/temporal', {
      method: 'POST',
      body: JSON.stringify(params),
    });
  }

  // Graph visualization data
  async getGraphVisualizationData(params: {
    group_id?: string;
    center_node_uuid?: string;
    max_depth?: number;
    max_nodes?: number;
    start_time?: string;
    end_time?: string;
  } = {}): Promise<{
    entities: EntityNode[];
    edges: EntityEdge[];
    communities: CommunityNode[];
    layout_hints: {
      positions?: Record<string, { x: number; y: number }>;
      clusters?: Record<string, string[]>;
    };
  }> {
    return this.request('/graph/visualization', {
      method: 'POST',
      body: JSON.stringify({
        group_id: 'default',
        max_nodes: 100,
        max_depth: 3,
        ...params,
      }),
    });
  }

  disconnect() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}

// Export singleton instance
export const graphitiApi = new GraphitiApiService();

// Auto-connect WebSocket on import
if (typeof window !== 'undefined') {
  graphitiApi.connectWebSocket();
}

export default graphitiApi;