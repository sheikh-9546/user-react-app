import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  IconButton,
  Button,
  TextField,
  Grid,
  Pagination,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  InputAdornment,
  Tooltip,
  Avatar,
  Menu,
  MenuItem,
  ListItemIcon,
  ListItemText,
} from '@mui/material';
import {
  Edit as EditIcon,
  Delete as DeleteIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Refresh as RefreshIcon,
  Settings,
  MoreVert,
  Person,
  Email,
  Phone,
  CalendarToday,
  FilterList,
  Download,
  Upload,
} from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { useUserManagement } from '../../hooks/useUserManagement';
import UserStatusDialog from '../../components/UserStatusDialog/UserStatusDialog';
import { UserFormDialog } from '../../components/UserForm';
import { UserModel, USER_STATUS } from '../../models/UserModel';

const Users = () => {
  const { user, isAuthenticated } = useAuth();
  const {
    users,
    loading,
    error,
    pagination,
    loadUsers,
    createUser,
    updateUser,
    updateUserStatus,
    deleteUser,
    clearError,
    exportUsers
  } = useUserManagement();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [sortColumn, setSortColumn] = useState('createdAt');
  const [sortDirection, setSortDirection] = useState('asc');
  const [selectedUser, setSelectedUser] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [userToUpdateStatus, setUserToUpdateStatus] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedUsers, setSelectedUsers] = useState([]);
  const [userFormDialogOpen, setUserFormDialogOpen] = useState(false);
  const [userFormMode, setUserFormMode] = useState('create');
  const [userToEdit, setUserToEdit] = useState(null);

  // Load users on component mount
  useEffect(() => {
    if (isAuthenticated) {
      loadUsers({
        page: 1,
        search: searchTerm,
        sortColumn,
        sortDirection,
        pageSize: 10
      });
    }
  }, [isAuthenticated]);

  // Load users when search term changes (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (isAuthenticated) {
        loadUsers({
          page: 1,
          search: searchTerm,
          sortColumn,
          sortDirection,
          pageSize: 10
        });
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [searchTerm, sortColumn, sortDirection]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
  };

  const handleSort = (column) => {
    const newDirection = sortColumn === column && sortDirection === 'asc' ? 'desc' : 'asc';
    setSortColumn(column);
    setSortDirection(newDirection);
  };

  const handlePageChange = (event, page) => {
    loadUsers({
      page,
      search: searchTerm,
      sortColumn,
      sortDirection,
      pageSize: 10
    });
  };

  const handleRefresh = () => {
    loadUsers({
      page: pagination.currentPage,
      search: searchTerm,
      sortColumn,
      sortDirection,
      pageSize: 10
    });
  };


  // Handle edit user - now using new form
  const handleEditClick = (user) => {
    handleNewFormEdit(user);
  };

  // Handle status update
  const handleStatusClick = (user) => {
    setUserToUpdateStatus(user);
    setStatusDialogOpen(true);
  };

  const handleStatusSuccess = (updatedUser) => {
    setStatusDialogOpen(false);
    setUserToUpdateStatus(null);
    // Users list will be updated automatically by the hook
  };

  // Handle delete user
  const handleDeleteClick = (user) => {
    setUserToDelete(user);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (userToDelete) {
      const result = await deleteUser(userToDelete.userId);
      if (result.success) {
        setDeleteDialogOpen(false);
        setUserToDelete(null);
      }
    }
  };

  // Handle menu actions
  const handleMenuClick = (event, user) => {
    setAnchorEl(event.currentTarget);
    setSelectedUser(user);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUser(null);
  };

  const handleExport = () => {
    const csvData = exportUsers('csv');
    const blob = new Blob([csvData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `users_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // New form handlers
  const handleNewFormCreate = () => {
    setUserFormMode('create');
    setUserToEdit(null);
    setUserFormDialogOpen(true);
  };

  const handleNewFormEdit = (user) => {
    setUserFormMode('edit');
    setUserToEdit(user);
    setUserFormDialogOpen(true);
  };

  const handleFormSuccess = (userData) => {
    setUserFormDialogOpen(false);
    setUserToEdit(null);
    // Refresh users list
    loadUsers({
      page: pagination.currentPage,
      search: searchTerm,
      sortColumn,
      sortDirection,
      pageSize: 10
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case USER_STATUS.ACTIVE:
        return 'success';
      case USER_STATUS.INACTIVE:
        return 'warning';
      case USER_STATUS.SUSPENDED:
        return 'error';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };


  if (!isAuthenticated) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
        <Alert severity="warning">
          Please log in to access the users management page.
        </Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            Users Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage user accounts, roles, and permissions
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExport}
            disabled={loading}
          >
            Export
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={handleNewFormCreate}
          >
            Add User
          </Button>
        </Box>
      </Box>


      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <TextField
              fullWidth
              placeholder="Search users by name, email, or phone..."
              value={searchTerm}
              onChange={handleSearchChange}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
            <Button
              variant="outlined"
              startIcon={<RefreshIcon />}
              onClick={handleRefresh}
              disabled={loading}
            >
              Refresh
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardContent>
          {error && (
            <Alert severity="error" sx={{ mb: 2 }} onClose={clearError}>
              {error}
            </Alert>
          )}

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress />
            </Box>
          ) : users.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No users found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {searchTerm ? 'Try adjusting your search criteria' : 'Get started by creating a new user'}
              </Typography>
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell> Name</TableCell>
                      <TableCell>Email</TableCell>
                      <TableCell>Phone</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Role</TableCell>
                      <TableCell>Created</TableCell>
                      <TableCell align="center">Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.userId} hover>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Avatar sx={{ bgcolor: 'primary.main' }}>
                              {user.initials}
                            </Avatar>
                            <Box>
                              <Typography variant="subtitle2">
                                {user.fullName}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                ID: {user.userId}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                              <Email fontSize="small" color="action" />
                              <Typography variant="body2">{user.email}</Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Phone fontSize="small" color="action" />
                              <Typography variant="body2">{user.fullPhoneNumber}</Typography>
                            </Box>
                          </Box>
                        </TableCell>

                        <TableCell>
                          <Chip
                            label={user.status}
                            color={getStatusColor(user.status)}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={user.role?.name || 'User'}
                            color={user.isAdmin ? 'primary' : 'default'}
                            size="small"
                          />
                        </TableCell>
                        <TableCell>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CalendarToday fontSize="small" color="action" />
                            <Typography variant="body2">
                              {formatDate(user.createdAt)}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 0.5 }}>
                            <Tooltip title="Edit User">
                              <IconButton
                                size="small"
                                onClick={() => handleNewFormEdit(user)}
                                color="primary"
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Update Status">
                              <IconButton
                                size="small"
                                onClick={() => handleStatusClick(user)}
                                color="secondary"
                              >
                                <Settings />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="More Actions">
                              <IconButton
                                size="small"
                                onClick={(e) => handleMenuClick(e, user)}
                              >
                                <MoreVert />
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
              {pagination.totalPages > 1 && (
                <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                  <Pagination
                    count={pagination.totalPages}
                    page={pagination.currentPage}
                    onChange={handlePageChange}
                    color="primary"
                    showFirstButton
                    showLastButton
                  />
                </Box>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Action Menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
      >
        <MenuItem onClick={() => {
          handleDeleteClick(selectedUser);
          handleMenuClose();
        }}>
          <ListItemIcon>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          <ListItemText>Delete User</ListItemText>
        </MenuItem>
      </Menu>

      {/* Dialogs */}
      <UserStatusDialog
        open={statusDialogOpen}
        onClose={() => setStatusDialogOpen(false)}
        user={userToUpdateStatus}
        onSuccess={handleStatusSuccess}
      />

      {/* New User Form Dialog */}
      <UserFormDialog
        open={userFormDialogOpen}
        onClose={() => setUserFormDialogOpen(false)}
        onSuccess={handleFormSuccess}
        mode={userFormMode}
        user={userToEdit}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>Delete User</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete <strong>{userToDelete?.fullName}</strong>?
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleDeleteConfirm} 
            color="error" 
            variant="contained"
            disabled={loading}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default Users;