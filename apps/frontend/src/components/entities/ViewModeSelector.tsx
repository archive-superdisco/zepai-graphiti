import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import { Language as GlobalIcon, Folder as ProjectIcon } from '@mui/icons-material';
import { useGraphitiStore } from '../../store/graphitiStore';

export function ViewModeSelector() {
  const { viewMode, setViewMode } = useGraphitiStore();

  const handleChange = (_event: React.MouseEvent<HTMLElement>, newMode: 'project' | 'global' | null) => {
    if (newMode !== null) {
      setViewMode(newMode);
    }
  };

  return (
    <ToggleButtonGroup
      value={viewMode}
      exclusive
      onChange={handleChange}
      aria-label="view mode"
      size="small"
    >
      <ToggleButton value="global" aria-label="global view">
        <GlobalIcon sx={{ mr: 1 }} fontSize="small" />
        Global
      </ToggleButton>
      <ToggleButton value="project" aria-label="project view">
        <ProjectIcon sx={{ mr: 1 }} fontSize="small" />
        Project Based
      </ToggleButton>
    </ToggleButtonGroup>
  );
}