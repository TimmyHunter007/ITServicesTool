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
  Tabs,
  Tab,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Assignment as AssignmentIcon,
  Pending as PendingIcon,
  CheckCircle as ApprovedIcon,
  Cancel as RejectedIcon,
  Schedule as ScheduleIcon,
  Person as PersonIcon,
} from '@mui/icons-material';

export function RequestsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [activeTab, setActiveTab] = useState(0);

  // TODO: Replace with real data from API
  const isLoading = false;
  const hasData = false;

  const handleAddRequest = () => {
    setOpenAddDialog(true);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
    setSelectedRequest(null);
  };

  const handleSaveRequest = () => {
    // TODO: Implement API call to save request
    console.log('Saving request:', selectedRequest);
    handleCloseAddDialog();
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Service Requests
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
            Service Requests
          </Typography>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddRequest}
          >
            Create Request
          </Button>
        </Box>

        <Alert severity="info" sx={{ mb: 3 }}>
          No service requests have been created yet. Create your first request to streamline IT service delivery.
        </Alert>

        {/* Statistics Cards - Empty State */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <AssignmentIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Total Requests
                  </Typography>
                </Box>
                <Typography variant="h4" color="primary" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No requests created
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <PendingIcon color="warning" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Pending Approval
                  </Typography>
                </Box>
                <Typography variant="h4" color="warning.main" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No pending requests
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <ApprovedIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Approved Today
                  </Typography>
                </Box>
                <Typography variant="h4" color="success.main" fontWeight="bold">
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No approvals today
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" mb={1}>
                  <ScheduleIcon color="info" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Avg. Response Time
                  </Typography>
                </Box>
                <Typography variant="h4" color="info.main" fontWeight="bold">
                  N/A
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No data available
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Request Overview - Empty State */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Request Trends
                </Typography>
                <Alert severity="info">
                  Request trends will be available once requests are created and processed.
                </Alert>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  My Requests
                </Typography>
                <Alert severity="info">
                  Your request history will be populated as you create and track service requests.
                </Alert>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Tabs for different request views */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 2 }}>
              <Tab label="All Requests" />
              <Tab label="My Requests" />
              <Tab label="Pending Approval" />
              <Tab label="Completed" />
            </Tabs>
            
            {/* Search and Filter - Empty State */}
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  placeholder="Search requests..."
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
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filterStatus}
                    label="Status"
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    <MenuItem value="all">All Status</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="approved">Approved</MenuItem>
                    <MenuItem value="rejected">Rejected</MenuItem>
                    <MenuItem value="completed">Completed</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={3}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<AddIcon />}
                  onClick={handleAddRequest}
                >
                  Create Request
                </Button>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* Requests Table - Empty State */}
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Service Requests
            </Typography>
            <Alert severity="info">
              No service requests found. Create your first request to streamline IT service delivery and track approvals.
            </Alert>
          </CardContent>
        </Card>

        {/* Add Request Dialog */}
        <Dialog open={openAddDialog} onClose={handleCloseAddDialog} maxWidth="md" fullWidth>
          <DialogTitle>Create Service Request</DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              Service request creation functionality will be implemented with backend integration.
            </Alert>
            <Typography variant="body2" color="text.secondary">
              This dialog will contain a form for creating new service requests once the backend API is connected.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseAddDialog}>Cancel</Button>
            <Button onClick={handleSaveRequest} variant="contained">
              Create Request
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
        Service Requests
      </Typography>
      
      <Alert severity="info">
        Requests page is ready for real data integration. Connect to backend APIs to manage your service requests and approvals.
      </Alert>
    </Box>
  );
}
