import { useRef, useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Slider from '@radix-ui/react-slider';
import * as Select from '@radix-ui/react-select';
import * as Tabs from '@radix-ui/react-tabs';
import cytoscape from 'cytoscape';
import { ChevronDownIcon, PlayIcon, PauseIcon, ResetIcon } from '@radix-ui/react-icons';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { cn, formatRelativeTime, generateNodeColor } from '../../lib/utils';
import type { EntityNode, EntityEdge, Episode } from '../../types';

interface TemporalGraphVisualizationProps {
  entities: EntityNode[];
  edges: EntityEdge[];
  episodes: Episode[];
  selectedTimeRange: [number, number];
  onTimeRangeChange: (range: [number, number]) => void;
  onNodeSelect: (node: EntityNode | null) => void;
  onEpisodeSelect: (episode: Episode | null) => void;
  className?: string;
  showTimeline?: boolean;
  showEpisodes?: boolean;
  autoPlay?: boolean;
}

interface TimelineEvent {
  timestamp: number;
  episodes: Episode[];
  entities: EntityNode[];
  edges: EntityEdge[];
}

export function TemporalGraphVisualization({
  entities,
  edges,
  episodes,
  selectedTimeRange,
  onNodeSelect,
  onEpisodeSelect,
  className,
  showTimeline = true,
  showEpisodes = true,
  autoPlay = false,
}: TemporalGraphVisualizationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [currentTime, setCurrentTime] = useState(selectedTimeRange[0]);
  const [layoutType, setLayoutType] = useState<'temporal' | 'force' | 'hierarchical'>('temporal');
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null);

  // Process temporal data into timeline events
  const timelineEvents = useMemo(() => {
    const eventMap = new Map<number, TimelineEvent>();

    // Group episodes by timestamp
    episodes.forEach((episode) => {
      const timestamp = new Date(episode.created_at).getTime();
      if (!eventMap.has(timestamp)) {
        eventMap.set(timestamp, {
          timestamp,
          episodes: [],
          entities: [],
          edges: [],
        });
      }
      eventMap.get(timestamp)!.episodes.push(episode);
    });

    // Add entities and edges based on their creation times
    entities.forEach((entity) => {
      const timestamp = new Date(entity.created_at).getTime();
      const event = Array.from(eventMap.values()).find(e => 
        Math.abs(e.timestamp - timestamp) < 60000 // Within 1 minute
      );
      if (event) {
        event.entities.push(entity);
      }
    });

    edges.forEach((edge) => {
      const timestamp = new Date(edge.created_at).getTime();
      const event = Array.from(eventMap.values()).find(e =>
        Math.abs(e.timestamp - timestamp) < 60000
      );
      if (event) {
        event.edges.push(edge);
      }
    });

    return Array.from(eventMap.values()).sort((a, b) => a.timestamp - b.timestamp);
  }, [episodes, entities, edges]);

  // Get visible data based on current time
  const visibleData = useMemo(() => {
    const visibleEntities = entities.filter(entity => {
      const entityTime = new Date(entity.created_at).getTime();
      return entityTime >= selectedTimeRange[0] && entityTime <= currentTime;
    });

    const visibleEntityIds = new Set(visibleEntities.map(e => e.uuid));
    const visibleEdges = edges.filter(edge => {
      const edgeTime = new Date(edge.created_at).getTime();
      return (
        edgeTime >= selectedTimeRange[0] && 
        edgeTime <= currentTime &&
        visibleEntityIds.has(edge.source_uuid) &&
        visibleEntityIds.has(edge.target_uuid)
      );
    });

    const visibleEpisodes = episodes.filter(episode => {
      const episodeTime = new Date(episode.created_at).getTime();
      return episodeTime >= selectedTimeRange[0] && episodeTime <= currentTime;
    });

    return { entities: visibleEntities, edges: visibleEdges, episodes: visibleEpisodes };
  }, [entities, edges, episodes, selectedTimeRange, currentTime]);

  // Initialize Cytoscape
  useEffect(() => {
    if (!containerRef.current) return;

    const cy = cytoscape({
      container: containerRef.current,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': (ele: any) => generateNodeColor(ele.data('entity_type')),
            'label': 'data(label)',
            'width': (ele: any) => Math.max(30, Math.min(80, ele.data('degree') * 10)),
            'height': (ele: any) => Math.max(30, Math.min(80, ele.data('degree') * 10)),
            'font-size': '12px',
            'font-weight': 500 as any,
            'text-valign': 'center',
            'text-halign': 'center',
            'color': '#ffffff',
            'text-outline-width': 2,
            'text-outline-color': '#000000',
            'text-outline-opacity': 0.7,
            'transition-property': 'background-color, width, height, opacity',
            'transition-duration': 300 as any,
            'border-width': 2,
            'border-color': '#ffffff',
            'border-opacity': 0.8,
          },
        },
        {
          selector: 'node:hover',
          style: {
            'border-width': 4,
            'border-color': '#3b82f6',
            'border-opacity': 1,
          },
        },
        {
          selector: 'node:selected',
          style: {
            'border-width': 4,
            'border-color': '#ef4444',
            'border-opacity': 1,
          },
        },
        {
          selector: 'edge',
          style: {
            'width': 2,
            'line-color': '#94a3b8',
            'target-arrow-color': '#94a3b8',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'opacity': 0.6,
            'transition-property': 'line-color, target-arrow-color, width, opacity',
            'transition-duration': 300 as any,
          },
        },
        {
          selector: 'edge:hover',
          style: {
            'line-color': '#3b82f6',
            'target-arrow-color': '#3b82f6',
            'width': 3,
            'opacity': 1,
          },
        },
        {
          selector: '.temporal-new',
          style: {
            'background-color': '#10b981',
            'border-color': '#10b981',
            'border-width': 3,
          },
        },
        {
          selector: '.temporal-active',
          style: {
            'opacity': 1,
          },
        },
        {
          selector: '.temporal-inactive',
          style: {
            'opacity': 0.3,
          },
        },
      ],
      layout: {
        name: 'cose',
        animate: true,
        animationDuration: 1000,
        nodeRepulsion: 8000,
        idealEdgeLength: 100,
        edgeElasticity: 100,
      },
      wheelSensitivity: 0.2,
      maxZoom: 3,
      minZoom: 0.1,
    });

    cyRef.current = cy;

    // Event handlers
    cy.on('tap', 'node', (event) => {
      const nodeData = event.target.data();
      onNodeSelect(nodeData);
    });

    cy.on('tap', (event) => {
      if (event.target === cy) {
        onNodeSelect(null);
      }
    });

    cyRef.current = cy;

    return () => {
      if (cy) cy.destroy();
      cyRef.current = null;
    };
  }, [onNodeSelect]);

  // Update graph when visible data changes
  useEffect(() => {
    if (!cyRef.current) return;

    const cy = cyRef.current;
    
    // Add/update nodes
    visibleData.entities.forEach((entity) => {
      const existing = cy.getElementById(entity.uuid);
      if (existing.length === 0) {
        cy.add({
          group: 'nodes',
          data: {
            id: entity.uuid,
            label: entity.name,
            entity_type: entity.entity_type,
            degree: visibleData.edges.filter(e => 
              e.source_uuid === entity.uuid || e.target_uuid === entity.uuid
            ).length,
            ...entity,
          },
          classes: 'temporal-new',
        });
      }
    });

    // Add/update edges
    visibleData.edges.forEach((edge) => {
      const existing = cy.getElementById(edge.uuid);
      if (existing.length === 0) {
        cy.add({
          group: 'edges',
          data: {
            id: edge.uuid,
            source: edge.source_uuid,
            target: edge.target_uuid,
            label: edge.fact,
            ...edge,
          },
        });
      }
    });

    // Remove nodes/edges that are no longer visible
    const visibleEntityIds = new Set(visibleData.entities.map(e => e.uuid));
    const visibleEdgeIds = new Set(visibleData.edges.map(e => e.uuid));

    cy.nodes().forEach((node) => {
      if (!visibleEntityIds.has(node.id())) {
        node.remove();
      }
    });

    cy.edges().forEach((edge) => {
      if (!visibleEdgeIds.has(edge.id())) {
        edge.remove();
      }
    });

    // Apply layout based on type
    const layoutConfigs = {
      temporal: {
        name: 'breadthfirst',
        directed: true,
        roots: cy.nodes().filter(n => cy.edges(`[target="${n.id()}"]`).length === 0),
        animate: true,
        animationDuration: 500,
      },
      force: {
        name: 'cose',
        animate: true,
        animationDuration: 500,
        nodeRepulsion: 8000,
        idealEdgeLength: 100,
      },
      hierarchical: {
        name: 'dagre',
        animate: true,
        animationDuration: 500,
        rankDir: 'TB',
      },
    };

    if (cy.nodes().length > 0) {
      cy.layout(layoutConfigs[layoutType] || layoutConfigs.temporal).run();
    }

    // Highlight newly added elements
    setTimeout(() => {
      cy.elements('.temporal-new').removeClass('temporal-new');
    }, 1000);

  }, [visibleData, layoutType]);

  // Auto-play functionality
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      setCurrentTime((prev) => {
        const next = prev + (selectedTimeRange[1] - selectedTimeRange[0]) / 100;
        if (next >= selectedTimeRange[1]) {
          setIsPlaying(false);
          return selectedTimeRange[1];
        }
        return next;
      });
    }, 100);

    return () => clearInterval(interval);
  }, [isPlaying, selectedTimeRange]);

  const handleEpisodeSelect = (episode: Episode) => {
    setSelectedEpisode(episode);
    setCurrentTime(new Date(episode.created_at).getTime());
    onEpisodeSelect(episode);
  };

  const handleReset = () => {
    setCurrentTime(selectedTimeRange[0]);
    setIsPlaying(false);
    setSelectedEpisode(null);
  };

  return (
    <div className={cn('flex flex-col h-full', className)}>
      <Card className="flex-1 relative overflow-hidden">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">
              Temporal Knowledge Graph
            </CardTitle>
            <div className="flex items-center gap-2">
              <Select.Root value={layoutType} onValueChange={(value) => setLayoutType(value as any)}>
                <Select.Trigger className="flex items-center gap-2 px-3 py-1 text-sm border rounded-md">
                  <Select.Value />
                  <ChevronDownIcon />
                </Select.Trigger>
                <Select.Portal>
                  <Select.Content className="bg-popover border rounded-md shadow-lg p-1">
                    <Select.Item value="temporal" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                      Temporal
                    </Select.Item>
                    <Select.Item value="force" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                      Force-Directed
                    </Select.Item>
                    <Select.Item value="hierarchical" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                      Hierarchical
                    </Select.Item>
                  </Select.Content>
                </Select.Portal>
              </Select.Root>
              
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-8 h-8 p-0"
                >
                  {isPlaying ? <PauseIcon /> : <PlayIcon />}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleReset}
                  className="w-8 h-8 p-0"
                >
                  <ResetIcon />
                </Button>
              </div>
              
              <div className="text-sm text-muted-foreground">
                {visibleData.entities.length} entities, {visibleData.edges.length} relations
              </div>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 p-0">
          <div ref={containerRef} className="w-full h-full min-h-[400px]" />
        </CardContent>

        {showTimeline && (
          <motion.div 
            className="absolute bottom-4 left-4 right-4 bg-card/95 backdrop-blur-sm border rounded-lg p-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Slider.Root
                  value={[currentTime]}
                  onValueChange={([value]) => setCurrentTime(value)}
                  min={selectedTimeRange[0]}
                  max={selectedTimeRange[1]}
                  step={1000}
                  className="relative flex items-center select-none touch-none h-5"
                >
                  <Slider.Track className="bg-muted relative grow rounded-full h-2">
                    <Slider.Range className="absolute bg-primary rounded-full h-full" />
                  </Slider.Track>
                  <Slider.Thumb className="block w-4 h-4 bg-primary border border-primary/50 rounded-full hover:bg-primary/90 focus:outline-none focus:ring-1 focus:ring-primary shadow-sm" />
                </Slider.Root>
              </div>
              
              <div className="text-sm text-muted-foreground whitespace-nowrap">
                {formatRelativeTime(new Date(currentTime))}
              </div>
            </div>
          </motion.div>
        )}
      </Card>

      {showEpisodes && (
        <Tabs.Root defaultValue="episodes" className="mt-4">
          <Tabs.List className="grid w-full grid-cols-2">
            <Tabs.Trigger value="episodes">Episodes</Tabs.Trigger>
            <Tabs.Trigger value="timeline">Timeline</Tabs.Trigger>
          </Tabs.List>
          
          <Tabs.Content value="episodes" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Recent Episodes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin">
                <AnimatePresence>
                  {visibleData.episodes.slice(-10).reverse().map((episode) => (
                    <motion.div
                      key={episode.uuid}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className={cn(
                        'p-3 rounded-lg border cursor-pointer transition-colors',
                        selectedEpisode?.uuid === episode.uuid
                          ? 'bg-primary/10 border-primary'
                          : 'hover:bg-accent'
                      )}
                      onClick={() => handleEpisodeSelect(episode)}
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-medium text-sm">{episode.name}</h4>
                        <span className="text-xs text-muted-foreground">
                          {formatRelativeTime(episode.created_at)}
                        </span>
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                        {episode.content.slice(0, 100)}...
                      </p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </CardContent>
            </Card>
          </Tabs.Content>
          
          <Tabs.Content value="timeline" className="mt-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-medium">Timeline Events</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 max-h-48 overflow-y-auto scrollbar-thin">
                {timelineEvents.map((event, index) => (
                  <div key={event.timestamp} className="flex items-start gap-3">
                    <div className="flex flex-col items-center">
                      <div className="w-3 h-3 bg-primary rounded-full" />
                      {index < timelineEvents.length - 1 && (
                        <div className="w-0.5 h-8 bg-border mt-1" />
                      )}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        {formatRelativeTime(new Date(event.timestamp))}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {event.episodes.length} episodes, {event.entities.length} entities, {event.edges.length} relations
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </Tabs.Content>
        </Tabs.Root>
      )}
    </div>
  );
}