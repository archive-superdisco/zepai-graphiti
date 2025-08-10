import { useRef, useEffect, useState } from 'react';
import {
  Card,
  Box,
  Typography,
  LinearProgress,
  Alert,
  Fab,
  Tooltip,
  useTheme,
  alpha,
  Backdrop,
  CircularProgress,
} from '@mui/material';
import {
  Search as SearchIcon,
  FilterAlt as FilterIcon,
} from '@mui/icons-material';
import cytoscape from 'cytoscape';
import { motion } from 'framer-motion';
import type { EntityNode, EntityEdge } from '../../types';

interface GraphContainerProps {
  entities: EntityNode[];
  edges: EntityEdge[];
  layout: 'cose' | 'circle' | 'breadthfirst';
  nodeSize: number;
  showLabels: boolean;
  showEdgeLabels: boolean;
  onNodeSelect: (node: EntityNode | null) => void;
  loading?: boolean;
  error?: string;
}

const layoutOptions = {
  cose: {
    name: 'cose',
    animate: true,
    animationDuration: 1000,
    animationEasing: 'ease-out',
    nodeRepulsion: 8000,
    idealEdgeLength: 120,
    edgeElasticity: 150,
    numIter: 150,
    gravity: 0.1,
    fit: true,
    padding: 50,
  },
  circle: {
    name: 'circle',
    animate: true,
    animationDuration: 1000,
    animationEasing: 'ease-out',
    fit: true,
    padding: 50,
    radius: 200,
  },
  breadthfirst: {
    name: 'breadthfirst',
    directed: true,
    animate: true,
    animationDuration: 1000,
    animationEasing: 'ease-out',
    fit: true,
    padding: 50,
    spacingFactor: 1.5,
  },
};

const entityTypeColors = {
  Person: '#3b82f6',
  Organization: '#8b5cf6',
  Location: '#10b981',
  Product: '#f59e0b',
  Event: '#ef4444',
  Concept: '#06b6d4',
};

