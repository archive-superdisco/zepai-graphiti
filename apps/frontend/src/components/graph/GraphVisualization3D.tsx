// @ts-nocheck
import { useRef, useEffect, useState, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import * as Select from '@radix-ui/react-select';
import * as Slider from '@radix-ui/react-slider';
import ForceGraph3D from 'react-force-graph-3d';
import SpriteText from 'three-spritetext';
import { 
  ChevronDownIcon, 
  ResetIcon,
  CameraIcon
} from '@radix-ui/react-icons';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { cn, formatRelativeTime, generateNodeColor } from '../../lib/utils';
import { useGraphitiStore } from '../../store/graphitiStore';

interface GraphVisualization3DProps {
  className?: string;
  showControls?: boolean;
}

interface ForceGraph3DData {
  nodes: Array<{
    id: string;
    name: string;
    entityType: string;
    color: string;
    size: number;
    summary?: string;
    createdAt: string;
    fx?: number;
    fy?: number;
    fz?: number;
    x?: number;
    y?: number;
    z?: number;
  }>;
  links: Array<{
    id: string;
    source: string;
    target: string;
    fact: string;
    color: string;
    width: number;
    curvature: number;
    particles?: number;
  }>;
}

export function GraphVisualization3D({ 
  className, 
  showControls = true
}: GraphVisualization3DProps) {
  const fgRef = useRef<any>();
  const {
    entities = [],
    edges = [],
    selectedEntity,
    selectedEdge,
    setSelectedEntity,
    setSelectedEdge
    // @ts-ignore - TypeScript issue with Zustand store
  } = useGraphitiStore();

  // 3D-specific state
  const [cameraPosition, setCameraPosition] = useState({ x: 0, y: 0, z: 400 });
  const [enableNodeDrag, setEnableNodeDrag] = useState(true);
  const [enableNavigationControls, setEnableNavigationControls] = useState(true);
  const [nodeSize, setNodeSize] = useState(4);
  const [linkWidth, setLinkWidth] = useState(1);
  const [enableBloom, setEnableBloom] = useState(false);
  const [layoutMode, setLayoutMode] = useState<'force' | 'dag' | 'radial'>('force');
  const [dagOrientation, setDagOrientation] = useState<'td' | 'bu' | 'lr' | 'rl' | 'radialout'>('td');

  // Transform Graphiti data to 3D Force Graph format
  const graphData: ForceGraph3DData = useMemo(() => {
    const nodes = entities.map((entity: any) => ({
      id: entity.uuid,
      name: entity.name,
      entityType: entity.entity_type || 'Unknown',
      color: generateNodeColor(entity.entity_type || 'Unknown'),
      size: Math.max(2, Math.min(20, (entity.name?.length || 10) / 2)),
      summary: entity.summary,
      createdAt: entity.created_at
    }));

    const links = edges.map((edge: any) => ({
      id: edge.uuid,
      source: edge.source_uuid,
      target: edge.target_uuid,
      fact: edge.fact,
      color: '#94a3b8',
      width: linkWidth,
      curvature: 0.1,
      particles: selectedEdge?.uuid === edge.uuid ? 4 : 1
    }));

    return { nodes, links };
  }, [entities, edges, selectedEdge, linkWidth]);

  // Initialize 3D effects
  useEffect(() => {
    if (!fgRef.current) return;

    // Add bloom effect if enabled
    if (enableBloom && fgRef.current) {
      // Note: Bloom effect would require additional Three.js setup
      // For now, this is a placeholder for future enhancement
      console.log('Bloom effect enabled');
    }

    // Configure initial camera position
    fgRef.current.cameraPosition(cameraPosition, undefined, 1000);
  }, [enableBloom, cameraPosition]);

  // Handle node hover
  const handleNodeHover = useCallback((node: any) => {
    document.body.style.cursor = node ? 'pointer' : 'default';
  }, []);

  // Handle node click
  const handleNodeClick = useCallback((node: any) => {
    if (!node) {
      setSelectedEntity(null);
      return;
    }

    // Find the corresponding entity
    const entity = entities.find((e: any) => e.uuid === node.id);
    if (entity) {
      setSelectedEntity(entity);
      
      // Animate camera to focus on the clicked node
      const distance = 100;
      const distRatio = 1 + distance / Math.hypot(node.x, node.y, node.z);
      const newPos = node.x || node.y || node.z 
        ? { x: node.x * distRatio, y: node.y * distRatio, z: node.z * distRatio }
        : { x: 0, y: 0, z: distance };
      
      fgRef.current.cameraPosition(newPos, node, 2000);
    }
  }, [entities, setSelectedEntity]);

  // Handle link hover
  const handleLinkHover = useCallback((link: any) => {
    document.body.style.cursor = link ? 'pointer' : 'default';
  }, []);

  // Handle link click
  const handleLinkClick = useCallback((link: any) => {
    if (!link) {
      setSelectedEdge(null);
      return;
    }

    const edge = edges.find((e: any) => e.uuid === link.id);
    if (edge) {
      setSelectedEdge(edge);
    }
  }, [edges, setSelectedEdge]);

  // Generate custom node 3D object
  const nodeThreeObject = useCallback((node: any) => {
    // Create a sprite with the node name
    const sprite = new SpriteText(node.name);
    sprite.material.depthWrite = false; // Make sprite background transparent
    sprite.color = node.color;
    sprite.textHeight = 8;
    sprite.position.y = 15; // Position above the node
    return sprite;
  }, []);

  // Reset camera position
  const resetCamera = useCallback(() => {
    fgRef.current?.cameraPosition({ x: 0, y: 0, z: 400 }, undefined, 2000);
    setCameraPosition({ x: 0, y: 0, z: 400 });
  }, []);

  // Fit graph to view
  const fitToView = useCallback(() => {
    fgRef.current?.zoomToFit(1000);
  }, []);

  // Control panel component
  const ControlsPanel = () => (
    <Card className="absolute top-4 right-4 w-80 z-10 bg-background/95 backdrop-blur-sm border-border/50">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium">3D Controls</h3>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={resetCamera}>
              <CameraIcon className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm" onClick={fitToView}>
              <ResetIcon className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Layout Mode */}
        <div>
          <label className="block text-sm font-medium mb-2">Layout</label>
          <Select.Root value={layoutMode} onValueChange={(value) => setLayoutMode(value as any)}>
            <Select.Trigger className="w-full flex items-center justify-between px-3 py-2 text-sm border border-input rounded-md">
              <Select.Value />
              <ChevronDownIcon className="w-4 h-4" />
            </Select.Trigger>
            <Select.Portal>
              <Select.Content className="bg-popover border rounded-md shadow-lg p-1 z-50">
                <Select.Item value="force" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                  Force-Directed
                </Select.Item>
                <Select.Item value="dag" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                  DAG Layout
                </Select.Item>
                <Select.Item value="radial" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                  Radial Layout
                </Select.Item>
              </Select.Content>
            </Select.Portal>
          </Select.Root>
        </div>

        {/* DAG Orientation (only if DAG layout) */}
        {layoutMode === 'dag' && (
          <div>
            <label className="block text-sm font-medium mb-2">DAG Orientation</label>
            <Select.Root value={dagOrientation} onValueChange={(value) => setDagOrientation(value as any)}>
              <Select.Trigger className="w-full flex items-center justify-between px-3 py-2 text-sm border border-input rounded-md">
                <Select.Value />
                <ChevronDownIcon className="w-4 h-4" />
              </Select.Trigger>
              <Select.Portal>
                <Select.Content className="bg-popover border rounded-md shadow-lg p-1 z-50">
                  <Select.Item value="td" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                    Top-Down
                  </Select.Item>
                  <Select.Item value="bu" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                    Bottom-Up
                  </Select.Item>
                  <Select.Item value="lr" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                    Left-Right
                  </Select.Item>
                  <Select.Item value="rl" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                    Right-Left
                  </Select.Item>
                  <Select.Item value="radialout" className="px-2 py-1 text-sm cursor-pointer hover:bg-accent rounded">
                    Radial Outward
                  </Select.Item>
                </Select.Content>
              </Select.Portal>
            </Select.Root>
          </div>
        )}

        {/* Node Size */}
        <div>
          <label className="block text-sm font-medium mb-2">Node Size: {nodeSize}</label>
          <Slider.Root
            value={[nodeSize]}
            onValueChange={(values) => setNodeSize(values[0])}
            min={1}
            max={20}
            step={1}
            className="relative flex items-center select-none touch-none w-full h-5"
          >
            <Slider.Track className="bg-muted relative grow rounded-full h-1">
              <Slider.Range className="absolute bg-primary rounded-full h-full" />
            </Slider.Track>
            <Slider.Thumb className="block w-4 h-4 bg-primary rounded-full shadow hover:shadow-md focus:outline-none focus:shadow-lg" />
          </Slider.Root>
        </div>

        {/* Link Width */}
        <div>
          <label className="block text-sm font-medium mb-2">Link Width: {linkWidth}</label>
          <Slider.Root
            value={[linkWidth]}
            onValueChange={(values) => setLinkWidth(values[0])}
            min={0.5}
            max={5}
            step={0.5}
            className="relative flex items-center select-none touch-none w-full h-5"
          >
            <Slider.Track className="bg-muted relative grow rounded-full h-1">
              <Slider.Range className="absolute bg-primary rounded-full h-full" />
            </Slider.Track>
            <Slider.Thumb className="block w-4 h-4 bg-primary rounded-full shadow hover:shadow-md focus:outline-none focus:shadow-lg" />
          </Slider.Root>
        </div>

        {/* Toggles */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm">Node Dragging</span>
            <Button
              variant={enableNodeDrag ? "default" : "outline"}
              size="sm"
              onClick={() => setEnableNodeDrag(!enableNodeDrag)}
              className="text-xs"
            >
              {enableNodeDrag ? 'ON' : 'OFF'}
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Camera Controls</span>
            <Button
              variant={enableNavigationControls ? "default" : "outline"}
              size="sm"
              onClick={() => setEnableNavigationControls(!enableNavigationControls)}
              className="text-xs"
            >
              {enableNavigationControls ? 'ON' : 'OFF'}
            </Button>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Bloom Effect</span>
            <Button
              variant={enableBloom ? "default" : "outline"}
              size="sm"
              onClick={() => setEnableBloom(!enableBloom)}
              className="text-xs"
            >
              {enableBloom ? 'ON' : 'OFF'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className={cn('relative w-full h-full bg-background', className)}>
      <ForceGraph3D
        ref={fgRef}
        graphData={graphData}
        backgroundColor="#0a0a0a"
        
        // Node properties
        nodeRelSize={nodeSize}
        nodeId="id"
        nodeLabel={(node: any) => `
          <div class="bg-background border rounded-lg p-3 shadow-lg max-w-xs">
            <div class="font-semibold text-sm mb-1">${node.name}</div>
            <div class="text-xs text-muted-foreground mb-2">${node.entityType}</div>
            ${node.summary ? `<div class="text-xs">${node.summary}</div>` : ''}
            <div class="text-xs text-muted-foreground mt-2">${formatRelativeTime(node.createdAt)}</div>
          </div>
        `}
        nodeColor="color"
        nodeThreeObject={nodeThreeObject}
        nodeThreeObjectExtend={true}
        
        // Link properties
        linkSource="source"
        linkTarget="target"
        linkColor="color"
        linkWidth="width"
        linkCurvature="curvature"
        linkDirectionalParticles="particles"
        linkDirectionalParticleSpeed={0.005}
        linkDirectionalParticleWidth={2}
        linkOpacity={0.7}
        
        // Layout
        dagMode={layoutMode === 'dag' ? dagOrientation : undefined}
        dagLevelDistance={layoutMode === 'dag' ? 200 : undefined}
        
        // Interactions
        enableNodeDrag={enableNodeDrag}
        enableNavigationControls={enableNavigationControls}
        onNodeClick={handleNodeClick}
        onNodeHover={handleNodeHover}
        onLinkClick={handleLinkClick}
        onLinkHover={handleLinkHover}
        
        // Engine configuration
        d3AlphaDecay={0.0228}
        d3VelocityDecay={0.4}
        numDimensions={3}
        cooldownTicks={100}
        warmupTicks={10}
      />

      {/* Controls Panel */}
      {showControls && <ControlsPanel />}

      {/* Selected Entity Info */}
      <AnimatePresence>
        {selectedEntity && (
          <motion.div
            initial={{ opacity: 0, x: -300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -300 }}
            className="absolute bottom-4 left-4 z-10"
          >
            <Card className="w-80 bg-background/95 backdrop-blur-sm border-border/50">
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm mb-2">{selectedEntity.name}</h3>
                <p className="text-xs text-muted-foreground mb-2">{selectedEntity.entity_type}</p>
                {selectedEntity.summary && (
                  <p className="text-xs mb-2">{selectedEntity.summary}</p>
                )}
                <p className="text-xs text-muted-foreground">
                  Created {formatRelativeTime(selectedEntity.created_at)}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Selected Edge Info */}
      <AnimatePresence>
        {selectedEdge && (
          <motion.div
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className="absolute bottom-4 right-4 z-10"
          >
            <Card className="w-80 bg-background/95 backdrop-blur-sm border-border/50">
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm mb-2">Relationship</h3>
                <p className="text-xs mb-2">{selectedEdge.fact}</p>
                <p className="text-xs text-muted-foreground">
                  Created {formatRelativeTime(selectedEdge.created_at)}
                </p>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading indicator */}
      {graphData.nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">Loading graph data...</p>
          </div>
        </div>
      )}
    </div>
  );
}