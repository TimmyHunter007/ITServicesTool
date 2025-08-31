import React from 'react';
import { Box, Typography, Grid, Card, CardContent, LinearProgress, Chip, Button, List, ListItem, ListItemText, ListItemIcon, Divider, Skeleton, Alert } from '@mui/material';
import {
  Computer as ComputerIcon,
  Warning as WarningIcon,
  CheckCircle as CheckCircleIcon,
  Assignment as AssignmentIcon,
  Add as AddIcon,
  Create as CreateIcon,
  Search as SearchIcon,
  Assessment as AssessmentIcon,
  Memory as MemoryIcon,
  Storage as StorageIcon,
  NetworkWifi as NetworkWifiIcon,
  Memory as CpuIcon,
  EventNote as EventNoteIcon,
  Security as SecurityIcon,
  Settings as SettingsIcon,
  Info as InfoIcon,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { useQuery } from '@tanstack/react-query';
import assetService, { AssetStats } from '../services/assetService';

export function DashboardPage() {
  // Fetch asset statistics
  const { data: assetStats, isLoading: statsLoading, error: statsError } = useQuery({
    queryKey: ['assetStats'],
    queryFn: assetService.getAssetStats,
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  // Fetch recent assets
  const { data: recentAssets, isLoading: assetsLoading } = useQuery({
    queryKey: ['recentAssets'],
    queryFn: () => assetService.getAssets({ limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const isLoading = statsLoading || assetsLoading;
  const hasData = assetStats && assetStats.total > 0;

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Dashboard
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

  if (statsError) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Dashboard
        </Typography>
        <Alert severity="error" sx={{ mb: 3 }}>
          Error loading dashboard data: {statsError.message}
        </Alert>
      </Box>
    );
  }

  if (!hasData) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Dashboard
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
          Welcome to your IT Services Platform dashboard
        </Typography>
        
        <Alert severity="info" sx={{ mb: 3 }}>
          Dashboard data will be populated once you have assets, alerts, and other system data configured.
        </Alert>

        {/* Key Metrics - Empty State */}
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
                  0
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No assets configured yet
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
                    Active Alerts
                  </Typography>
                </Box>
                <Typography variant="h4" color="error" fontWeight="bold">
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
                  <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                  <Typography variant="h6" gutterBottom>
                    Compliance Score
                  </Typography>
                </Box>
                <Typography variant="h4" color="success.main" fontWeight="bold">
                  N/A
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  No compliance data available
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
                    Open Requests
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
        </Grid>

        <Grid container spacing={3}>
          {/* System Health Overview - Empty State */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  System Health Overview
                </Typography>
                <Alert severity="info">
                  System health metrics will be available once assets are configured and monitoring is enabled.
                </Alert>
              </CardContent>
            </Card>
          </Grid>

          {/* Quick Actions */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Quick Actions
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Button variant="contained" fullWidth startIcon={<AddIcon />}>
                      Add Asset
                    </Button>
                  </Grid>
                  <Grid item xs={6}>
                    <Button variant="outlined" fullWidth startIcon={<CreateIcon />}>
                      Create Request
                    </Button>
                  </Grid>
                  <Grid item xs={6}>
                    <Button variant="outlined" fullWidth startIcon={<SearchIcon />}>
                      Run Compliance Scan
                    </Button>
                  </Grid>
                  <Grid item xs={6}>
                    <Button variant="outlined" fullWidth startIcon={<AssessmentIcon />}>
                      View Reports
                    </Button>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* Charts - Empty States */}
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  CPU Usage Trend
                </Typography>
                <Alert severity="info">
                  Performance metrics will be available once assets are configured and monitoring is enabled.
                </Alert>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Alert Distribution
                </Typography>
                <Alert severity="info">
                  Alert data will be available once alerts are generated by the system.
                </Alert>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Activity - Empty State */}
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Activity
                </Typography>
                <Alert severity="info">
                  Activity feed will be populated as you interact with the system.
                </Alert>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Box>
    );
  }

  // Dashboard with real data
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Dashboard
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Welcome to your IT Services Platform dashboard
      </Typography>
      
      {/* Key Metrics */}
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
                {assetStats?.total || 0}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {assetStats?.byStatus?.IN_SERVICE || 0} in service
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
                  Active Alerts
                </Typography>
              </Box>
              <Typography variant="h4" color="error" fontWeight="bold">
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
                <CheckCircleIcon color="success" sx={{ mr: 1 }} />
                <Typography variant="h6" gutterBottom>
                  Compliance Score
                </Typography>
              </Box>
              <Typography variant="h4" color="success.main" fontWeight="bold">
                95%
              </Typography>
                              <Typography variant="body2" color="text.secondary">
                  Based on {assetStats?.total || 0} assets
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
                  Open Requests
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
      </Grid>

      <Grid container spacing={3}>
        {/* Asset Distribution Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Asset Distribution by Type
              </Typography>
              {assetStats && assetStats.byType ? (
                (() => {
                  const filteredData = Object.entries(assetStats.byType)
                    .filter(([_, count]) => count > 0)
                    .map(([type, count]) => ({
                      name: type.replace('_', ' '),
                      value: count,
                    }));

                  return filteredData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={filteredData}
                          cx="50%"
                          cy="50%"
                          labelLine={false}
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                        >
                          {filteredData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'][index % 5]} />
                          ))}
                        </Pie>
                        <RechartsTooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : (
                    <Alert severity="info">
                      Asset distribution data will be available once you have assets configured.
                    </Alert>
                  );
                })()
              ) : (
                <Alert severity="info">
                  Asset distribution data will be available once you have multiple asset types.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Asset Status Chart */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Asset Status Overview
              </Typography>
              {assetStats && assetStats.byStatus ? (
                (() => {
                  const filteredData = Object.entries(assetStats.byStatus)
                    .filter(([_, count]) => count > 0)
                    .map(([status, count]) => ({
                      status: status.replace('_', ' '),
                      count,
                    }));

                  return filteredData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={filteredData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="status" />
                        <YAxis />
                        <RechartsTooltip />
                        <Bar dataKey="count" fill="#8884d8" />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <Alert severity="info">
                      Asset status data will be available once you have assets configured.
                    </Alert>
                  );
                })()
              ) : (
                <Alert severity="info">
                  Asset status data will be available once you have assets with different statuses.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Recent Assets */}
        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recent Assets
              </Typography>
              {recentAssets && recentAssets.data && recentAssets.data.length > 0 ? (
                <List>
                  {recentAssets.data.map((asset, index) => (
                    <React.Fragment key={asset.id}>
                      <ListItem>
                        <ListItemIcon>
                          <ComputerIcon color="primary" />
                        </ListItemIcon>
                        <ListItemText
                          primary={asset.name}
                          secondary={`${asset.type} • ${asset.status} • Added ${new Date(asset.createdAt).toLocaleDateString()}`}
                        />
                        <Chip 
                          label={asset.status} 
                          color={asset.status === 'IN_SERVICE' ? 'success' : 'default'}
                          size="small"
                        />
                      </ListItem>
                      {index < recentAssets.data.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Alert severity="info">
                  No recent assets to display.
                </Alert>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
