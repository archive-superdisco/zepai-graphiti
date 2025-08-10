import { Autocomplete, TextField, Chip } from '@mui/material';
import { useGraphitiStore } from '../../store/graphitiStore';

const entityTypeColors: Record<string, string> = {
  Person: '#4CAF50',
  Organization: '#2196F3',
  Location: '#FF9800',
  Product: '#9C27B0',
  Event: '#F44336',
  Requirement: '#00BCD4',
  Preference: '#CDDC39',
  Procedure: '#795548',
};

export function EntityTypeFilter() {
  const { entityTypes, selectedEntityTypes, setSelectedEntityTypes, viewMode } = useGraphitiStore();

  // Only show in global mode
  if (viewMode !== 'global') {
    return null;
  }

  return (
    <Autocomplete
      multiple
      size="small"
      sx={{ minWidth: 300 }}
      options={entityTypes}
      value={selectedEntityTypes}
      onChange={(_, newValue) => setSelectedEntityTypes(newValue)}
      renderTags={(value, getTagProps) =>
        value.map((option, index) => {
          const { key, ...tagProps } = getTagProps({ index });
          return (
            <Chip
              key={key}
              variant="outlined"
              label={option}
              size="small"
              style={{
                borderColor: entityTypeColors[option] || '#999',
                color: entityTypeColors[option] || '#999',
              }}
              {...tagProps}
            />
          );
        })
      }
      renderInput={(params) => (
        <TextField
          {...params}
          variant="outlined"
          label="Filter by Entity Type"
          placeholder="Select entity types..."
        />
      )}
      renderOption={(props, option) => {
        const { key, ...optionProps } = props;
        return (
          <li key={key} {...optionProps}>
            <Chip
              label={option}
              size="small"
              style={{
                backgroundColor: entityTypeColors[option] || '#999',
                color: 'white',
              }}
            />
          </li>
        );
      }}
    />
  );
}