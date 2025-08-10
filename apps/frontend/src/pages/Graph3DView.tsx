import { useEffect } from 'react';
import { Box } from '@mui/material';
import { GraphVisualization3D } from '../components/graph/GraphVisualization3D';
import { useGraphitiStore } from '../store/graphitiStore';

export default function Graph3DView() {
  const { loadGraphData, loadStats, loadEpisodes, loading } = useGraphitiStore();

  useEffect(() => {
    // Load initial data when component mounts
    const loadData = async () => {
      await Promise.all([
        loadGraphData(),
        loadStats(),
        loadEpisodes(),
      ]);
    };

    loadData();
  }, [loadGraphData, loadStats, loadEpisodes]);

  if (loading) {
    return (
      <Box sx={{ 
        height: 'calc(100vh - 100px)', 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center',
        flexDirection: 'column',
        gap: 2
      }}>
        <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full" />
        <p className="text-sm text-muted-foreground">Loading graph data...</p>
      </Box>
    );
  }

  return (
    <Box sx={{ height: 'calc(100vh - 100px)', position: 'relative' }}>
      <GraphVisualization3D 
        className="w-full h-full"
        showControls={true}
      />
    </Box>
  );
}