import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Box,
  Typography,
} from '@mui/material';
import {
  Close,
  PersonAdd,
  Edit,
} from '@mui/icons-material';
import UserForm from './UserForm';

const UserFormDialog = ({ 
  open, 
  onClose, 
  onSuccess, 
  mode = 'create', 
  user = null,
  title = null 
}) => {
  const getTitle = () => {
    if (title) return title;
    return mode === 'create' ? 'Create New User' : 'Edit User';
  };

  const getIcon = () => {
    return mode === 'create' ? <PersonAdd /> : <Edit />;
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="lg" 
      fullWidth
      PaperProps={{
        sx: { 
          minHeight: '80vh',
          maxHeight: '90vh'
        }
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {getIcon()}
            <Typography variant="h5">{getTitle()}</Typography>
          </Box>
          <IconButton onClick={onClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ px: 3, py: 2 }}>
        <UserForm
          open={open}
          onClose={onClose}
          onSuccess={onSuccess}
          mode={mode}
          user={user}
          title={getTitle()}
        />
      </DialogContent>
    </Dialog>
  );
};

export default UserFormDialog;
