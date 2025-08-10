// @ts-nocheck
import { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { Cosmograph } from '@cosmograph/react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { 
  MagnifyingGlassIcon, 
  ResetIcon,
  CameraIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  InfoCircledIcon,
  BarChartIcon,
  LayersIcon
} from '@radix-ui/react-icons';
import { useGraphitiStore } from '../../store/graphitiStore';
import { cn, generateNodeColor } from '../../lib/utils';

interface CosmographVisualizationProps {
  className?: string;
  showControls?: boolean;
  enableAnalytics?: boolean;
}

interface GraphNode {
  id: string;
  label: string;
  type: string;
  size: number;
  color: string;
  x?: number;
  y?: number;
  community?: number;
  centrality?: number;
  degree?: number;
}

interface GraphLink {
  source: string;
  target: string;
  label?: string;
  weight?: number;
  color?: string;
}

interface GraphStats {
  nodeCount: number;
  edgeCount: number;
  density: number;
  avgDegree: number;
  communities: number;
  connectedComponents: number;
}

export function CosmographVisualization({ 
  className, 
  showControls = true,
  enableAnalytics = true
}: CosmographVisualizationProps) {
  const graphRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const {
    entities = [],
    edges = [],
    selectedEntity,
    selectedEdge,
    setSelectedEntity,
    setSelectedEdge
  } = useGraphitiStore();

  // State for visualization controls
  const [zoomLevel, setZoomLevel] = useState(1);
  const [showLabels, setShowLabels] = useState(true);
  const [showEdgeLabels, setShowEdgeLabels] = useState(false);
  const [highlightCommunities, setHighlightCommunities] = useState(false);
  const [layoutAlgorithm, setLayoutAlgorithm] = useState<'force' | 'circular' | 'hierarchical'>('force');
  const [filterThreshold, setFilterThreshold] = useState(0);
  const [showAnalyticsPanel, setShowAnalyticsPanel] = useState(false);
  const [graphStats, setGraphStats] = useState<GraphStats | null>(null);

  // Transform data for Cosmograph
  const graphData = useMemo(() => {
    const nodes: GraphNode[] = entities.map((entity: any) => {
      const degree = edges.filter(
        (e: any) => e.source_uuid === entity.uuid || e.target_uuid === entity.uuid
      ).length;
      
      return {
        id: entity.uuid,
        label: entity.name,
        type: entity.entity_type || 'Unknown',
        size: Math.max(5, Math.min(30, degree * 3)),
        color: generateNodeColor(entity.entity_type || 'Unknown'),
        degree,
        centrality: degree / Math.max(1, entities.length - 1),
        community: Math.floor(Math.random() * 5) // Placeholder for community detection
      };
    });

    const links: GraphLink[] = edges.map((edge: any) => ({
      source: edge.source_uuid,
      target: edge.target_uuid,
      label: edge.fact,
      weight: edge.confidence || 1,
      color: edge.is_invalid ? '#ef4444' : '#94a3b8'
    }));

    // Filter based on degree threshold
    const filteredNodes = nodes.filter(n => n.degree >= filterThreshold);
    const filteredNodeIds = new Set(filteredNodes.map(n => n.id));
    const filteredLinks = links.filter(
      l => filteredNodeIds.has(l.source) && filteredNodeIds.has(l.target)
    );

    return { nodes: filteredNodes, links: filteredLinks };
  }, [entities, edges, filterThreshold]);

  // Calculate graph statistics
  useEffect(() => {
    if (graphData.nodes.length === 0) return;

    const nodeCount = graphData.nodes.length;
    const edgeCount = graphData.links.length;
    const maxPossibleEdges = (nodeCount * (nodeCount - 1)) / 2;
    const density = maxPossibleEdges > 0 ? edgeCount / maxPossibleEdges : 0;
    const avgDegree = graphData.nodes.reduce((sum, n) => sum + n.degree, 0) / nodeCount;
    const communities = new Set(graphData.nodes.map(n => n.community)).size;
    
    // Simple connected components calculation
    const visited = new Set<string>();
    let components = 0;
    
    const dfs = (nodeId: string) => {
      visited.add(nodeId);
      const neighbors = graphData.links
        .filter(l => l.source === nodeId || l.target === nodeId)
        .map(l => l.source === nodeId ? l.target : l.source);
      
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          dfs(neighbor);
        }
      }
    };

    for (const node of graphData.nodes) {
      if (!visited.has(node.id)) {
        components++;
        dfs(node.id);
      }
    }

    setGraphStats({
      nodeCount,
      edgeCount,
      density: Math.round(density * 1000) / 10,
      avgDegree: Math.round(avgDegree * 10) / 10,
      communities,
      connectedComponents: components
    });
  }, [graphData]);

  // Handle node selection
  const handleNodeClick = useCallback((node: GraphNode) => {
    const entity = entities.find((e: any) => e.uuid === node.id);
    if (entity) {
      setSelectedEntity(entity);
    }
  }, [entities, setSelectedEntity]);

  // Handle edge selection
  const handleEdgeClick = useCallback((edge: GraphLink) => {
    const edgeData = edges.find(
      (e: any) => e.source_uuid === edge.source && e.target_uuid === edge.target
    );
    if (edgeData) {
      setSelectedEdge(edgeData);
    }
  }, [edges, setSelectedEdge]);

  // Camera controls
  const zoomToFit = () => {
    if (graphRef.current) {
      graphRef.current.zoomToFit(500);
    }
  };

  const resetCamera = () => {
    if (graphRef.current) {
      graphRef.current.setZoom(1);
      graphRef.current.setCenter(0, 0);
    }
  };

  const takeScreenshot = () => {
    if (graphRef.current) {
      const dataUrl = graphRef.current.getImageDataUrl();
      const link = document.createElement('a');
      link.download = `graph-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    }
  };

  // Render Cosmograph configuration
  const cosmographConfig = {
    nodeSize: (node: GraphNode) => node.size,
    nodeColor: (node: GraphNode) => 
      highlightCommunities ? `hsl(${node.community * 60}, 70%, 50%)` : node.color,
    linkWidth: (link: GraphLink) => Math.max(1, link.weight * 2),
    linkColor: (link: GraphLink) => link.color,
    showLabels,
    showEdgeLabels,
    simulation: {
      decay: layoutAlgorithm === 'force' ? 1000 : 0,
      gravity: 0.1,
      repulsion: 1.5,
      linkDistance: 50
    },
    events: {
      onClick: (node: GraphNode | null, edge: GraphLink | null) => {
        if (node) handleNodeClick(node);
        if (edge) handleEdgeClick(edge);
      }
    },
    backgroundColor: '#0a0a0a',
    pixelRatio: 2
  };

  return (
    <div className={cn("relative w-full h-full bg-black", className)}>
      {/* Main Graph Container */}
      <div ref={containerRef} className="absolute inset-0">
        <Cosmograph
          ref={graphRef}
          nodes={graphData.nodes}
          links={graphData.links}
          {...cosmographConfig}
        />
      </div>

      {/* Controls Panel */}
      {showControls && (
        <div className="absolute top-4 left-4 space-y-4 z-10">
          <Card className="bg-black/80 backdrop-blur-sm border-gray-800">
            <CardContent className="p-4 space-y-3">
              <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <LayersIcon className="w-4 h-4" />
                Graph Controls
              </h3>
              
              {/* Layout Selection */}
              <div className="space-y-2">
                <label className="text-xs text-gray-400">Layout</label>
                <select
                  value={layoutAlgorithm}
                  onChange={(e) => setLayoutAlgorithm(e.target.value as any)}
                  className="w-full px-2 py-1 text-sm bg-gray-900 border border-gray-700 rounded"
                >
                  <option value="force">Force Layout</option>
                  <option value="circular">Circular</option>
                  <option value="hierarchical">Hierarchical</option>
                </select>
              </div>

              {/* Filter Threshold */}
              <div className="space-y-2">
                <label className="text-xs text-gray-400">
                  Min Connections: {filterThreshold}
                </label>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={filterThreshold}
                  onChange={(e) => setFilterThreshold(Number(e.target.value))}
                  className="w-full"
                />
              </div>

              {/* Toggle Options */}
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={showLabels}
                    onChange={(e) => setShowLabels(e.target.checked)}
                    className="rounded"
                  />
                  Show Node Labels
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={showEdgeLabels}
                    onChange={(e) => setShowEdgeLabels(e.target.checked)}
                    className="rounded"
                  />
                  Show Edge Labels
                </label>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={highlightCommunities}
                    onChange={(e) => setHighlightCommunities(e.target.checked)}
                    className="rounded"
                  />
                  Highlight Communities
                </label>
              </div>

              {/* Camera Controls */}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={zoomToFit}
                  title="Zoom to Fit"
                >
                  <MagnifyingGlassIcon className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={resetCamera}
                  title="Reset Camera"
                >
                  <ResetIcon className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={takeScreenshot}
                  title="Take Screenshot"
                >
                  <CameraIcon className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Analytics Toggle */}
          {enableAnalytics && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setShowAnalyticsPanel(!showAnalyticsPanel)}
              className="bg-black/80 backdrop-blur-sm"
            >
              <BarChartIcon className="w-4 h-4 mr-2" />
              Analytics
              {showAnalyticsPanel ? 
                <ChevronUpIcon className="w-4 h-4 ml-2" /> : 
                <ChevronDownIcon className="w-4 h-4 ml-2" />
              }
            </Button>
          )}
        </div>
      )}

      {/* Analytics Panel */}
      {enableAnalytics && showAnalyticsPanel && graphStats && (
        <div className="absolute top-4 right-4 z-10">
          <Card className="bg-black/80 backdrop-blur-sm border-gray-800 w-64">
            <CardContent className="p-4 space-y-3">
              <h3 className="text-sm font-medium text-gray-300 flex items-center gap-2">
                <BarChartIcon className="w-4 h-4" />
                Graph Analytics
              </h3>
              
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-gray-400">Nodes:</span>
                  <span className="text-gray-200">{graphStats.nodeCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Edges:</span>
                  <span className="text-gray-200">{graphStats.edgeCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Density:</span>
                  <span className="text-gray-200">{graphStats.density}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Avg Degree:</span>
                  <span className="text-gray-200">{graphStats.avgDegree}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Communities:</span>
                  <span className="text-gray-200">{graphStats.communities}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Components:</span>
                  <span className="text-gray-200">{graphStats.connectedComponents}</span>
                </div>
              </div>

              {/* Top Nodes by Centrality */}
              <div className="pt-2 border-t border-gray-700">
                <h4 className="text-xs font-medium text-gray-400 mb-2">
                  Most Connected Nodes
                </h4>
                <div className="space-y-1">
                  {graphData.nodes
                    .sort((a, b) => b.degree - a.degree)
                    .slice(0, 5)
                    .map(node => (
                      <div 
                        key={node.id}
                        className="flex justify-between text-xs cursor-pointer hover:text-blue-400"
                        onClick={() => handleNodeClick(node)}
                      >
                        <span className="truncate">{node.label}</span>
                        <span className="text-gray-500">{node.degree}</span>
                      </div>
                    ))
                  }
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Selected Entity/Edge Info */}
      {(selectedEntity || selectedEdge) && (
        <div className="absolute bottom-4 left-4 right-4 z-10">
          <Card className="bg-black/80 backdrop-blur-sm border-gray-800">
            <CardContent className="p-4">
              {selectedEntity && (
                <div>
                  <h3 className="text-sm font-medium text-gray-300 mb-2">
                    Selected Entity
                  </h3>
                  <div className="text-xs space-y-1">
                    <div><span className="text-gray-400">Name:</span> {selectedEntity.name}</div>
                    <div><span className="text-gray-400">Type:</span> {selectedEntity.entity_type}</div>
                    {selectedEntity.summary && (
                      <div><span className="text-gray-400">Summary:</span> {selectedEntity.summary}</div>
                    )}
                  </div>
                </div>
              )}
              {selectedEdge && (
                <div>
                  <h3 className="text-sm font-medium text-gray-300 mb-2">
                    Selected Relationship
                  </h3>
                  <div className="text-xs">
                    <span className="text-gray-400">Fact:</span> {selectedEdge.fact}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}