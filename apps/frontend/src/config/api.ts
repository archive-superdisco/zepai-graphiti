export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
  // Core endpoints
  health: '/healthcheck',
  
  // Retrieval
  search: '/search',
  getMemory: '/get-memory',
  getEntityEdge: '/entity-edge',
  getEpisodes: '/episodes',
  
  // Ingestion
  messages: '/messages',
  entityNode: '/entity-node',
  deleteEntityEdge: '/entity-edge',
  deleteGroup: '/group',
  deleteEpisode: '/episode',
  clear: '/clear',
  
  // Communities
  communities: {
    build: '/communities/build',
    list: '/communities',
    get: (id: string) => `/communities/${id}`,
    refresh: (id: string) => `/communities/${id}/refresh`,
    delete: (id: string) => `/communities/${id}`,
    detectChanges: '/communities/detect-changes',
  },
  
  // Bulk operations
  bulk: {
    episodes: '/bulk/episodes',
    entityNodes: '/bulk/entity-nodes',
    messages: '/bulk/messages',
    delete: '/bulk/delete',
  },
  
  // Maintenance
  maintenance: {
    rebuildIndices: '/maintenance/rebuild-indices',
    stats: '/maintenance/stats',
    health: '/maintenance/health',
    optimize: '/maintenance/optimize',
    backup: '/maintenance/backup',
    validate: '/maintenance/validate',
    cleanupOrphaned: '/maintenance/orphaned-nodes',
    taskStatus: (id: string) => `/maintenance/tasks/${id}`,
  },
  
  // Entity types
  entityTypes: {
    register: '/entity-types/register',
    list: '/entity-types',
    get: (type: string) => `/entity-types/${type}`,
    delete: (type: string) => `/entity-types/${type}`,
    instances: '/entity-types/instances',
    listInstances: (type: string) => `/entity-types/instances/${type}`,
    updateHints: (type: string) => `/entity-types/${type}/extraction-hints`,
    validate: (type: string) => `/entity-types/${type}/validate`,
  },
  
  // Temporal
  temporal: {
    query: '/temporal/query',
    range: '/temporal/range',
    timeline: '/temporal/timeline',
    snapshot: (groupId: string) => `/temporal/snapshot/${groupId}`,
    analytics: '/temporal/analytics',
    history: (entityId: string) => `/temporal/history/${entityId}`,
    compare: '/temporal/compare',
    activePeriods: (entityId: string) => `/temporal/active-periods/${entityId}`,
  },
  
  // Advanced search
  advancedSearch: {
    query: '/search/advanced/query',
    similar: '/search/advanced/similar',
    multiHop: '/search/advanced/multi-hop',
    aggregate: '/search/advanced/aggregate',
    configure: '/search/advanced/configure',
    stats: '/search/advanced/stats',
  },
  
  // Core methods
  core: {
    triplet: '/core/triplet',
    removeEpisode: (id: string) => `/core/episode/${id}`,
    updateSummary: (id: string) => `/core/entity/${id}/summary`,
    invalidateFact: '/core/fact/invalidate',
    extractEntities: '/core/extract-entities',
    reprocessEpisode: (id: string) => `/core/reprocess-episode/${id}`,
    mergeEntities: '/core/merge-entities',
  },
};