import { useState, useRef } from 'react';
import {
  Box,
  TextField,
  Button,
  Paper,
  Typography,
  Chip,
  IconButton,
  Collapse,
  Alert,
  List,
  ListItem,
  ListItemText,
  Divider,
} from '@mui/material';
import {
  Add as AddIcon,
  ExpandMore as ExpandIcon,
  ExpandLess as CollapseIcon,
  AutoAwesome as SmartIcon,
  Help as HelpIcon,
} from '@mui/icons-material';
import { useGraphitiStore } from '../../store/graphitiStore';
import { graphitiApi } from '../../services/graphitiApi';

interface ParsedMemory {
  entityType: string;
  name: string;
  summary: string;
  projectId?: string;
  tags: string[];
}

export function QuickAddMemory() {
  const [input, setInput] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { aliases, currentProject, viewMode, loadGraphData } = useGraphitiStore();

  const parseMemoryInput = (text: string): ParsedMemory | null => {
    // Extract alias/type
    const aliasMatch = text.match(/^(@\w+)\s+/);
    if (!aliasMatch) return null;

    const aliasKey = aliasMatch[1];
    const alias = aliases[aliasKey];
    if (!alias) return null;

    let remaining = text.slice(aliasMatch[0].length);

    // Extract project tag if present
    let projectId = viewMode === 'project' ? currentProject?.id : undefined;
    const projectMatch = remaining.match(/#(\w+)/);
    if (projectMatch) {
      projectId = projectMatch[1];
      remaining = remaining.replace(projectMatch[0], '').trim();
    }

    // Extract tags
    const tags: string[] = [];
    const tagMatches = remaining.matchAll(/\[(\w+)\]/g);
    for (const match of tagMatches) {
      tags.push(match[1]);
      remaining = remaining.replace(match[0], '');
    }
    remaining = remaining.trim();

    // Split by colon or dash to separate name and summary
    const parts = remaining.split(/[:–-](.+)/);
    const name = parts[0].trim();
    const summary = parts[1]?.trim() || '';

    if (!name) return null;

    return {
      entityType: alias.entityType,
      name: alias.prefix ? `${alias.prefix} ${name}` : name,
      summary,
      projectId,
      tags,
    };
  };

  const handleSubmit = async () => {
    const parsed = parseMemoryInput(input);
    if (!parsed) {
      setError('Invalid format. Please use: @alias Name: Description');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(false);

    try {
      // Create entity using the API
      await graphitiApi.updateEntity('new', {
        name: parsed.name,
        summary: parsed.summary,
        entity_type: parsed.entityType,
        project_id: parsed.projectId,
        labels: parsed.tags,
      } as any);

      setSuccess(true);
      setInput('');
      setTimeout(() => setSuccess(false), 3000);
      
      // Reload data
      await loadGraphData(parsed.projectId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add memory');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const aliasHelp = Object.entries(aliases).map(([key, alias]) => (
    <ListItem key={key} dense>
      <ListItemText
        primary={
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Chip label={key} size="small" color="primary" />
            <Typography variant="body2">{alias.entityType}</Typography>
          </Box>
        }
        secondary={alias.description}
      />
    </ListItem>
  ));

  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
        <SmartIcon color="primary" />
        <Typography variant="h6" sx={{ flex: 1 }}>
          Quick Add Memory
        </Typography>
        <IconButton size="small" onClick={() => setShowHelp(!showHelp)}>
          <HelpIcon />
        </IconButton>
        <IconButton size="small" onClick={() => setExpanded(!expanded)}>
          {expanded ? <CollapseIcon /> : <ExpandIcon />}
        </IconButton>
      </Box>

      <Collapse in={expanded}>
        <Box sx={{ mt: 2 }}>
          <TextField
            ref={inputRef}
            fullWidth
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="@req User authentication system: Must support OAuth 2.0 #project1 [security]"
            variant="outlined"
            size="small"
            disabled={loading}
            multiline
            minRows={2}
            maxRows={4}
            sx={{ mb: 2 }}
          />

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleSubmit}
              disabled={loading || !input.trim()}
            >
              Add Memory
            </Button>

            {success && (
              <Alert severity="success" sx={{ flex: 1 }}>
                Memory added successfully!
              </Alert>
            )}

            {error && (
              <Alert severity="error" sx={{ flex: 1 }}>
                {error}
              </Alert>
            )}
          </Box>

          <Collapse in={showHelp}>
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle2" gutterBottom>
                Format: @alias Name: Description #project [tag1] [tag2]
              </Typography>
              <Divider sx={{ my: 1 }} />
              <Typography variant="subtitle2" gutterBottom>
                Available Aliases:
              </Typography>
              <List dense>{aliasHelp}</List>
              <Divider sx={{ my: 1 }} />
              <Typography variant="body2" color="text.secondary">
                Examples:
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace', mt: 1 }}>
                @req User login: Support email and password #auth [critical]
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                @pref Dark mode: User prefers dark theme
              </Typography>
              <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                @person John Doe: Senior engineer at Acme Corp
              </Typography>
            </Box>
          </Collapse>
        </Box>
      </Collapse>

      {!expanded && (
        <Typography variant="body2" color="text.secondary">
          Click to expand and quickly add memories using shortcuts like @req, @pref, @person...
        </Typography>
      )}
    </Paper>
  );
}