import { Box, Skeleton, Alert } from '@mui/material';
import {
  People as PeopleIcon,
  Share as ShareIcon,
  EventNote as EventIcon,
  Group as GroupIcon,
  TrendingUp as TrendingUpIcon,
  QueryStats as QueryStatsIcon,
} from '@mui/icons-material';
import { EnhancedStatCard } from './EnhancedStatCard';

import type { GraphStats } from '../../types';

type MetricsData = GraphStats;

interface MetricsGridProps {
  data?: MetricsData;
  loading?: boolean;
  error?: string;
  previousData?: MetricsData;
}

export function MetricsGrid({ data, loading = false, error, previousData }: MetricsGridProps) {
  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 3 }}>
        Failed to load metrics: {error}
      </Alert>
    );
  }

  const getTrend = (current?: number, previous?: number) => {
    if (!current || !previous) return 'neutral';
    if (current > previous) return 'up';
    if (current < previous) return 'down';
    return 'neutral';
  };

  const metrics = [
    {
      title: 'Total Entities',
      value: data?.entity_nodes || 0,
      previousValue: previousData?.entity_nodes,
      icon: <PeopleIcon fontSize="large" />,
      color: 'primary' as const,
      subtitle: 'Knowledge graph nodes',
      animationDelay: 0,
    },
    {
      title: 'Total Facts',
      value: data?.entity_edges || 0,
      previousValue: previousData?.entity_edges,
      icon: <ShareIcon fontSize="large" />,
      color: 'secondary' as const,
      subtitle: 'Relationship connections',
      animationDelay: 100,
    },
    {
      title: 'Episodes',
      value: data?.episodic_nodes || 0,
      previousValue: previousData?.episodic_nodes,
      icon: <EventIcon fontSize="large" />,
      color: 'success' as const,
      subtitle: 'Temporal events',
      animationDelay: 200,
    },
    {
      title: 'Communities',
      value: data?.community_nodes || 0,
      previousValue: previousData?.community_nodes,
      icon: <GroupIcon fontSize="large" />,
      color: 'warning' as const,
      subtitle: 'Detected clusters',
      animationDelay: 300,
    },
    {
      title: 'Graph Growth',
      value: data ? (data.entity_nodes + data.entity_edges) : 0,
      previousValue: previousData ? (previousData.entity_nodes + previousData.entity_edges) : undefined,
      icon: <TrendingUpIcon fontSize="large" />,
      color: 'info' as const,
      subtitle: 'Total graph size',
      animationDelay: 400,
    },
    {
      title: 'Search Queries',
      value: 247, // Mock data
      previousValue: 198,
      icon: <QueryStatsIcon fontSize="large" />,
      color: 'error' as const,
      subtitle: 'This month',
      animationDelay: 500,
    },
  ];

  return (
    <Box sx={{ 
      display: 'grid', 
      gridTemplateColumns: {
        xs: '1fr',
        sm: 'repeat(2, 1fr)',
        lg: 'repeat(3, 1fr)'
      },
      gap: 3
    }}>
      {metrics.map((metric) => (
        <Box key={metric.title}>
          {loading && !data ? (
            <Box sx={{ p: 3, height: 160 }}>
              <Skeleton variant="rectangular" height="100%" sx={{ borderRadius: 2 }} />
            </Box>
          ) : (
            <EnhancedStatCard
              title={metric.title}
              value={metric.value}
              previousValue={metric.previousValue}
              icon={metric.icon}
              color={metric.color}
              loading={loading}
              trend={getTrend(metric.value, metric.previousValue)}
              subtitle={metric.subtitle}
              animationDelay={metric.animationDelay}
            />
          )}
        </Box>
      ))}
    </Box>
  );
}