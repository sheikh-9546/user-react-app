import React, { useEffect } from 'react';
import {
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  CardActions,
  Button,
  CircularProgress,
  Alert,
  Chip,
} from '@mui/material';
import {
  People,
  Person,
  TrendingUp,
  Assignment,
  AdminPanelSettings,
  PersonOff,
  Security,
  Refresh,
} from '@mui/icons-material';
import { useStats } from '../../hooks/useStats';
import { useAuth } from '../../contexts/AuthContext';

const StatCard = ({ title, value, icon, color, description }) => (
  <Card sx={{ height: '100%' }}>
    <CardContent>
      <Box display="flex" alignItems="center" justifyContent="space-between">
        <Box>
          <Typography color="textSecondary" gutterBottom variant="h6">
            {title}
          </Typography>
          <Typography variant="h4" component="h2">
            {value}
          </Typography>
          <Typography color="textSecondary">
            {description}
          </Typography>
        </Box>
        <Box
          sx={{
            backgroundColor: color,
            borderRadius: '50%',
            p: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {icon}
        </Box>
      </Box>
    </CardContent>
    <CardActions>
      <Button size="small">View Details</Button>
    </CardActions>
  </Card>
);

export default function Dashboard() {
  const { user } = useAuth();
  const { 
    userStats, 
    dashboardStats, 
    loading, 
    error, 
    loadAllStats, 
    getUserStatsSummary,
    getDashboardStatsSummary,
    clearError 
  } = useStats();

  // Load statistics on component mount
  useEffect(() => {
    loadAllStats();
  }, [loadAllStats]);

  const handleRefresh = () => {
    loadAllStats();
  };

  const userStatsSummary = getUserStatsSummary();
  const dashboardStatsSummary = getDashboardStatsSummary();

  const stats = [
    {
      title: 'Total Users',
      value: userStatsSummary.total.toLocaleString(),
      icon: <People sx={{ color: 'white' }} />,
      color: '#1976d2',
      description: `${userStatsSummary.activePercentage}% active users`,
    },
    {
      title: 'Active Users',
      value: userStatsSummary.active.toLocaleString(),
      icon: <Person sx={{ color: 'white' }} />,
      color: '#2e7d32',
      description: `${userStatsSummary.inactivePercentage}% inactive`,
    },
    {
      title: 'Administrators',
      value: userStatsSummary.admins.toLocaleString(),
      icon: <AdminPanelSettings sx={{ color: 'white' }} />,
      color: '#9c27b0',
      description: 'System administrators',
    },
    {
      title: 'Inactive Users',
      value: userStatsSummary.inactive.toLocaleString(),
      icon: <PersonOff sx={{ color: 'white' }} />,
      color: '#ed6c02',
      description: 'Currently inactive',
    },
  ];

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" gutterBottom>
            Dashboard
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Welcome back, {user?.firstName || 'Admin'}! Here's an overview of your system.
          </Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Refresh />}
          onClick={handleRefresh}
          disabled={loading}
        >
          Refresh
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={clearError}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box display="flex" justifyContent="center" py={4}>
          <CircularProgress />
        </Box>
      ) : (
        <Grid container spacing={3}>
          {stats.map((stat, index) => (
            <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
              <StatCard {...stat} />
            </Grid>
          ))}
        </Grid>
      )}

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activity
            </Typography>
            <Typography variant="body2" color="text.secondary">
              No recent activity to display.
            </Typography>
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Button variant="outlined" fullWidth href="/users">
                Manage Users
              </Button>
              <Button variant="outlined" fullWidth href="/profile">
                View Profile
              </Button>
              <Button variant="outlined" fullWidth onClick={handleRefresh}>
                Refresh Statistics
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}
