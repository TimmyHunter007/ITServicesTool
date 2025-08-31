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
} from '@mui/material';
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Computer as ComputerIcon,
  Storage as StorageIcon,
  NetworkWifi as NetworkWifiIcon,
  Phone as PhoneIcon,
  Refresh as RefreshIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'react-hot-toast';
import assetService, { Asset, CreateAssetData, AssetFilters, AssetStats } from '../services/assetService';
import intuneService, { IntuneSyncResult, IntuneStatus } from '../services/intuneService';
import AssetDiscovery from '../components/AssetDiscovery';

// Define types locally using string literals
type AssetType = 'SERVER' | 'WORKSTATION' | 'LAPTOP' | 'MOBILE_DEVICE' | 'NETWORK_DEVICE' | 'STORAGE_DEVICE' | 'VIRTUAL_MACHINE' | 'CONTAINER' | 'APPLICATION' | 'DATABASE' | 'SERVICE';
type AssetStatus = 'PROCURED' | 'IN_SERVICE' | 'MAINTENANCE' | 'RETIRED' | 'LOST' | 'STOLEN';

const ASSET_TYPES: AssetType[] = ['SERVER', 'WORKSTATION', 'LAPTOP', 'MOBILE_DEVICE', 'NETWORK_DEVICE', 'STORAGE_DEVICE', 'VIRTUAL_MACHINE', 'CONTAINER', 'APPLICATION', 'DATABASE', 'SERVICE'];
const ASSET_STATUSES: AssetStatus[] = ['PROCURED', 'IN_SERVICE', 'MAINTENANCE', 'RETIRED', 'LOST', 'STOLEN'];

