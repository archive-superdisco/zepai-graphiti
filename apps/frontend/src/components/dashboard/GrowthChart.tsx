import { Card, CardContent, Typography, useTheme, alpha, Box, Skeleton } from '@mui/material';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';
import { motion } from 'framer-motion';

interface GrowthData {
  month: string;
  nodes: number;
  edges: number;
}

interface GrowthChartProps {
  data?: GrowthData[];
  loading?: boolean;
  title?: string;
  variant?: 'line' | 'area';
}

const defaultData: GrowthData[] = [
  { month: 'Jan', nodes: 1200, edges: 3400 },
  { month: 'Feb', nodes: 1400, edges: 3800 },
  { month: 'Mar', nodes: 1650, edges: 4200 },
  { month: 'Apr', nodes: 1900, edges: 4800 },
  { month: 'May', nodes: 2200, edges: 5600 },
  { month: 'Jun', nodes: 2500, edges: 6200 },
];

export function GrowthChart({ 
  data = defaultData, 
  loading = false, 
  title = "Graph Growth",
  variant = 'area'
}: GrowthChartProps) {
  const theme = useTheme();

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <Box
          sx={{
            backgroundColor: alpha(theme.palette.background.paper, 0.95),
            border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
            borderRadius: 2,
            p: 2,
            boxShadow: theme.shadows[8],
            backdropFilter: 'blur(10px)',
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
            {label}
          </Typography>
          {payload.map((entry: any, index: number) => (
            <Typography
              key={index}
              variant="body2"
              sx={{ 
                color: entry.color, 
                display: 'flex', 
                alignItems: 'center',
                gap: 1,
                mb: 0.5,
              }}
            >
              <Box
                sx={{
                  width: 12,
                  height: 12,
                  borderRadius: '50%',
                  backgroundColor: entry.color,
                }}
              />
              {entry.name}: {entry.value.toLocaleString()}
            </Typography>
          ))}
        </Box>
      );
    }
    return null;
  };

  const renderChart = () => {
    if (variant === 'area') {
      return (
        <AreaChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
          <defs>
            <linearGradient id="nodesAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.palette.primary.main} stopOpacity={0.3} />
              <stop offset="100%" stopColor={theme.palette.primary.main} stopOpacity={0.05} />
            </linearGradient>
            <linearGradient id="edgesAreaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={theme.palette.secondary.main} stopOpacity={0.3} />
              <stop offset="100%" stopColor={theme.palette.secondary.main} stopOpacity={0.05} />
            </linearGradient>
          </defs>
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke={alpha(theme.palette.divider, 0.3)}
          />
          <XAxis 
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ 
              fill: theme.palette.text.secondary, 
              fontSize: 12,
              fontWeight: 500,
            }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ 
              fill: theme.palette.text.secondary, 
              fontSize: 12,
              fontWeight: 500,
            }}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend 
            wrapperStyle={{
              paddingTop: '20px',
              fontSize: '14px',
              fontWeight: 500,
            }}
          />
          <Area
            type="monotone"
            dataKey="nodes"
            stackId="1"
            stroke={theme.palette.primary.main}
            fill="url(#nodesAreaGradient)"
            strokeWidth={3}
            name="Nodes"
          />
          <Area
            type="monotone"
            dataKey="edges"
            stackId="2"
            stroke={theme.palette.secondary.main}
            fill="url(#edgesAreaGradient)"
            strokeWidth={3}
            name="Edges"
          />
        </AreaChart>
      );
    }

    return (
      <LineChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
        <CartesianGrid 
          strokeDasharray="3 3" 
          stroke={alpha(theme.palette.divider, 0.3)}
        />
        <XAxis 
          dataKey="month"
          axisLine={false}
          tickLine={false}
          tick={{ 
            fill: theme.palette.text.secondary, 
            fontSize: 12,
            fontWeight: 500,
          }}
        />
        <YAxis
          axisLine={false}
          tickLine={false}
          tick={{ 
            fill: theme.palette.text.secondary, 
            fontSize: 12,
            fontWeight: 500,
          }}
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend 
          wrapperStyle={{
            paddingTop: '20px',
            fontSize: '14px',
            fontWeight: 500,
          }}
        />
        <Line 
          type="monotone" 
          dataKey="nodes" 
          stroke={theme.palette.primary.main}
          strokeWidth={3}
          dot={{ fill: theme.palette.primary.main, strokeWidth: 2, r: 6 }}
          activeDot={{ r: 8, stroke: theme.palette.primary.main, strokeWidth: 2 }}
          name="Nodes"
        />
        <Line 
          type="monotone" 
          dataKey="edges" 
          stroke={theme.palette.secondary.main}
          strokeWidth={3}
          dot={{ fill: theme.palette.secondary.main, strokeWidth: 2, r: 6 }}
          activeDot={{ r: 8, stroke: theme.palette.secondary.main, strokeWidth: 2 }}
          name="Edges"
        />
      </LineChart>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.8 }}
    >
      <Card
        sx={{
          background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.02)} 0%, ${alpha(theme.palette.primary.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          '&:hover': {
            transform: 'translateY(-2px)',
            transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: theme.shadows[8],
          },
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Typography 
            variant="h6" 
            gutterBottom
            sx={{
              fontWeight: 600,
              color: 'text.primary',
              mb: 3,
            }}
          >
            {title}
          </Typography>
          
          {loading ? (
            <Skeleton variant="rectangular" height={300} sx={{ borderRadius: 1 }} />
          ) : (
            <ResponsiveContainer width="100%" height={300}>
              {renderChart()}
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}