import { useEffect } from 'react';
import { Box, Typography, Paper } from '@mui/material';
import { CosmographVisualization } from '../components/graph/CosmographVisualization';
import { useGraphitiStore } from '../store/graphitiStore';

export default function CosmographView() {
  const { loadGraphData, loading } = useGraphitiStore();

  useEffect(() => {
    // Load graph data when component mounts
    loadGraphData();
  }, [loadGraphData]);

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column', p: 2 }}>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Cosmograph Visualization
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Advanced graph visualization with analytics and pattern detection
        </Typography>
      </Paper>
      
      <Paper sx={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
        {loading ? (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              height: '100%',
            }}
          >
            <Typography>Loading graph data...</Typography>
          </Box>
        ) : (
          <CosmographVisualization 
            className="w-full h-full"
            showControls={true}
            enableAnalytics={true}
          />
        )}
      </Paper>
    </Box>
  );
}