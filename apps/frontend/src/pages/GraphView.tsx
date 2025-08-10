import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';
import { useGraphStore } from '../store';
import type { EntityNode, EntityEdge } from '../types';
import { GraphContainer } from '../components/graph/GraphContainer';
import { GraphControls } from '../components/graph/GraphControls';

export default function GraphView() {
  const cyRef = useRef<cytoscape.Core | null>(null);
  const { entities, edges, setEntities, setEdges, loading, setLoading } = useGraphStore();
  
  const [layout, setLayout] = useState<'cose' | 'circle' | 'breadthfirst'>('cose');
  const [nodeSize, setNodeSize] = useState(50);
  const [showLabels, setShowLabels] = useState(true);
  const [showEdgeLabels, setShowEdgeLabels] = useState(false);
  const [selectedNode, setSelectedNode] = useState<EntityNode | null>(null);
  const [error, setError] = useState<string | undefined>();

  useEffect(() => {
    loadGraphData();
  }, []);

  const loadGraphData = async () => {
    try {
      setLoading(true);
      setError(undefined);
      
      // Enhanced mock data with more entities and relationships
      const mockEntities: EntityNode[] = [
        {
          uuid: '1',
          name: 'John Doe',
          summary: 'Senior Software Engineer specializing in AI and machine learning',
          created_at: new Date().toISOString(),
          last_updated: new Date().toISOString(),
          group_id: 'default',
          entity_type: 'Person',
        },
        {
          uuid: '2',
          name: 'Acme Corp',
          summary: 'Leading technology company focusing on AI solutions',
          created_at: new Date().toISOString(),
          last_updated: new Date().toISOString(),
          group_id: 'default',
          entity_type: 'Organization',
        },
        {
          uuid: '3',
          name: 'San Francisco',
          summary: 'Major city in Northern California, tech hub',
          created_at: new Date().toISOString(),
          last_updated: new Date().toISOString(),
          group_id: 'default',
          entity_type: 'Location',
        },
        {
          uuid: '4',
          name: 'Jane Smith',
          summary: 'Product Manager with expertise in ML products',
          created_at: new Date().toISOString(),
          last_updated: new Date().toISOString(),
          group_id: 'default',
          entity_type: 'Person',
        },
        {
          uuid: '5',
          name: 'AI Platform',
          summary: 'Comprehensive machine learning platform for enterprises',
          created_at: new Date().toISOString(),
          last_updated: new Date().toISOString(),
          group_id: 'default',
          entity_type: 'Product',
        },
        {
          uuid: '6',
          name: 'Tech Conference 2024',
          summary: 'Annual technology conference showcasing AI innovations',
          created_at: new Date().toISOString(),
          last_updated: new Date().toISOString(),
          group_id: 'default',
          entity_type: 'Event',
        },
      ];
      
      const mockEdges: EntityEdge[] = [
        {
          uuid: 'e1',
          fact: 'works at',
          created_at: new Date().toISOString(),
          valid_at: new Date().toISOString(),
          source_uuid: '1',
          target_uuid: '2',
        },
        {
          uuid: 'e2',
          fact: 'located in',
          created_at: new Date().toISOString(),
          valid_at: new Date().toISOString(),
          source_uuid: '2',
          target_uuid: '3',
        },
        {
          uuid: 'e3',
          fact: 'works at',
          created_at: new Date().toISOString(),
          valid_at: new Date().toISOString(),
          source_uuid: '4',
          target_uuid: '2',
        },
        {
          uuid: 'e4',
          fact: 'developed by',
          created_at: new Date().toISOString(),
          valid_at: new Date().toISOString(),
          source_uuid: '5',
          target_uuid: '2',
        },
        {
          uuid: 'e5',
          fact: 'collaborated with',
          created_at: new Date().toISOString(),
          valid_at: new Date().toISOString(),
          source_uuid: '1',
          target_uuid: '4',
        },
        {
          uuid: 'e6',
          fact: 'presented at',
          created_at: new Date().toISOString(),
          valid_at: new Date().toISOString(),
          source_uuid: '1',
          target_uuid: '6',
        },
      ];
      
      setEntities(mockEntities);
      setEdges(mockEdges);
    } catch (error) {
      console.error('Failed to load graph data:', error);
      setError('Failed to load graph data');
    } finally {
      setLoading(false);
    }
  };

  const handleZoomIn = () => {
    cyRef.current?.zoom(cyRef.current.zoom() * 1.2);
  };

  const handleZoomOut = () => {
    cyRef.current?.zoom(cyRef.current.zoom() * 0.8);
  };

  const handleCenter = () => {
    cyRef.current?.fit();
  };

  const handleRefresh = () => {
    loadGraphData();
  };

  const handleFullscreen = () => {
    // Implement fullscreen functionality
    console.log('Fullscreen mode');
  };

  const handleShare = () => {
    // Implement share functionality
    console.log('Share graph');
  };

  return (
    <Box sx={{ height: 'calc(100vh - 100px)', display: 'flex', gap: 2 }}>
      {/* Enhanced Graph Container */}
      <Box sx={{ flex: 1 }}>
        <GraphContainer
          entities={entities}
          edges={edges}
          layout={layout}
          nodeSize={nodeSize}
          showLabels={showLabels}
          showEdgeLabels={showEdgeLabels}
          onNodeSelect={setSelectedNode}
          loading={loading}
          error={error}
        />
      </Box>
      
      {/* Enhanced Controls Panel */}
      <Box sx={{ width: 350 }}>
        <GraphControls
          layout={layout}
          nodeSize={nodeSize}
          showLabels={showLabels}
          showEdgeLabels={showEdgeLabels}
          selectedNode={selectedNode}
          onLayoutChange={setLayout}
          onNodeSizeChange={setNodeSize}
          onShowLabelsChange={setShowLabels}
          onShowEdgeLabelsChange={setShowEdgeLabels}
          onZoomIn={handleZoomIn}
          onZoomOut={handleZoomOut}
          onCenter={handleCenter}
          onRefresh={handleRefresh}
          onFullscreen={handleFullscreen}
          onShare={handleShare}
          entityCount={entities.length}
          edgeCount={edges.length}
        />
      </Box>
    </Box>
  );
}