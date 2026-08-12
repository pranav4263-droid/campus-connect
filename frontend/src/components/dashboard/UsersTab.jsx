import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { Modal } from '../common/Modal';
import {
  Users as UsersIcon,
  UserPlus,
  Edit3,
  Trash2,
  Search,
  Filter,
  Shield,
  CheckCircle2,
  AlertTriangle,
  Mail,
  Lock,
} from 'lucide-react';

export const UsersTab = () => {
  const { user: currentUser, isAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  // Forms
  const [addForm, setAddForm] = useState({ name: '', email: '', password: '', roleName: 'user' });
  const [editForm, setEditForm] = useState({ name: '', email: '', roleName: 'user' });
  const [actionLoading, setActionLoading] = useState(false);
  const [formError, setFormError] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getUsers();
      if (res.success && Array.isArray(res.data)) {
        setUsers(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch users list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Handle Add User Submit
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    setFormError(null);

    try {
      const res = await api.createUser({
        name: addForm.name,
        email: addForm.email,
        password: addForm.password,
      });

      if (res.success) {
        setIsAddModalOpen(false);
        setAddForm({ name: '', email: '', password: '', roleName: 'user' });
        fetchUsers();
      }
    } catch (err) {
      setFormError(err.message || 'Failed to create user');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Edit User Submit
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    if (!selectedUser) return;
    setActionLoading(true);
    setFormError(null);

    try {
      const updates = {
        name: editForm.name,
        email: editForm.email,
      };

      const res = await api.updateUser(selectedUser._id, updates);
      if (res.success) {
        setIsEditModalOpen(false);
        setSelectedUser(null);
        fetchUsers();
      }
    } catch (err) {
      setFormError(err.message || 'Failed to update user');
    } finally {
      setActionLoading(false);
    }
  };

  // Handle Delete User Confirm
  const handleDeleteConfirm = async () => {
    if (!selectedUser) return;
    setActionLoading(true);

    try {
      const res = await api.deleteUser(selectedUser._id);
      if (res.success) {
        setIsDeleteModalOpen(false);
        setSelectedUser(null);
        fetchUsers();
      }
    } catch (err) {
      setError(err.message || 'Failed to delete user');
    } finally {
      setActionLoading(false);
    }
  };

  const openEditModal = (u) => {
    setSelectedUser(u);
    const roleStr = typeof u.role === 'object' ? u.role.name : u.role;
    setEditForm({ name: u.name, email: u.email, roleName: roleStr || 'user' });
    setFormError(null);
    setIsEditModalOpen(true);
  };

  const openDeleteModal = (u) => {
    setSelectedUser(u);
    setIsDeleteModalOpen(true);
  };

  // Filtered User list
  const filteredUsers = users.filter((u) => {
    const roleName = typeof u.role === 'object' ? u.role?.name : u.role;
    const matchesRole = roleFilter === 'all' || roleName === roleFilter;
    const matchesQuery =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesRole && matchesQuery;
  });

  return (
    <div className="tab-pane">
      {/* Action Bar */}
      <div className="table-actions-bar">
        <div className="search-filter-group">
          <div className="search-box">
            <Search className="w-4 h-4 search-icon" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="filter-box">
            <Filter className="w-4 h-4 filter-icon" />
            <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)}>
              <option value="all">All Roles</option>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="user">User</option>
            </select>
          </div>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              setFormError(null);
              setIsAddModalOpen(true);
            }}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Add User
          </button>
        )}
      </div>

      {error && (
        <div className="auth-alert error mb-4">
          <AlertTriangle className="w-4 h-4 mr-2 inline" />
          <span>{error}</span>
        </div>
      )}

      {/* User Table */}
      <div className="table-container">
        {loading ? (
          <div className="table-loading">Loading users list...</div>
        ) : filteredUsers.length === 0 ? (
          <div className="empty-state">
            <UsersIcon className="w-10 h-10 text-gray-500 mb-2" />
            <p>No matching users found.</p>
          </div>
        ) : (
          <table className="custom-table">
            <thead>
              <tr>
                <th>User Details</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created Date</th>
                {isAdmin && <th className="text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => {
                const roleName = typeof u.role === 'object' ? u.role?.name : u.role;
                const isSelf = u._id === currentUser.id || u._id === currentUser._id;
                return (
                  <tr key={u._id}>
                    <td>
                      <div className="user-cell">
                        <div className="avatar-sm">{u.name.charAt(0).toUpperCase()}</div>
                        <div>
                          <div className="user-cell-name">
                            {u.name} {isSelf && <span className="self-tag">(You)</span>}
                          </div>
                          <div className="user-cell-email">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`role-badge badge-${roleName}`}>{roleName}</span>
                    </td>
                    <td>
                      <span className="status-indicator-tag">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 inline mr-1" />
                        Active
                      </span>
                    </td>
                    <td className="text-muted">
                      {new Date(u.createdAt || Date.now()).toLocaleDateString()}
                    </td>
                    {isAdmin && (
                      <td className="text-right">
                        <div className="action-buttons-group">
                          <button
                            type="button"
                            className="icon-btn edit-btn"
                            onClick={() => openEditModal(u)}
                            title="Edit User"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          {!isSelf && (
                            <button
                              type="button"
                              className="icon-btn delete-btn"
                              onClick={() => openDeleteModal(u)}
                              title="Delete User"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Modal: Add User */}
      <Modal isOpen={isAddModalOpen} onClose={() => setIsAddModalOpen(false)} title="Create New System User">
        {formError && <div className="auth-alert error mb-3">{formError}</div>}
        <form onSubmit={handleAddSubmit} className="modal-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={addForm.name}
              onChange={(e) => setAddForm({ ...addForm, name: e.target.value })}
              placeholder="e.g. Alice Smith"
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={addForm.email}
              onChange={(e) => setAddForm({ ...addForm, email: e.target.value })}
              placeholder="alice@campus.edu"
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={addForm.password}
              onChange={(e) => setAddForm({ ...addForm, password: e.target.value })}
              placeholder="••••••••"
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={actionLoading}>
              {actionLoading ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Edit User */}
      <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Edit User Account">
        {formError && <div className="auth-alert error mb-3">{formError}</div>}
        <form onSubmit={handleEditSubmit} className="modal-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              value={editForm.email}
              onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={() => setIsEditModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={actionLoading}>
              {actionLoading ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Delete Confirmation */}
      <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Confirm User Deletion">
        <div className="delete-confirm-box">
          <AlertTriangle className="w-12 h-12 text-rose-500 mb-3" />
          <p>
            Are you sure you want to delete user <strong>{selectedUser?.name}</strong> ({selectedUser?.email})?
          </p>
          <p className="text-xs text-gray-400 mt-2">This action cannot be undone.</p>
        </div>

        <div className="modal-actions">
          <button type="button" className="btn-secondary" onClick={() => setIsDeleteModalOpen(false)}>
            Cancel
          </button>
          <button type="button" className="btn-danger" onClick={handleDeleteConfirm} disabled={actionLoading}>
            {actionLoading ? 'Deleting...' : 'Delete User'}
          </button>
        </div>
      </Modal>
    </div>
  );
};
