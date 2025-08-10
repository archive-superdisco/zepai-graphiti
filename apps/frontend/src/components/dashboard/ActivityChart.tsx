import { Card, CardContent, Typography, useTheme, alpha, Box, Skeleton } from '@mui/material';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';

interface ActivityData {
  name: string;
  entities: number;
  episodes: number;
  facts: number;
}

interface ActivityChartProps {
  data?: ActivityData[];
  loading?: boolean;
  title?: string;
}

const defaultData: ActivityData[] = [
  { name: 'Mon', entities: 12, episodes: 45, facts: 67 },
  { name: 'Tue', entities: 19, episodes: 52, facts: 78 },
  { name: 'Wed', entities: 15, episodes: 48, facts: 72 },
  { name: 'Thu', entities: 22, episodes: 61, facts: 89 },
  { name: 'Fri', entities: 18, episodes: 55, facts: 82 },
  { name: 'Sat', entities: 8, episodes: 23, facts: 35 },
  { name: 'Sun', entities: 10, episodes: 28, facts: 41 },
];

export function ActivityChart({ 
  data = defaultData, 
  loading = false, 
  title = "Weekly Activity" 
}: ActivityChartProps) {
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
              {entry.name}: {entry.value}
            </Typography>
          ))}
        </Box>
      );
    }
    return null;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.6 }}
    >
      <Card
        sx={{
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.02)} 0%, ${alpha(theme.palette.secondary.main, 0.02)} 100%)`,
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
              <BarChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <defs>
                  <linearGradient id="entitiesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme.palette.primary.main} stopOpacity={1} />
                    <stop offset="100%" stopColor={theme.palette.primary.main} stopOpacity={0.7} />
                  </linearGradient>
                  <linearGradient id="episodesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme.palette.secondary.main} stopOpacity={1} />
                    <stop offset="100%" stopColor={theme.palette.secondary.main} stopOpacity={0.7} />
                  </linearGradient>
                  <linearGradient id="factsGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={theme.palette.success.main} stopOpacity={1} />
                    <stop offset="100%" stopColor={theme.palette.success.main} stopOpacity={0.7} />
                  </linearGradient>
                </defs>
                <CartesianGrid 
                  strokeDasharray="3 3" 
                  stroke={alpha(theme.palette.divider, 0.3)}
                />
                <XAxis 
                  dataKey="name"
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
                <Bar 
                  dataKey="entities" 
                  fill="url(#entitiesGradient)"
                  name="Entities"
                  radius={[2, 2, 0, 0]}
                />
                <Bar 
                  dataKey="episodes" 
                  fill="url(#episodesGradient)"
                  name="Episodes"
                  radius={[2, 2, 0, 0]}
                />
                <Bar 
                  dataKey="facts" 
                  fill="url(#factsGradient)"
                  name="Facts"
                  radius={[2, 2, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}