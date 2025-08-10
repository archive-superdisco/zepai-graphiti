import { useEffect } from 'react';
import {
  Typography,
  Box,
} from '@mui/material';
import { useGraphStore } from '../store';
import { MetricsGrid } from '../components/dashboard/MetricsGrid';
import { ActivityChart } from '../components/dashboard/ActivityChart';
import { GrowthChart } from '../components/dashboard/GrowthChart';
import { ActivityFeed } from '../components/dashboard/ActivityFeed';


export default function Dashboard() {
  const { stats, setStats, loading, setLoading } = useGraphStore();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      setLoading(true);
      // Using mock data for now since backend may not be available
      const mockStats = {
        total_nodes: 156,
        total_edges: 342,
        entity_nodes: 89,
        episodic_nodes: 45,
        community_nodes: 12,
        entity_edges: 234,
        episodic_edges: 108,
        groups: ['default', 'research', 'development'],
        last_updated: new Date().toISOString()
      };
      setStats(mockStats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ pb: 3 }}>
      <Typography 
        variant="h4" 
        gutterBottom 
        sx={{ 
          fontWeight: 700, 
          color: 'text.primary',
          mb: 4 
        }}
      >
        Dashboard
      </Typography>
      
      {/* Enhanced Metrics Grid */}
      <Box sx={{ mb: 4 }}>
        <MetricsGrid 
          data={stats || undefined} 
          loading={loading}
          error={undefined}
        />
      </Box>
      
      <Box sx={{ 
        display: 'grid', 
        gridTemplateColumns: {
          xs: '1fr',
          lg: 'repeat(2, 1fr)'
        },
        gap: 3,
        mb: 3
      }}>
        {/* Enhanced Activity Chart */}
        <ActivityChart loading={loading} />

        {/* Enhanced Growth Chart */}
        <GrowthChart loading={loading} variant="area" />
      </Box>

      {/* Enhanced Activity Feed */}
      <Box sx={{ width: '100%' }}>
        <ActivityFeed loading={loading} />
      </Box>
    </Box>
  );
}