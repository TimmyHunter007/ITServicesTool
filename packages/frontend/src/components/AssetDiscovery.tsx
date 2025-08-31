import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Typography,
  Button,
  Alert,
  CircularProgress,
  Box,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  Checkbox,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import {
  Search as SearchIcon,
  Computer as ComputerIcon,
  Router as RouterIcon,
  Storage as StorageIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Refresh as RefreshIcon,
  Add as AddIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';

interface DiscoveryStatus {
  organizationId: string;
  organizationName: string;
  canDiscover: boolean;
  lastDiscovery: string | null;
  pendingResults: number;
}

interface DiscoveryResults {
  pendingAssets: Array<{
    id?: string;
    name: string;
    type: string;
    status: string;
    location?: string;
    tags: string[];
    createdAt?: string;
    ipAddress?: string;
    macAddress?: string;
    osInfo?: string;
    metadata?: Record<string, any>;
  }>;
  recentAssets: Array<{
    id: string;
    name: string;
    type: string;
    status: string;
    location?: string;
    tags: string[];
    createdAt: string;
  }>;
  stats: Record<string, number>;
  totalDiscovered: number;
  totalAdded: number;
  duplicatesRemoved?: number;
}

const API_BASE_URL = 'http://localhost:4000/api';

// Helper function to make API calls
async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('accessToken');
  
  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || `HTTP error! status: ${response.status}`);
  }

  return data;
}

