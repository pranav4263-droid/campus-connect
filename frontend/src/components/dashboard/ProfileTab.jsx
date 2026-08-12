import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { api } from '../../services/api';
import {
  User as UserIcon,
  ShieldCheck,
  Key,
  Mail,
  Edit3,
  CheckCircle,
  AlertTriangle,
  Zap,
  Lock,
  RefreshCw,
} from 'lucide-react';

export const ProfileTab = () => {
  const { user, accessToken, refreshUserProfile } = useAuth();
  const { isConnected, socket } = useSocket();

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
  });
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [error, setError] = useState(null);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setError(null);

    try {
      const userId = user.id || user._id;
      const res = await api.updateUser(userId, { name: form.name, email: form.email });
      if (res.success) {
        setMsg('Profile updated successfully!');
        await refreshUserProfile();
        setEditing(false);
      }
    } catch (err) {
      setError(err.message || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const getRolePermissions = (role) => {
    switch (role) {
      case 'admin':
        return [
          'Full CRUD access to all User accounts',
          'Modify system user roles & emails',
          'View and delete any uploaded file across all users',
          'Send real-time Socket.io notifications to any user',
          'Access system health and diagnostics',
        ];
      case 'manager':
        return [
          'View all registered users and their details',
          'Send real-time Socket.io notifications to users',
          'Upload, view, and delete own files',
          'Receive live broadcast alerts',
        ];
      default:
        return [
          'Upload and manage personal files',
          'View own notifications in real time',
          'Update personal profile details',
        ];
    }
  };

  return (
    <div className="tab-pane">
      <div className="profile-grid">
        {/* Left Column: User Card & Profile Form */}
        <div className="panel-card">
          <div className="panel-header">
            <h3>My Account Profile</h3>
            {!editing && (
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setEditing(true)}
              >
                <Edit3 className="w-4 h-4 mr-1 inline" />
                Edit Profile
              </button>
            )}
          </div>

          <div className="profile-header-card">
            <div className="avatar-lg">{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <h2>{user?.name}</h2>
              <p className="text-gray-400">{user?.email}</p>
              <span className={`role-badge badge-${user?.role} mt-2 inline-block`}>
                {user?.role?.toUpperCase()}
              </span>
            </div>
          </div>

          {msg && (
            <div className="auth-alert success my-3">
              <CheckCircle className="w-4 h-4 mr-2 inline" />
              <span>{msg}</span>
            </div>
          )}

          {error && (
            <div className="auth-alert error my-3">
              <AlertTriangle className="w-4 h-4 mr-2 inline" />
              <span>{error}</span>
            </div>
          )}

          {editing ? (
            <form onSubmit={handleProfileSave} className="modal-form mt-4">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    setEditing(false);
                    setForm({ name: user?.name || '', email: user?.email || '' });
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save Profile'}
                </button>
              </div>
            </form>
          ) : (
            <div className="profile-details-list mt-4">
              <div className="detail-item">
                <span className="detail-label">Account ID</span>
                <code className="detail-value">{user?.id || user?._id}</code>
              </div>
              <div className="detail-item">
                <span className="detail-label">Verification Status</span>
                <span className="detail-value text-emerald-400">Verified</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Assigned Role</span>
                <span className="detail-value font-semibold">{user?.role}</span>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: RBAC Permissions & Security Token Details */}
        <div className="panel-card">
          <div className="panel-header">
            <h3>
              <ShieldCheck className="w-5 h-5 text-indigo-400 inline mr-2" />
              Role Permissions ({user?.role?.toUpperCase()})
            </h3>
          </div>

          <ul className="permissions-list">
            {getRolePermissions(user?.role).map((perm, idx) => (
              <li key={idx} className="permission-item">
                <CheckCircle className="w-4 h-4 text-emerald-400 mr-2 flex-shrink-0" />
                <span>{perm}</span>
              </li>
            ))}
          </ul>

          <div className="token-info-card mt-4">
            <div className="token-info-header">
              <Key className="w-4 h-4 text-amber-400 mr-2" />
              <strong>Active Security Token (JWT)</strong>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              Passed via <code>Authorization: Bearer &lt;accessToken&gt;</code> and in Socket.io handshake auth.
            </p>
            <div className="token-preview mt-2">
              <code>{accessToken ? `${accessToken.substring(0, 42)}...` : 'No Token'}</code>
            </div>

            <div className="socket-session-info mt-3">
              <Zap className="w-4 h-4 text-teal-400 mr-2 inline" />
              <span>
                Socket Session ID: <code>{socket?.id || 'Disconnected'}</code>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
