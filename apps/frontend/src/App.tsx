import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';

// Layout
import Layout from './components/Layout';

// Pages
import Dashboard from './pages/Dashboard';
import GraphView from './pages/GraphView';
import Graph3DView from './pages/Graph3DView';
import CosmographView from './pages/CosmographView';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import Entities from './pages/Entities';
import Episodes from './pages/Episodes';
import Search from './pages/Search';
import Communities from './pages/Communities';
import Maintenance from './pages/Maintenance';
import Settings from './pages/Settings';

// Create theme
const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#2563eb',
    },
    secondary: {
      main: '#7c3aed',
    },
    background: {
      default: '#f8fafc',
      paper: '#ffffff',
    },
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
  },
  shape: {
    borderRadius: 8,
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <Router>
          <Layout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/analytics" element={<AnalyticsDashboard />} />
              <Route path="/graph" element={<GraphView />} />
              <Route path="/graph3d" element={<Graph3DView />} />
              <Route path="/cosmograph" element={<CosmographView />} />
              <Route path="/entities" element={<Entities />} />
              <Route path="/episodes" element={<Episodes />} />
              <Route path="/search" element={<Search />} />
              <Route path="/communities" element={<Communities />} />
              <Route path="/maintenance" element={<Maintenance />} />
              <Route path="/settings" element={<Settings />} />
            </Routes>
          </Layout>
        </Router>
      </LocalizationProvider>
    </ThemeProvider>
  );
}

export default App
