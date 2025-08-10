// Core types
export interface Message {
  content: string;
  role: string;
  role_type: string;
  timestamp: string;
  name?: string;
  source_description?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  created_at: string;
  updated_at: string;
  entity_count?: number;
  edge_count?: number;
  metadata?: Record<string, any>;
}

export interface EntityAlias {
  alias: string;
  entityType: string;
  prefix: string;
  description?: string;
  color?: string;
  icon?: string;
}

export interface EntityNode {
  uuid: string;
  name: string;
  summary: string;
  created_at: string;
  last_updated: string;
  group_id: string;
  project_id?: string;
  labels?: string[];
  entity_type?: string;
}

export interface EntityEdge {
  uuid: string;
  fact: string;
  name?: string;
  created_at: string;
  valid_at: string;
  invalid_at?: string;
  confidence?: number;
  source_uuid: string;
  target_uuid: string;
}

export interface Episode {
  uuid: string;
  name: string;
  content: string;
  created_at: string;
  source: string;
  source_description?: string;
  group_id: string;
}

export interface CommunityNode {
  uuid: string;
  name: string;
  summary: string;
  created_at: string;
  last_updated: string;
  member_count: number;
  edge_count: number;
}

// Search types
export interface SearchQuery {
  query: string;
  group_ids?: string[];
  max_facts?: number;
}

export interface SearchResults {
  facts: FactResult[];
  total_count?: number;
  search_time_ms?: number;
}

export interface FactResult {
  uuid: string;
  fact: string;
  name?: string;
  valid_at: string;
  invalid_at?: string;
  created_at: string;
  fact_embedding?: number[];
}

// Advanced search types
export interface AdvancedSearchRequest {
  query: string;
  search_mode: 'hybrid' | 'semantic' | 'keyword' | 'graph';
  filters?: any[];
  max_results?: number;
  min_score?: number;
  semantic_weight?: number;
  keyword_weight?: number;
  max_hops?: number;
  include_neighbors?: boolean;
  highlight_matches?: boolean;
  include_embeddings?: boolean;
  deduplicate?: boolean;
}

// Temporal types
export interface TemporalQueryRequest {
  query: string;
  reference_time: string;
  group_ids?: string[];
  max_results?: number;
  include_invalidated?: boolean;
}

export interface TimelineEvent {
  timestamp: string;
  event_type: string;
  fact_uuid: string;
  fact_name: string;
  fact_content: string;
  metadata?: any;
}

// Bulk operation types
export interface BulkEpisode {
  uuid?: string;
  name: string;
  content: string;
  source_description?: string;
  reference_time?: string;
  episode_type?: string;
}

export interface BulkEntityNode {
  uuid?: string;
  name: string;
  summary: string;
  entity_type?: string;
}

// Graph stats
export interface GraphStats {
  total_nodes: number;
  total_edges: number;
  entity_nodes: number;
  episodic_nodes: number;
  community_nodes: number;
  entity_edges: number;
  episodic_edges: number;
  groups: string[];
  last_updated: string;
}

// API Response types
export interface ApiResponse<T> {
  data?: T;
  error?: string;
  message?: string;
  success?: boolean;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}