export function AssetsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<AssetType | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<AssetStatus | 'all'>('all');
  const [openAddDialog, setOpenAddDialog] = useState(false);
  const [openViewDialog, setOpenViewDialog] = useState(false);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);

  const queryClient = useQueryClient();

  // Build filters for API
  const filters: AssetFilters = {
    search: searchTerm || undefined,
    type: filterType !== 'all' ? filterType : undefined,
    status: filterStatus !== 'all' ? filterStatus : undefined,
    page,
    limit,
  };

  // Fetch assets
  const {
    data: assetsData,
    isLoading: assetsLoading,
    error: assetsError,
    refetch: refetchAssets,
  } = useQuery({
    queryKey: ['assets', filters],
    queryFn: () => assetService.getAssets(filters),
  });

  // Fetch asset statistics
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
  } = useQuery({
    queryKey: ['assetStats'],
    queryFn: () => assetService.getAssetStats(),
  });

  // Create asset mutation
  const createAssetMutation = useMutation({
    mutationFn: (data: CreateAssetData) => assetService.createAsset(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      queryClient.invalidateQueries({ queryKey: ['assetStats'] });
      toast.success('Asset created successfully');
      setOpenAddDialog(false);
      setSelectedAsset(null);
    },
    onError: (error: Error) => {
      toast.error(`Failed to create asset: ${error.message}`);
    },
  });

  // Update asset mutation
  const updateAssetMutation = useMutation({
    mutationFn: (data: { id: string; [key: string]: any }) => assetService.updateAsset(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      queryClient.invalidateQueries({ queryKey: ['assetStats'] });
      toast.success('Asset updated successfully');
      setOpenAddDialog(false);
      setSelectedAsset(null);
    },
    onError: (error: Error) => {
      toast.error(`Failed to update asset: ${error.message}`);
    },
  });

  // Delete asset mutation
  const deleteAssetMutation = useMutation({
    mutationFn: (id: string) => assetService.deleteAsset(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      queryClient.invalidateQueries({ queryKey: ['assetStats'] });
      toast.success('Asset deleted successfully');
    },
    onError: (error: Error) => {
      toast.error(`Failed to delete asset: ${error.message}`);
    },
  });

  // Intune sync mutation
  const intuneSyncMutation = useMutation({
    mutationFn: () => intuneService.syncDevices(),
    onSuccess: (result: IntuneSyncResult) => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      queryClient.invalidateQueries({ queryKey: ['assetStats'] });
      toast.success(`Intune sync completed: ${result.total} devices processed (${result.created} created, ${result.updated} updated)`);
    },
    onError: (error: Error) => {
      toast.error(`Failed to sync from Intune: ${error.message}`);
    },
  });

  // Fetch Intune status
  const {
    data: intuneStatus,
    isLoading: intuneStatusLoading,
  } = useQuery({
    queryKey: ['intuneStatus'],
    queryFn: () => intuneService.getStatus(),
  });

  const handleAddAsset = () => {
    setSelectedAsset(null);
    setOpenAddDialog(true);
  };

  const handleViewAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setOpenViewDialog(true);
  };

  const handleEditAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setOpenAddDialog(true);
  };

  const handleDeleteAsset = (asset: Asset) => {
    setSelectedAsset(asset);
    setOpenDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (selectedAsset) {
      deleteAssetMutation.mutate(selectedAsset.id);
      setOpenDeleteDialog(false);
      setSelectedAsset(null);
    }
  };

  const handleCloseDeleteDialog = () => {
    setOpenDeleteDialog(false);
    setSelectedAsset(null);
  };

  const handleCloseAddDialog = () => {
    setOpenAddDialog(false);
    setSelectedAsset(null);
  };

  const handleCloseViewDialog = () => {
    setOpenViewDialog(false);
    setSelectedAsset(null);
  };

  const handleSaveAsset = (formData: CreateAssetData) => {
    if (selectedAsset) {
      updateAssetMutation.mutate({ id: selectedAsset.id, ...formData });
    } else {
      createAssetMutation.mutate(formData);
    }
  };

  const getStatusColor = (status: AssetStatus) => {
    switch (status) {
      case 'IN_SERVICE': return 'success';
      case 'MAINTENANCE': return 'warning';
      case 'RETIRED': return 'error';
      case 'PROCURED': return 'info';
      default: return 'default';
    }
  };

  const getTypeIcon = (type: AssetType) => {
    switch (type) {
      case 'SERVER':
      case 'WORKSTATION':
      case 'LAPTOP':
        return <ComputerIcon />;
      case 'STORAGE_DEVICE':
        return <StorageIcon />;
      case 'NETWORK_DEVICE':
        return <NetworkWifiIcon />;
      case 'MOBILE_DEVICE':
        return <PhoneIcon />;
      default:
        return <ComputerIcon />;
    }
  };

  const isLoading = assetsLoading || statsLoading;
  const hasError = assetsError || statsError;
  const hasData = assetsData && assetsData.data && assetsData.data.length > 0;

  if (hasError) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Assets
        </Typography>
        <Alert severity="error" sx={{ mb: 3 }}>
          Failed to load assets. Please try refreshing the page.
        </Alert>
        <Button variant="contained" onClick={() => refetchAssets()}>
          Retry
        </Button>
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Assets
        </Typography>
        <Box display="flex" gap={2}>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleAddAsset}
          >
            Add Asset
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => intuneSyncMutation.mutate()}
            disabled={intuneSyncMutation.isPending}
            color="primary"
          >
            {intuneSyncMutation.isPending ? 'Syncing...' : 'Sync Intune'}
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <ComputerIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Total Assets
                </Typography>
              </Box>
              <Typography variant="h4" color="primary" fontWeight="bold">
                {statsLoading ? <Skeleton width={60} /> : stats?.total || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statsLoading ? <Skeleton width={120} /> : 'Total assets configured'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <StorageIcon color="success" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Servers
                </Typography>
              </Box>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                {statsLoading ? <Skeleton width={60} /> : stats?.byType.SERVER || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statsLoading ? <Skeleton width={120} /> : 'Server assets'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <NetworkWifiIcon color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Network Devices
                </Typography>
              </Box>
              <Typography variant="h4" color="warning.main" fontWeight="bold">
                {statsLoading ? <Skeleton width={60} /> : stats?.byType.NETWORK_DEVICE || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statsLoading ? <Skeleton width={120} /> : 'Network devices'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <PhoneIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Mobile Devices
                </Typography>
              </Box>
              <Typography variant="h4" color="info.main" fontWeight="bold">
                {statsLoading ? <Skeleton width={60} /> : stats?.byType.MOBILE_DEVICE || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {statsLoading ? <Skeleton width={120} /> : 'Mobile devices'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={1}>
                <RefreshIcon color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Intune Assets
                </Typography>
              </Box>
              <Typography variant="h4" color="secondary.main" fontWeight="bold">
                {intuneStatusLoading ? <Skeleton width={60} /> : intuneStatus?.intuneAssetsCount || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {intuneStatusLoading ? <Skeleton width={120} /> : 'Synced from Intune'}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Asset Discovery */}
      <Box sx={{ mb: 3 }}>
        <AssetDiscovery />
      </Box>

      {/* Search and Filter */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                placeholder="Search assets..."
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
                <InputLabel>Asset Type</InputLabel>
                <Select
                  value={filterType}
                  label="Asset Type"
                  onChange={(e) => setFilterType(e.target.value as AssetType | 'all')}
                >
                  <MenuItem value="all">All Types</MenuItem>
                  {ASSET_TYPES.map((type) => (
                    <MenuItem key={type} value={type}>
                      {type.replace('_', ' ')}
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
                  onChange={(e) => setFilterStatus(e.target.value as AssetStatus | 'all')}
                >
                  <MenuItem value="all">All Status</MenuItem>
                  {ASSET_STATUSES.map((status) => (
                    <MenuItem key={status} value={status}>
                      {status.replace('_', ' ')}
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
                onClick={() => refetchAssets()}
              >
                Refresh
              </Button>
            </Grid>
            <Grid item xs={12} md={2}>
              <Button
                variant="contained"
                fullWidth
                startIcon={<AddIcon />}
                onClick={handleAddAsset}
              >
                Add Asset
              </Button>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Assets Table */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Assets ({assetsData?.pagination.total || 0})
          </Typography>
          
          {isLoading ? (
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
                      <TableCell>Asset</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Location</TableCell>
                      <TableCell>Assigned To</TableCell>
                      <TableCell>Serial Number</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {assetsData?.data.map((asset) => (
                      <TableRow key={asset.id}>
                        <TableCell>
                          <Box display="flex" alignItems="center">
                            {getTypeIcon(asset.type as AssetType)}
                            <Box ml={1}>
                              <Typography variant="body2" fontWeight="medium">
                                {asset.name}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {asset.manufacturer} {asset.model}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={asset.type.replace('_', ' ')}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={asset.status.replace('_', ' ')}
                            size="small"
                            color={getStatusColor(asset.status as AssetStatus) as any}
                          />
                        </TableCell>
                        <TableCell>{asset.location || 'N/A'}</TableCell>
                        <TableCell>
                          {asset.assignedUser ? (
                            `${asset.assignedUser.firstName} ${asset.assignedUser.lastName}`
                          ) : (
                            'Unassigned'
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" fontFamily="monospace">
                            {asset.serialNumber || 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell>
                          <Box display="flex" gap={0.5}>
                            <Tooltip title="View Details">
                              <IconButton 
                                size="small" 
                                onClick={() => handleViewAsset(asset)}
                                disabled={isLoading}
                              >
                                <ViewIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit Asset">
                              <IconButton 
                                size="small" 
                                onClick={() => handleEditAsset(asset)}
                                disabled={isLoading}
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete Asset">
                              <IconButton 
                                size="small" 
                                color="error"
                                onClick={() => handleDeleteAsset(asset)}
                                disabled={isLoading}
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
              {assetsData?.pagination.pages > 1 && (
                <Box display="flex" justifyContent="center" mt={3}>
                  <Pagination
                    count={assetsData.pagination.pages}
                    page={page}
                    onChange={(_, newPage) => setPage(newPage)}
                    color="primary"
                  />
                </Box>
              )}
            </>
          ) : (
            <Alert severity="info">
              No assets found. Add your first asset to start managing your IT infrastructure.
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Add/Edit Asset Dialog */}
      <AssetDialog
        open={openAddDialog}
        onClose={handleCloseAddDialog}
        onSave={handleSaveAsset}
        asset={selectedAsset}
        isLoading={createAssetMutation.isPending || updateAssetMutation.isPending}
      />

      {/* View Asset Dialog */}
      <AssetViewDialog
        open={openViewDialog}
        onClose={handleCloseViewDialog}
        asset={selectedAsset}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={openDeleteDialog} onClose={handleCloseDeleteDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          <Box display="flex" alignItems="center" gap={1}>
            <ErrorIcon color="error" />
            <Typography variant="h6">
              Delete Asset
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete the asset "{selectedAsset?.name}"?
          </Typography>
          <Alert severity="warning" sx={{ mt: 2 }}>
            <Typography variant="body2">
              This action cannot be undone. The asset will be permanently removed from your inventory.
            </Typography>
          </Alert>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDeleteDialog} disabled={deleteAssetMutation.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            variant="contained"
            color="error"
            disabled={deleteAssetMutation.isPending}
          >
            {deleteAssetMutation.isPending ? 'Deleting...' : 'Delete Asset'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

// Asset Dialog Component
interface AssetDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: CreateAssetData) => void;
  asset?: Asset | null;
  isLoading: boolean;
}

function AssetDialog({ open, onClose, onSave, asset, isLoading }: AssetDialogProps) {
  const [formData, setFormData] = useState<CreateAssetData>({
    name: '',
    type: 'SERVER',
    status: 'PROCURED',
    serialNumber: '',
    model: '',
    manufacturer: '',
    location: '',
    macAddress: '',
    tags: [],
  });

  useEffect(() => {
    if (asset) {
      setFormData({
        name: asset.name,
        type: asset.type,
        status: asset.status,
        serialNumber: asset.serialNumber || '',
        model: asset.model || '',
        manufacturer: asset.manufacturer || '',
        location: asset.location || '',
        macAddress: asset.macAddress || '',
        tags: asset.tags,
      });
    } else {
      setFormData({
        name: '',
        type: 'SERVER',
        status: 'PROCURED',
        serialNumber: '',
        model: '',
        manufacturer: '',
        location: '',
        macAddress: '',
        tags: [],
      });
    }
  }, [asset]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };

  const getTypeIcon = (type: AssetType) => {
    switch (type) {
      case 'SERVER':
      case 'WORKSTATION':
      case 'LAPTOP':
        return <ComputerIcon />;
      case 'STORAGE_DEVICE':
        return <StorageIcon />;
      case 'NETWORK_DEVICE':
        return <NetworkWifiIcon />;
      case 'MOBILE_DEVICE':
        return <PhoneIcon />;
      default:
        return <ComputerIcon />;
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      disableEnforceFocus
      disableAutoFocus
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }
      }}
    >
      {/* Header */}
      <DialogTitle sx={{ 
        background: asset ? 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)' : 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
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
            {getTypeIcon(formData.type as AssetType)}
          </Box>
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom={false}>
              {asset ? 'Edit Asset' : 'Add New Asset'}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {asset ? `Updating ${asset.name}` : 'Configure your new asset details'}
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <form onSubmit={handleSubmit}>
        <DialogContent sx={{ p: 0 }}>
          <Box sx={{ p: 3 }}>
            <Grid container spacing={3}>
              {/* Basic Information Card */}
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ 
                      color: 'primary.main',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 3
                    }}>
                      <ComputerIcon fontSize="small" />
                      Basic Information
                    </Typography>
                    
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <TextField
                        fullWidth
                        label="Asset Name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        required
                        variant="outlined"
                        size="small"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1.5,
                          }
                        }}
                      />
                      
                      <FormControl fullWidth size="small">
                        <InputLabel>Asset Type</InputLabel>
                        <Select
                          value={formData.type}
                          label="Asset Type"
                          onChange={(e) => setFormData({ ...formData, type: e.target.value as AssetType })}
                          sx={{
                            borderRadius: 1.5,
                          }}
                        >
                          {ASSET_TYPES.map((type) => (
                            <MenuItem key={type} value={type}>
                              <Box display="flex" alignItems="center" gap={1}>
                                {getTypeIcon(type)}
                                {type.replace('_', ' ')}
                              </Box>
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <FormControl fullWidth size="small">
                        <InputLabel>Status</InputLabel>
                        <Select
                          value={formData.status}
                          label="Status"
                          onChange={(e) => setFormData({ ...formData, status: e.target.value as AssetStatus })}
                          sx={{
                            borderRadius: 1.5,
                          }}
                        >
                          {ASSET_STATUSES.map((status) => (
                            <MenuItem key={status} value={status}>
                              <Chip
                                label={status.replace('_', ' ')}
                                size="small"
                                color={status === 'IN_SERVICE' ? 'success' : 
                                       status === 'MAINTENANCE' ? 'warning' : 
                                       status === 'RETIRED' ? 'error' : 'default'}
                                variant="outlined"
                                sx={{ fontSize: '0.75rem' }}
                              />
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Hardware Information Card */}
              <Grid item xs={12} md={6}>
                <Card variant="outlined" sx={{ height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ 
                      color: 'primary.main',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 3
                    }}>
                      <StorageIcon fontSize="small" />
                      Hardware Information
                    </Typography>
                    
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <TextField
                        fullWidth
                        label="Manufacturer"
                        value={formData.manufacturer}
                        onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                        variant="outlined"
                        size="small"
                        placeholder="e.g., Dell, HP, Cisco"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1.5,
                          }
                        }}
                      />
                      
                      <TextField
                        fullWidth
                        label="Model"
                        value={formData.model}
                        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                        variant="outlined"
                        size="small"
                        placeholder="e.g., PowerEdge R740, ThinkPad X1"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1.5,
                          }
                        }}
                      />

                      <TextField
                        fullWidth
                        label="Serial Number"
                        value={formData.serialNumber}
                        onChange={(e) => setFormData({ ...formData, serialNumber: e.target.value })}
                        variant="outlined"
                        size="small"
                        placeholder="e.g., ABC123456789"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1.5,
                          }
                        }}
                      />

                      <TextField
                        fullWidth
                        label="MAC Address"
                        value={formData.macAddress}
                        onChange={(e) => setFormData({ ...formData, macAddress: e.target.value })}
                        variant="outlined"
                        size="small"
                        placeholder="00:11:22:33:44:55"
                        helperText="Used for duplicate detection during discovery"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1.5,
                          }
                        }}
                      />
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {/* Location & Assignment Card */}
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ 
                      color: 'primary.main',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                      mb: 3
                    }}>
                      <NetworkWifiIcon fontSize="small" />
                      Location & Assignment
                    </Typography>
                    
                    <Grid container spacing={2}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          fullWidth
                          label="Location"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          variant="outlined"
                          size="small"
                          placeholder="e.g., Server Room A, Office 101"
                          sx={{
                            '& .MuiOutlinedInput-root': {
                              borderRadius: 1.5,
                            }
                          }}
                        />
                      </Grid>
                      <Grid item xs={12} md={6}>
                        <Box sx={{ 
                          p: 2, 
                          backgroundColor: 'grey.50', 
                          borderRadius: 1.5,
                          border: '1px dashed',
                          borderColor: 'grey.300'
                        }}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            User Assignment
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            User assignment will be available after asset creation
                          </Typography>
                        </Box>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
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
            disabled={isLoading || !formData.name}
            sx={{ 
              borderRadius: 2,
              px: 3,
              py: 1,
              background: asset ? 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)' : 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
              '&:hover': {
                background: asset ? 'linear-gradient(135deg, #ff8a8e 0%, #febfef 100%)' : 'linear-gradient(135deg, #98dde0 0%, #fec6d3 100%)',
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
              asset ? 'Update Asset' : 'Create Asset'
            )}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}

// Asset View Dialog Component
interface AssetViewDialogProps {
  open: boolean;
  onClose: () => void;
  asset?: Asset | null;
}

function AssetViewDialog({ open, onClose, asset }: AssetViewDialogProps) {
  if (!asset) return null;

  const getStatusColor = (status: AssetStatus) => {
    switch (status) {
      case 'IN_SERVICE': return 'success';
      case 'MAINTENANCE': return 'warning';
      case 'RETIRED': return 'error';
      case 'PROCURED': return 'info';
      default: return 'default';
    }
  };

  const getTypeIcon = (type: AssetType) => {
    switch (type) {
      case 'SERVER':
      case 'WORKSTATION':
      case 'LAPTOP':
        return <ComputerIcon />;
      case 'STORAGE_DEVICE':
        return <StorageIcon />;
      case 'NETWORK_DEVICE':
        return <NetworkWifiIcon />;
      case 'MOBILE_DEVICE':
        return <PhoneIcon />;
      default:
        return <ComputerIcon />;
    }
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      disableEnforceFocus
      disableAutoFocus
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        }
      }}
    >
      {/* Header */}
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
            {getTypeIcon(asset.type as AssetType)}
          </Box>
          <Box>
            <Typography variant="h5" fontWeight="bold" gutterBottom={false}>
              {asset.name}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.9 }}>
              {asset.type.replace('_', ' ')} • {asset.manufacturer} {asset.model}
            </Typography>
          </Box>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 0 }}>
        <Box sx={{ p: 3 }}>
          {/* Status Banner */}
          <Box sx={{ mb: 3 }}>
            <Chip
              label={asset.status.replace('_', ' ')}
              color={getStatusColor(asset.status as AssetStatus) as any}
              size="medium"
              sx={{ 
                fontSize: '0.9rem',
                fontWeight: 600,
                px: 2,
                py: 1
              }}
            />
          </Box>

          <Grid container spacing={4}>
            {/* Basic Information Card */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ 
                    color: 'primary.main',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}>
                    <ComputerIcon fontSize="small" />
                    Basic Information
                  </Typography>
                  
                  <Box sx={{ mt: 2 }}>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        ASSET NAME
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {asset.name}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        ASSET TYPE
                      </Typography>
                      <Box display="flex" alignItems="center" gap={1} sx={{ mt: 0.5 }}>
                        {getTypeIcon(asset.type as AssetType)}
                        <Typography variant="body1">
                          {asset.type.replace('_', ' ')}
                        </Typography>
                      </Box>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        SERIAL NUMBER
                      </Typography>
                      <Typography variant="body1" fontFamily="monospace" sx={{ 
                        backgroundColor: 'grey.50',
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        fontSize: '0.9rem'
                      }}>
                        {asset.serialNumber || 'N/A'}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Hardware Information Card */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ 
                    color: 'primary.main',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}>
                    <StorageIcon fontSize="small" />
                    Hardware Information
                  </Typography>
                  
                  <Box sx={{ mt: 2 }}>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        MANUFACTURER
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {asset.manufacturer || 'N/A'}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        MODEL
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {asset.model || 'N/A'}
                      </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        MAC ADDRESS
                      </Typography>
                      <Typography variant="body1" fontFamily="monospace" sx={{ 
                        backgroundColor: 'grey.50',
                        px: 1,
                        py: 0.5,
                        borderRadius: 1,
                        fontSize: '0.9rem'
                      }}>
                        {asset.macAddress || 'N/A'}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Location & Assignment Card */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ 
                    color: 'primary.main',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}>
                    <NetworkWifiIcon fontSize="small" />
                    Location & Assignment
                  </Typography>
                  
                  <Box sx={{ mt: 2 }}>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        LOCATION
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {asset.location || 'N/A'}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        ASSIGNED TO
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {asset.assignedUser ? (
                          `${asset.assignedUser.firstName} ${asset.assignedUser.lastName}`
                        ) : (
                          <Chip 
                            label="Unassigned" 
                            size="small" 
                            variant="outlined" 
                            color="default"
                          />
                        )}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Timestamps Card */}
            <Grid item xs={12} md={6}>
              <Card variant="outlined" sx={{ height: '100%' }}>
                <CardContent>
                  <Typography variant="h6" gutterBottom sx={{ 
                    color: 'primary.main',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1
                  }}>
                    <RefreshIcon fontSize="small" />
                    Timestamps
                  </Typography>
                  
                  <Box sx={{ mt: 2 }}>
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        CREATED
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {new Date(asset.createdAt).toLocaleString()}
                      </Typography>
                    </Box>
                    
                    <Box sx={{ mb: 2 }}>
                      <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                        LAST UPDATED
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {new Date(asset.updatedAt).toLocaleString()}
                      </Typography>
                    </Box>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* Tags Section */}
            {asset.tags && asset.tags.length > 0 && (
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ 
                      color: 'primary.main',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      <Chip label="T" size="small" sx={{ fontSize: '0.7rem' }} />
                      Tags
                    </Typography>
                    <Box display="flex" gap={1} flexWrap="wrap" sx={{ mt: 2 }}>
                      {asset.tags.map((tag, index) => (
                        <Chip
                          key={`${tag}-${index}`}
                          label={tag}
                          size="medium"
                          variant="outlined"
                          sx={{
                            backgroundColor: 'primary.50',
                            borderColor: 'primary.200',
                            color: 'primary.700',
                            fontWeight: 500
                          }}
                        />
                      ))}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}

            {/* Metadata Section */}
            {asset.metadata && Object.keys(asset.metadata).length > 0 && (
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent>
                    <Typography variant="h6" gutterBottom sx={{ 
                      color: 'primary.main',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1
                    }}>
                      <ErrorIcon fontSize="small" />
                      Additional Information
                    </Typography>
                    <Box
                      component="pre"
                      sx={{
                        backgroundColor: 'grey.50',
                        border: '1px solid',
                        borderColor: 'grey.200',
                        p: 2,
                        borderRadius: 1,
                        fontSize: '0.875rem',
                        overflow: 'auto',
                        maxHeight: 200,
                        fontFamily: 'monospace',
                        mt: 2
                      }}
                    >
                      {JSON.stringify(asset.metadata, null, 2)}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            )}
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