export function GraphContainer({
  entities,
  edges,
  layout,
  nodeSize,
  showLabels,
  showEdgeLabels,
  onNodeSelect,
  loading = false,
  error,
}: GraphContainerProps) {
  const theme = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);
  const [isLayouting, setIsLayouting] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize Cytoscape with enhanced styling
    const cy = cytoscape({
      container: containerRef.current,
      style: [ // @ts-ignore - Cytoscape style object types
        {
          selector: 'node',
          style: {
            'background-color': (ele: any) => {
              const type = ele.data('entity_type');
              return entityTypeColors[type as keyof typeof entityTypeColors] || theme.palette.grey[500];
            },
            'background-opacity': 0.9,
            'label': showLabels ? 'data(label)' : '',
            'width': nodeSize,
            'height': nodeSize,
            'font-size': `${Math.max(10, nodeSize * 0.2)}px`,
            'font-family': theme.typography.fontFamily,
            'font-weight': 500,
            'text-valign': 'bottom',
            'text-margin-y': 8,
            'text-outline-width': 2,
            'text-outline-color': theme.palette.background.paper,
            'text-outline-opacity': 0.8,
            'color': theme.palette.text.primary,
            'overlay-padding': '8px',
            'border-width': 2,
            'border-color': theme.palette.background.paper,
            'border-opacity': 0.8,
            'transition-property': 'background-color, border-color, border-width',
            'transition-duration': 0.3,
            'z-index': 10,
          },
        },
        {
          selector: 'node:hover',
          style: {
            'border-width': 3,
            'border-color': theme.palette.primary.main,
            'border-opacity': 1,
            'z-index': 20,
          },
        },
        {
          selector: 'node:selected',
          style: {
            'border-width': 4,
            'border-color': theme.palette.primary.main,
            'border-opacity': 1,
            'z-index': 30,
          },
        },
        {
          selector: 'edge',
          style: {
            'width': 2,
            'line-color': alpha(theme.palette.divider, 0.6),
            'target-arrow-color': alpha(theme.palette.divider, 0.6),
            'target-arrow-shape': 'triangle',
            // @ts-expect-error - Cytoscape type definition issue
            'target-arrow-size': 8,
            'curve-style': 'bezier',
            'control-point-distance': 50,
            'control-point-weight': 0.5,
            'label': showEdgeLabels ? 'data(label)' : '',
            'font-size': `${Math.max(8, nodeSize * 0.15)}px`,
            'font-family': theme.typography.fontFamily,
            'text-rotation': 'autorotate',
            'text-margin-y': -12,
            'text-outline-width': 2,
            'text-outline-color': theme.palette.background.paper,
            'text-outline-opacity': 0.9,
            'color': theme.palette.text.secondary,
            'opacity': 0.8,
            'transition-property': 'line-color, target-arrow-color, width',
            'transition-duration': 0.3,
            'z-index': 1,
          },
        },
        {
          selector: 'edge:hover',
          style: {
            'line-color': theme.palette.primary.main,
            'target-arrow-color': theme.palette.primary.main,
            'width': 3,
            'opacity': 1,
            'z-index': 5,
          },
        },
        {
          selector: 'edge:selected',
          style: {
            'line-color': theme.palette.primary.main,
            'target-arrow-color': theme.palette.primary.main,
            'width': 4,
            'opacity': 1,
            'z-index': 5,
          },
        },
      ],
      wheelSensitivity: 0.2,
      maxZoom: 3,
      minZoom: 0.1,
    });

    cyRef.current = cy;

    // Enhanced event listeners
    cy.on('tap', 'node', (event) => {
      const node = event.target;
      const nodeData = node.data();
      onNodeSelect(nodeData);
      
      // Highlight connected elements
      const connectedEdges = node.connectedEdges();
      const connectedNodes = connectedEdges.connectedNodes().difference(node);
      
      cy.elements().removeClass('highlighted');
      node.addClass('highlighted');
      connectedEdges.addClass('highlighted');
      connectedNodes.addClass('highlighted');
    });

    cy.on('tap', (event) => {
      if (event.target === cy) {
        onNodeSelect(null);
        cy.elements().removeClass('highlighted');
      }
    });

    // Layout complete event
    cy.on('layoutstop', () => {
      setIsLayouting(false);
    });

    return () => {
      cy.destroy();
    };
  }, []);

  useEffect(() => {
    if (cyRef.current && entities.length > 0) {
      updateGraph();
    }
  }, [entities, edges, nodeSize, showLabels, showEdgeLabels]);

  useEffect(() => {
    if (cyRef.current && entities.length > 0) {
      setIsLayouting(true);
      const cy = cyRef.current;
      cy.layout(layoutOptions[layout]).run();
    }
  }, [layout]);

  const updateGraph = () => {
    if (!cyRef.current) return;

    const cy = cyRef.current;
    
    // Clear existing elements
    cy.elements().remove();
    
    // Add nodes with animation
    entities.forEach((entity) => {
      cy.add({
        group: 'nodes',
        data: {
          id: entity.uuid,
          label: entity.name,
          ...entity,
        },
      });
    });
    
    // Add edges
    edges.forEach((edge) => {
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
    });
    
    // Apply layout with animation
    setIsLayouting(true);
    cy.layout(layoutOptions[layout]).run();
  };

  if (error) {
    return (
      <Alert severity="error" sx={{ m: 2 }}>
        Failed to load graph: {error}
      </Alert>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      style={{ height: '100%' }}
    >
      <Card 
        sx={{ 
          height: '100%', 
          display: 'flex', 
          flexDirection: 'column',
          overflow: 'hidden',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.01)} 0%, ${alpha(theme.palette.secondary.main, 0.01)} 100%)`,
        }}
      >
        {/* Header */}
        <Box sx={{ 
          p: 2, 
          pb: 1,
          background: alpha(theme.palette.background.paper, 0.8),
          backdropFilter: 'blur(10px)',
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography 
              variant="h5" 
              sx={{ 
                fontWeight: 600,
                background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Knowledge Graph
            </Typography>
            
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {entities.length > 0 && (
                <Typography variant="body2" color="text.secondary">
                  {entities.length} entities, {edges.length} relations
                </Typography>
              )}
              {(loading || isLayouting) && (
                <CircularProgress size={16} />
              )}
            </Box>
          </Box>
          
          {(loading || isLayouting) && (
            <LinearProgress 
              sx={{ 
                mt: 1,
                borderRadius: 1,
                backgroundColor: alpha(theme.palette.primary.main, 0.1),
                '& .MuiLinearProgress-bar': {
                  borderRadius: 1,
                },
              }} 
            />
          )}
        </Box>
        
        {/* Graph Container */}
        <Box 
          ref={containerRef}
          sx={{
            flex: 1,
            backgroundColor: alpha(theme.palette.background.default, 0.5),
            position: 'relative',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: `radial-gradient(circle at 50% 50%, ${alpha(theme.palette.primary.main, 0.03)} 0%, transparent 50%)`,
              pointerEvents: 'none',
              zIndex: 0,
            },
          }}
        />
        
        {/* Floating Action Buttons */}
        <Box sx={{ 
          position: 'absolute', 
          bottom: 20, 
          left: 20, 
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
        }}>
          <Tooltip title="Search Entities" placement="right">
            <Fab size="small" color="primary" sx={{ opacity: 0.8 }}>
              <SearchIcon />
            </Fab>
          </Tooltip>
          <Tooltip title="Filter Graph" placement="right">
            <Fab size="small" sx={{ opacity: 0.8 }}>
              <FilterIcon />
            </Fab>
          </Tooltip>
        </Box>

        {/* Loading Backdrop */}
        <Backdrop
          sx={{ 
            color: '#fff', 
            zIndex: 1000,
            position: 'absolute',
            backgroundColor: alpha(theme.palette.background.paper, 0.7),
            backdropFilter: 'blur(5px)',
          }}
          open={loading}
        >
          <Box sx={{ textAlign: 'center' }}>
            <CircularProgress color="primary" size={48} sx={{ mb: 2 }} />
            <Typography variant="h6" color="text.primary">
              Loading Graph Data...
            </Typography>
          </Box>
        </Backdrop>
      </Card>
    </motion.div>
  );
}