import React, { useState } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  TextField,
  Switch,
  FormControlLabel,
  Divider,
  Alert,
  Skeleton,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  ListItemSecondaryAction,
} from '@mui/material';
import {
  Settings as SettingsIcon,
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  Storage as StorageIcon,
  NetworkWifi as NetworkIcon,
  Person as PersonIcon,
  Business as OrganizationIcon,
  Email as EmailIcon,
  Lock as LockIcon,
  Backup as BackupIcon,
} from '@mui/icons-material';

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState(0);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [emailNotifications, setEmailNotifications] = useState(true);
  const [autoBackup, setAutoBackup] = useState(false);

  // TODO: Replace with real data from API
  const isLoading = false;
  const hasData = false;

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  if (isLoading) {
    return (
      <Box sx={{ p: 3 }}>
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Settings
        </Typography>
        <Grid container spacing={3}>
          {[...Array(6)].map((_, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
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
        <Typography variant="h4" gutterBottom fontWeight="bold">
          Settings
        </Typography>

        <Alert severity="info" sx={{ mb: 3 }}>
          Configure your system settings and preferences. Settings will be saved automatically.
        </Alert>

        {/* Settings Tabs */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Tabs value={activeTab} onChange={handleTabChange} sx={{ mb: 3 }}>
              <Tab label="General" />
              <Tab label="Security" />
              <Tab label="Notifications" />
              <Tab label="System" />
            </Tabs>

            {/* General Settings */}
            {activeTab === 0 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  General Settings
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Organization Name"
                      defaultValue="Your Organization"
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="System Name"
                      defaultValue="IT Services Platform"
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <TextField
                      fullWidth
                      label="Contact Email"
                      defaultValue="admin@organization.com"
                      margin="normal"
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <FormControl fullWidth margin="normal">
                      <InputLabel>Time Zone</InputLabel>
                      <Select defaultValue="utc" label="Time Zone">
                        <MenuItem value="utc">UTC</MenuItem>
                        <MenuItem value="est">Eastern Time</MenuItem>
                        <MenuItem value="pst">Pacific Time</MenuItem>
                        <MenuItem value="gmt">GMT</MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Security Settings */}
            {activeTab === 1 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Security Settings
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <LockIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary="Two-Factor Authentication"
                          secondary="Require 2FA for all users"
                        />
                        <ListItemSecondaryAction>
                          <Switch edge="end" />
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <SecurityIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary="Session Timeout"
                          secondary="Automatically log out inactive users"
                        />
                        <ListItemSecondaryAction>
                          <Switch edge="end" defaultChecked />
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <BackupIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary="Audit Logging"
                          secondary="Log all system activities"
                        />
                        <ListItemSecondaryAction>
                          <Switch edge="end" defaultChecked />
                        </ListItemSecondaryAction>
                      </ListItem>
                    </List>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* Notification Settings */}
            {activeTab === 2 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  Notification Settings
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <NotificationsIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary="Enable Notifications"
                          secondary="Receive system notifications"
                        />
                        <ListItemSecondaryAction>
                          <Switch
                            edge="end"
                            checked={notificationsEnabled}
                            onChange={(e) => setNotificationsEnabled(e.target.checked)}
                          />
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <EmailIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary="Email Notifications"
                          secondary="Send notifications via email"
                        />
                        <ListItemSecondaryAction>
                          <Switch
                            edge="end"
                            checked={emailNotifications}
                            onChange={(e) => setEmailNotifications(e.target.checked)}
                          />
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <Alert />
                        </ListItemIcon>
                        <ListItemText
                          primary="Critical Alerts"
                          secondary="Immediate notification for critical issues"
                        />
                        <ListItemSecondaryAction>
                          <Switch edge="end" defaultChecked />
                        </ListItemSecondaryAction>
                      </ListItem>
                    </List>
                  </Grid>
                </Grid>
              </Box>
            )}

            {/* System Settings */}
            {activeTab === 3 && (
              <Box>
                <Typography variant="h6" gutterBottom>
                  System Settings
                </Typography>
                <Grid container spacing={3}>
                  <Grid item xs={12}>
                    <List>
                      <ListItem>
                        <ListItemIcon>
                          <StorageIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary="Auto Backup"
                          secondary="Automatically backup system data"
                        />
                        <ListItemSecondaryAction>
                          <Switch
                            edge="end"
                            checked={autoBackup}
                            onChange={(e) => setAutoBackup(e.target.checked)}
                          />
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <NetworkIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary="Network Monitoring"
                          secondary="Monitor network connectivity"
                        />
                        <ListItemSecondaryAction>
                          <Switch edge="end" defaultChecked />
                        </ListItemSecondaryAction>
                      </ListItem>
                      <Divider />
                      <ListItem>
                        <ListItemIcon>
                          <BackupIcon />
                        </ListItemIcon>
                        <ListItemText
                          primary="Data Retention"
                          secondary="Keep audit logs for 90 days"
                        />
                        <ListItemSecondaryAction>
                          <Switch edge="end" defaultChecked />
                        </ListItemSecondaryAction>
                      </ListItem>
                    </List>
                  </Grid>
                </Grid>
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Save Button */}
        <Box display="flex" justifyContent="flex-end">
          <Button variant="contained" color="primary">
            Save Settings
          </Button>
        </Box>
      </Box>
    );
  }

  // This section will be used when real data is available
  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom fontWeight="bold">
        Settings
      </Typography>
      
      <Alert severity="info">
        Settings page is ready for real data integration. Connect to backend APIs to manage your system configuration.
      </Alert>
    </Box>
  );
}