export function AssetDiscovery() {
  const [isDiscovering, setIsDiscovering] = useState(false);
  const [selectedAssets, setSelectedAssets] = useState<number[]>([]);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const queryClient = useQueryClient();

  // Get discovery status
  const { data: status, isLoading: statusLoading } = useQuery<{ success: boolean; data: DiscoveryStatus }>({
    queryKey: ['discovery-status'],
    queryFn: () => apiCall('/discovery/status'),
  });

  // Get discovery results
  const { data: results, isLoading: resultsLoading, refetch: refetchResults } = useQuery<{ success: boolean; data: DiscoveryResults }>({
    queryKey: ['discovery-results'],
    queryFn: () => apiCall('/discovery/results'),
    enabled: false, // Only fetch when explicitly requested
  });

  // Start discovery mutation
  const startDiscoveryMutation = useMutation({
    mutationFn: () => apiCall('/discovery/start', { method: 'POST' }),
    onSuccess: () => {
      setIsDiscovering(true);
      toast.success('Asset discovery started! This may take a few minutes.');
      
      // Poll for results every 10 seconds for 2 minutes
      let attempts = 0;
      const maxAttempts = 12;
      const pollInterval = setInterval(() => {
        attempts++;
        refetchResults();
        
        if (attempts >= maxAttempts) {
          clearInterval(pollInterval);
          setIsDiscovering(false);
          toast.success('Discovery completed! Review the results below.');
        }
      }, 10000);
    },
    onError: (error) => {
      toast.error(`Discovery failed: ${error.message}`);
      setIsDiscovering(false);
    },
  });

  // Add assets mutation
  const addAssetsMutation = useMutation({
    mutationFn: (assetIds: number[]) => apiCall('/discovery/add-assets', {
      method: 'POST',
      body: JSON.stringify({ assetIds }),
    }),
    onSuccess: (data) => {
      toast.success(`Successfully added ${data.data.addedCount} assets to inventory`);
      setSelectedAssets([]);
      setShowAddDialog(false);
      refetchResults();
      // Invalidate assets query to refresh the main assets list
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      queryClient.invalidateQueries({ queryKey: ['assetStats'] });
    },
    onError: (error) => {
      toast.error(`Failed to add assets: ${error.message}`);
    },
  });

  // Clear results mutation
  const clearResultsMutation = useMutation({
    mutationFn: () => apiCall('/discovery/clear-results', { method: 'DELETE' }),
    onSuccess: () => {
      toast.success('Discovery results cleared');
      setSelectedAssets([]);
      refetchResults();
    },
    onError: (error) => {
      toast.error(`Failed to clear results: ${error.message}`);
    },
  });

  const handleStartDiscovery = () => {
    startDiscoveryMutation.mutate();
  };

  const handleRefreshResults = () => {
    refetchResults();
  };

  const handleAssetSelection = (index: number, checked: boolean) => {
    if (checked) {
      setSelectedAssets([...selectedAssets, index]);
    } else {
      setSelectedAssets(selectedAssets.filter(id => id !== index));
    }
  };

  const handleSelectAll = () => {
    if (results?.data.pendingAssets) {
      setSelectedAssets(results.data.pendingAssets.map((_, index) => index));
    }
  };

  const handleDeselectAll = () => {
    setSelectedAssets([]);
  };

  const handleAddSelected = () => {
    if (selectedAssets.length > 0) {
      addAssetsMutation.mutate(selectedAssets);
    }
  };

  const handleClearResults = () => {
    if (window.confirm('Are you sure you want to clear all discovery results? This action cannot be undone.')) {
      clearResultsMutation.mutate();
    }
  };

  const getAssetIcon = (type: string) => {
    switch (type) {
      case 'WORKSTATION':
      case 'LAPTOP':
      case 'SERVER':
        return <ComputerIcon />;
      case 'NETWORK_DEVICE':
        return <RouterIcon />;
      case 'STORAGE_DEVICE':
        return <StorageIcon />;
      default:
        return <ComputerIcon />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'IN_SERVICE':
        return 'success';
      case 'MAINTENANCE':
        return 'warning';
      case 'RETIRED':
        return 'error';
      default:
        return 'default';
    }
  };

  if (statusLoading) {
    return (
      <Card>
        <CardContent>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight={200}>
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (!status?.data.canDiscover) {
    return (
      <Card>
        <CardContent>
          <Alert severity="warning">
            <Typography variant="h6" gutterBottom>
              Access Denied
            </Typography>
            <Typography>
              You don't have permission to perform asset discovery. Only administrators can discover assets.
            </Typography>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  return (
    <Box>
      {/* Discovery Controls */}
      <Card sx={{ mb: 3 }}>
        <CardHeader
          title="Asset Discovery"
          subheader={`Organization: ${status?.data.organizationName}`}
          action={
            <Box display="flex" gap={1}>
              {status?.data.pendingResults > 0 && (
                <Button
                  variant="outlined"
                  startIcon={<ClearIcon />}
                  onClick={handleClearResults}
                  disabled={clearResultsMutation.isPending}
                >
                  Clear Results
                </Button>
              )}
              <Button
                variant="contained"
                startIcon={<SearchIcon />}
                onClick={handleStartDiscovery}
                disabled={isDiscovering || startDiscoveryMutation.isPending}
              >
                {isDiscovering ? 'Discovering...' : 'Start Discovery'}
              </Button>
            </Box>
          }
        />
        <CardContent>
                     <Typography variant="body2" color="text.secondary" gutterBottom>
             Asset discovery will scan your local network and find devices. Devices already in your inventory (based on MAC address) will be automatically filtered out. Review the results and manually select which assets to add to your inventory.
           </Typography>
          
          {status?.data.pendingResults > 0 && (
            <Alert severity="info" sx={{ mt: 2 }}>
              <Typography>
                You have {status.data.pendingResults} discovered assets pending review.
              </Typography>
            </Alert>
          )}
          
          {isDiscovering && (
            <Alert severity="info" sx={{ mt: 2 }}>
              <Box display="flex" alignItems="center" gap={1}>
                <CircularProgress size={16} />
                <Typography>
                  Discovery in progress... This may take a few minutes. The page will automatically update when complete.
                </Typography>
              </Box>
            </Alert>
          )}

          {startDiscoveryMutation.isError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              <Typography>
                Discovery failed: {startDiscoveryMutation.error?.message}
              </Typography>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Discovery Results */}
      <Card>
        <CardHeader
          title="Discovery Results"
          subheader="Review discovered assets and select which ones to add to your inventory"
          action={
            <Box display="flex" gap={1}>
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={handleRefreshResults}
                disabled={resultsLoading}
              >
                Refresh
              </Button>
              {results?.data.pendingAssets && results.data.pendingAssets.length > 0 && (
                <Button
                  variant="contained"
                  startIcon={<AddIcon />}
                  onClick={() => setShowAddDialog(true)}
                  disabled={selectedAssets.length === 0 || addAssetsMutation.isPending}
                >
                  Add Selected ({selectedAssets.length})
                </Button>
              )}
            </Box>
          }
        />
        <CardContent>
          {resultsLoading ? (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight={100}>
              <CircularProgress />
            </Box>
          ) : results?.data ? (
            <Box>
                             {/* Statistics */}
               <Box display="flex" gap={1} mb={3} flexWrap="wrap">
                 <Chip
                   label={`Pending: ${results.data.totalDiscovered}`}
                   color="warning"
                   variant="outlined"
                 />
                 <Chip
                   label={`Recently Added: ${results.data.totalAdded}`}
                   color="success"
                   variant="outlined"
                 />
                 {results.data.duplicatesRemoved && results.data.duplicatesRemoved > 0 && (
                   <Chip
                     label={`Duplicates Filtered: ${results.data.duplicatesRemoved}`}
                     color="info"
                     variant="outlined"
                   />
                 )}
                 {Object.entries(results.data.stats).map(([type, count]) => (
                   <Chip
                     key={type}
                     label={`${type}: ${count}`}
                     variant="outlined"
                     size="small"
                   />
                 ))}
               </Box>

              {/* Selection Controls */}
              {results.data.pendingAssets.length > 0 && (
                <Box display="flex" gap={1} mb={2}>
                  <Button size="small" onClick={handleSelectAll}>
                    Select All
                  </Button>
                  <Button size="small" onClick={handleDeselectAll}>
                    Deselect All
                  </Button>
                </Box>
              )}

              {/* Pending Assets List */}
              {results.data.pendingAssets.length > 0 ? (
                <List>
                  {results.data.pendingAssets.map((asset, index) => (
                    <React.Fragment key={index}>
                      <ListItem>
                        <Checkbox
                          checked={selectedAssets.includes(index)}
                          onChange={(e) => handleAssetSelection(index, e.target.checked)}
                        />
                        <ListItemIcon>
                          {getAssetIcon(asset.type)}
                        </ListItemIcon>
                                                 <ListItemText
                           primary={asset.name}
                           secondary={
                             <Typography variant="body2" component="span">
                               Type: {asset.type} • Status: {asset.status}
                               {asset.location && ` • Location: ${asset.location}`}
                               {asset.ipAddress && ` • IP: ${asset.ipAddress}`}
                               {asset.macAddress && ` • MAC: ${asset.macAddress}`}
                             </Typography>
                           }
                         />
                        <Box sx={{ mt: 1 }}>
                          {asset.tags.map((tag, tagIndex) => (
                            <Chip
                              key={`${asset.name}-${tag}-${tagIndex}`}
                              label={tag}
                              size="small"
                              sx={{ mr: 0.5, mb: 0.5 }}
                            />
                          ))}
                        </Box>
                        <Chip
                          label={asset.status}
                          color={getStatusColor(asset.status) as any}
                          size="small"
                        />
                      </ListItem>
                      {index < results.data.pendingAssets.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Alert severity="info">
                  <Typography>
                    No pending discovery results found. Start a discovery to find assets on your network.
                  </Typography>
                </Alert>
              )}

              {/* Recently Added Assets */}
              {results.data.recentAssets.length > 0 && (
                <Box mt={4}>
                  <Typography variant="h6" gutterBottom>
                    Recently Added Assets
                  </Typography>
                  <List>
                    {results.data.recentAssets.map((asset, index) => (
                      <React.Fragment key={asset.id}>
                        <ListItem>
                          <ListItemIcon>
                            {getAssetIcon(asset.type)}
                          </ListItemIcon>
                                                     <ListItemText
                             primary={asset.name}
                             secondary={
                               <Typography variant="body2" component="span">
                                 Type: {asset.type} • Status: {asset.status}
                                 {asset.location && ` • Location: ${asset.location}`}
                               </Typography>
                             }
                           />
                           <Box mt={1}>
                             {asset.tags.map((tag, tagIndex) => (
                               <Chip
                                 key={`${asset.id}-${tag}-${tagIndex}`}
                                 label={tag}
                                 size="small"
                                 sx={{ mr: 0.5, mb: 0.5 }}
                               />
                             ))}
                           </Box>
                          <Chip
                            label={asset.status}
                            color={getStatusColor(asset.status) as any}
                            size="small"
                          />
                        </ListItem>
                        {index < results.data.recentAssets.length - 1 && <Divider />}
                      </React.Fragment>
                    ))}
                  </List>
                </Box>
              )}
            </Box>
          ) : (
            <Alert severity="info">
              <Typography>
                No discovery results available. Start a discovery to see results here.
              </Typography>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Add Assets Confirmation Dialog */}
      <Dialog open={showAddDialog} onClose={() => setShowAddDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Add Selected Assets</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to add {selectedAssets.length} selected assets to your inventory?
          </Typography>
          {results?.data.pendingAssets && (
            <Box mt={2}>
              <Typography variant="subtitle2" gutterBottom>
                Selected assets:
              </Typography>
              <List dense>
                {selectedAssets.map((index) => {
                  const asset = results.data.pendingAssets[index];
                  return (
                    <ListItem key={index}>
                      <ListItemIcon>
                        {getAssetIcon(asset.type)}
                      </ListItemIcon>
                      <ListItemText
                        primary={asset.name}
                        secondary={`${asset.type} - ${asset.status}`}
                      />
                    </ListItem>
                  );
                })}
              </List>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowAddDialog(false)} disabled={addAssetsMutation.isPending}>
            Cancel
          </Button>
          <Button
            onClick={handleAddSelected}
            variant="contained"
            disabled={addAssetsMutation.isPending}
          >
            {addAssetsMutation.isPending ? 'Adding...' : 'Add Assets'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default AssetDiscovery;
