import React, { useState, useEffect } from 'react';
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
  Pagination,
  Tooltip,
  Tabs,
  Tab,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Badge,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Security as SecurityIcon,
  Policy as PolicyIcon,
  Assignment as AssignmentIcon,
  Warning as WarningIcon,
  ExpandMore as ExpandMoreIcon,
  Description as DescriptionIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Person as PersonIcon,
  CalendarToday as CalendarIcon,
  Computer as ComputerIcon,
  Refresh as RefreshIcon,
  Upload as UploadIcon,
  Download as DownloadIcon,
  ContentCopy as CopyIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import policyService, { 
  Policy, 
  CreatePolicyData, 
  PolicyFilters, 
  PolicyStats, 
  PolicyViolation,
  PolicyViolationData 
} from '../services/policyService';
import assetService, { Asset } from '../services/assetService';

const POLICY_CATEGORIES = ['SECURITY', 'OPERATIONAL', 'COMPLIANCE', 'PROCEDURAL'];
const POLICY_STATUSES = ['all', 'published', 'draft'];

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`policy-tabpanel-${index}`}
      aria-labelledby={`policy-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export function PoliciesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [openPolicyDialog, setOpenPolicyDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openViolationDialog, setOpenViolationDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedPolicy, setSelectedPolicy] = useState<Policy | null>(null);
  const [selectedViolation, setSelectedViolation] = useState<PolicyViolation | null>(null);
  const [page, setPage] = useState(1);
  const [violationsPage, setViolationsPage] = useState(1);
  const [limit] = useState(20);
  const [tabValue, setTabValue] = useState(0);

  const queryClient = useQueryClient();

  // Build filters for API
  const filters: PolicyFilters = {
    search: searchTerm || undefined,
    category: filterCategory !== 'all' ? filterCategory : undefined,
    status: filterStatus !== 'all' ? filterStatus : undefined,
    page,
    limit,
  };

  // Fetch policies
  const {
    data: policiesData,
    isLoading: policiesLoading,
    error: policiesError,
    refetch: refetchPolicies,
  } = useQuery({
    queryKey: ['policies', filters],
    queryFn: () => policyService.getPolicies(filters),
  });

  // Fetch policy statistics
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery({
    queryKey: ['policyStats'],
    queryFn: () => policyService.getPolicyStats(),
  });

  // Fetch policy violations
  const {
    data: violationsData,
    isLoading: violationsLoading,
    error: violationsError,
    refetch: refetchViolations,
  } = useQuery({
    queryKey: ['policyViolations', violationsPage],
    queryFn: () => policyService.getPolicyViolations(violationsPage, limit),
  });

  // Fetch assets for violation tracking
  const {
    data: assetsData,
    isLoading: assetsLoading,
  } = useQuery({
    queryKey: ['assets'],
    queryFn: () => assetService.getAssets({}),
  });

  // Create policy mutation
  const createPolicyMutation = useMutation({
    mutationFn: (data: CreatePolicyData) => policyService.createPolicy(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      queryClient.invalidateQueries({ queryKey: ['policyStats'] });
      toast.success('Policy created successfully');
      setOpenPolicyDialog(false);
      setSelectedPolicy(null);
    },
    onError: (error: Error) => {
      toast.error(`Failed to create policy: ${error.message}`);
    },
  });

  // Update policy mutation
  const updatePolicyMutation = useMutation({
    mutationFn: (data: { id: string; [key: string]: any }) => policyService.updatePolicy(data.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      queryClient.invalidateQueries({ queryKey: ['policyStats'] });
      toast.success('Policy updated successfully');
      setOpenPolicyDialog(false);
      setSelectedPolicy(null);
    },
    onError: (error: Error) => {
      toast.error(`Failed to update policy: ${error.message}`);
    },
  });

  // Delete policy mutation
  const deletePolicyMutation = useMutation({
    mutationFn: (id: string) => policyService.deletePolicy(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policies'] });
      queryClient.invalidateQueries({ queryKey: ['policyStats'] });
      toast.success('Policy deleted successfully');
      setOpenDeleteDialog(false);
      setSelectedPolicy(null);
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete policy: ${error.message}`);
    },
  });

  // Create violation mutation
  const createViolationMutation = useMutation({
    mutationFn: (data: PolicyViolationData) => policyService.createPolicyViolation(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['policyViolations'] });
      queryClient.invalidateQueries({ queryKey: ['policyStats'] });
      toast.success('Policy violation recorded successfully');
      setOpenViolationDialog(false);
      setSelectedViolation(null);
    },
    onError: (error: Error) => {
      toast.error(`Failed to record violation: ${error.message}`);
    },
  });

  const handleAddPolicy = () => {
    setSelectedPolicy(null);
    setOpenPolicyDialog(true);
  };

  const handleViewPolicy = (policy: Policy) => {
    setSelectedPolicy(policy);
    setOpenViewDialog(true);
  };

  const handleEditPolicy = (policy: Policy) => {
    setSelectedPolicy(policy);
    setOpenPolicyDialog(true);
  };

  const handleDeletePolicy = (policy: Policy) => {
    setSelectedPolicy(policy);
    setOpenDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (selectedPolicy) {
      deletePolicyMutation.mutate(selectedPolicy.id);
    }
  };

  const handleClosePolicyDialog = () => {
    setOpenPolicyDialog(false);
    setSelectedPolicy(null);
  };

  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setSelectedPolicy(null);
  };

  const handleCloseViolationDialog = () => {
    setOpenViolationDialog(false);
    setSelectedViolation(null);
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setSelectedPolicy(null);
  };

  const handleSavePolicy = (formData: CreatePolicyData) => {
    if (selectedPolicy) {
      updatePolicyMutation.mutate({ id: selectedPolicy.id, ...formData });
    } else {
      createPolicyMutation.mutate(formData);
    }
  };

  const handleCreateViolation = (formData: PolicyViolationData) => {
    createViolationMutation.mutate(formData);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'SECURITY': return 'error';
      case 'OPERATIONAL': return 'primary';
      case 'COMPLIANCE': return 'warning';
      case 'PROCEDURAL': return 'info';
      default: return 'default';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'CRITICAL': return 'error';
      case 'HIGH': return 'warning';
      case 'MEDIUM': return 'info';
      case 'LOW': return 'success';
      default: return 'default';
    }
  };

  const isLoading = policiesLoading || statsLoading;
  const hasError = policiesError || statsError;
  const hasData = policiesData && policiesData.data && policiesData.data.length > 0;

  if (hasError) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Policies
        </Typography>
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load policies. Please try refreshing the page.
        </Alert>
        <Button variant="contained" onClick={() => refetchPolicies()}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Policies & Compliance
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddPolicy}
        >
          Create Policy
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <PolicyIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Total Policies
                </Typography>
              </Box>
              <Typography variant="h4" color="primary" fontWeight="bold">
                {statsLoading ? <Skeleton width={60} /> : stats?.total || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statsLoading ? <Skeleton width={120} /> : 'Total policies configured'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <SecurityIcon color="success" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Security Policies
                </Typography>
              </Box>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {statsLoading ? <Skeleton width={60} /> : stats?.byCategory.SECURITY || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statsLoading ? <Skeleton width={120} /> : 'Security policies'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <AssignmentIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Operational Policies
                </Typography>
              </Box>
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {statsLoading ? <Skeleton width={60} /> : stats?.byCategory.OPERATIONAL || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statsLoading ? <Skeleton width={120} /> : 'Operational policies'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <WarningIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Policy Violations
                </Typography>
              </Box>
              <Typography variant="h4" color="error" fontWeight="bold">
                {statsLoading ? <Skeleton width={60} /> : stats?.violations || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statsLoading ? <Skeleton width={120} /> : 'Active violations'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs for Policies and Violations */}
      <Card sx={{ mb: 3 }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={tabValue} onChange={(_, newValue) => setTabValue(newValue)}>
            <Tab label="Policies" />
            <Tab 
              label={
                <Badge badgeContent={stats?.violations || 0} color="error">
                  Policy Violations
                </Badge>
              } 
            />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          {/* Search and Filter */}
          <Box sx={{ mb: 3 }}>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search policies..."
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
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={filterCategory}
                    label="Category"
                    onChange={(e) => setFilterCategory(e.target.value)}
                  >
                    <MenuItem value="all">All Categories</MenuItem>
                    {POLICY_CATEGORIES.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filterStatus}
                    label="Status"
                    onChange={(e) => setFilterStatus(e.target.value)}
                  >
                    {POLICY_STATUSES.map((status) => (
                      <MenuItem key={status} value={status}>
                        {status.charAt(0).toUpperCase() + status.slice(1)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  variant="outlined"
                  fullWidth
                  startIcon={<RefreshIcon />}
                  onClick={() => refetchPolicies()}
                >
                  Refresh
                </Button>
              </Grid>
              <Grid item xs={12} md={2}>
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<AddIcon />}
                  onClick={handleAddPolicy}
                >
                  Create Policy
                </Button>
              </Grid>
            </Grid>
          </Box>

          {/* Policies Table */}
          <Box>
            <Typography variant="h6" gutterBottom>
              Policies ({policiesData?.pagination.total || 0})
            </Typography>
            
            {policiesLoading ? (
              <Box>
                {[...Array(5)].map((_, index) => (
                  <Box key={index} sx={{ mb: 2 }}>
                    <Skeleton variant="rectangular" height={60} />
                  </Box>
                ))}
              </Box>
            ) : hasData ? (
              <>
                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow>
                        <TableCell>Policy</TableCell>
                        <TableCell>Category</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Published By</TableCell>
                        <TableCell>Last Updated</TableCell>
                        <TableCell>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {policiesData?.data.map((policy) => (
                        <TableRow key={policy.id}>
                          <TableCell>
                            <Box>
                              <Typography variant="body2" fontWeight="medium">
                                {policy.title}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                Version {policy.version}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={policy.category}
                              size="small"
                              color={getCategoryColor(policy.category) as any}
                              variant="outlined"
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={policy.isPublished ? 'Published' : 'Draft'}
                              size="small"
                              color={policy.isPublished ? 'success' : 'default'}
                            />
                          </TableCell>
                          <TableCell>
                            {policy.publishedByUser ? (
                              `${policy.publishedByUser.firstName} ${policy.publishedByUser.lastName}`
                            ) : (
                              'Not published'
                            )}
                          </TableCell>
                          <TableCell>
                            {new Date(policy.updatedAt).toLocaleDateString()}
                          </TableCell>
                          <TableCell>
                            <Box display="flex" gap={0.5}>
                              <Tooltip title="View Policy">
                                <IconButton 
                                  size="small" 
                                  onClick={() => handleViewPolicy(policy)}
                                >
                                  <ViewIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit Policy">
                                <IconButton 
                                  size="small" 
                                  onClick={() => handleEditPolicy(policy)}
                                >
                                  <EditIcon />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Delete Policy">
                                <IconButton 
                                  size="small" 
                                  color="error"
                                  onClick={() => handleDeletePolicy(policy)}
                                >
                                  <DeleteIcon />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                {/* Pagination */}
                {policiesData?.pagination.pages > 1 && (
                  <Box display="flex" justifyContent="center" mt={3}>
                    <Pagination
                      count={policiesData.pagination.pages}
                      page={page}
                      onChange={(_, newPage) => setPage(newPage)}
                      color="primary"
                    />
                  </Box>
                )}
              </>
            ) : (
              <Alert severity="info">
                No policies found. Create your first policy to establish security and operational guidelines.
              </Alert>
            )}
          </Box>
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {/* Violations Section */}
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
            <Typography variant="h6">
              Policy Violations ({violationsData?.pagination.total || 0})
            </Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setOpenViolationDialog(true)}
            >
              Record Violation
            </Button>
          </Box>

          {violationsLoading ? (
            <Box>
              {[...Array(5)].map((_, index) => (
                <Box key={index} sx={{ mb: 2 }}>
                  <Skeleton variant="rectangular" height={60} />
                </Box>
              ))}
            </Box>
          ) : violationsData?.data && violationsData.data.length > 0 ? (
            <>
              <TableContainer component={Paper} variant="outlined">
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Policy</TableCell>
                      <TableCell>Asset</TableCell>
                      <TableCell>Description</TableCell>
                      <TableCell>Severity</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Status</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {violationsData.data.map((violation) => (
                      <TableRow key={violation.id}>
                        <TableCell>
                          <Typography variant="body2" fontWeight="medium">
                            {violation.check.name}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" alignItems="center">
                            <ComputerIcon sx={{ mr: 1, fontSize: 16 }} />
                            <Typography variant="body2">
                              {violation.asset.name}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ maxWidth: 200 }}>
                            {violation.evidence}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={violation.check.severity}
                            size="small"
                            color={getSeverityColor(violation.check.severity) as any}
                          />
                        </TableCell>
                        <TableCell>
                          {new Date(violation.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={violation.status}
                            size="small"
                            color={violation.status === 'FAIL' ? 'error' : 'success'}
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Pagination */}
              {violationsData?.pagination.pages > 1 && (
                <Box display="flex" justifyContent="center" mt={3}>
                  <Pagination
                    count={violationsData.pagination.pages}
                    page={violationsPage}
                    onChange={(_, newPage) => setViolationsPage(newPage)}
                    color="primary"
                  />
                </Box>
              )}
            </>
          ) : (
            <Alert severity="info">
              No policy violations found. All policies are being followed correctly.
            </Alert>
          )}
        </TabPanel>
      </Card>

      {/* Policy Dialog */}
      <PolicyDialog
        open={openPolicyDialog}
        onClose={handleClosePolicyDialog}
        onSave={handleSavePolicy}
        policy={selectedPolicy}
        isLoading={createPolicyMutation.isPending || updatePolicyMutation.isPending}
      />

      {/* Policy View Dialog */}
      <PolicyViewDialog
        open={openViewDialog}
        onClose={handleCloseViewDialog}
        policy={selectedPolicy}
      />

      {/* Violation Dialog */}
      <ViolationDialog
        open={openViolationDialog}
        onClose={handleCloseViolationDialog}
        onSave={handleCreateViolation}
        assets={assetsData?.data || []}
        isLoading={createViolationMutation.isPending}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <WarningIcon color="error" />
            <Typography variant="h6">
              Delete Policy
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the policy "{selectedPolicy?.title}"?
          </Typography>
          <Alert severity="warning" sx={{ mt: 2 }}>
            <Typography variant="body2">
              This action cannot be undone. The policy will be permanently removed.
            </Typography>
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={deletePolicyMutation.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            disabled={deletePolicyMutation.isPending}
          >
            {deletePolicyMutation.isPending ? 'Deleting...' : 'Delete Policy'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// Policy Dialog Component
interface PolicyDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreatePolicyData) => void;
  policy?: Policy | null;
  isLoading: boolean;
}

function PolicyDialog({ open, onClose, onSave, policy, isLoading }: PolicyDialogProps) {
  const [formData, setFormData] = useState<CreatePolicyData>({
    title: '',
    content: '',
    category: 'SECURITY',
    tags: [],
    isPublished: false,
    requiresAcknowledgment: false,
  });

  useEffect(() => {
    if (policy) {
      setFormData({
        title: policy.title,
        content: policy.content,
        category: policy.category,
        tags: policy.tags,
        isPublished: policy.isPublished,
        requiresAcknowledgment: policy.requiresAcknowledgment,
      });
    } else {
      setFormData({
        title: '',
        content: '',
        category: 'SECURITY',
        tags: [],
        isPublished: false,
        requiresAcknowledgment: false,
      });
    }
  }, [policy]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }
      }}
    >
      <DialogTitle sx={{ 
        background: policy ? 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)' : 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
        color: 'white',
        pb: 3
      }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Box
            sx={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              borderRadius: 2,
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <PolicyIcon />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom={false}>
              {policy ? 'Edit Policy' : 'Create New Policy'}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {policy ? `Updating ${policy.title}` : 'Configure your new policy details'}
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              {/* Basic Information */}
              <Grid item xs={12} md={6}>
                <TextField
                  fullWidth
                  label="Policy Title"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  variant="outlined"
                  size="small"
                  sx={{ mb: 2 }}
                />
                
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={formData.category}
                    label="Category"
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {POLICY_CATEGORIES.map((category) => (
                      <MenuItem key={category} value={category}>
                        {category}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <Box sx={{ mb: 2 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.isPublished}
                        onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                      />
                    }
                    label="Publish immediately"
                  />
                </Box>

                <Box>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.requiresAcknowledgment}
                        onChange={(e) => setFormData({ ...formData, requiresAcknowledgment: e.target.checked })}
                      />
                    }
                    label="Require acknowledgment"
                  />
                </Box>
              </Grid>

              {/* Content */}
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Policy Content"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  required
                  multiline
                  rows={12}
                  variant="outlined"
                  placeholder="Enter your policy content here. You can use Markdown formatting..."
                  helperText="Use Markdown formatting for better readability"
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={onClose} 
            disabled={isLoading}
            variant="outlined"
            sx={{ 
              borderRadius: 2,
              px: 3,
              py: 1
            }}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            disabled={isLoading || !formData.title || !formData.content}
            sx={{ 
              borderRadius: 2,
              px: 3,
              py: 1,
              background: policy ? 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)' : 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
              '&:hover': {
                background: policy ? 'linear-gradient(135deg, #ff8a8e 0%, #febfef 100%)' : 'linear-gradient(135deg, #98dde0 0%, #fec6d3 100%)',
              }
            }}
          >
            {isLoading ? (
              <Box display="flex" alignItems="center" gap={1}>
                <Box
                  component="div"
                  sx={{
                    width: 16,
                    height: 16,
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    '@keyframes spin': {
                      '0%': { transform: 'rotate(0deg)' },
                      '100%': { transform: 'rotate(360deg)' },
                    },
                  }}
                />
                Saving...
              </Box>
            ) : (
              policy ? 'Update Policy' : 'Create Policy'
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// Policy View Dialog Component
interface PolicyViewDialogProps {
  open: boolean;
  onClose: () => void;
  policy?: Policy | null;
}

function PolicyViewDialog({ open, onClose, policy }: PolicyViewDialogProps) {
  if (!policy) return null;

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }
      }}
    >
      <DialogTitle sx={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        pb: 3
      }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Box
            sx={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              borderRadius: 2,
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <PolicyIcon />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom={false}>
              {policy.title}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {policy.category} • Version {policy.version}
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 3 }}>
          <Grid container spacing={3}>
            {/* Policy Info */}
            <Grid item xs={12} md={4}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Policy Information
                  </Typography>
                  
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      STATUS
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={policy.isPublished ? 'Published' : 'Draft'}
                        color={policy.isPublished ? 'success' : 'default'}
                        size="small"
                      />
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      CATEGORY
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={policy.category}
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </Box>

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      ACKNOWLEDGMENT REQUIRED
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>
                      <Chip
                        label={policy.requiresAcknowledgment ? 'Yes' : 'No'}
                        color={policy.requiresAcknowledgment ? 'warning' : 'default'}
                        size="small"
                      />
                    </Box>
                  </Box>

                  {policy.publishedByUser && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        PUBLISHED BY
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {policy.publishedByUser.firstName} {policy.publishedByUser.lastName}
                      </Typography>
                    </Box>
                  )}

                  {policy.publishedAt && (
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        PUBLISHED DATE
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>
                        {new Date(policy.publishedAt).toLocaleString()}
                      </Typography>
                    </Box>
                  )}

                  <Box sx={{ mb: 2 }}>
                    <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                      LAST UPDATED
                    </Typography>
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      {new Date(policy.updatedAt).toLocaleString()}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>

              {/* Acknowledgments */}
              {policy.acknowledgments && policy.acknowledgments.length > 0 && (
                <Card variant="outlined" sx={{ mt: 2 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Acknowledgments ({policy.acknowledgments.length})
                    </Typography>
                    <List dense>
                      {policy.acknowledgments.map((ack) => (
                        <ListItem key={ack.id}>
                          <ListItemAvatar>
                            <Avatar>
                              <PersonIcon />
                            </Avatar>
                          </ListItemAvatar>
                          <ListItemText
                            primary={`${ack.user.firstName} ${ack.user.lastName}`}
                            secondary={new Date(ack.acknowledgedAt).toLocaleString()}
                          />
                        </ListItem>
                      ))}
                    </List>
                  </CardContent>
                </Card>
              )}
            </Grid>

            {/* Policy Content */}
            <Grid item xs={12} md={8}>
              <Card variant="outlined" sx={{ height: 'fit-content' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    Policy Content
                  </Typography>
                  <Box
                    sx={{
                      backgroundColor: 'grey.50',
                      border: '1px solid',
                      borderColor: 'grey.200',
                      borderRadius: 1,
                      p: 2,
                      maxHeight: 600,
                      overflow: 'auto',
                    }}
                  >
                    <ReactMarkdown>{policy.content}</ReactMarkdown>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Box>
      </DialogContent>
      
      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button 
          onClick={onClose}
          variant="outlined"
          sx={{ 
            borderRadius: 2,
            px: 3,
            py: 1
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

// Violation Dialog Component
interface ViolationDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: PolicyViolationData) => void;
  assets: Asset[];
  isLoading: boolean;
}

function ViolationDialog({ open, onClose, onSave, assets, isLoading }: ViolationDialogProps) {
  const [formData, setFormData] = useState<PolicyViolationData>({
    policyTitle: '',
    description: '',
    assetId: '',
    severity: 'MEDIUM',
    remediation: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="md" 
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }
      }}
    >
      <DialogTitle sx={{ 
        background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
        color: 'white',
        pb: 3
      }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Box
            sx={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              borderRadius: 2,
              p: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <WarningIcon />
          </Box>
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom={false}>
              Record Policy Violation
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              Document a policy violation for tracking and remediation
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Policy Title"
                  value={formData.policyTitle}
                  onChange={(e) => setFormData({ ...formData, policyTitle: e.target.value })}
                  required
                  variant="outlined"
                  size="small"
                  placeholder="e.g., Password Policy, Access Control Policy"
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Affected Asset</InputLabel>
                  <Select
                    value={formData.assetId}
                    label="Affected Asset"
                    onChange={(e) => setFormData({ ...formData, assetId: e.target.value })}
                    required
                  >
                    {assets.map((asset) => (
                      <MenuItem key={asset.id} value={asset.id}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <ComputerIcon fontSize="small" />
                          {asset.name}
                        </Box>
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} md={6}>
                <FormControl fullWidth size="small">
                  <InputLabel>Severity</InputLabel>
                  <Select
                    value={formData.severity}
                    label="Severity"
                    onChange={(e) => setFormData({ ...formData, severity: e.target.value as any })}
                  >
                    <MenuItem value="LOW">Low</MenuItem>
                    <MenuItem value="MEDIUM">Medium</MenuItem>
                    <MenuItem value="HIGH">High</MenuItem>
                    <MenuItem value="CRITICAL">Critical</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Violation Description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  multiline
                  rows={4}
                  variant="outlined"
                  placeholder="Describe the policy violation in detail..."
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Remediation Steps"
                  value={formData.remediation}
                  onChange={(e) => setFormData({ ...formData, remediation: e.target.value })}
                  multiline
                  rows={3}
                  variant="outlined"
                  placeholder="Optional: Describe steps to remediate this violation..."
                />
              </Grid>
            </Grid>
          </Box>
        </DialogContent>
        
        <DialogActions sx={{ p: 3, pt: 0 }}>
          <Button 
            onClick={onClose} 
            disabled={isLoading}
            variant="outlined"
            sx={{ 
              borderRadius: 2,
              px: 3,
              py: 1
            }}
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            variant="contained" 
            disabled={isLoading || !formData.policyTitle || !formData.description || !formData.assetId}
            sx={{ 
              borderRadius: 2,
              px: 3,
              py: 1,
              background: 'linear-gradient(135deg, #ff6b6b 0%, #ee5a24 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #ff5b5b 0%, #dd4a14 100%)',
              }
            }}
          >
            {isLoading ? (
              <Box display="flex" alignItems="center" gap={1}>
                <Box
                  component="div"
                  sx={{
                    width: 16,
                    height: 16,
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTop: '2px solid white',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    '@keyframes spin': {
                      '0%': { transform: 'rotate(0deg)' },
                      '100%': { transform: 'rotate(360deg)' },
                    },
                  }}
                />
                Recording...
              </Box>
            ) : (
              'Record Violation'
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
