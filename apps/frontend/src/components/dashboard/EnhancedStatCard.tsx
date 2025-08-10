import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Box,
  Typography,
  useTheme,
  alpha,
  Skeleton,
  LinearProgress,
  Fade,
} from '@mui/material';
import { motion, useAnimation } from 'framer-motion';

interface EnhancedStatCardProps {
  title: string;
  value: number;
  previousValue?: number;
  icon: React.ReactNode;
  color: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  loading?: boolean;
  trend?: 'up' | 'down' | 'neutral';
  subtitle?: string;
  animationDelay?: number;
}

export function EnhancedStatCard({
  title,
  value,
  previousValue,
  icon,
  color,
  loading = false,
  trend = 'neutral',
  subtitle,
  animationDelay = 0,
}: EnhancedStatCardProps) {
  const theme = useTheme();
  const [displayValue, setDisplayValue] = useState(0);
  const controls = useAnimation();

  // Animate counter
  useEffect(() => {
    if (!loading && value > 0) {
      const duration = 2000; // 2 seconds
      const increment = value / (duration / 16); // 60fps
      let current = 0;

      const timer = setInterval(() => {
        current += increment;
        if (current >= value) {
          current = value;
          clearInterval(timer);
        }
        setDisplayValue(Math.floor(current));
      }, 16);

      return () => clearInterval(timer);
    }
  }, [value, loading]);

  // Animate card entrance
  useEffect(() => {
    const timer = setTimeout(() => {
      controls.start({
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
          duration: 0.6,
          ease: [0.22, 1, 0.36, 1],
        },
      });
    }, animationDelay);

    return () => clearTimeout(timer);
  }, [controls, animationDelay]);

  const getChangePercentage = () => {
    if (!previousValue || previousValue === 0) return null;
    const change = ((value - previousValue) / previousValue) * 100;
    return Math.abs(change);
  };

  const getTrendColor = () => {
    switch (trend) {
      case 'up':
        return theme.palette.success.main;
      case 'down':
        return theme.palette.error.main;
      default:
        return theme.palette.text.secondary;
    }
  };

  const changePercentage = getChangePercentage();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={controls}
      whileHover={{ 
        scale: 1.02,
        transition: { duration: 0.2 }
      }}
      style={{ height: '100%' }}
    >
      <Card
        sx={{
          height: '100%',
          background: `linear-gradient(135deg, ${alpha(theme.palette[color].main, 0.05)} 0%, ${alpha(theme.palette[color].main, 0.02)} 100%)`,
          borderLeft: `4px solid ${theme.palette[color].main}`,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: theme.shadows[8],
            '& .icon-container': {
              transform: 'scale(1.1) rotate(5deg)',
            },
          },
        }}
      >
        <CardContent sx={{ p: 3, height: '100%' }}>
          <Box sx={{ display: 'flex', alignItems: 'flex-start', height: '100%' }}>
            <Box
              className="icon-container"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 64,
                height: 64,
                borderRadius: 3,
                background: `linear-gradient(135deg, ${theme.palette[color].main} 0%, ${alpha(theme.palette[color].main, 0.8)} 100%)`,
                color: theme.palette.common.white,
                mr: 3,
                transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                boxShadow: `0 8px 16px ${alpha(theme.palette[color].main, 0.3)}`,
              }}
            >
              {icon}
            </Box>
            
            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 500,
                  mb: 1,
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  fontSize: '0.75rem',
                }}
              >
                {title}
              </Typography>
              
              {loading ? (
                <Box>
                  <Skeleton variant="text" width="60%" height={40} />
                  <Skeleton variant="text" width="40%" height={20} sx={{ mt: 1 }} />
                </Box>
              ) : (
                <Fade in timeout={800}>
                  <Box>
                    <Typography
                      variant="h3"
                      sx={{
                        fontWeight: 700,
                        color: 'text.primary',
                        lineHeight: 1.2,
                        mb: 0.5,
                        fontFeatureSettings: '"tnum"', // Tabular numbers
                      }}
                    >
                      {displayValue.toLocaleString()}
                    </Typography>
                    
                    {subtitle && (
                      <Typography
                        variant="body2"
                        sx={{
                          color: 'text.secondary',
                          mb: 1,
                        }}
                      >
                        {subtitle}
                      </Typography>
                    )}
                    
                    {changePercentage && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            px: 1,
                            py: 0.25,
                            borderRadius: 1,
                            backgroundColor: alpha(getTrendColor(), 0.1),
                          }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              color: getTrendColor(),
                              fontWeight: 600,
                              fontSize: '0.75rem',
                            }}
                          >
                            {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '→'}{' '}
                            {changePercentage.toFixed(1)}%
                          </Typography>
                        </Box>
                        <Typography
                          variant="caption"
                          sx={{
                            color: 'text.secondary',
                            fontSize: '0.7rem',
                          }}
                        >
                          vs last period
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Fade>
              )}
            </Box>
          </Box>
          
          {loading && (
            <LinearProgress
              sx={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                borderBottomLeftRadius: theme.shape.borderRadius,
                borderBottomRightRadius: theme.shape.borderRadius,
              }}
            />
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}