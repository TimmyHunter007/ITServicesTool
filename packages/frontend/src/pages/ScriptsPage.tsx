import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  InputAdornment,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Skeleton,
  Switch,
  FormControlLabel,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  PlayArrow as RunIcon,
  Code as CodeIcon,
  Schedule as ScheduleIcon,
  History as HistoryIcon,
  BugReport as DebugIcon,
} from '@mui/icons-material';

export function ScriptsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [selectedScript, setSelectedScript] = useState<any>(null);

  // TODO: Replace with real data from API
  const isLoading = false;
  const hasData = false;

  const handleAddScript = () => {
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
    setSelectedScript(null);
  };

  const handleSaveScript = () => {
    // TODO: Implement API call to save script
    console.log('Saving script:', selectedScript);
    handleCloseAddDialog();
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Scripts & Automation
        </Typography>
        <Grid container spacing={3}>
          {[...Array(4)].map((_, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card>
                <CardContent>
                  <Skeleton variant="text" width="60%" height={32} />
                  <Skeleton variant="text" width="40%" height={48} />
                  <Skeleton variant="text" width="80%" />
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    );
  }

  if (!hasData) {
    return (
      <Box sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" fontWeight="bold">
            Scripts & Automation
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddScript}
          >
            Create Script
          </Button>
        </Box>

        <Alert severity="info" sx={{ mb: 3 }}>
          No scripts have been configured yet. Create your first automation script to streamline IT operations.
        </Alert>

        {/* Statistics Cards - Empty State */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <CodeIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Total Scripts
                  </Typography>
                </Box>
                <Typography variant="h4" color="primary" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No scripts configured
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <ScheduleIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Scheduled Scripts
                  </Typography>
                </Box>
                <Typography variant="h4" color="success.main" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No scheduled scripts
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <HistoryIcon color="warning" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Execution History
                  </Typography>
                </Box>
                <Typography variant="h4" color="warning.main" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No executions yet
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <DebugIcon color="error" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Failed Executions
                  </Typography>
                </Box>
                <Typography variant="h4" color="error" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No failures detected
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Search and Filter - Empty State */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search scripts..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Script Type</InputLabel>
                  <Select
                    value={filterType}
                    label="Script Type"
                    onChange={(e) => setFilterType(e.target.value)}
                  >
                    <MenuItem value="all">All Types</MenuItem>
                    <MenuItem value="powershell">PowerShell</MenuItem>
                    <MenuItem value="bash">Bash</MenuItem>
                    <MenuItem value="python">Python</MenuItem>
                    <MenuItem value="javascript">JavaScript</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<AddIcon />}
                  onClick={handleAddScript}
                >
                  Create Script
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Scripts Table - Empty State */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Scripts
            </Typography>
            <Alert severity="info">
              No scripts found. Create your first automation script to streamline IT operations and reduce manual tasks.
            </Alert>
          </CardContent>
        </Card>

        {/* Add Script Dialog */}
        <Dialog open={openAddDialog} onClose={handleCloseAddDialog} maxWidth="lg" fullWidth>
          <DialogTitle>Create New Script</DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              Script creation functionality will be implemented with backend integration.
            </Alert>
            <Typography variant="body2" color="text.secondary">
              This dialog will contain a code editor and form for creating new automation scripts once the backend API is connected.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddDialog}>Cancel</Button>
            <Button onClick={handleSaveScript} variant="contained">
              Create Script
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    );
  }

  // This section will be used when real data is available
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Scripts & Automation
      </Typography>
      
      <Alert severity="info">
        Scripts page is ready for real data integration. Connect to backend APIs to manage your automation scripts.
      </Alert>
    </Box>
  );
}
