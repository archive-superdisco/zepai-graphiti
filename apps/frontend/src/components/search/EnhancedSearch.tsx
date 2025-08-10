import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Tabs from '@radix-ui/react-tabs';
import * as Popover from '@radix-ui/react-popover';
import { 
  MagnifyingGlassIcon, 
  CrossCircledIcon,
  ClockIcon,
  StarFilledIcon,
  StarIcon,
  ArrowRightIcon,
} from '@radix-ui/react-icons';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { cn, formatRelativeTime, generateNodeColor } from '../../lib/utils';
import { useGraphitiStore } from '../../store/graphitiStore';
import type { EntityNode, EntityEdge, Episode } from '../../types';

interface EnhancedSearchProps {
  className?: string;
  onResultSelect?: (result: EntityNode | EntityEdge | Episode) => void;
  onGraphHighlight?: (nodeIds: string[], edgeIds: string[]) => void;
}

interface SearchFilters {
  entityTypes: string[];
  sources: string[];
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
  onlyFavorites: boolean;
}

const ENTITY_TYPES = ['Person', 'Organization', 'Location', 'Product', 'Event', 'Concept'];
const SOURCE_TYPES = ['message', 'json', 'text'];

export function EnhancedSearch({ 
  className, 
  onResultSelect,
  onGraphHighlight,
}: EnhancedSearchProps) {
  const {
    search,
    selectedEntity,
    searchNodes,
    searchFacts,
    searchTemporal,
    clearSearchResults,
  } = useGraphitiStore();

  const [activeTab, setActiveTab] = useState<'nodes' | 'facts' | 'temporal'>('nodes');
  const [currentQuery, setCurrentQuery] = useState('');
  const [filters, setFilters] = useState<SearchFilters>({
    entityTypes: [],
    sources: [],
    dateRange: { start: null, end: null },
    onlyFavorites: false,
  });
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [showFilters, setShowFilters] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>([]);

  // Load search history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('graphiti-search-history');
    if (saved) {
      try {
        setSearchHistory(JSON.parse(saved));
      } catch {
        // Ignore parsing errors
      }
    }

    const savedFavorites = localStorage.getItem('graphiti-search-favorites');
    if (savedFavorites) {
      try {
        setFavorites(new Set(JSON.parse(savedFavorites)));
      } catch {
        // Ignore parsing errors
      }
    }
  }, []);

  // Save search history and favorites
  useEffect(() => {
    localStorage.setItem('graphiti-search-history', JSON.stringify(searchHistory));
  }, [searchHistory]);

  useEffect(() => {
    localStorage.setItem('graphiti-search-favorites', JSON.stringify(Array.from(favorites)));
  }, [favorites]);

  const handleSearch = async (query: string = currentQuery) => {
    if (!query.trim()) return;

    const trimmedQuery = query.trim();
    
    // Add to history
    setSearchHistory(prev => {
      const newHistory = [trimmedQuery, ...prev.filter(q => q !== trimmedQuery)].slice(0, 10);
      return newHistory;
    });

    try {
      switch (activeTab) {
        case 'nodes':
          await searchNodes(
            trimmedQuery,
            filters.entityTypes.length > 0 ? filters.entityTypes[0] : undefined,
            selectedEntity?.uuid
          );
          break;
        
        case 'facts':
          await searchFacts(trimmedQuery, selectedEntity?.uuid);
          break;
        
        case 'temporal':
          await searchTemporal(trimmedQuery, {
            startTime: filters.dateRange.start?.toISOString(),
            endTime: filters.dateRange.end?.toISOString(),
          });
          break;
      }
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const handleClearFilters = () => {
    setFilters({
      entityTypes: [],
      sources: [],
      dateRange: { start: null, end: null },
      onlyFavorites: false,
    });
  };

  const handleResultClick = (result: EntityNode | EntityEdge | Episode) => {
    onResultSelect?.(result);
    
    // Highlight related nodes and edges in graph
    if ('entity_type' in result) {
      // It's an EntityNode
      onGraphHighlight?.([result.uuid], []);
    } else if ('source_uuid' in result) {
      // It's an EntityEdge
      onGraphHighlight?.([result.source_uuid, result.target_uuid], [result.uuid]);
    }
  };

  const toggleFavorite = (query: string) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(query)) {
        newFavorites.delete(query);
      } else {
        newFavorites.add(query);
      }
      return newFavorites;
    });
  };

  const filteredResults = useMemo(() => {
    const applyFilters = <T extends EntityNode | EntityEdge | Episode>(items: T[]) => {
      return items.filter(item => {
        // Entity type filter
        if (filters.entityTypes.length > 0 && 'entity_type' in item) {
          if (!filters.entityTypes.includes(item.entity_type || '')) return false;
        }

        // Source filter
        if (filters.sources.length > 0 && 'source' in item) {
          if (!filters.sources.includes(item.source)) return false;
        }

        // Date range filter
        if (filters.dateRange.start || filters.dateRange.end) {
          const itemDate = new Date(item.created_at);
          if (filters.dateRange.start && itemDate < filters.dateRange.start) return false;
          if (filters.dateRange.end && itemDate > filters.dateRange.end) return false;
        }

        return true;
      });
    };

    return {
      entities: applyFilters(search.results.entities),
      edges: applyFilters(search.results.edges),
      episodes: applyFilters(search.results.episodes),
    };
  }, [search.results, filters]);

  const hasActiveFilters = filters.entityTypes.length > 0 || 
                          filters.sources.length > 0 || 
                          filters.dateRange.start || 
                          filters.dateRange.end ||
                          filters.onlyFavorites;

  const favoriteQueries = searchHistory.filter(q => favorites.has(q));
  const recentQueries = searchHistory.filter(q => !favorites.has(q)).slice(0, 5);

  return (
    <div className={cn('flex flex-col h-full space-y-4', className)}>
      {/* Search Header */}
      <div className="space-y-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Search</h2>
          <p className="text-muted-foreground">
            Explore your knowledge graph with semantic search
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="Search entities, facts, or episodes..."
            value={currentQuery}
            onChange={(e) => setCurrentQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleSearch();
              }
            }}
            className="w-full pl-12 pr-12 py-3 border border-input rounded-lg bg-background text-lg focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent"
          />
          
          {/* Clear button */}
          {currentQuery && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setCurrentQuery('');
                clearSearchResults();
              }}
              className="absolute right-10 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <CrossCircledIcon className="w-4 h-4" />
            </Button>
          )}

          {/* Filters toggle */}
          <Popover.Root open={showFilters} onOpenChange={setShowFilters}>
            <Popover.Trigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={cn(
                  "absolute right-2 top-1/2 transform -translate-y-1/2",
                  hasActiveFilters && "text-primary"
                )}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 01-.659 1.591l-5.432 5.432a2.25 2.25 0 00-.659 1.591v2.927a2.25 2.25 0 01-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 00-.659-1.591L3.659 7.409A2.25 2.25 0 013 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0112 3z" />
                </svg>
                {hasActiveFilters && (
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-primary rounded-full" />
                )}
              </Button>
            </Popover.Trigger>

            <Popover.Portal>
              <Popover.Content
                className="bg-popover border rounded-lg shadow-lg p-4 w-80 z-50"
                align="end"
                sideOffset={4}
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-medium">Search Filters</h3>
                    {hasActiveFilters && (
                      <Button variant="ghost" size="sm" onClick={handleClearFilters}>
                        Clear all
                      </Button>
                    )}
                  </div>

                  {/* Entity Types */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Entity Types</label>
                    <div className="flex flex-wrap gap-2">
                      {ENTITY_TYPES.map(type => (
                        <Button
                          key={type}
                          variant={filters.entityTypes.includes(type) ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            setFilters(prev => ({
                              ...prev,
                              entityTypes: prev.entityTypes.includes(type)
                                ? prev.entityTypes.filter(t => t !== type)
                                : [...prev.entityTypes, type]
                            }));
                          }}
                          className="text-xs"
                        >
                          {type}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Source Types */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Source Types</label>
                    <div className="flex gap-2">
                      {SOURCE_TYPES.map(source => (
                        <Button
                          key={source}
                          variant={filters.sources.includes(source) ? "default" : "outline"}
                          size="sm"
                          onClick={() => {
                            setFilters(prev => ({
                              ...prev,
                              sources: prev.sources.includes(source)
                                ? prev.sources.filter(s => s !== source)
                                : [...prev.sources, source]
                            }));
                          }}
                          className="text-xs"
                        >
                          {source}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Date Range */}
                  <div>
                    <label className="block text-sm font-medium mb-2">Date Range</label>
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="date"
                        value={filters.dateRange.start?.toISOString().split('T')[0] || ''}
                        onChange={(e) => {
                          setFilters(prev => ({
                            ...prev,
                            dateRange: {
                              ...prev.dateRange,
                              start: e.target.value ? new Date(e.target.value) : null
                            }
                          }));
                        }}
                        className="px-2 py-1 text-sm border border-input rounded"
                        placeholder="Start date"
                      />
                      <input
                        type="date"
                        value={filters.dateRange.end?.toISOString().split('T')[0] || ''}
                        onChange={(e) => {
                          setFilters(prev => ({
                            ...prev,
                            dateRange: {
                              ...prev.dateRange,
                              end: e.target.value ? new Date(e.target.value) : null
                            }
                          }));
                        }}
                        className="px-2 py-1 text-sm border border-input rounded"
                        placeholder="End date"
                      />
                    </div>
                  </div>
                </div>
              </Popover.Content>
            </Popover.Portal>
          </Popover.Root>
        </div>

        {/* Quick Access */}
        {(favoriteQueries.length > 0 || recentQueries.length > 0) && (
          <div className="space-y-2">
            {favoriteQueries.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <StarFilledIcon className="w-4 h-4" />
                  Favorites
                </h4>
                <div className="flex flex-wrap gap-2">
                  {favoriteQueries.map(query => (
                    <Button
                      key={query}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentQuery(query);
                        handleSearch(query);
                      }}
                      className="text-xs flex items-center gap-1"
                    >
                      {query}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(query);
                        }}
                        className="p-0 h-4 w-4 ml-1"
                      >
                        <StarFilledIcon className="w-3 h-3" />
                      </Button>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {recentQueries.length > 0 && (
              <div>
                <h4 className="text-sm font-medium mb-2 flex items-center gap-2">
                  <ClockIcon className="w-4 h-4" />
                  Recent
                </h4>
                <div className="flex flex-wrap gap-2">
                  {recentQueries.map(query => (
                    <Button
                      key={query}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setCurrentQuery(query);
                        handleSearch(query);
                      }}
                      className="text-xs flex items-center gap-1"
                    >
                      {query}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(query);
                        }}
                        className="p-0 h-4 w-4 ml-1"
                      >
                        <StarIcon className="w-3 h-3" />
                      </Button>
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Search Results */}
      <div className="flex-1 overflow-hidden">
        <Tabs.Root value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
          <Tabs.List className="grid w-full grid-cols-3 mb-4">
            <Tabs.Trigger value="nodes" className="flex items-center gap-2">
              Entities ({filteredResults.entities.length})
            </Tabs.Trigger>
            <Tabs.Trigger value="facts" className="flex items-center gap-2">
              Facts ({filteredResults.edges.length})
            </Tabs.Trigger>
            <Tabs.Trigger value="temporal" className="flex items-center gap-2">
              Episodes ({filteredResults.episodes.length})
            </Tabs.Trigger>
          </Tabs.List>

          <div className="flex-1 overflow-y-auto space-y-3">
            <Tabs.Content value="nodes" className="space-y-3">
              <AnimatePresence>
                {filteredResults.entities.map((entity) => (
                  <motion.div
                    key={entity.uuid}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card 
                      className="cursor-pointer hover:shadow-md transition-all duration-200"
                      onClick={() => handleResultClick(entity)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div 
                            className="w-3 h-3 rounded-full flex-shrink-0 mt-2"
                            style={{ backgroundColor: generateNodeColor(entity.entity_type || 'default') }}
                          />
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm mb-1">{entity.name}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                              {entity.summary}
                            </p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground">
                              <span className="px-2 py-1 bg-muted rounded-full">
                                {entity.entity_type || 'Entity'}
                              </span>
                              <span>{formatRelativeTime(entity.created_at)}</span>
                            </div>
                          </div>
                          <ArrowRightIcon className="w-4 h-4 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {filteredResults.entities.length === 0 && search.query && !search.isSearching && (
                <div className="text-center py-12 text-muted-foreground">
                  No entities found matching your search.
                </div>
              )}
            </Tabs.Content>

            <Tabs.Content value="facts" className="space-y-3">
              <AnimatePresence>
                {filteredResults.edges.map((edge) => (
                  <motion.div
                    key={edge.uuid}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card 
                      className="cursor-pointer hover:shadow-md transition-all duration-200"
                      onClick={() => handleResultClick(edge)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-sm">Relationship</span>
                          <ArrowRightIcon className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <p className="text-sm mb-2">{edge.fact}</p>
                        <div className="text-xs text-muted-foreground">
                          {formatRelativeTime(edge.created_at)}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {filteredResults.edges.length === 0 && search.query && !search.isSearching && (
                <div className="text-center py-12 text-muted-foreground">
                  No facts found matching your search.
                </div>
              )}
            </Tabs.Content>

            <Tabs.Content value="temporal" className="space-y-3">
              <AnimatePresence>
                {filteredResults.episodes.map((episode) => (
                  <motion.div
                    key={episode.uuid}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.2 }}
                  >
                    <Card 
                      className="cursor-pointer hover:shadow-md transition-all duration-200"
                      onClick={() => handleResultClick(episode)}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h3 className="font-semibold text-sm">{episode.name}</h3>
                          <span className="text-xs text-muted-foreground px-2 py-1 bg-muted rounded-full">
                            {episode.source}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground line-clamp-2 mb-2">
                          {episode.content}
                        </p>
                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>{formatRelativeTime(episode.created_at)}</span>
                          {episode.source_description && (
                            <span>• {episode.source_description}</span>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {filteredResults.episodes.length === 0 && search.query && !search.isSearching && (
                <div className="text-center py-12 text-muted-foreground">
                  No episodes found matching your search.
                </div>
              )}
            </Tabs.Content>
          </div>

          {search.isSearching && (
            <div className="text-center py-8">
              <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Searching...</p>
            </div>
          )}
        </Tabs.Root>
      </div>
    </div>
  );
}