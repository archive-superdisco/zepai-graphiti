import {
  Card,
  CardContent,
  Typography,
  Box,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Chip,
  useTheme,
  alpha,
  Skeleton,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  Group as GroupIcon,
  Analytics as AnalyticsIcon,
  Build as BuildIcon,
  Update as UpdateIcon,
  Person as PersonIcon,
  Timeline as TimelineIcon,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';

interface Activity {
  id: string;
  type: 'entity_added' | 'community_detected' | 'facts_extracted' | 'index_rebuilt' | 'entity_updated' | 'episode_created';
  message: string;
  timestamp: Date;
  metadata?: {
    count?: number;
    entityType?: string;
    entityName?: string;
  };
}

interface ActivityFeedProps {
  activities?: Activity[];
  loading?: boolean;
  title?: string;
  maxItems?: number;
}

const defaultActivities: Activity[] = [
  {
    id: '1',
    type: 'entity_added',
    message: 'New entity "John Doe" added to the knowledge graph',
    timestamp: new Date(Date.now() - 1000 * 60 * 15), // 15 minutes ago
    metadata: { entityType: 'Person', entityName: 'John Doe' }
  },
  {
    id: '2',
    type: 'community_detected',
    message: 'Community detection completed: 5 new communities identified',
    timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
    metadata: { count: 5 }
  },
  {
    id: '3',
    type: 'facts_extracted',
    message: '127 new facts extracted from recent episodes',
    timestamp: new Date(Date.now() - 1000 * 60 * 45), // 45 minutes ago
    metadata: { count: 127 }
  },
  {
    id: '4',
    type: 'index_rebuilt',
    message: 'Graph indices rebuilt successfully',
    timestamp: new Date(Date.now() - 1000 * 60 * 60), // 1 hour ago
  },
  {
    id: '5',
    type: 'entity_updated',
    message: 'Entity "AI Research Lab" updated with new properties',
    timestamp: new Date(Date.now() - 1000 * 60 * 90), // 1.5 hours ago
    metadata: { entityType: 'Organization', entityName: 'AI Research Lab' }
  },
  {
    id: '6',
    type: 'episode_created',
    message: 'New episode "Weekly Team Meeting" recorded',
    timestamp: new Date(Date.now() - 1000 * 60 * 120), // 2 hours ago
  },
];

export function ActivityFeed({ 
  activities = defaultActivities, 
  loading = false, 
  title = "Recent Activity",
  maxItems = 6
}: ActivityFeedProps) {
  const theme = useTheme();

  const getActivityIcon = (type: Activity['type']) => {
    const iconMap = {
      entity_added: AddIcon,
      community_detected: GroupIcon,
      facts_extracted: AnalyticsIcon,
      index_rebuilt: BuildIcon,
      entity_updated: UpdateIcon,
      episode_created: TimelineIcon,
    };
    return iconMap[type] || PersonIcon;
  };

  const getActivityColor = (type: Activity['type']) => {
    const colorMap = {
      entity_added: theme.palette.primary.main,
      community_detected: theme.palette.warning.main,
      facts_extracted: theme.palette.success.main,
      index_rebuilt: theme.palette.info.main,
      entity_updated: theme.palette.secondary.main,
      episode_created: theme.palette.error.main,
    };
    return colorMap[type] || theme.palette.grey[500];
  };

  const displayActivities = activities.slice(0, maxItems);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 1.0 }}
    >
      <Card
        sx={{
          background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.02)} 0%, ${alpha(theme.palette.info.main, 0.02)} 100%)`,
          border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          '&:hover': {
            transform: 'translateY(-2px)',
            transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            boxShadow: theme.shadows[8],
          },
        }}
      >
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ p: 3, pb: 0 }}>
            <Typography 
              variant="h6" 
              gutterBottom
              sx={{
                fontWeight: 600,
                color: 'text.primary',
                mb: 2,
              }}
            >
              {title}
            </Typography>
          </Box>
          
          {loading ? (
            <Box sx={{ p: 3 }}>
              {[...Array(4)].map((_, index) => (
                <Box key={index} sx={{ display: 'flex', gap: 2, mb: 2 }}>
                  <Skeleton variant="circular" width={40} height={40} />
                  <Box sx={{ flex: 1 }}>
                    <Skeleton variant="text" width="80%" />
                    <Skeleton variant="text" width="60%" />
                  </Box>
                </Box>
              ))}
            </Box>
          ) : (
            <List sx={{ px: 1, pb: 1 }}>
              {displayActivities.map((activity, index) => {
                const IconComponent = getActivityIcon(activity.type);
                const color = getActivityColor(activity.type);
                
                return (
                  <motion.div
                    key={activity.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4, delay: 1.2 + index * 0.1 }}
                  >
                    <ListItem
                      sx={{
                        borderRadius: 2,
                        mb: 1,
                        mx: 1,
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          backgroundColor: alpha(color, 0.04),
                          transform: 'translateX(4px)',
                        },
                      }}
                    >
                      <ListItemAvatar>
                        <Avatar
                          sx={{
                            backgroundColor: alpha(color, 0.1),
                            color: color,
                            width: 40,
                            height: 40,
                          }}
                        >
                          <IconComponent fontSize="small" />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={
                          <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1, mb: 0.5 }}>
                            <Typography
                              variant="body2"
                              sx={{
                                color: 'text.primary',
                                fontWeight: 500,
                                flex: 1,
                                lineHeight: 1.4,
                              }}
                            >
                              {activity.message}
                            </Typography>
                            {activity.metadata?.count && (
                              <Chip
                                label={activity.metadata.count}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: '0.75rem',
                                  fontWeight: 600,
                                  backgroundColor: alpha(color, 0.1),
                                  color: color,
                                }}
                              />
                            )}
                          </Box>
                        }
                        secondary={
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Typography
                              variant="caption"
                              sx={{
                                color: 'text.secondary',
                                fontSize: '0.75rem',
                              }}
                            >
                              {formatDistanceToNow(activity.timestamp, { addSuffix: true })}
                            </Typography>
                            {activity.metadata?.entityType && (
                              <Chip
                                label={activity.metadata.entityType}
                                size="small"
                                variant="outlined"
                                sx={{
                                  height: 18,
                                  fontSize: '0.7rem',
                                  '& .MuiChip-label': {
                                    px: 1,
                                  },
                                }}
                              />
                            )}
                          </Box>
                        }
                      />
                    </ListItem>
                    {index < displayActivities.length - 1 && (
                      <Divider variant="inset" component="li" sx={{ ml: 7, mr: 2 }} />
                    )}
                  </motion.div>
                );
              })}
            </List>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}