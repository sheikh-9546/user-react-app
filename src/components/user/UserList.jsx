import React, { useState, useEffect } from 'react';
import { useUser } from '../../contexts/UserContext.jsx';
import { useAuth } from '../../contexts/AuthContext.jsx';
import { UserRole, UserStatus } from '../../types/user.types.js';
import './UserList.css';

/**
 * UserList Component
 * Follows Single Responsibility Principle - only handles user listing and management UI
 */
export default function UserList() {
  const { users, loading: usersLoading, loadUsers, deleteUser, updateUser } = useUser();
  const { isAdmin } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUsers, setSelectedUsers] = useState([]);

  // Load users on component mount and when filters change
  useEffect(() => {
    const options = {
      search: searchTerm,
      role: roleFilter,
      status: statusFilter,
      sortBy,
      sortOrder,
      page: currentPage,
      limit: 10
    };
    
    loadUsers(options);
  }, [searchTerm, roleFilter, statusFilter, sortBy, sortOrder, currentPage, loadUsers]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleRoleFilter = (e) => {
    setRoleFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleStatusFilter = (e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  };

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(field);
      setSortOrder('asc');
    }
  };

  const handleSelectUser = (userId) => {
    setSelectedUsers(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUsers.length === users.length) {
      setSelectedUsers([]);
    } else {
      setSelectedUsers(users.map(user => user.id));
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm('Are you sure you want to delete this user?')) {
      await deleteUser(userId);
    }
  };

  const handleUpdateUserStatus = async (userId, newStatus) => {
    await updateUser(userId, { status: newStatus });
  };

  const handleBulkAction = async (action) => {
    if (selectedUsers.length === 0) return;

    if (action === 'delete') {
      if (window.confirm(`Are you sure you want to delete ${selectedUsers.length} users?`)) {
        for (const userId of selectedUsers) {
          await deleteUser(userId);
        }
        setSelectedUsers([]);
      }
    } else if (action === 'activate') {
      for (const userId of selectedUsers) {
        await handleUpdateUserStatus(userId, UserStatus.ACTIVE);
      }
      setSelectedUsers([]);
    } else if (action === 'deactivate') {
      for (const userId of selectedUsers) {
        await handleUpdateUserStatus(userId, UserStatus.INACTIVE);
      }
      setSelectedUsers([]);
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      [UserStatus.ACTIVE]: 'status-active',
      [UserStatus.INACTIVE]: 'status-inactive',
      [UserStatus.PENDING]: 'status-pending',
      [UserStatus.SUSPENDED]: 'status-suspended'
    };
    
    return (
      <span className={`status-badge ${statusClasses[status] || 'status-inactive'}`}>
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getRoleBadge = (role) => {
    const roleClasses = {
      [UserRole.ADMIN]: 'role-admin',
      [UserRole.USER]: 'role-user',
      [UserRole.MODERATOR]: 'role-moderator'
    };
    
    return (
      <span className={`role-badge ${roleClasses[role] || 'role-user'}`}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  if (usersLoading) {
    return (
      <div className="user-list-container">
        <div className="loading-spinner">Loading users...</div>
      </div>
    );
  }

  return (
    <div className="user-list-container">
      <div className="user-list-header">
        <h2>User Management</h2>
        <div className="user-actions">
          {isAdmin && (
            <button className="btn btn-primary">
              Add New User
            </button>
          )}
        </div>
      </div>

      {/* Filters and Search */}
      <div className="user-filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search users..."
            value={searchTerm}
            onChange={handleSearch}
            className="search-input"
          />
        </div>
        
        <div className="filter-group">
          <select value={roleFilter} onChange={handleRoleFilter} className="filter-select">
            <option value="">All Roles</option>
            <option value={UserRole.ADMIN}>Admin</option>
            <option value={UserRole.USER}>User</option>
            <option value={UserRole.MODERATOR}>Moderator</option>
          </select>
        </div>
        
        <div className="filter-group">
          <select value={statusFilter} onChange={handleStatusFilter} className="filter-select">
            <option value="">All Status</option>
            <option value={UserStatus.ACTIVE}>Active</option>
            <option value={UserStatus.INACTIVE}>Inactive</option>
            <option value={UserStatus.PENDING}>Pending</option>
            <option value={UserStatus.SUSPENDED}>Suspended</option>
          </select>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedUsers.length > 0 && (
        <div className="bulk-actions">
          <span className="selected-count">
            {selectedUsers.length} user(s) selected
          </span>
          <div className="bulk-buttons">
            <button 
              className="btn btn-secondary"
              onClick={() => handleBulkAction('activate')}
            >
              Activate
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => handleBulkAction('deactivate')}
            >
              Deactivate
            </button>
            <button 
              className="btn btn-danger"
              onClick={() => handleBulkAction('delete')}
            >
              Delete
            </button>
          </div>
        </div>
      )}

      {/* Users Table */}
      <div className="user-table-container">
        <table className="user-table">
          <thead>
            <tr>
              <th>
                <input
                  type="checkbox"
                  checked={selectedUsers.length === users.length && users.length > 0}
                  onChange={handleSelectAll}
                />
              </th>
              <th onClick={() => handleSort('firstName')} className="sortable">
                Name {sortBy === 'firstName' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('email')} className="sortable">
                Email {sortBy === 'email' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('role')} className="sortable">
                Role {sortBy === 'role' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('status')} className="sortable">
                Status {sortBy === 'status' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('createdAt')} className="sortable">
                Created {sortBy === 'createdAt' && (sortOrder === 'asc' ? '↑' : '↓')}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id} className={selectedUsers.includes(user.id) ? 'selected' : ''}>
                <td>
                  <input
                    type="checkbox"
                    checked={selectedUsers.includes(user.id)}
                    onChange={() => handleSelectUser(user.id)}
                  />
                </td>
                <td>
                  <div className="user-info">
                    <div className="user-avatar">
                      {user.firstName.charAt(0).toUpperCase()}
                    </div>
                    <div className="user-details">
                      <div className="user-name">{user.fullName}</div>
                      <div className="user-id">ID: {user.id}</div>
                    </div>
                  </div>
                </td>
                <td>{user.email}</td>
                <td>{getRoleBadge(user.role)}</td>
                <td>{getStatusBadge(user.status)}</td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <div className="action-buttons">
                    <button 
                      className="btn btn-sm btn-primary"
                      onClick={() => {/* View user details */}}
                    >
                      View
                    </button>
                    {isAdmin && (
                      <>
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => {/* Edit user */}}
                        >
                          Edit
                        </button>
                        <button 
                          className="btn btn-sm btn-danger"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="pagination">
        <button 
          className="btn btn-secondary"
          disabled={currentPage === 1}
          onClick={() => setCurrentPage(currentPage - 1)}
        >
          Previous
        </button>
        <span className="page-info">
          Page {currentPage}
        </span>
        <button 
          className="btn btn-secondary"
          onClick={() => setCurrentPage(currentPage + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}
