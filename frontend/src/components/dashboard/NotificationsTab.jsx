import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { api } from '../../services/api';
import {
  Bell,
  Send,
  CheckCircle2,
  AlertTriangle,
  Info,
  Check,
  Zap,
  Users,
  MessageSquare,
  Lock,
  Globe,
} from 'lucide-react';

export const NotificationsTab = () => {
  const { user, isAdmin, isAdminOrManager } = useAuth();
  const { notifications, markAsRead, isConnected, reloadNotifications } = useSocket();

  const isStudent = user?.role === 'student' || user?.role === 'user';

  const [filter, setFilter] = useState('all'); // 'all' | 'unread' | 'read'
  const [usersList, setUsersList] = useState([]);
  const [sending, setSending] = useState(false);
  const [sendForm, setSendForm] = useState({
    target: isStudent ? 'all' : 'specific',
    recipient: '',
    type: 'info',
    message: '',
  });
  const [sendError, setSendError] = useState(null);
  const [sendSuccess, setSendSuccess] = useState(null);

  useEffect(() => {
    // Only admins/managers can fetch full user list for targeted messaging
    if (isAdminOrManager) {
      api.getUsers().then((res) => {
        if (res.success && Array.isArray(res.data)) {
          setUsersList(res.data);
          if (res.data.length > 0) {
            setSendForm((prev) => ({ ...prev, recipient: res.data[0]._id }));
          }
        }
      }).catch(() => {});
    }
  }, [isAdminOrManager]);

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!sendForm.message || !sendForm.message.trim()) {
      setSendError('Please enter a notification message.');
      return;
    }

    if (!isStudent && sendForm.target === 'specific' && !sendForm.recipient) {
      setSendError('Please select a recipient.');
      return;
    }

    setSending(true);
    setSendError(null);
    setSendSuccess(null);

    try {
      const payload = isStudent
        ? { target: 'all', type: sendForm.type, message: sendForm.message.trim() }
        : sendForm.target === 'specific'
        ? { recipient: sendForm.recipient, type: sendForm.type, message: sendForm.message.trim() }
        : { target: sendForm.target, type: sendForm.type, message: sendForm.message.trim() };

      const res = await api.createNotification(payload);
      if (res.success) {
        setSendSuccess(
          isStudent
            ? 'Public announcement broadcast live to all campus users!'
            : 'Notification sent live via Socket.io!'
        );
        setSendForm((prev) => ({ ...prev, message: '' }));
        reloadNotifications();
      }
    } catch (err) {
      setSendError(err.message || 'Failed to send notification.');
    } finally {
      setSending(false);
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  return (
    <div className="tab-pane">
      <div className="notifications-layout">
        {/* Left Column: Notification Feed */}
        <div className="panel-card flex-1">
          <div className="panel-header-with-tabs">
            <div>
              <h3>
                Notification Center {isAdmin && <span className="role-badge badge-admin ml-2">ADMIN ALL-ACCESS</span>}
              </h3>
              <p className="text-xs text-gray-400">
                Live stream connected to Socket.io: <code className={isConnected ? 'text-emerald-400' : 'text-amber-400'}>{isConnected ? 'Active' : 'Connecting...'}</code>
              </p>
            </div>

            <div className="tab-pills-sm">
              <button
                type="button"
                className={`pill-sm ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All
              </button>
              <button
                type="button"
                className={`pill-sm ${filter === 'unread' ? 'active' : ''}`}
                onClick={() => setFilter('unread')}
              >
                Unread
              </button>
              <button
                type="button"
                className={`pill-sm ${filter === 'read' ? 'active' : ''}`}
                onClick={() => setFilter('read')}
              >
                Read
              </button>
            </div>
          </div>

          <div className="notif-feed">
            {filteredNotifications.length === 0 ? (
              <div className="empty-state">
                <Bell className="w-10 h-10 text-gray-500 mb-2" />
                <p>No notifications matching this filter.</p>
              </div>
            ) : (
              filteredNotifications.map((n) => (
                <div key={n._id} className={`notif-feed-item ${!n.read ? 'notif-unread' : ''}`}>
                  <div className={`notif-badge-icon badge-${n.type || 'info'}`}>
                    <Zap className="w-4 h-4" />
                  </div>

                  <div className="notif-feed-content">
                    <div className="notif-feed-meta">
                      <span className={`notif-tag tag-${n.type || 'info'}`}>{(n.type || 'info').toUpperCase()}</span>
                      {isAdmin && typeof n.recipient === 'object' && (
                        <span className="text-xs text-indigo-400 ml-2 font-semibold">
                          Recipient: {n.recipient?.name || n.recipient?.email}
                        </span>
                      )}
                      <span className="notif-time">{new Date(n.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="notif-feed-text">{n.message}</p>
                  </div>

                  {!n.read && (
                    <button
                      type="button"
                      className="btn-mark-read"
                      onClick={() => markAsRead(n._id)}
                      title="Mark as Read"
                    >
                      <Check className="w-4 h-4 mr-1 inline" />
                      Mark Read
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: Send Live Announcement */}
        <div className="panel-card send-notif-panel">
          <div className="panel-header">
            <h3>
              <Send className="w-4 h-4 text-indigo-400 inline mr-2" />
              Dispatch Announcement
            </h3>
          </div>

          {isStudent ? (
            <div className="auth-alert success mb-3 text-xs">
              <Globe className="w-4 h-4 mr-2 inline flex-shrink-0" />
              <span><strong>Student Mode:</strong> You can broadcast public messages to all users on campus.</span>
            </div>
          ) : (
            <p className="text-xs text-gray-400 mb-3">
              Admin/Manager controls: Send real-time alerts to specific users, groups, or public broadcasts.
            </p>
          )}

          {sendError && <div className="auth-alert error mb-3">{sendError}</div>}
          {sendSuccess && <div className="auth-alert success mb-3">{sendSuccess}</div>}

          <form onSubmit={handleSendNotification} className="modal-form">
            <div className="form-group">
              <label>Target Audience</label>
              {isStudent ? (
                <div className="input-wrap">
                  <input type="text" value="📢 All Users (Public Broadcast Only)" disabled className="opacity-75 cursor-not-allowed" />
                </div>
              ) : (
                <select
                  value={sendForm.target}
                  onChange={(e) => setSendForm({ ...sendForm, target: e.target.value })}
                >
                  <option value="all">📢 All Users (Public Broadcast)</option>
                  <option value="students">🎓 Students Only</option>
                  <option value="faculty">🛡️ Faculty Only</option>
                  <option value="managers">💼 Managers Only</option>
                  <option value="specific">👤 Specific User</option>
                </select>
              )}
            </div>

            {!isStudent && sendForm.target === 'specific' && (
              <div className="form-group">
                <label>Select Target Recipient</label>
                <select
                  value={sendForm.recipient}
                  onChange={(e) => setSendForm({ ...sendForm, recipient: e.target.value })}
                  required
                >
                  {usersList.map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email}) — [{typeof u.role === 'object' ? u.role.name : u.role}]
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="form-group">
              <label>Alert Category</label>
              <select
                value={sendForm.type}
                onChange={(e) => setSendForm({ ...sendForm, type: e.target.value })}
              >
                <option value="info">Info (Blue)</option>
                <option value="success">Success (Green)</option>
                <option value="warning">Warning (Amber)</option>
                <option value="alert">Critical Alert (Red)</option>
              </select>
            </div>

            <div className="form-group">
              <label>Message Content</label>
              <textarea
                rows="3"
                value={sendForm.message}
                onChange={(e) => setSendForm({ ...sendForm, message: e.target.value })}
                placeholder={isStudent ? "Type public announcement to all users..." : "Type message content..."}
                required
              />
            </div>

            <button type="submit" className="btn-primary w-full" disabled={sending}>
              {sending ? 'Dispatching...' : isStudent ? 'Broadcast Public Message' : 'Send Socket Alert'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
