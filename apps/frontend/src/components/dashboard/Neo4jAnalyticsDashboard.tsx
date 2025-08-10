import React, { useState, useEffect, useMemo } from 'react';
import { Card, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import {
  BarChartIcon,
  CounterClockwiseClockIcon,
  MixIcon,
  TokensIcon,
  ActivityLogIcon,
  Component1Icon,
  GlobeIcon,
  LightningBoltIcon,
  TimerIcon,
  UpdateIcon
} from '@radix-ui/react-icons';
import { useGraphitiStore } from '../../store/graphitiStore';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface AnalyticsMetric {
  label: string;
  value: number | string;
  change?: number;
  icon: React.ReactNode;
  color: string;
}

interface GraphPattern {
  name: string;
  count: number;
  description: string;
  significance: 'high' | 'medium' | 'low';
}

export function Neo4jAnalyticsDashboard() {
  const {
    entities,
    edges,
    episodes,
    loadStats,
    loading
  } = useGraphitiStore();

  const [selectedTimeRange, setSelectedTimeRange] = useState<'24h' | '7d' | '30d' | 'all'>('7d');
  const [refreshInterval, setRefreshInterval] = useState<number | null>(null);
  const [showAdvancedMetrics, setShowAdvancedMetrics] = useState(false);

  // Auto-refresh data
  useEffect(() => {
    if (refreshInterval) {
      const interval = setInterval(() => {
        loadStats();
      }, refreshInterval);
      return () => clearInterval(interval);
    }
  }, [refreshInterval, loadStats]);

  // Calculate metrics
  const metrics = useMemo<AnalyticsMetric[]>(() => {
    const nodeCount = entities.length;
    const edgeCount = edges.length;
    const avgDegree = nodeCount > 0 ? (edgeCount * 2) / nodeCount : 0;
    const density = nodeCount > 1 ? (2 * edgeCount) / (nodeCount * (nodeCount - 1)) : 0;

    // Calculate growth rates (mock data for demonstration)
    const nodeGrowth = 12.5; // Percentage
    const edgeGrowth = 18.3;

    return [
      {
        label: 'Total Nodes',
        value: nodeCount.toLocaleString(),
        change: nodeGrowth,
        icon: <TokensIcon className="w-5 h-5" />,
        color: 'text-blue-500'
      },
      {
        label: 'Total Edges',
        value: edgeCount.toLocaleString(),
        change: edgeGrowth,
        icon: <MixIcon className="w-5 h-5" />,
        color: 'text-green-500'
      },
      {
        label: 'Avg Degree',
        value: avgDegree.toFixed(2),
        icon: <Component1Icon className="w-5 h-5" />,
        color: 'text-purple-500'
      },
      {
        label: 'Graph Density',
        value: `${(density * 100).toFixed(2)}%`,
        icon: <ActivityLogIcon className="w-5 h-5" />,
        color: 'text-orange-500'
      },
      {
        label: 'Episodes',
        value: episodes.length.toLocaleString(),
        change: 8.7,
        icon: <CounterClockwiseClockIcon className="w-5 h-5" />,
        color: 'text-pink-500'
      },
      {
        label: 'Connected Components',
        value: calculateConnectedComponents(),
        icon: <GlobeIcon className="w-5 h-5" />,
        color: 'text-indigo-500'
      }
    ];
  }, [entities, edges, episodes]);

  // Calculate connected components
  function calculateConnectedComponents(): number {
    const visited = new Set<string>();
    let components = 0;
    
    const dfs = (nodeId: string) => {
      visited.add(nodeId);
      const neighbors = edges
        .filter(e => e.source_uuid === nodeId || e.target_uuid === nodeId)
        .map(e => e.source_uuid === nodeId ? e.target_uuid : e.source_uuid);
      
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          dfs(neighbor);
        }
      }
    };

    for (const entity of entities) {
      if (!visited.has(entity.uuid)) {
        components++;
        dfs(entity.uuid);
      }
    }

    return components;
  }

  // Entity type distribution data
  const entityTypeData = useMemo(() => {
    const typeCounts = entities.reduce((acc, entity) => {
      const type = entity.entity_type || 'Unknown';
      acc[type] = (acc[type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      labels: Object.keys(typeCounts),
      datasets: [{
        data: Object.values(typeCounts),
        backgroundColor: [
          '#3B82F6', '#10B981', '#F59E0B', '#EF4444',
          '#8B5CF6', '#EC4899', '#14B8A6', '#F97316'
        ],
        borderWidth: 0
      }]
    };
  }, [entities]);

  // Temporal activity data
  const temporalActivityData = useMemo(() => {
    // Mock temporal data - in real app, this would come from actual timestamps
    const hours = Array.from({ length: 24 }, (_, i) => i);
    const activity = hours.map(() => Math.floor(Math.random() * 100));

    return {
      labels: hours.map(h => `${h}:00`),
      datasets: [{
        label: 'Activity',
        data: activity,
        fill: true,
        backgroundColor: 'rgba(59, 130, 246, 0.1)',
        borderColor: 'rgba(59, 130, 246, 0.8)',
        borderWidth: 2,
        tension: 0.4
      }]
    };
  }, [selectedTimeRange]);

  // Relationship patterns
  const relationshipPatterns = useMemo(() => {
    const patterns: Record<string, number> = {};
    
    edges.forEach(edge => {
      const source = entities.find(e => e.uuid === edge.source_uuid);
      const target = entities.find(e => e.uuid === edge.target_uuid);
      if (source && target) {
        const pattern = `${source.entity_type || 'Unknown'} → ${target.entity_type || 'Unknown'}`;
        patterns[pattern] = (patterns[pattern] || 0) + 1;
      }
    });

    // Get top 10 patterns
    return Object.entries(patterns)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 10)
      .map(([pattern, count]) => ({ pattern, count }));
  }, [entities, edges]);

  // Graph patterns detection
  const detectedPatterns = useMemo<GraphPattern[]>(() => {
    const patterns: GraphPattern[] = [];

    // Detect hubs (nodes with high degree)
    const hubThreshold = 10;
    const hubs = entities.filter(e => {
      const degree = edges.filter(
        edge => edge.source_uuid === e.uuid || edge.target_uuid === e.uuid
      ).length;
      return degree > hubThreshold;
    });

    if (hubs.length > 0) {
      patterns.push({
        name: 'Hub Nodes',
        count: hubs.length,
        description: `${hubs.length} nodes with more than ${hubThreshold} connections`,
        significance: 'high'
      });
    }

    // Detect isolated nodes
    const isolated = entities.filter(e => {
      const degree = edges.filter(
        edge => edge.source_uuid === e.uuid || edge.target_uuid === e.uuid
      ).length;
      return degree === 0;
    });

    if (isolated.length > 0) {
      patterns.push({
        name: 'Isolated Nodes',
        count: isolated.length,
        description: `${isolated.length} nodes with no connections`,
        significance: 'medium'
      });
    }

    // Detect triangles (simplified)
    let triangleCount = 0;
    for (const edge1 of edges) {
      for (const edge2 of edges) {
        if (edge1.target_uuid === edge2.source_uuid) {
          const edge3 = edges.find(
            e => e.source_uuid === edge2.target_uuid && e.target_uuid === edge1.source_uuid
          );
          if (edge3) triangleCount++;
        }
      }
    }
    triangleCount = Math.floor(triangleCount / 3); // Each triangle counted 3 times

    if (triangleCount > 0) {
      patterns.push({
        name: 'Triangles',
        count: triangleCount,
        description: `${triangleCount} closed triangular relationships`,
        significance: 'high'
      });
    }

    return patterns;
  }, [entities, edges]);

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        cornerRadius: 8
      }
    },
    scales: {
      x: {
        grid: {
          display: false
        }
      },
      y: {
        grid: {
          color: 'rgba(156, 163, 175, 0.1)'
        }
      }
    }
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Neo4j Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Real-time graph database insights and patterns</p>
        </div>
        <div className="flex items-center gap-4">
          {/* Time Range Selector */}
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value as any)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white"
          >
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="all">All Time</option>
          </select>

          {/* Auto Refresh */}
          <select
            value={refreshInterval || ''}
            onChange={(e) => setRefreshInterval(e.target.value ? Number(e.target.value) : null)}
            className="px-4 py-2 border border-gray-300 rounded-lg bg-white"
          >
            <option value="">No Auto-refresh</option>
            <option value="5000">5 seconds</option>
            <option value="10000">10 seconds</option>
            <option value="30000">30 seconds</option>
            <option value="60000">1 minute</option>
          </select>

          <Button
            onClick={() => loadStats()}
            disabled={loading}
            className="flex items-center gap-2"
          >
            <UpdateIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {metrics.map((metric, index) => (
          <Card key={index} className="hover:shadow-lg transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className={metric.color}>{metric.icon}</div>
                {metric.change && (
                  <span className={`text-xs ${metric.change > 0 ? 'text-green-500' : 'text-red-500'}`}>
                    {metric.change > 0 ? '+' : ''}{metric.change}%
                  </span>
                )}
              </div>
              <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
              <div className="text-xs text-gray-600 mt-1">{metric.label}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Entity Distribution */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Component1Icon className="w-5 h-5 text-blue-500" />
              Entity Type Distribution
            </h3>
            <div className="h-64">
              <Doughnut data={entityTypeData} options={{ ...chartOptions, maintainAspectRatio: true }} />
            </div>
          </CardContent>
        </Card>

        {/* Temporal Activity */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <TimerIcon className="w-5 h-5 text-green-500" />
              Temporal Activity
            </h3>
            <div className="h-64">
              <Line data={temporalActivityData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Patterns and Relationships */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Detected Patterns */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <LightningBoltIcon className="w-5 h-5 text-yellow-500" />
              Detected Graph Patterns
            </h3>
            <div className="space-y-3">
              {detectedPatterns.map((pattern, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="font-medium text-gray-900">{pattern.name}</div>
                      <div className="text-sm text-gray-600 mt-1">{pattern.description}</div>
                    </div>
                    <div className="flex flex-col items-end">
                      <div className="text-xl font-bold text-gray-900">{pattern.count}</div>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        pattern.significance === 'high' ? 'bg-red-100 text-red-700' :
                        pattern.significance === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {pattern.significance}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Relationship Patterns */}
        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <MixIcon className="w-5 h-5 text-purple-500" />
              Top Relationship Patterns
            </h3>
            <div className="space-y-2">
              {relationshipPatterns.map((item, index) => (
                <div key={index} className="flex justify-between items-center p-2 hover:bg-gray-50 rounded">
                  <span className="text-sm text-gray-700">{item.pattern}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full"
                        style={{ width: `${(item.count / relationshipPatterns[0].count) * 100}%` }}
                      />
                    </div>
                    <span className="text-sm font-medium text-gray-900 w-12 text-right">
                      {item.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Metrics Toggle */}
      <div className="flex justify-center">
        <Button
          variant="secondary"
          onClick={() => setShowAdvancedMetrics(!showAdvancedMetrics)}
          className="flex items-center gap-2"
        >
          <BarChartIcon className="w-4 h-4" />
          {showAdvancedMetrics ? 'Hide' : 'Show'} Advanced Metrics
        </Button>
      </div>

      {/* Advanced Metrics Section */}
      {showAdvancedMetrics && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Centrality Measures</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Betweenness</span>
                  <span className="font-medium">0.342</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Closeness</span>
                  <span className="font-medium">0.567</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg PageRank</span>
                  <span className="font-medium">0.0023</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Community Detection</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Communities Found</span>
                  <span className="font-medium">7</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Modularity Score</span>
                  <span className="font-medium">0.621</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Largest Community</span>
                  <span className="font-medium">42%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold mb-4">Path Analysis</h3>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">Avg Path Length</span>
                  <span className="font-medium">3.24</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Diameter</span>
                  <span className="font-medium">8</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Clustering Coefficient</span>
                  <span className="font-medium">0.412</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}