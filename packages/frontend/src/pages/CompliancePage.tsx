import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  Alert,
  Grid,
} from '@mui/material';
import {
  Policy as PolicyIcon,
  ArrowForward as ArrowForwardIcon,
  Security as SecurityIcon,
  Assignment as AssignmentIcon,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

export function CompliancePage() {
  const navigate = useNavigate();

  const handleGoToPolicies = () => {
    navigate('/policies');
  };

  return (
    <Box sx={{ p: 3 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Compliance & Policy Management
        </Typography>
        <Button
          variant="contained"
          startIcon={<PolicyIcon />}
          onClick={handleGoToPolicies}
        >
          Go to Policies
        </Button>
      </Box>

      <Alert severity="info" sx={{ mb: 4 }}>
        <Typography variant="body1" gutterBottom>
          <strong>Update:</strong> Compliance violations have been rebranded to Policy Violations and are now managed in the Policies section.
        </Typography>
        <Typography variant="body2">
          You can now track policy violations, manage compliance requirements, and monitor adherence to organizational policies all in one place.
        </Typography>
      </Alert>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <PolicyIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Policy Management
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Create, manage, and publish organizational policies. Track policy acknowledgments and maintain version control.
              </Typography>
              <Button
                variant="outlined"
                startIcon={<ArrowForwardIcon />}
                onClick={handleGoToPolicies}
                fullWidth
              >
                Manage Policies
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <SecurityIcon color="error" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  Policy Violations
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Track and manage policy violations across your IT assets. Record violations, assign severity levels, and track remediation efforts.
              </Typography>
              <Button
                variant="outlined"
                color="error"
                startIcon={<ArrowForwardIcon />}
                onClick={handleGoToPolicies}
                fullWidth
              >
                View Violations
              </Button>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <AssignmentIcon color="info" sx={{ mr: 1 }} />
                <Typography variant="h6">
                  What's New in Policy Management
                </Typography>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    📄 Document Management
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Upload documents or copy/paste content directly into policy creation. Support for Markdown formatting.
                  </Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    �� Violation Tracking
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Record policy violations with detailed descriptions, severity levels, and remediation steps.
                  </Typography>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    ✅ Acknowledgment System
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Track user acknowledgments of published policies with timestamps and audit trails.
                  </Typography>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}
