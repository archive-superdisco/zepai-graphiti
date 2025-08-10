import {
  Card,
  CardContent,
  Typography,
  Box,
  Slider,
  FormControlLabel,
  Switch,
  Divider,
  Chip,
  Button,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  IconButton,
  Tooltip,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  useTheme,
  alpha,
  Fade,
  Badge,
} from '@mui/material';
import {
  Timeline as TimelineIcon,
  BubbleChart as BubbleIcon,
  Category as CategoryIcon,
  ExpandMore as ExpandMoreIcon,
  Tune as TuneIcon,
  Palette as PaletteIcon,
  Visibility as VisibilityIcon,
  FilterAlt as FilterIcon,
  ZoomIn as ZoomInIcon,
  ZoomOut as ZoomOutIcon,
  CenterFocusStrong as CenterIcon,
  Refresh as RefreshIcon,
  Fullscreen as FullscreenIcon,
  Share as ShareIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import type { EntityNode } from '../../types';

interface GraphControlsProps {
  layout: 'cose' | 'circle' | 'breadthfirst';
  nodeSize: number;
  showLabels: boolean;
  showEdgeLabels: boolean;
  selectedNode: EntityNode | null;
  onLayoutChange: (layout: 'cose' | 'circle' | 'breadthfirst') => void;
  onNodeSizeChange: (size: number) => void;
  onShowLabelsChange: (show: boolean) => void;
  onShowEdgeLabelsChange: (show: boolean) => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onCenter: () => void;
  onRefresh: () => void;
  onFullscreen?: () => void;
  onShare?: () => void;
  entityCount: number;
  edgeCount: number;
}

const layoutOptions = [
  { value: 'cose', label: 'Force Layout', icon: <BubbleIcon />, description: 'Physics-based layout' },
  { value: 'circle', label: 'Circular', icon: <TimelineIcon />, description: 'Arranged in a circle' },
  { value: 'breadthfirst', label: 'Hierarchical', icon: <CategoryIcon />, description: 'Tree-like structure' },
];

const entityTypeColors = {
  Person: '#3b82f6',
  Organization: '#8b5cf6',
  Location: '#10b981',
  Product: '#f59e0b',
  Event: '#ef4444',
  Concept: '#06b6d4',
};

export function GraphControls({
  layout,
  nodeSize,
  showLabels,
  showEdgeLabels,
  selectedNode,
  onLayoutChange,
  onNodeSizeChange,
  onShowLabelsChange,
  onShowEdgeLabelsChange,
  onZoomIn,
  onZoomOut,
  onCenter,
  onRefresh,
  onFullscreen,
  onShare,
  entityCount = 0,
  edgeCount = 0,
}: GraphControlsProps) {
  const theme = useTheme();

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      style={{ height: '100%' }}
    >
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ p: 2, pb: 0 }}>
          {/* Header with Quick Actions */}
          <Box sx={{ display: 'flex', justifyContent: 'between', alignItems: 'center', mb: 2 }}>
            <Typography 
              variant="h6" 
              sx={{ 
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: 1,
              }}
            >
              <TuneIcon color="primary" />
              Graph Controls
            </Typography>
            
            <Stack direction="row" spacing={0.5}>
              <Tooltip title="Zoom In">
                <IconButton size="small" onClick={onZoomIn}>
                  <ZoomInIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Zoom Out">
                <IconButton size="small" onClick={onZoomOut}>
                  <ZoomOutIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Center View">
                <IconButton size="small" onClick={onCenter}>
                  <CenterIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Refresh">
                <IconButton size="small" onClick={onRefresh} color="primary">
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Box>

          {/* Graph Statistics */}
          <Box sx={{ mb: 3 }}>
            <Stack direction="row" spacing={2}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary" sx={{ fontWeight: 700 }}>
                  {entityCount}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Entities
                </Typography>
              </Box>
              <Divider orientation="vertical" flexItem />
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="secondary" sx={{ fontWeight: 700 }}>
                  {edgeCount}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Relations
                </Typography>
              </Box>
            </Stack>
          </Box>

          {/* Layout Controls */}
          <Accordion defaultExpanded>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Layout
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <ToggleButtonGroup
                value={layout}
                exclusive
                onChange={(_, value) => value && onLayoutChange(value)}
                fullWidth
                sx={{ mb: 2 }}
              >
                {layoutOptions.map((option) => (
                  <ToggleButton 
                    key={option.value} 
                    value={option.value}
                    sx={{
                      flex: 1,
                      flexDirection: 'column',
                      gap: 0.5,
                      p: 1.5,
                      '&.Mui-selected': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.main,
                      },
                    }}
                  >
                    {option.icon}
                    <Typography variant="caption" sx={{ fontSize: '0.7rem' }}>
                      {option.label}
                    </Typography>
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>
              
              <Typography variant="caption" color="text.secondary">
                {layoutOptions.find(opt => opt.value === layout)?.description}
              </Typography>
            </AccordionDetails>
          </Accordion>

          {/* Visual Controls */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                <VisibilityIcon fontSize="small" />
                Visual Settings
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom variant="body2" sx={{ fontWeight: 500 }}>
                  Node Size: {nodeSize}px
                </Typography>
                <Slider
                  value={nodeSize}
                  onChange={(_, value) => onNodeSizeChange(value as number)}
                  min={20}
                  max={100}
                  step={5}
                  valueLabelDisplay="auto"
                  sx={{
                    '& .MuiSlider-thumb': {
                      backgroundColor: theme.palette.primary.main,
                    },
                    '& .MuiSlider-track': {
                      backgroundColor: theme.palette.primary.main,
                    },
                  }}
                />
              </Box>
              
              <Stack spacing={1}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={showLabels}
                      onChange={(e) => onShowLabelsChange(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Show Node Labels"
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={showEdgeLabels}
                      onChange={(e) => onShowEdgeLabelsChange(e.target.checked)}
                      size="small"
                    />
                  }
                  label="Show Edge Labels"
                />
              </Stack>
            </AccordionDetails>
          </Accordion>

          {/* Entity Type Legend */}
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}>
                <PaletteIcon fontSize="small" />
                Entity Types
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={1}>
                {Object.entries(entityTypeColors).map(([type, color]) => (
                  <Box key={type} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box 
                      sx={{ 
                        width: 16, 
                        height: 16, 
                        backgroundColor: color, 
                        borderRadius: '50%',
                        boxShadow: `0 2px 4px ${alpha(color, 0.3)}`,
                      }} 
                    />
                    <Typography variant="body2" sx={{ flex: 1 }}>
                      {type}
                    </Typography>
                    <Badge badgeContent={0} color="primary" sx={{ '& .MuiBadge-badge': { fontSize: '0.7rem' } }}>
                      <Box sx={{ width: 16 }} />
                    </Badge>
                  </Box>
                ))}
              </Stack>
            </AccordionDetails>
          </Accordion>
        </CardContent>

        {/* Selected Node Details */}
        {selectedNode && (
          <Fade in timeout={300}>
            <Box sx={{ mt: 'auto', p: 2 }}>
              <Divider sx={{ mb: 2 }} />
              <Typography 
                variant="subtitle1" 
                sx={{ 
                  fontWeight: 600,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 2,
                }}
              >
                <FilterIcon fontSize="small" color="primary" />
                Selected Entity
              </Typography>
              
              <Card 
                variant="outlined" 
                sx={{ 
                  background: alpha(theme.palette.primary.main, 0.02),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                }}
              >
                <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
                  <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                    {selectedNode.name}
                  </Typography>
                  
                  <Chip
                    label={selectedNode.entity_type || 'entity'}
                    size="small"
                    sx={{
                      mb: 2,
                      backgroundColor: alpha(
                        entityTypeColors[selectedNode.entity_type as keyof typeof entityTypeColors] || theme.palette.grey[400], 
                        0.1
                      ),
                      color: entityTypeColors[selectedNode.entity_type as keyof typeof entityTypeColors] || theme.palette.grey[600],
                      fontWeight: 500,
                    }}
                  />
                  
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {selectedNode.summary}
                  </Typography>
                  
                  <Button
                    variant="contained"
                    size="small"
                    fullWidth
                    onClick={() => {
                      window.location.href = `/entities?uuid=${selectedNode.uuid}`;
                    }}
                    sx={{
                      borderRadius: 2,
                      textTransform: 'none',
                      fontWeight: 500,
                    }}
                  >
                    View Details
                  </Button>
                </CardContent>
              </Card>
            </Box>
          </Fade>
        )}

        {/* Action Buttons */}
        <Box sx={{ p: 2, pt: 0 }}>
          <Stack spacing={1}>
            {onFullscreen && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<FullscreenIcon />}
                onClick={onFullscreen}
                sx={{ textTransform: 'none' }}
              >
                Fullscreen
              </Button>
            )}
            {onShare && (
              <Button
                variant="outlined"
                size="small"
                startIcon={<ShareIcon />}
                onClick={onShare}
                sx={{ textTransform: 'none' }}
              >
                Share View
              </Button>
            )}
          </Stack>
        </Box>
      </Card>
    </motion.div>
  );
}