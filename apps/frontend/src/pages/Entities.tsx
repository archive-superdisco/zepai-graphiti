import { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Paper,
  Typography,
  TextField,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Stack,
  InputAdornment,
  Divider,
} from '@mui/material';
import { DataGrid, type GridColDef, type GridRenderCellParams } from '@mui/x-data-grid';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { format } from 'date-fns';
import { useGraphStore } from '../store';
import { useGraphitiStore } from '../store/graphitiStore';
import { apiService } from '../services/api';
import { API_ENDPOINTS } from '../config/api';
import type { EntityNode } from '../types';
import { ViewModeSelector } from '../components/entities/ViewModeSelector';
import { ProjectSelector } from '../components/entities/ProjectSelector';
import { EntityTypeFilter } from '../components/entities/EntityTypeFilter';
import { QuickAddMemory } from '../components/entities/QuickAddMemory';

export default function Entities() {
  const { entities, setEntities, loading, setLoading } = useGraphStore();
  const { viewMode, currentProject, selectedEntityTypes, loadProjects } = useGraphitiStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedEntity, setSelectedEntity] = useState<EntityNode | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    summary: '',
    entity_type: 'entity',
  });

  useEffect(() => {
    loadEntities();
    loadProjects();
  }, []);

  const loadEntities = async () => {
    try {
      setLoading(true);
      // This would need a list endpoint - for now using mock data
      const mockEntities: EntityNode[] = [
        {
          uuid: '1',
          name: 'John Doe',
          summary: 'A software engineer working on AI projects',
          created_at: new Date().toISOString(),
          last_updated: new Date().toISOString(),
          group_id: 'default',
          entity_type: 'Person',
        },
        {
          uuid: '2',
          name: 'Acme Corp',
          summary: 'A technology company specializing in cloud services',
          created_at: new Date().toISOString(),
          last_updated: new Date().toISOString(),
          group_id: 'default',
          entity_type: 'Organization',
        },
      ];
      setEntities(mockEntities);
    } catch (error) {
      console.error('Failed to load entities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEdit = async () => {
    try {
      if (selectedEntity) {
        // Update existing entity
        await apiService.put(`${API_ENDPOINTS.entityNode}/${selectedEntity.uuid}`, formData);
      } else {
        // Create new entity
        await apiService.post(API_ENDPOINTS.entityNode, {
          ...formData,
          group_id: 'default',
        });
      }
      setOpenDialog(false);
      loadEntities();
    } catch (error) {
      console.error('Failed to save entity:', error);
    }
  };

  const handleDelete = async (uuid: string) => {
    if (confirm('Are you sure you want to delete this entity?')) {
      try {
        await apiService.delete(`${API_ENDPOINTS.entityNode}/${uuid}`);
        loadEntities();
      } catch (error) {
        console.error('Failed to delete entity:', error);
      }
    }
  };

  const handleOpenDialog = (entity?: EntityNode) => {
    if (entity) {
      setSelectedEntity(entity);
      setFormData({
        name: entity.name,
        summary: entity.summary,
        entity_type: entity.entity_type || 'entity',
      });
    } else {
      setSelectedEntity(null);
      setFormData({
        name: '',
        summary: '',
        entity_type: 'entity',
      });
    }
    setOpenDialog(true);
  };

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'summary', headerName: 'Summary', flex: 2 },
    {
      field: 'entity_type',
      headerName: 'Type',
      width: 120,
      renderCell: (params: GridRenderCellParams) => (
        <Chip label={params.value || 'entity'} size="small" color="primary" />
      ),
    },
    {
      field: 'created_at',
      headerName: 'Created',
      width: 180,
      valueFormatter: (value) => format(new Date(value), 'MMM dd, yyyy HH:mm'),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params: GridRenderCellParams) => (
        <Box>
          <IconButton
            size="small"
            onClick={() => handleOpenDialog(params.row)}
            color="primary"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            onClick={() => handleDelete(params.row.uuid)}
            color="error"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Box>
      ),
    },
  ];

  // Apply filtering based on view mode and selected filters
  const filteredEntities = entities.filter((entity) => {
    // Search filter
    const matchesSearch = 
      entity.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entity.summary.toLowerCase().includes(searchTerm.toLowerCase());
    
    // Project filter (in project mode)
    const matchesProject = viewMode === 'global' || 
      (viewMode === 'project' && currentProject && entity.project_id === currentProject.id);
    
    // Entity type filter (in global mode)
    const matchesType = viewMode === 'project' || 
      selectedEntityTypes.length === 0 ||
      (entity.entity_type && selectedEntityTypes.includes(entity.entity_type));
    
    return matchesSearch && matchesProject && matchesType;
  });

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="h4">Entities</Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => handleOpenDialog()}
        >
          Add Entity
        </Button>
      </Box>

      {/* Quick Add Memory Component */}
      <QuickAddMemory />

      <Paper sx={{ p: 3 }}>
        {/* Filtering Toolbar */}
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2, flexWrap: 'wrap' }}>
            <ViewModeSelector />
            <ProjectSelector />
            <EntityTypeFilter />
            <Box sx={{ flex: 1 }} />
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={loadEntities}
              size="small"
            >
              Refresh
            </Button>
          </Box>
          
          <Divider sx={{ my: 2 }} />
          
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              variant="outlined"
              placeholder="Search entities..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              size="small"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        </Box>

        <DataGrid
          rows={filteredEntities}
          columns={columns}
          initialState={{
            pagination: {
              paginationModel: { page: 0, pageSize: 10 },
            },
          }}
          pageSizeOptions={[10, 25, 50]}
          loading={loading}
          autoHeight
          disableRowSelectionOnClick
          getRowId={(row) => row.uuid}
          sx={{
            '& .MuiDataGrid-row:hover': {
              backgroundColor: 'action.hover',
            },
          }}
        />
      </Paper>

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedEntity ? 'Edit Entity' : 'Add New Entity'}</DialogTitle>
        <DialogContent>
          <Stack spacing={3} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
            <TextField
              fullWidth
              label="Summary"
              value={formData.summary}
              onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
              multiline
              rows={3}
            />
            <TextField
              fullWidth
              label="Entity Type"
              value={formData.entity_type}
              onChange={(e) => setFormData({ ...formData, entity_type: e.target.value })}
              select
              SelectProps={{
                native: true,
              }}
            >
              <option value="entity">Generic Entity</option>
              <option value="Person">Person</option>
              <option value="Organization">Organization</option>
              <option value="Location">Location</option>
              <option value="Product">Product</option>
              <option value="Event">Event</option>
            </TextField>
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAddEdit} variant="contained">
            {selectedEntity ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}