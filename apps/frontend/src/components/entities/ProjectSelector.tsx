import { useEffect } from 'react';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  type SelectChangeEvent,
  Chip,
  Box,
} from '@mui/material';
import { Folder as FolderIcon } from '@mui/icons-material';
import { useGraphitiStore } from '../../store/graphitiStore';

export function ProjectSelector() {
  const { projects, currentProject, setCurrentProject, loadProjects, viewMode } = useGraphitiStore();

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleChange = (event: SelectChangeEvent) => {
    const project = projects.find(p => p.id === event.target.value);
    setCurrentProject(project || null);
  };

  // Only show in project mode
  if (viewMode !== 'project') {
    return null;
  }

  return (
    <FormControl size="small" sx={{ minWidth: 200 }}>
      <InputLabel id="project-selector-label">Select Project</InputLabel>
      <Select
        labelId="project-selector-label"
        id="project-selector"
        value={currentProject?.id || ''}
        label="Select Project"
        onChange={handleChange}
        renderValue={(value) => {
          const project = projects.find(p => p.id === value);
          return project ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <FolderIcon fontSize="small" />
              {project.name}
            </Box>
          ) : 'Select Project';
        }}
      >
        {projects.map((project) => (
          <MenuItem key={project.id} value={project.id}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
              <FolderIcon fontSize="small" />
              <Box sx={{ flex: 1 }}>
                <Box sx={{ fontWeight: 500 }}>{project.name}</Box>
                <Box sx={{ fontSize: '0.875rem', color: 'text.secondary' }}>
                  {project.description}
                </Box>
              </Box>
              {project.entity_count !== undefined && (
                <Chip 
                  label={`${project.entity_count} entities`} 
                  size="small" 
                  variant="outlined"
                />
              )}
            </Box>
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}