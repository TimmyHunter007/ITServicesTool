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
  Notifications as NotificationsIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Info as InfoIcon,
  CheckCircle as ResolvedIcon,
  Schedule as ScheduleIcon,
} from '@mui/icons-material';

export function AlertsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterSeverity, setFilterSeverity] = useState('all');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState<any>(null);

  // TODO: Replace with real data from API
  const isLoading = false;
  const hasData = false;

  const handleAddAlert = () => {
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
    setSelectedAlert(null);
  };

  const handleSaveAlert = () => {
    // TODO: Implement API call to save alert rule
    console.log('Saving alert rule:', selectedAlert);
    handleCloseAddDialog();
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Alerts & Notifications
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
            Alerts & Notifications
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddAlert}
          >
            Create Alert Rule
          </Button>
        </Box>

        <Alert severity="info" sx={{ mb: 3 }}>
          No alerts have been configured yet. Create your first alert rule to monitor system events and receive notifications.
        </Alert>

        {/* Statistics Cards - Empty State */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <NotificationsIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Active Alerts
                  </Typography>
                </Box>
                <Typography variant="h4" color="primary" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No active alerts
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <ErrorIcon color="error" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Critical Alerts
                  </Typography>
                </Box>
                <Typography variant="h4" color="error" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No critical alerts
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <WarningIcon color="warning" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Warning Alerts
                  </Typography>
                </Box>
                <Typography variant="h4" color="warning.main" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No warning alerts
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <ResolvedIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Resolved Today
                  </Typography>
                </Box>
                <Typography variant="h4" color="success.main" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No alerts resolved
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Alert Overview - Empty State */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Alert Trends
                </Typography>
                <Alert severity="info">
                  Alert trends will be available once alert rules are configured and alerts are generated.
                </Alert>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Alerts
                </Typography>
                <Alert severity="info">
                  Recent alert history will be populated as alerts are triggered by the system.
                </Alert>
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
                  placeholder="Search alerts..."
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
                  <InputLabel>Severity</InputLabel>
                  <Select
                    value={filterSeverity}
                    label="Severity"
                    onChange={(e) => setFilterSeverity(e.target.value)}
                  >
                    <MenuItem value="all">All Severities</MenuItem>
                    <MenuItem value="critical">Critical</MenuItem>
                    <MenuItem value="high">High</MenuItem>
                    <MenuItem value="medium">Medium</MenuItem>
                    <MenuItem value="low">Low</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<AddIcon />}
                  onClick={handleAddAlert}
                >
                  Create Alert Rule
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Alerts Table - Empty State */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Alert Rules
            </Typography>
            <Alert severity="info">
              No alert rules found. Create your first alert rule to monitor system events and receive notifications when issues occur.
            </Alert>
          </CardContent>
        </Card>

        {/* Add Alert Dialog */}
        <Dialog open={openAddDialog} onClose={handleCloseAddDialog} maxWidth="md" fullWidth>
          <DialogTitle>Create Alert Rule</DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              Alert rule creation functionality will be implemented with backend integration.
            </Alert>
            <Typography variant="body2" color="text.secondary">
              This dialog will contain a form for creating new alert rules once the backend API is connected.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddDialog}>Cancel</Button>
            <Button onClick={handleSaveAlert} variant="contained">
              Create Rule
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
        Alerts & Notifications
      </Typography>
      
      <Alert severity="info">
        Alerts page is ready for real data integration. Connect to backend APIs to manage your alert rules and notifications.
      </Alert>
    </Box>
  );
}
