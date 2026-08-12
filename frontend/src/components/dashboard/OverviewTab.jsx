import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { api } from '../../services/api';
import {
  Users,
  Folder,
  Bell,
  Activity,
  ShieldCheck,
  Zap,
  ArrowRight,
  PlusCircle,
  Upload,
  Send,
  CheckCircle,
  Clock,
  Server,
  Database,
  Lock,
} from 'lucide-react';

export const OverviewTab = ({ setActiveTab }) => {
  const { user, isAdminOrManager, isAdmin } = useAuth();
  const { isConnected, notifications, unreadCount } = useSocket();
  const [stats, setStats] = useState({
    usersCount: 0,
    filesCount: 0,
    loading: true,
  });
  const [overviewCards, setOverviewCards] = useState([]);

  useEffect(() => {
    let isMounted = true;

    const fetchOverviewStats = async () => {
      try {
        let usersCount = 0;
        let filesCount = 0;

        if (isAdminOrManager) {
          try {
            const usersRes = await api.getUsers();
            if (usersRes.success && Array.isArray(usersRes.data)) {
              usersCount = usersRes.data.length;
            }
          } catch {
            // ignore if permissions issue
          }
        }

        try {
          const filesRes = await api.getFiles();
          if (filesRes.success && Array.isArray(filesRes.data)) {
            filesCount = filesRes.data.length;
          }
        } catch {
          // ignore
        }

        try {
          const campusRes = await api.getCampusOverview();
          if (campusRes.success && Array.isArray(campusRes.data)) {
            if (isMounted) {
              setOverviewCards(campusRes.data);
            }
          }
        } catch {
          // ignore campus data fetch failure and keep static fallback
        }

        if (isMounted) {
          setStats({ usersCount, filesCount, loading: false });
        }
      } catch {
        if (isMounted) setStats((prev) => ({ ...prev, loading: false }));
      }
    };

    fetchOverviewStats();
  }, [isAdminOrManager]);

  const statMetaMap = {
    students_under_supervision: {
      title: 'Students',
      subtitle: 'Under supervision',
      accent: 'icon-users',
      icon: Users,
      action: () => setActiveTab('users'),
    },
    active_courses: {
      title: 'Courses',
      subtitle: 'Active sections',
      accent: 'icon-files',
      icon: Folder,
      action: () => setActiveTab('overview'),
    },
    announcements_this_week: {
      title: 'Announcements',
      subtitle: 'Posted this week',
      accent: 'icon-notif',
      icon: Bell,
      action: () => setActiveTab('notifications'),
    },
    uploads_submitted: {
      title: 'Uploads',
      subtitle: 'Submitted files',
      accent: 'icon-socket-active',
      icon: Upload,
      action: () => setActiveTab('files'),
    },
  };

  return (
    <div className="tab-pane">
      {/* Hero Welcome Banner */}
      <div className="welcome-banner">
        <div className="welcome-content">
          <div className="role-pill-inline">
            <ShieldCheck className="w-4 h-4 text-indigo-400" />
            <span>Role: {user.role.toUpperCase()}</span>
          </div>
          <h1>Welcome back, {user.name}!</h1>
          <p>
            You are logged into Campus Connect. Manage users, upload documents, and send real-time announcements.
          </p>
          <div className="welcome-actions">
            {isAdminOrManager && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setActiveTab('users')}
              >
                <Users className="w-4 h-4 mr-2" />
                Manage Users
              </button>
            )}
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setActiveTab('files')}
            >
              <Upload className="w-4 h-4 mr-2" />
              Upload Files
            </button>
            <button
              type="button"
              className="btn-accent"
              onClick={() => setActiveTab('notifications')}
            >
              <Send className="w-4 h-4 mr-2" />
              Send Announcement
            </button>
          </div>
        </div>
      </div>

      {/* Grid Metrics */}
      <div className="metrics-grid">
        {overviewCards.length > 0 ? (
          overviewCards.map((card) => {
            const config = statMetaMap[card.key] || {
              title: card.label,
              subtitle: card.metadata?.subtitle || 'Campus metric',
              accent: 'icon-files',
              icon: Folder,
              action: () => setActiveTab('overview'),
            };
            const Icon = config.icon;

            return (
              <div key={card._id || card.key} className="metric-card" onClick={config.action}>
                <div className={`metric-icon ${config.accent}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className="metric-data">
                  <span className="metric-value">{card.value}</span>
                  <span className="metric-label">{config.title}</span>
                  <span className="metric-subtitle">{config.subtitle}</span>
                </div>
                <ArrowRight className="metric-arrow" />
              </div>
            );
          })
        ) : (
          <>
            {isAdminOrManager && (
              <div className="metric-card" onClick={() => setActiveTab('users')}>
                <div className="metric-icon icon-users">
                  <Users className="w-6 h-6" />
                </div>
                <div className="metric-data">
                  <span className="metric-value">{stats.loading ? '...' : stats.usersCount}</span>
                  <span className="metric-label">Registered System Users</span>
                </div>
                <ArrowRight className="metric-arrow" />
              </div>
            )}

            <div className="metric-card" onClick={() => setActiveTab('files')}>
              <div className="metric-icon icon-files">
                <Folder className="w-6 h-6" />
              </div>
              <div className="metric-data">
                <span className="metric-value">{stats.loading ? '...' : stats.filesCount}</span>
                <span className="metric-label">Stored Files & Assets</span>
              </div>
              <ArrowRight className="metric-arrow" />
            </div>

            <div className="metric-card" onClick={() => setActiveTab('notifications')}>
              <div className="metric-icon icon-notif">
                <Bell className="w-6 h-6" />
              </div>
              <div className="metric-data">
                <span className="metric-value">{unreadCount}</span>
                <span className="metric-label">Unread Notifications</span>
              </div>
              <ArrowRight className="metric-arrow" />
            </div>

            <div className="metric-card">
              <div className={`metric-icon ${isConnected ? 'icon-socket-active' : 'icon-socket-off'}`}>
                <Zap className="w-6 h-6" />
              </div>
              <div className="metric-data">
                <span className="metric-value">{isConnected ? 'Active' : 'Connecting'}</span>
                <span className="metric-label">Real-Time Socket Stream</span>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Split Section: System Info & Live Feed */}
      <div className="dashboard-split">
        {/* Left Column: Stack Capabilities */}
        <div className="panel-card">
          <div className="panel-header">
            <h3>Backend Architecture & Features</h3>
          </div>
          <div className="stack-grid">
            <div className="stack-item">
              <Lock className="w-5 h-5 text-indigo-400" />
              <div>
                <strong>JWT & Cookie Auth</strong>
                <p>Access Token (Bearer) + HTTP-only Refresh Token cookie security.</p>
              </div>
            </div>

            <div className="stack-item">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <div>
                <strong>Role-Based Access Control</strong>
                <p>Strict middleware check enforcing Admin, Manager, and User permissions.</p>
              </div>
            </div>

            <div className="stack-item">
              <Folder className="w-5 h-5 text-amber-400" />
              <div>
                <strong>Multer Storage Engine</strong>
                <p>Local disk uploads with MIME validation and authorization controls.</p>
              </div>
            </div>

            <div className="stack-item">
              <Zap className="w-5 h-5 text-teal-400" />
              <div>
                <strong>Socket.io Real-Time Pipeline</strong>
                <p>Live push events mapping connected Socket IDs to MongoDB user IDs.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Recent Notification Activity */}
        <div className="panel-card">
          <div className="panel-header">
            <h3>Recent Notifications Feed</h3>
            <button
              type="button"
              className="text-xs text-indigo-400 hover:underline"
              onClick={() => setActiveTab('notifications')}
            >
              View all ({notifications.length})
            </button>
          </div>

          <div className="activity-list">
            {notifications.length === 0 ? (
              <div className="empty-state">
                <Bell className="w-8 h-8 text-gray-500 mb-2" />
                <p>No notifications received yet.</p>
              </div>
            ) : (
              notifications.slice(0, 4).map((n) => (
                <div key={n._id} className="activity-item">
                  <div className={`activity-bullet notif-bullet-${n.type || 'info'}`} />
                  <div className="activity-details">
                    <p className="activity-text">{n.message}</p>
                    <span className="activity-time">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
